const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export const formatINR = (n: number): string => inr.format(Number.isFinite(n) ? Math.round(n) : 0)

export const formatPct = (n: number | null, digits = 1): string =>
  n === null || !Number.isFinite(n) ? 'n/a' : `${n.toFixed(digits).replace(/\.0+$/, '')}%`

export const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n))

export const round1 = (n: number): number => Math.round(n * 10) / 10

/** Piecewise-linear interpolation through sorted [x, y] anchor points. */
export function interpolate(anchors: ReadonlyArray<readonly [number, number]>, x: number): number {
  if (x <= anchors[0][0]) return anchors[0][1]
  const last = anchors[anchors.length - 1]
  if (x >= last[0]) return last[1]
  for (let i = 1; i < anchors.length; i++) {
    const [x1, y1] = anchors[i]
    const [x0, y0] = anchors[i - 1]
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
  }
  return last[1]
}
