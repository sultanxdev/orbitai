import { logger } from "@/lib/observability/logger";

export interface TelegramAlertOptions {
  chatId?: string | null;
  botToken?: string | null;
  parseMode?: "HTML" | "MarkdownV2";
  fetchImpl?: typeof fetch;
}

export async function sendTelegramAlert(
  message: string,
  options: TelegramAlertOptions = {}
): Promise<{ sent: boolean; skipped?: boolean; reason?: string }> {
  const token = options.botToken?.trim() || process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId =
    options.chatId?.trim() || process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();

  if (!token || !chatId) {
    logger.debug("Telegram alert skipped: credentials not configured");
    return { sent: false, skipped: true, reason: "Telegram credentials not configured" };
  }

  try {
    const doFetch = options.fetchImpl ?? fetch;
    const res = await doFetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        ...(options.parseMode ? { parse_mode: options.parseMode } : {}),
        disable_web_page_preview: true,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      logger.warn("Telegram alert failed", { status: res.status, detail: errText.slice(0, 200) });
      return { sent: false, reason: `Telegram HTTP ${res.status}` };
    }

    return { sent: true };
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Network error";
    logger.warn("Telegram alert network error", { reason });
    return { sent: false, reason };
  }
}
