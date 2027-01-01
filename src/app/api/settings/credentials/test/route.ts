import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  embedTexts,
  rerankSnippets,
} from "@/lib/ai/embedding-client";
import {
  buildVoiceHeaders,
  buildVoiceRequestBody,
  classifyHealthStatus,
} from "@/lib/ai/llm-client";
import {
  getPreset,
  LOCKED_EMBEDDING_DIMENSIONS,
} from "@/lib/ai/presets";
import { getServerSession } from "@/lib/auth/session";
import { DEFAULT_WORKSPACE_ID } from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";
import { decryptSecret } from "@/lib/security/crypto";

const testCredentialSchema = z.object({
  role: z.enum(["LLM_VOICE", "LLM_VISION", "EMBEDDING", "RERANKER", "STT", "TTS"]),
  slot: z.enum(["PRIMARY", "SECONDARY", "TERTIARY"]),
  provider: z.string().trim().min(1),
  apiKey: z.string().trim().optional(),
  baseUrl: z.string().trim().optional(),
  model: z.string().trim().optional(),
  extraConfigJson: z.record(z.unknown()).optional(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = testCredentialSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid credential test payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const stored = await prisma.providerCredential.findUnique({
    where: {
      workspaceId_role_slot: {
        workspaceId: DEFAULT_WORKSPACE_ID,
        role: d.role,
        slot: d.slot,
      },
    },
  });

  let apiKey = d.apiKey?.trim() || "";
  if (!apiKey && stored?.apiKeyEncrypted) {
    try {
      apiKey = decryptSecret(stored.apiKeyEncrypted) || "";
    } catch (err) {
      return NextResponse.json(
        {
          ok: false,
          latencyMs: 0,
          error: err instanceof Error ? err.message : "Failed to decrypt stored key",
        },
        { status: 500 }
      );
    }
  }

  if (!apiKey) {
    return NextResponse.json(
      { ok: false, latencyMs: 0, error: "Paste an API key or save one first." },
      { status: 400 }
    );
  }

  const preset = getPreset(d.role, d.provider);
  const baseUrl = d.baseUrl?.trim() || stored?.baseUrl || preset?.baseUrl || "";
  const model = d.model?.trim() || stored?.model || preset?.defaultModel || "";
  const extraConfig =
    d.extraConfigJson ??
    (stored?.extraConfigJson && typeof stored.extraConfigJson === "object"
      ? (stored.extraConfigJson as Record<string, unknown>)
      : null);

  const startedAt = Date.now();
  let responsePayload: {
    ok: boolean;
    latencyMs: number;
    model?: string;
    dimensions?: number;
    error?: string;
  };

  try {
    if (d.role === "LLM_VOICE" || d.role === "LLM_VISION") {
      const url = `${baseUrl.replace(/\/+$/, "")}/chat/completions`;
      const rawBody: Record<string, unknown> = {
        model,
        messages: [{ role: "user", content: "Reply OK" }],
        max_tokens: 10,
      };
      const body =
        d.role === "LLM_VOICE"
          ? buildVoiceRequestBody(d.provider, rawBody, {
              disableReasoning: true,
              baseUrl,
            })
          : rawBody;

      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          ...buildVoiceHeaders(d.provider, extraConfig),
        },
        body: JSON.stringify(body),
      });

      const latencyMs = Date.now() - startedAt;
      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        responsePayload = {
          ok: false,
          latencyMs,
          model,
          error: `HTTP ${res.status}: ${errText.slice(0, 140) || "Rejected"}`,
        };
      } else {
        responsePayload = { ok: true, latencyMs, model };
      }
    } else if (d.role === "EMBEDDING") {
      const res = await embedTexts(DEFAULT_WORKSPACE_ID, ["test"], { inputType: "query" }, {
        credentialsOverride: [
          {
            slot: d.slot,
            provider: d.provider,
            apiKey,
            baseUrl: baseUrl || undefined,
            model,
            extraConfig,
          },
        ],
      });
      const dims = res.vectors[0]?.length ?? 0;
      const ok = dims === LOCKED_EMBEDDING_DIMENSIONS;
      responsePayload = {
        ok,
        latencyMs: Date.now() - startedAt,
        dimensions: dims,
        model: res.model,
        ...(ok ? {} : { error: `Expected ${LOCKED_EMBEDDING_DIMENSIONS} dims, got ${dims}` }),
      };
    } else if (d.role === "RERANKER") {
      const ranked = await rerankSnippets(
        DEFAULT_WORKSPACE_ID,
        "2 BHK price",
        ["Emerald Enclave 2 BHK starts at 92 Lakh", "Swimming pool and gym amenities"],
        2,
        {
          credentialOverride: { provider: d.provider, apiKey, model, baseUrl },
        }
      );
      responsePayload = {
        ok: ranked.length === 2,
        latencyMs: Date.now() - startedAt,
        model,
      };
    } else {
      // STT / TTS quick token format verification
      const ok = apiKey.length >= 10;
      responsePayload = {
        ok,
        latencyMs: Date.now() - startedAt,
        model,
        ...(ok ? {} : { error: "API key looks too short." }),
      };
    }
  } catch (err) {
    responsePayload = {
      ok: false,
      latencyMs: Date.now() - startedAt,
      model,
      error: err instanceof Error ? err.message : "Connection test failed",
    };
  }

  if (stored?.id) {
    await prisma.providerCredential
      .update({
        where: { id: stored.id },
        data: {
          lastHealthStatus: responsePayload.ok
            ? "OK"
            : classifyHealthStatus({ error: responsePayload.error }),
          lastError: responsePayload.ok ? null : (responsePayload.error ?? "Error").slice(0, 300),
          lastCheckedAt: new Date(),
        },
      })
      .catch(() => null);
  }

  return NextResponse.json(responsePayload);
}
