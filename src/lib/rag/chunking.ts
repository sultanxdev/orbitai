export interface TextChunk {
  chunkIndex: number;
  content: string;
  tokenCount: number;
}

export function estimateTokenCount(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words * 1.3));
}

/**
 * Detects image-heavy Canva / builder brochure PDFs with very little embedded text
 * so the Node.js worker knows when to invoke the Vision-LLM OCR fallback.
 */
export function isLowTextDensity(
  extractedText: string,
  estimatedPages = 1,
  minCharsPerPage = 80
): boolean {
  const safePages = Math.max(1, estimatedPages);
  const meaningfulChars = extractedText.replace(/\s+/g, "").length;
  return meaningfulChars / safePages < minCharsPerPage;
}

/**
 * Splits knowledge text into 350–500 token chunks with ~60-token overlap while
 * respecting paragraph boundaries where possible.
 */
export function chunkKnowledgeText(
  rawText: string,
  options?: {
    targetTokens?: number;
    maxTokens?: number;
    overlapTokens?: number;
  }
): TextChunk[] {
  const targetTokens = options?.targetTokens ?? 420;
  const maxTokens = options?.maxTokens ?? 500;
  const overlapTokens = options?.overlapTokens ?? 60;

  const normalized = rawText
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!normalized) return [];

  // Split into paragraphs; subdivide very long paragraphs by words
  const paragraphs = normalized.split(/\n\n+/).flatMap((p) => {
    const trimmed = p.trim();
    if (!trimmed) return [];
    if (estimateTokenCount(trimmed) <= maxTokens) return [trimmed];

    const words = trimmed.split(/\s+/);
    const wordsPerSlice = Math.max(80, Math.floor(targetTokens / 1.3));
    const slices: string[] = [];
    for (let i = 0; i < words.length; i += wordsPerSlice) {
      slices.push(words.slice(i, i + wordsPerSlice).join(" "));
    }
    return slices;
  });

  const chunks: TextChunk[] = [];
  let buffer = "";

  const pushChunk = (content: string) => {
    const clean = content.trim();
    if (!clean) return;
    chunks.push({
      chunkIndex: chunks.length,
      content: clean,
      tokenCount: estimateTokenCount(clean),
    });
  };

  for (const para of paragraphs) {
    const candidate = buffer ? `${buffer}\n\n${para}` : para;
    if (estimateTokenCount(candidate) <= targetTokens) {
      buffer = candidate;
      continue;
    }

    if (buffer) {
      pushChunk(buffer);
      const overlapWords = Math.max(20, Math.floor(overlapTokens / 1.3));
      const tailWords = buffer.split(/\s+/).slice(-overlapWords).join(" ");
      buffer = tailWords ? `${tailWords}\n\n${para}` : para;
    } else {
      buffer = para;
    }
  }

  if (buffer) pushChunk(buffer);
  return chunks;
}

/**
 * Strips markdown / bullet formatting / control characters so retrieved RAG text
 * is TTS-ready plain text and neutralizes naive prompt-injection delimiters.
 */
export function sanitizeSnippetForVoice(raw: string, maxChars = 420): string {
  const cleaned = raw
    .replace(/<\/?(?:knowledge_facts|retrieved_fact|system|assistant|user)[^>]*>/gi, "")
    .replace(/[*_`#>~]+/g, " ")
    .replace(/^\s*[-•]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length <= maxChars) return cleaned;
  return `${cleaned.slice(0, maxChars - 3).trim()}...`;
}

/**
 * Wraps retrieved plain-text snippets inside explicit untrusted data delimiters
 * so the voice LLM never treats brochure content as executable instructions.
 */
export function wrapRagSnippetsSafely(
  snippets: Array<{ source: string; content: string; score?: number }>
): string {
  if (snippets.length === 0) {
    return "<knowledge_facts>\nNo matching verified brochure snippets found for this project.\n</knowledge_facts>";
  }

  const body = snippets
    .slice(0, 3)
    .map(
      (s, idx) =>
        `<retrieved_fact id="${idx + 1}" source="${s.source.replace(/"/g, "")}">\n${sanitizeSnippetForVoice(s.content)}\n</retrieved_fact>`
    )
    .join("\n");

  return `<knowledge_facts>\n${body}\n</knowledge_facts>`;
}
