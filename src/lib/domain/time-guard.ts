const IST_START_MINUTES = 9 * 60; // 09:00 IST
const IST_END_MINUTES = 20 * 60 + 45; // 20:45 IST (8:45 PM)
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function getIstClock(now: Date = new Date()): {
  hour: number;
  minute: number;
  totalMinutes: number;
  formatted: string;
} {
  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const rawHour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");

  return {
    hour,
    minute,
    totalMinutes: hour * 60 + minute,
    formatted: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")} IST`,
  };
}

export function isWithinIstCallingWindow(now: Date = new Date()): boolean {
  const { totalMinutes } = getIstClock(now);
  return totalMinutes >= IST_START_MINUTES && totalMinutes < IST_END_MINUTES;
}

const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

export function getNextIstWindowStart(now: Date = new Date()): Date {
  if (isWithinIstCallingWindow(now)) {
    return new Date(now.getTime());
  }

  // Shift into IST clock space (India has no DST; fixed UTC+05:30).
  const istNow = new Date(now.getTime() + IST_OFFSET_MS);
  const year = istNow.getUTCFullYear();
  const month = istNow.getUTCMonth();
  const day = istNow.getUTCDate();
  const totalMinutes = istNow.getUTCHours() * 60 + istNow.getUTCMinutes();

  const targetDay = totalMinutes >= IST_END_MINUTES ? day + 1 : day;
  const targetIstUtcMs = Date.UTC(year, month, targetDay, 9, 0, 0, 0);
  return new Date(targetIstUtcMs - IST_OFFSET_MS);
}

export function isLeadWithinSevenDays(createdAt: Date, now: Date = new Date()): boolean {
  const ageMs = now.getTime() - createdAt.getTime();
  return ageMs >= 0 && ageMs <= SEVEN_DAYS_MS;
}

export function normalizeIndianPhone(rawPhone: string): string | null {
  const digits = rawPhone.replace(/[^\d]/g, "");
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith("91") && /^91[6-9]\d{9}$/.test(digits)) {
    return `+${digits}`;
  }
  if (digits.length === 11 && digits.startsWith("0") && /^0[6-9]\d{9}$/.test(digits)) {
    return `+91${digits.slice(1)}`;
  }
  return null;
}

export function calculateBilledMinutes(durationSec: number): number {
  if (durationSec <= 0) return 0;
  // Round up to nearest 30-second (0.5 min) pulse
  return Math.ceil(durationSec / 30) * 0.5;
}
