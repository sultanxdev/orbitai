export interface SttResult {
  transcript: string;
  confidence: number;
  language: "en-IN" | "hi-IN" | "hinglish";
}

export interface TtsSynthesisResult {
  audioFormat: "pcm16";
  characterCount: number;
  cancelledByBargeIn: boolean;
}

export interface SpeechProviderAdapter {
  readonly providerName: string;
  transcribeSegment(audioChunk: Uint8Array, languageHint?: string): Promise<SttResult>;
  synthesizeSpeech(text: string, signal?: AbortSignal): Promise<TtsSynthesisResult>;
}

/**
 * Adapter boundary for Sarvam Saaras STT + Bulbul TTS.
 * Keeps LiveKit Agents JS and business workflow decoupled from vendor SDK specifics.
 */
export class SarvamSpeechAdapter implements SpeechProviderAdapter {
  readonly providerName = "sarvam";

  constructor(private readonly apiKey: string | undefined) {}

  async transcribeSegment(audioChunk: Uint8Array): Promise<SttResult> {
    if (!this.apiKey) {
      throw new Error("SARVAM_API_KEY is not configured for live STT calls");
    }
    if (audioChunk.byteLength === 0) {
      return { transcript: "", confidence: 0, language: "en-IN" };
    }
    throw new Error("Live Sarvam STT transport requires configured endpoint spike");
  }

  async synthesizeSpeech(text: string, signal?: AbortSignal): Promise<TtsSynthesisResult> {
    if (signal?.aborted) {
      return { audioFormat: "pcm16", characterCount: 0, cancelledByBargeIn: true };
    }
    if (!this.apiKey) {
      throw new Error("SARVAM_API_KEY is not configured for live TTS playback");
    }
    return {
      audioFormat: "pcm16",
      characterCount: text.length,
      cancelledByBargeIn: false
    };
  }
}
