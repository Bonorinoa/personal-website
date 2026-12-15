/** The one "today / 2d ago" wording for Portfolio cards. Takes an ISO date or epoch milliseconds. */
export function relTime(when: string | number, now: number = Date.now()): string {
  const t = typeof when === 'number' ? when : new Date(when).getTime();
  if (!when || Number.isNaN(t)) return '';
  const days = Math.max(0, Math.floor((now - t) / 86_400_000));
  if (days < 1) return 'today';
  if (days < 7) return `${days}d ago`;
  const w = Math.round(days / 7);
  if (w < 8) return `${w}w ago`;
  const m = Math.round(days / 30);
  if (m < 12) return `${m}mo ago`;
  return `${Math.round(days / 365)}y ago`;
}
