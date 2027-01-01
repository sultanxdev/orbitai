export type AiRole =
  | "LLM_VOICE"
  | "LLM_VISION"
  | "EMBEDDING"
  | "RERANKER"
  | "STT"
  | "TTS";

export type AiSlot = "PRIMARY" | "SECONDARY" | "TERTIARY";

export const AI_SLOTS: readonly AiSlot[] = ["PRIMARY", "SECONDARY", "TERTIARY"] as const;

export const LOCKED_EMBEDDING_DIMENSIONS = 1024;

export interface ProviderPreset {
  id: string;
  label: string;
  baseUrl: string;
  defaultModel: string;
  recommendedModels: string[];
  reasoningOffMode?: "reasoning_effort_none" | "openrouter_reasoning_object";
  defaultHeaders?: Record<string, string>;
  requiresAccountId?: boolean;
  notes?: string;
}

export const VOICE_LLM_PRESETS: Record<string, ProviderPreset> = {
  google_ai_studio: {
    id: "google_ai_studio",
    label: "Google AI Studio",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/",
    defaultModel: "gemini-3.5-flash-lite",
    recommendedModels: ["gemini-3.5-flash-lite", "gemma-4-26b-a4b-it"],
    reasoningOffMode: "reasoning_effort_none",
    notes: "Best live Hinglish free tier; gemma-4-26b-a4b-it supports high RPD.",
  },
  openrouter: {
    id: "openrouter",
    label: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    defaultModel: "google/gemma-4-26b-a4b-it:free",
    recommendedModels: ["google/gemma-4-26b-a4b-it:free"],
    reasoningOffMode: "openrouter_reasoning_object",
    defaultHeaders: {
      "HTTP-Referer": "https://orbitai.sultanx.dev",
      "X-Title": "OrbitAI",
    },
    notes: "Free tier ready; explicitly sends reasoning: { enabled: false }.",
  },
  groq: {
    id: "groq",
    label: "Groq Cloud",
    baseUrl: "https://api.groq.com/openai/v1",
    defaultModel: "qwen/qwen3.8-27b",
    recommendedModels: ["qwen/qwen3.8-27b", "openai/gpt-oss-20b"],
    reasoningOffMode: "reasoning_effort_none",
    notes: "Ultra-low latency inference.",
  },
  sarvam: {
    id: "sarvam",
    label: "Sarvam AI",
    baseUrl: "https://api.sarvam.ai/v1",
    defaultModel: "sarvam-105b",
    recommendedModels: ["sarvam-105b"],
    reasoningOffMode: "reasoning_effort_none",
    notes: "India-hosted Hinglish backup.",
  },
  openai_compatible: {
    id: "openai_compatible",
    label: "OpenAI-Compatible (Custom / Ollama / vLLM)",
    baseUrl: "https://api.openai.com/v1",
    defaultModel: "gpt-4o-mini",
    recommendedModels: ["gpt-4o-mini", "gpt-4.1-mini"],
    reasoningOffMode: "reasoning_effort_none",
    notes: "Use custom Base URL for OpenAI, Ollama, vLLM, or paid zero-retention endpoints.",
  },
};

export const VISION_LLM_PRESETS: Record<string, ProviderPreset> = {
  google_ai_studio: {
    id: "google_ai_studio",
    label: "Google AI Studio",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/",
    defaultModel: "gemma-4-31b-it",
    recommendedModels: ["gemma-4-31b-it"],
  },
  openrouter: {
    id: "openrouter",
    label: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    defaultModel: "nvidia/nemotron-3.5-super-vl:free",
    recommendedModels: [
      "nvidia/nemotron-3.5-super-vl:free",
      "google/gemma-4-31b-it:free",
    ],
    defaultHeaders: {
      "HTTP-Referer": "https://orbitai.sultanx.dev",
      "X-Title": "OrbitAI",
    },
  },
  openai_compatible: {
    id: "openai_compatible",
    label: "OpenAI-Compatible Vision",
    baseUrl: "https://api.openai.com/v1",
    defaultModel: "gpt-4o-mini",
    recommendedModels: ["gpt-4o-mini"],
  },
};

export const EMBEDDING_PRESETS: Record<string, ProviderPreset> = {
  voyage: {
    id: "voyage",
    label: "Voyage AI (Default · 200M Free Tokens)",
    baseUrl: "https://api.voyageai.com/v1/embeddings",
    defaultModel: "voyage-4-lite",
    recommendedModels: ["voyage-4-lite", "voyage-4"],
    notes: "Native output_dimension: 1024 with document/query input_type.",
  },
  cloudflare_ai: {
    id: "cloudflare_ai",
    label: "Cloudflare Workers AI (@cf/baai/bge-m3)",
    baseUrl: "https://api.cloudflare.com/client/v4/accounts/{accountId}/ai/run/@cf/baai/bge-m3",
    defaultModel: "@cf/baai/bge-m3",
    recommendedModels: ["@cf/baai/bge-m3"],
    requiresAccountId: true,
    notes: "Native 1024 dims; requires Cloudflare Account ID.",
  },
  google_ai_studio: {
    id: "google_ai_studio",
    label: "Google AI Studio (gemini-embedding-2)",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/models/",
    defaultModel: "gemini-embedding-2",
    recommendedModels: ["gemini-embedding-2", "text-embedding-004"],
    notes: "Matryoshka truncated to 1024 dims + L2 normalized.",
  },
  openai_compatible: {
    id: "openai_compatible",
    label: "OpenAI-Compatible / Ollama Embeddings",
    baseUrl: "https://api.openai.com/v1/embeddings",
    defaultModel: "text-embedding-3-small",
    recommendedModels: ["text-embedding-3-small", "bge-m3", "Harrier-OSS-v1-0.6B"],
    notes: "Requests dimensions: 1024 and asserts response width === 1024.",
  },
};

export const RERANKER_PRESETS: Record<string, ProviderPreset> = {
  voyage: {
    id: "voyage",
    label: "Voyage AI Reranker (200M Free Tokens)",
    baseUrl: "https://api.voyageai.com/v1/rerank",
    defaultModel: "rerank-3-lite",
    recommendedModels: ["rerank-3-lite", "rerank-2.5"],
    notes: "Reranks top-10 hybrid pgvector hits down to top-3 voice snippets.",
  },
};

export const STT_TTS_PRESETS: Record<string, ProviderPreset> = {
  sarvam: {
    id: "sarvam",
    label: "Sarvam AI (Hinglish STT / TTS)",
    baseUrl: "https://api.sarvam.ai/v1",
    defaultModel: "saaras:v3",
    recommendedModels: ["saaras:v3", "bulbul:v3"],
  },
};

export function getPresetMapForRole(role: AiRole): Record<string, ProviderPreset> {
  switch (role) {
    case "LLM_VOICE":
      return VOICE_LLM_PRESETS;
    case "LLM_VISION":
      return VISION_LLM_PRESETS;
    case "EMBEDDING":
      return EMBEDDING_PRESETS;
    case "RERANKER":
      return RERANKER_PRESETS;
    case "STT":
    case "TTS":
      return STT_TTS_PRESETS;
  }
}

export function getPreset(role: AiRole, provider: string): ProviderPreset | undefined {
  return getPresetMapForRole(role)[provider];
}
