export interface SttResult {
  transcript: string;
  confidence: number;
  language: "en-IN" | "hi-IN" | "hinglish";
  latencyMs: number;
  providerRequestId?: string;
}

export interface TtsSynthesisResult {
  audioFormat: "pcm16";
  audioBase64: string;
  characterCount: number;
  cancelledByBargeIn: boolean;
  latencyMs: number;
  providerRequestId?: string;
}

export interface LlmTurnInput {
  systemPrompt: string;
  userMessage: string;
  temperature?: number;
}

export interface LlmTurnResult {
  text: string;
  latencyMs: number;
  promptTokens: number;
  completionTokens: number;
}

export interface StageLatencySnapshot {
  callId: string;
  turnIndex: number;
  sttMs: number;
  llmMs: number;
  toolMs: number;
  ttsMs: number;
  totalEotToFirstAudioMs: number;
  withinTarget2500Ms: boolean;
}

export interface SpeechProviderAdapter {
  readonly providerName: string;
  transcribeSegment(audioChunk: Uint8Array, languageHint?: string): Promise<SttResult>;
  synthesizeSpeech(text: string, signal?: AbortSignal): Promise<TtsSynthesisResult>;
}

export interface SarvamAdapterOptions {
  apiKey: string | undefined;
  baseUrl?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

/**
 * Sarvam Saaras STT + Bulbul TTS + LLM adapter boundary.
 * Uses bounded timeouts, explicit AbortSignal barge-in cancellation, and injectable fetch for testing.
 */
export class SarvamSpeechAdapter implements SpeechProviderAdapter {
  readonly providerName = "sarvam";
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(private readonly options: SarvamAdapterOptions) {
    this.baseUrl = options.baseUrl ?? "https://api.sarvam.ai";
    this.timeoutMs = options.timeoutMs ?? 6000;
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  async transcribeSegment(
    audioChunk: Uint8Array,
    languageHint = "en-IN"
  ): Promise<SttResult> {
    const started = performance.now();
    if (!this.options.apiKey) {
      throw new Error("SARVAM_API_KEY is not configured for live STT calls");
    }
    if (audioChunk.byteLength === 0) {
      return {
        transcript: "",
        confidence: 0,
        language: "en-IN",
        latencyMs: Math.round(performance.now() - started)
      };
    }

    const form = new FormData();
    form.append("model", "saaras:v2");
    form.append("language_code", languageHint);
    form.append("file", new Blob([Buffer.from(audioChunk)], { type: "audio/wav" }), "segment.wav");

    const response = await this.fetchImpl(`${this.baseUrl}/speech-to-text`, {
      method: "POST",
      headers: {
        "api-subscription-key": this.options.apiKey
      },
      body: form,
      signal: AbortSignal.timeout(this.timeoutMs)
    });

    if (!response.ok) {
      throw new Error(`Sarvam STT failed with HTTP ${response.status}`);
    }

    const payload = (await response.json()) as {
      transcript?: string;
      language_code?: string;
      confidence?: number;
      request_id?: string;
    };

    const lang =
      payload.language_code === "hi-IN"
        ? "hi-IN"
        : payload.language_code === "hinglish"
          ? "hinglish"
          : "en-IN";

    return {
      transcript: payload.transcript ?? "",
      confidence: typeof payload.confidence === "number" ? payload.confidence : 0.9,
      language: lang,
      latencyMs: Math.round(performance.now() - started),
      providerRequestId: payload.request_id
    };
  }

  async synthesizeSpeech(text: string, signal?: AbortSignal): Promise<TtsSynthesisResult> {
    const started = performance.now();
    if (signal?.aborted) {
      return {
        audioFormat: "pcm16",
        audioBase64: "",
        characterCount: 0,
        cancelledByBargeIn: true,
        latencyMs: 0
      };
    }
    if (!this.options.apiKey) {
      throw new Error("SARVAM_API_KEY is not configured for live TTS playback");
    }

    const timeoutSignal = AbortSignal.timeout(this.timeoutMs);
    const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;

    try {
      const response = await this.fetchImpl(`${this.baseUrl}/text-to-speech`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-subscription-key": this.options.apiKey
        },
        body: JSON.stringify({
          inputs: [text],
          target_language_code: "en-IN",
          model: "bulbul:v2",
          speech_sample_rate: 16000
        }),
        signal: combinedSignal
      });

      if (!response.ok) {
        throw new Error(`Sarvam TTS failed with HTTP ${response.status}`);
      }

      const payload = (await response.json()) as {
        audios?: string[];
        request_id?: string;
      };

      return {
        audioFormat: "pcm16",
        audioBase64: payload.audios?.[0] ?? "",
        characterCount: text.length,
        cancelledByBargeIn: false,
        latencyMs: Math.round(performance.now() - started),
        providerRequestId: payload.request_id
      };
    } catch (error) {
      if (signal?.aborted) {
        return {
          audioFormat: "pcm16",
          audioBase64: "",
          characterCount: 0,
          cancelledByBargeIn: true,
          latencyMs: Math.round(performance.now() - started)
        };
      }
      throw error;
    }
  }

  async generateReply(input: LlmTurnInput): Promise<LlmTurnResult> {
    const started = performance.now();
    if (!this.options.apiKey) {
      throw new Error("SARVAM_API_KEY is not configured for LLM calls");
    }

    const response = await this.fetchImpl(`${this.baseUrl}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.options.apiKey}`
      },
      body: JSON.stringify({
        model: "sarvam-m",
        temperature: input.temperature ?? 0.2,
        messages: [
          { role: "system", content: input.systemPrompt },
          { role: "user", content: input.userMessage }
        ]
      }),
      signal: AbortSignal.timeout(this.timeoutMs)
    });

    if (!response.ok) {
      throw new Error(`Sarvam LLM failed with HTTP ${response.status}`);
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };

    return {
      text: payload.choices?.[0]?.message?.content ?? "",
      latencyMs: Math.round(performance.now() - started),
      promptTokens: payload.usage?.prompt_tokens ?? 0,
      completionTokens: payload.usage?.completion_tokens ?? 0
    };
  }
}

export function buildLatencySnapshot(params: {
  callId: string;
  turnIndex: number;
  sttMs: number;
  llmMs: number;
  toolMs: number;
  ttsMs: number;
}): StageLatencySnapshot {
  const total = params.sttMs + params.llmMs + params.toolMs + params.ttsMs;
  return {
    ...params,
    totalEotToFirstAudioMs: total,
    withinTarget2500Ms: total <= 2500
  };
}
