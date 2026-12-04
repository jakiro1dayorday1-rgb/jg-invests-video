// Options payoff math at expiration. Shared by the browser renderer and `--facts`.
// leg: { type: 'call'|'put'|'stock', side: 'long'|'short', strike, premium, entry, qty }
(function () {
  const sgn = l => (l.side === 'short' ? -1 : 1);
  function legPnl(l, p, mult) {
    const q = (l.qty || 1) * sgn(l);
    if (l.type === 'stock') return q * (p - l.entry) * mult;
    const intrinsic = l.type === 'call' ? Math.max(p - l.strike, 0) : Math.max(l.strike - p, 0);
    return q * (intrinsic - (l.premium || 0)) * mult;
  }
  function make(legs, mult = 100) {
    const pnl = p => legs.reduce((s, l) => s + legPnl(l, p, mult), 0);
    const strikes = [...new Set(legs.filter(l => l.type !== 'stock').map(l => l.strike))].sort((a, b) => a - b);
    // P/L is linear between strikes; analyse on [0, lastStrike + 1] plus the slope beyond.
    const hi = (strikes.at(-1) || legs[0].entry || 100);
    const knots = [0, ...strikes, hi * 2];
    const vals = knots.map(pnl);
    const slopeRight = pnl(hi * 2 + 1) - pnl(hi * 2);
    let maxGain = Math.max(...vals), maxLoss = Math.min(...vals);
    if (slopeRight > 1e-9) maxGain = Infinity;
    if (slopeRight < -1e-9) maxLoss = -Infinity;
    const breakevens = [];
    for (let i = 0; i < knots.length - 1; i++) {
      const [a, b, va, vb] = [knots[i], knots[i + 1], vals[i], vals[i + 1]];
      if (va === 0 && i > 0) continue;
      if ((va < 0 && vb > 0) || (va > 0 && vb < 0)) breakevens.push(+(a + (b - a) * (-va / (vb - va))).toFixed(2));
      else if (vb === 0 && i + 1 < knots.length - 1) breakevens.push(b);
    }
    const net = legs.filter(l => l.type !== 'stock').reduce((s, l) => s + sgn(l) * (l.qty || 1) * (l.premium || 0) * mult, 0);
    return { pnl, strikes, maxGain, maxLoss, breakevens, netDebit: net, slopeRight };
  }
  const api = { make };
  if (typeof module !== 'undefined') module.exports = api; else window.Payoff = api;
})();
