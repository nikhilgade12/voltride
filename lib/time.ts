const TZ = 'Asia/Kolkata';

/** "9:00 am" in India time. */
export function fmtTime(iso: string | Date): string {
  return new Date(iso).toLocaleTimeString('en-IN', { timeZone: TZ, hour: 'numeric', minute: '2-digit' });
}

/** "Thu 11 Dec" in India time. */
export function fmtDay(iso: string | Date): string {
  return new Date(iso).toLocaleDateString('en-IN', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
}

/** "2026-12-11" for the India-time calendar day of a moment. */
export function istDateKey(iso: string | Date): string {
  return new Date(iso).toLocaleDateString('en-CA', { timeZone: TZ });
}

/** The moment for a date and "HH:MM" given in India time. */
export function istMoment(date: string, time: string): Date {
  return new Date(`${date}T${time.padStart(5, '0')}:00+05:30`);
}

export function addDays(date: string, n: number): string {
  const d = new Date(`${date}T12:00:00+05:30`);
  d.setUTCDate(d.getUTCDate() + n);
  return istDateKey(d);
}

export function todayKey(): string {
  return istDateKey(new Date());
}

export function dayLabel(date: string): string {
  const t = todayKey();
  if (date === t) return 'Today';
  if (date === addDays(t, 1)) return 'Tomorrow';
  return fmtDay(`${date}T12:00:00+05:30`);
}

export function minutesUntil(iso: string): number {
  return Math.round((new Date(iso).getTime() - Date.now()) / 60000);
}
