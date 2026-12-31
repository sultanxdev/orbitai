import "dotenv/config";
import { fileURLToPath } from "node:url";
import {
  cli,
  defineAgent,
  type JobContext,
  type JobProcess,
  llm,
  ServerOptions,
  voice,
} from "@livekit/agents";
import * as openai from "@livekit/agents-plugin-openai";
import * as sarvam from "@livekit/agents-plugin-sarvam";
import * as silero from "@livekit/agents-plugin-silero";
import { prisma } from "../lib/db/prisma";
import { reportCallUsageToDodo } from "../lib/billing/dodo";
import { sendHotLeadAlertEmail } from "../lib/email/resend";
import { calculateBilledMinutes } from "../lib/domain/time-guard";
import { decryptSecret } from "../lib/security/crypto";
import { startCallRecording, stopCallRecording } from "../lib/voice/recording";
import { buildHinglishPrompt, type CallMetadata } from "./prompt";
import { createAgentTools, type SessionState } from "./tools";

const MAX_CALL_DURATION_MS = 180_000; // Hard 3-minute safety cap

function createLlmClient(): llm.LLM {
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  const sarvamKey = process.env.SARVAM_API_KEY?.trim();
  const customBaseUrl = process.env.LLM_BASE_URL?.trim();
  const configuredModel = process.env.LLM_MODEL?.trim();

  const providers: llm.LLM[] = [];

  if (customBaseUrl) {
    providers.push(
      new openai.LLM({
        model: configuredModel || "sarvam-105b",
        apiKey: openAiKey || sarvamKey,
        baseURL: customBaseUrl,
        temperature: 0.3,
      })
    );
  } else if (openAiKey) {
    providers.push(
      new openai.LLM({
        model: configuredModel || "gpt-4o-mini",
        apiKey: openAiKey,
        temperature: 0.3,
      })
    );
  }

  if (sarvamKey && (!customBaseUrl || customBaseUrl !== "https://api.sarvam.ai/v1")) {
    providers.push(
      new openai.LLM({
        model: customBaseUrl || openAiKey ? "sarvam-105b" : configuredModel || "sarvam-105b",
        apiKey: sarvamKey,
        baseURL: "https://api.sarvam.ai/v1",
        temperature: 0.3,
      })
    );
  }

  if (providers.length === 0) {
    return new openai.LLM({
      model: configuredModel || "sarvam-105b",
      apiKey: sarvamKey,
      baseURL: "https://api.sarvam.ai/v1",
      temperature: 0.3,
    });
  }

  if (providers.length === 1) {
    return providers[0];
  }

  return new llm.FallbackAdapter({
    llms: providers,
    attemptTimeout: 8.0,
    maxRetryPerLLM: 1,
    retryInterval: 0.5,
  });
}

function buildSummary(state: SessionState, turns: number): string {
  const parts = [
    state.bhk ? `BHK: ${state.bhk}` : null,
    state.budget ? `Budget: ${state.budget}` : null,
    state.purpose ? `Purpose: ${state.purpose}` : null,
    state.visitSlot ? `Visit: ${state.visitSlot}` : null,
    `Score: ${state.score}/100 (${state.heat})`,
    `Status: ${state.status}`,
    state.brochureSent ? "Brochure sent" : null,
  ].filter(Boolean);

  if (turns === 0 && state.status === "NEW") {
    return "Call ended before conversation started.";
  }
  return parts.join(" | ");
}

