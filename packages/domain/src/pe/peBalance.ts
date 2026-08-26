export type PeCap = { maxPe: number };

export function applyPeDelta(balance: number, delta: number, cap?: PeCap): {
  ok: boolean;
  next: number;
  error?: string;
} {
  const next = balance + delta;
  if (next < 0) return { ok: false, next: balance, error: 'PE_INSUFFICIENT' };
  if (cap && next > cap.maxPe) return { ok: false, next: balance, error: 'PE_CAP_EXCEEDED' };
  return { ok: true, next };
}
