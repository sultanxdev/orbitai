export async function sendTelegramAlert(params: {
  text: string;
  chatId?: string | null;
  botToken?: string | null;
}): Promise<{ sent: boolean; skipped?: boolean; reason?: string }> {
  const token = params.botToken?.trim() || process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = params.chatId?.trim() || process.env.TELEGRAM_OWNER_CHAT_ID?.trim();

  if (!token || !chatId) {
    return { sent: false, skipped: true, reason: "Telegram credentials not configured" };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: params.text,
        disable_web_page_preview: true,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.warn("[telegram] Alert failed:", res.status, errText);
      return { sent: false, reason: `Telegram HTTP ${res.status}` };
    }

    return { sent: true };
  } catch (err) {
    console.warn("[telegram] Network error:", err);
    return { sent: false, reason: err instanceof Error ? err.message : "Network error" };
  }
}
