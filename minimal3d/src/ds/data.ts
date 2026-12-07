// Storyboard data. ILLUSTRATIVE ONLY: a made-up index path with the right rough shape (2008 crash,
// 2020 dip, 2022 dip). The real video computes everything from actual S&P 500 total-return data.
export const MONTHS = 240; // Dec 2006 -> Nov 2026
const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
// monthly log-return drift by period (shape only)
const drift = (m: number) => {
  const y = 2007 + m / 12;
  if (y < 2007.8) return 0.006;
  if (y < 2009.2) return -0.05;
  if (y < 2010.3) return 0.035;
  if (y < 2020.1) return 0.009;
  if (y < 2020.25) return -0.13;
  if (y < 2021.95) return 0.024;
  if (y < 2022.8) return -0.026;
  return 0.016;
};
export const INDEX: number[] = (() => {
  const out = [100];
  for (let m = 1; m < MONTHS; m++) out.push(out[m - 1] * Math.exp(drift(m) + (rnd(m) - 0.5) * 0.05));
  return out;
})();
// $100 a month bought at each month's level
export const PORT: number[] = (() => {
  let units = 0;
  return INDEX.map((p) => { units += 100 / p; return units * p; });
})();
export const PAID: number[] = INDEX.map((_, i) => 100 * (i + 1));
export const yearOf = (m: number) => 2007 + m / 12;
export const TOTAL_PAID = 100 * MONTHS; // $24,000 (exact: $100 x 240 months)
