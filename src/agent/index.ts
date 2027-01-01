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
import {
  loadCallRuntimeConfig,
  type ResolvedWorkspaceKeys,
} from "../lib/config/runtime-config";
import { prisma } from "../lib/db/prisma";
import { calculateBilledMinutes } from "../lib/domain/time-guard";
import { sendHotLeadAlertEmail } from "../lib/email/resend";
import { sendTelegramAlert } from "../lib/notifications/telegram";
import { decryptSecret } from "../lib/security/crypto";
import { startCallRecording, stopCallRecording } from "../lib/voice/recording";
import {
  buildHinglishPrompt,
  buildProjectPrompt,
  isScopedDispatchMetadata,
  type CallMetadata,
} from "./prompt";
import { createAgentTools, createScopedAgentTools, type SessionState } from "./tools";

const DEFAULT_MAX_CALL_DURATION_MS = 180_000;

/**
 * Multi-provider + multi-key LLM failover chain:
 * custom_llm -> openai (primary -> secondary) -> sarvam-105b (primary -> secondary)
 */
function createFailoverLlm(keys?: ResolvedWorkspaceKeys): llm.LLM {
  const providers: llm.LLM[] = [];
  const configuredModel = process.env.LLM_MODEL?.trim();
  const envBaseUrl = process.env.LLM_BASE_URL?.trim();

  const customBaseUrl = keys?.customLlm.baseUrl || envBaseUrl;
  const customKey = keys?.customLlm.primary;
  if (customBaseUrl && customKey) {
    providers.push(
      new openai.LLM({
        model: keys?.customLlm.model || configuredModel || "sarvam-105b",
        apiKey: customKey,
        baseURL: customBaseUrl,
        temperature: 0.3,
      })
    );
  }

  const openAiKeys = [
    keys?.openai.primary || process.env.OPENAI_API_KEY?.trim(),
    keys?.openai.secondary,
  ].filter((k): k is string => Boolean(k));

  for (const key of new Set(openAiKeys)) {
    providers.push(
      new openai.LLM({
        model: keys?.openai.model || configuredModel || "gpt-4o-mini",
        apiKey: key,
        baseURL: keys?.openai.baseUrl,
        temperature: 0.3,
      })
    );
  }

  const sarvamKeys = [
    keys?.sarvam.primary || process.env.SARVAM_API_KEY?.trim(),
    keys?.sarvam.secondary,
  ].filter((k): k is string => Boolean(k));

  for (const key of new Set(sarvamKeys)) {
    if (customBaseUrl === "https://api.sarvam.ai/v1" && key === customKey) continue;
    providers.push(
      new openai.LLM({
        model: "sarvam-105b",
        apiKey: key,
        baseURL: "https://api.sarvam.ai/v1",
        temperature: 0.3,
      })
    );
  }

  if (providers.length === 0) {
    return new openai.LLM({
      model: configuredModel || "sarvam-105b",
      apiKey: process.env.SARVAM_API_KEY?.trim(),
      baseURL: "https://api.sarvam.ai/v1",
      temperature: 0.3,
    });
  }

  if (providers.length === 1) return providers[0];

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
    state.humanCallbackRequested ? "Human callback requested" : null,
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
    const roomName = ctx.room.name || `room-${startedAtMs}`;
    const rawMeta = ctx.job.metadata ? JSON.parse(ctx.job.metadata) : {};
    const vad = ctx.proc.userData.vad as silero.VAD;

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

    const transcript: Array<{ role: string; text: string; timestamp: string }> = [];

    // ---------------------------------------------------------
    // Branch A: New 3-Layer Multi-Project Mode (ID-only metadata)
    // ---------------------------------------------------------
    if (isScopedDispatchMetadata(rawMeta)) {
      const runtime = await loadCallRuntimeConfig({
        workspaceId: rawMeta.workspaceId,
        projectId: rawMeta.projectId,
        adFormMappingId: rawMeta.adFormMappingId,
        enquiryId: rawMeta.enquiryId,
      });

      if (runtime.workspace.isDialingPaused && rawMeta.mode === "sip") {
        ctx.shutdown("Workspace dialing paused by kill switch");
        return;
      }

      const state: SessionState = {
        enquiryId: runtime.enquiry.id,
        bhk: runtime.enquiry.bhk ?? undefined,
        budget: runtime.enquiry.budget ?? undefined,
        purpose:
          runtime.enquiry.purpose === "self_use" ||
          runtime.enquiry.purpose === "investment" ||
          runtime.enquiry.purpose === "unknown"
            ? runtime.enquiry.purpose
            : undefined,
        visitSlot: runtime.enquiry.visitSlot ?? undefined,
        status:
          runtime.enquiry.status === "QUALIFIED" ||
          runtime.enquiry.status === "VISIT_BOOKED" ||
          runtime.enquiry.status === "NOT_INTERESTED"
            ? runtime.enquiry.status
            : "NEW",
        score: runtime.enquiry.score || 10,
        heat:
          runtime.enquiry.heat === "HOT" || runtime.enquiry.heat === "WARM"
            ? runtime.enquiry.heat
            : "COLD",
        brochureSent: runtime.enquiry.brochureSent,
      };

      const sarvamApiKey = runtime.keys.sarvam.primary || process.env.SARVAM_API_KEY?.trim();
      const sttPrompt = `${runtime.project.name}, ${runtime.project.location}, ${runtime.project.bhkConfigs.join(", ")}, RERA, Lakh, Crore`;

      const agent = new voice.Agent({
        instructions: buildProjectPrompt({
          agentName: runtime.effectiveAgentName,
          workspaceName: runtime.workspace.name,
          leadName: runtime.contact.name,
          language: runtime.effectiveLanguage,
          openingHook: runtime.openingHook,
          project: runtime.project,
        }),
        tools: createScopedAgentTools({
          runtime,
          roomName,
          state,
          publishUpdate,
          hangupFn: (reason) => ctx.shutdown(`Agent ended call: ${reason}`),
        }),
      });

      const session = new voice.AgentSession({
        vad,
        stt: new sarvam.STT({
          apiKey: sarvamApiKey,
          model: "saaras:v3",
          languageCode: runtime.effectiveLanguageCode,
          mode: runtime.effectiveLanguage === "english" ? "transcribe" : "codemix",
          prompt: sttPrompt,
        }),
        llm: createFailoverLlm(runtime.keys),
        tts: new sarvam.TTS({
          apiKey: sarvamApiKey,
          model: "bulbul:v3",
          speaker: runtime.effectiveVoiceId,
          targetLanguageCode: runtime.effectiveLanguageCode,
          pace: 1.02,
          dictId: runtime.project.pronunciationDictId ?? undefined,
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
          void publishUpdate({ type: "transcript", role: line.role, text: line.text });
        }
      });

      let recordingEgressId: string | undefined;
      let recordingUrl: string | undefined;
      const recordingPromise = startCallRecording(roomName)
        .then((res) => {
          if (res.started) {
            recordingEgressId = res.egressId;
            recordingUrl = res.recordingUrl;
          }
        })
        .catch((err) => console.warn("[agent] Optional recording skipped:", err));

      const maxDurationMs = Math.max(
        60_000,
        Math.min(600_000, runtime.workspace.maxCallDurationSec * 1000)
      );
      let maxDurationShutdownTimer: ReturnType<typeof setTimeout> | undefined;
      const maxDurationTimer = setTimeout(() => {
        void session.say(
          "Thank you for your time. Hamari team aapse jaldi connect karegi. Have a great day!",
          { allowInterruptions: false }
        );
        maxDurationShutdownTimer = setTimeout(
          () => ctx.shutdown("Max call duration reached"),
          3000
        );
      }, maxDurationMs);

      ctx.addShutdownCallback(async () => {
        clearTimeout(maxDurationTimer);
        if (maxDurationShutdownTimer) clearTimeout(maxDurationShutdownTimer);
        await recordingPromise;
        if (recordingEgressId) await stopCallRecording(recordingEgressId);

        const durationSec = Math.max(1, Math.round((Date.now() - startedAtMs) / 1000));
        const billedMinutes = calculateBilledMinutes(durationSec);
        const summary = buildSummary(state, transcript.length);
        const usageEventId = `call_${roomName}`;

        try {
          const call = await prisma.call.upsert({
            where: { roomName },
            update: {
              enquiryId: runtime.enquiry.id,
              durationSec,
              billedMinutes,
              summary,
              transcript,
              recordingEgressId: recordingEgressId ?? null,
              recordingUrl: recordingUrl ?? null,
            },
            create: {
              enquiryId: runtime.enquiry.id,
              roomName,
              direction: rawMeta.mode === "sip" ? "OUTBOUND_SIP" : "WEB_DEMO",
              durationSec,
              billedMinutes,
              summary,
              transcript,
              recordingEgressId: recordingEgressId ?? null,
              recordingUrl: recordingUrl ?? null,
            },
          });

          // Attach any ToolCallLog rows created during this room to the saved Call ID
          await prisma.toolCallLog
            .updateMany({
              where: { roomName, callId: null },
              data: { callId: call.id },
            })
            .catch(() => null);

          const amountInr = Number(
            (billedMinutes * runtime.workspace.ratePerMinuteInr).toFixed(2)
          );
          await prisma.usageRecord.upsert({
            where: { callId: call.id },
            update: { minutes: billedMinutes, amountInr },
            create: {
              callId: call.id,
              usageEventId,
              minutes: billedMinutes,
              amountInr,
            },
          });
        } catch (err) {
          console.error("[agent] Failed to save call/usage record:", err);
        }

        if (state.heat === "HOT") {
          if (runtime.alertEmail) {
            await sendHotLeadAlertEmail({
              to: runtime.alertEmail,
              leadName: runtime.contact.name,
              phone: runtime.contact.phoneE164,
              projectName: runtime.project.name,
              bhk: state.bhk,
              budget: state.budget,
              visitSlot: state.visitSlot,
              score: state.score,
              summary,
              apiKey: runtime.keys.resend.primary,
            }).catch((err) => console.warn("[agent] Hot lead email failed:", err));
          }

          await sendTelegramAlert(
            `HOT LEAD (${state.score}/100)\nProject: ${runtime.project.name}\nBuyer: ${runtime.contact.name} (${runtime.contact.phoneE164})\n${summary}`,
            {
              botToken: runtime.keys.telegram.primary,
              chatId: runtime.alertTelegramChatId,
            }
          );
        }
      });

      await session.start({ agent, room: ctx.room });
      await session.generateReply({
        instructions: `Greet ${runtime.contact.name} warmly as ${runtime.effectiveAgentName} from ${runtime.workspace.name}. Naturally mention: "${runtime.openingHook}", state briefly that this call is recorded for quality, and ask what configuration or location they are looking for.`,
      });
      return;
    }

    // ---------------------------------------------------------
    // Branch B: Legacy single-company compatibility path
    // ---------------------------------------------------------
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
      waToken: null,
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
      llm: createFailoverLlm(),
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
    }, DEFAULT_MAX_CALL_DURATION_MS);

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
      const usageEventId = `call_${roomName}`;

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
        await prisma.usageRecord.upsert({
          where: { callId: call.id },
          update: { minutes: billedMinutes, amountInr },
          create: {
            callId: call.id,
            usageEventId,
            minutes: billedMinutes,
            amountInr,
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
            projectName: meta.projectName,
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

    await session.start({ agent, room: ctx.room });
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
