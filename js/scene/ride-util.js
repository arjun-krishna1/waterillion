// Ride view — small shared maths helpers (coverage integrals for crisp, box-filtered patterns).
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** Fraction of [a0, a1] covered by [b0, b1]. */
export function cov(a0, a1, b0, b1) { const lo = Math.max(a0, b0), hi = Math.min(a1, b1); return hi > lo ? (hi - lo) / (a1 - a0) : 0; }
/** Measure of {t ∈ [0, x] : (t mod P) ∈ [0, b]} for x ≥ 0. */
function pint(x, P, b) { const k = Math.floor(x / P), r = x - k * P; return k * b + Math.min(r, b); }
/** Fraction of [x0, x1] whose (t mod P) lies in [a, b] (a may be negative: wraps). */
export function pcov(x0, x1, P, a, b) {
  if (a !== 0) { x0 -= a; x1 -= a; b -= a; }
  if (x0 < 0) { const k = Math.ceil(-x0 / P) * P; x0 += k; x1 += k; }
  if (x1 - x0 < 1e-6) { const r = x0 % P; return r < b ? 1 : 0; }
  return (pint(x1, P, b) - pint(x0, P, b)) / (x1 - x0);
}
/** Station (bridge) distance in metres at ride progress p: far for most of the ride, then the arrival. */
export const zbOf = (p) => 28 + 332 * Math.pow(1 - clamp(p, 0, 1), 0.75);
/** Inverse of zbOf. */
export const pOfZb = (zb) => 1 - Math.pow(clamp((zb - 28) / 332, 0, 1), 1 / 0.75);
/**
 * Apparent ("telephoto") distance of a skyline object `dz` metres behind the station: the approach
 * is compressed by k, so the campus is painted large from the first stop and grows steadily
 * (≈ 2.5× over the ride), reaching its true distance on arrival.
 */
export const zEff = (zb, dz, k = 0.3) => dz + 28 + k * Math.max(0, zb - 28);