export default defineAgent({
  prewarm: async (proc: JobProcess) => {
    proc.userData.vad = await silero.VAD.load();
  },

  entry: async (ctx: JobContext) => {
    await ctx.connect();

    const startedAtMs = Date.now();
    const rawMeta = ctx.job.metadata ? JSON.parse(ctx.job.metadata) : {};

    const meta: CallMetadata = {
      leadId: rawMeta.leadId || undefined,
      leadName: rawMeta.leadName || "Sir",
      leadPhone: rawMeta.leadPhone || "+910000000000",
      companyName: rawMeta.companyName || "Skyline Properties",
      projectName: rawMeta.projectName || "Emerald Enclave Phase 2",
      location: rawMeta.location || "Sohna Road, Gurgaon",
      priceRange: rawMeta.priceRange || "2 BHK starting 92 Lakh, 3 BHK starting 1.15 Cr",
      configurations: rawMeta.configurations || "2 BHK, 3 BHK",
      amenities: rawMeta.amenities || "RERA approved, clubhouse, covered parking",
      brochureUrl: rawMeta.brochureUrl || "https://orbitai.sultanx.dev/meta/twitter-card.jpg",
      mapsUrl: rawMeta.mapsUrl || "https://maps.google.com/?q=Sohna+Road+Gurgaon",
      agentName: rawMeta.agentName || "Riya",
      ownerAlertEmail: rawMeta.ownerAlertEmail || null,
      waPhoneId: rawMeta.waPhoneId || null,
      waToken: rawMeta.waToken || null,
      dodoCustomerId: rawMeta.dodoCustomerId || null,
      ratePerMinuteInr: Number(rawMeta.ratePerMinuteInr || process.env.PRICE_PER_MINUTE_INR || 4),
      mode: rawMeta.mode === "sip" ? "sip" : "web_demo",
    };

    try {
      const profile = await prisma.companyProfile.findUnique({ where: { id: "default" } });
      if (profile) {
        meta.companyName = profile.companyName;
        meta.projectName = profile.projectName;
        meta.location = profile.location;
        meta.priceRange = profile.priceRange;
        meta.configurations = profile.configurations;
        meta.amenities = profile.amenities;
        meta.brochureUrl = profile.brochureUrl;
        meta.mapsUrl = profile.mapsUrl;
        meta.agentName = profile.agentName;
        meta.ownerAlertEmail = profile.ownerAlertEmail;
        meta.waPhoneId = profile.waPhoneId;
        meta.waToken = decryptSecret(profile.waToken);
        meta.dodoCustomerId = profile.dodoCustomerId;
        meta.ratePerMinuteInr = profile.ratePerMinuteInr;
      }
    } catch (err) {
      console.warn("[agent] CompanyProfile DB hydrate skipped:", err);
    }

    const state: SessionState = {
      leadId: meta.leadId,
      status: "NEW",
      score: 10,
      heat: "COLD",
      brochureSent: false,
    };

    const transcript: Array<{ role: string; text: string; timestamp: string }> = [];

    const publishUpdate = async (payload: Record<string, unknown>) => {
      try {
        const bytes = new TextEncoder().encode(JSON.stringify(payload));
        await ctx.room.localParticipant?.publishData(bytes, {
          reliable: true,
          topic: "lead-events",
        });
      } catch (err) {
        console.warn("[agent] publishData error:", err);
      }
    };

    const vad = ctx.proc.userData.vad as silero.VAD;
    const agent = new voice.Agent({
      instructions: buildHinglishPrompt(meta),
      tools: createAgentTools({
        meta,
        state,
        publishUpdate,
        hangupFn: (reason) => {
          ctx.shutdown(`Agent ended call: ${reason}`);
        },
      }),
    });

    const session = new voice.AgentSession({
      vad,
      stt: new sarvam.STT({
        model: "saaras:v3",
        languageCode: "hi-IN",
        mode: "codemix",
      }),
      llm: createLlmClient(),
      tts: new sarvam.TTS({
        model: "bulbul:v3",
        speaker: "priya",
        targetLanguageCode: "hi-IN",
        pace: 1.02,
      }),
      userAwayTimeout: 15,
    });

    session.on(voice.AgentSessionEventTypes.ConversationItemAdded, (ev) => {
      if (ev.item.type === "message" && ev.item.textContent) {
        const line = {
          role: ev.item.role,
          text: ev.item.textContent,
          timestamp: new Date().toISOString(),
        };
        transcript.push(line);
        void publishUpdate({
          type: "transcript",
          role: line.role,
          text: line.text,
        });
      }
    });

    const roomName = ctx.room.name || `room-${startedAtMs}`;
    let recordingEgressId: string | undefined;
    let recordingUrl: string | undefined;

    const recordingPromise = startCallRecording(roomName)
      .then((res) => {
        if (res.started) {
          recordingEgressId = res.egressId;
          recordingUrl = res.recordingUrl;
        }
      })
      .catch((err) => {
        console.warn("[agent] Optional recording skipped:", err);
      });

    let maxDurationShutdownTimer: ReturnType<typeof setTimeout> | undefined;
    const maxDurationTimer = setTimeout(() => {
      void session.say(
        "Thank you for your time. Hamari team aapse jaldi connect karegi. Have a great day!",
        { allowInterruptions: false }
      );
      maxDurationShutdownTimer = setTimeout(() => ctx.shutdown("180s max duration reached"), 3000);
    }, MAX_CALL_DURATION_MS);

    ctx.addShutdownCallback(async () => {
      clearTimeout(maxDurationTimer);
      if (maxDurationShutdownTimer) clearTimeout(maxDurationShutdownTimer);
      await recordingPromise;
      if (recordingEgressId) {
        await stopCallRecording(recordingEgressId);
      }

      const durationSec = Math.max(1, Math.round((Date.now() - startedAtMs) / 1000));
      const billedMinutes = calculateBilledMinutes(durationSec);
      const summary = buildSummary(state, transcript.length);
      const dodoEventId = `call_${roomName}`;

      try {
        const call = await prisma.call.upsert({
          where: { roomName },
          update: {
            leadId: state.leadId,
            durationSec,
            billedMinutes,
            summary,
            transcript,
            recordingEgressId: recordingEgressId ?? null,
            recordingUrl: recordingUrl ?? null,
          },
          create: {
            leadId: state.leadId,
            roomName,
            direction: meta.mode === "sip" ? "OUTBOUND_SIP" : "WEB_DEMO",
            durationSec,
            billedMinutes,
            summary,
            transcript,
            recordingEgressId: recordingEgressId ?? null,
            recordingUrl: recordingUrl ?? null,
          },
        });

        const amountInr = Number((billedMinutes * meta.ratePerMinuteInr).toFixed(2));
        const dodoRes = await reportCallUsageToDodo({
          eventId: dodoEventId,
          customerId: meta.dodoCustomerId,
          minutes: billedMinutes,
          roomName,
          direction: call.direction,
        });

        await prisma.usageRecord.upsert({
          where: { callId: call.id },
          update: {
            minutes: billedMinutes,
            amountInr,
            reportedToDodo: dodoRes.reported,
          },
          create: {
            callId: call.id,
            dodoEventId,
            customerId: meta.dodoCustomerId,
            minutes: billedMinutes,
            amountInr,
            reportedToDodo: dodoRes.reported,
          },
        });
      } catch (err) {
        console.error("[agent] Failed to save call/usage record:", err);
      }

      if (state.heat === "HOT" && meta.ownerAlertEmail) {
        try {
          await sendHotLeadAlertEmail({
            to: meta.ownerAlertEmail,
            leadName: meta.leadName,
            phone: meta.leadPhone,
            bhk: state.bhk,
            budget: state.budget,
            visitSlot: state.visitSlot,
            score: state.score,
            summary,
          });
        } catch (err) {
          console.warn("[agent] Hot lead alert email failed:", err);
        }
      }
    });

    await session.start({
      agent,
      room: ctx.room,
    });

    await session.generateReply({
      instructions: `Greet ${meta.leadName} warmly in natural Hinglish. Say you are ${meta.agentName} calling from ${meta.companyName} about ${meta.projectName}, mention briefly that the call is recorded for quality, and ask if they are looking for 2 BHK, 3 BHK, or a plot.`,
    });
  },
});

cli.runApp(
  new ServerOptions({
    agent: fileURLToPath(import.meta.url),
    agentName: "orbitai-hinglish-qualifier",
  })
);
