// "Day X of learning trading" chart scene: candles + VWAP + upper/lower bands, with pointers timed to the dialogue.
// Feed it real 5-min OHLCV bars (bars prop) and cues from the voiceover's word timestamps.
// VWAP = cumulative(typical price x volume) / cumulative(volume); bands = VWAP +/- k x volume-weighted std dev (TradingView's default method).
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {DarkStudio, FONT, WHITE, GREEN_D, RED} from '../episodes/e13/kit';
import {NotAdvice} from './MinimalHooks';

const sec = (s: number) => Math.round(s * 30);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export type Bar = {o: number; h: number; l: number; c: number; v: number};
export type Cue = {at: number; target: 'vwap' | 'upper' | 'lower' | 'price'; label: string; bar: number};
type Line = (number | null)[];

// line: optional traced VWAP (e.g. from tools/trace_tv.py); bands are then centred on it
export const vwapBands = (bars: Bar[], k = 1, line?: (number | null)[]) => {
  let pv = 0, vv = 0, pv2 = 0;
  const vwap: Line = [], up: Line = [], lo: Line = [];
  for (const b of bars) {
    const tp = (b.h + b.l + b.c) / 3;
    pv += tp * b.v; vv += b.v; pv2 += tp * tp * b.v;
    const m = line?.[vwap.length] ?? pv / vv;
    const sd = Math.sqrt(Math.max(0, pv2 / vv - 2 * m * (pv / vv) + m * m));
    vwap.push(m); up.push(m + k * sd); lo.push(m - k * sd);
  }
  return {vwap, up, lo};
};

// made-up 5-min session for the demo (deterministic): open, run up, fade, bounce
export const demoBars = (): Bar[] => {
  const out: Bar[] = [];
  let p = 100;
  const drift = (i: number) => (i < 14 ? 0.11 : i < 30 ? -0.13 : 0.06);
  for (let i = 0; i < 44; i++) {
    const n = Math.sin(i * 1.7) * 0.18 + Math.cos(i * 0.9) * 0.12;
    const o = p, c = p + drift(i) + n;
    const h = Math.max(o, c) + 0.12 + Math.abs(Math.sin(i * 2.3)) * 0.15;
    const l = Math.min(o, c) - 0.12 - Math.abs(Math.cos(i * 1.9)) * 0.15;
    out.push({o, h, l, c, v: 800 + (i < 6 ? 1400 - i * 200 : 0) + Math.abs(Math.sin(i)) * 500});
    p = c;
  }
  return out;
};

export const VwapChart: React.FC<{bars: Bar[]; cues: Cue[]; top?: number; height?: number; note?: string; vwapLine?: (number | null)[]; times?: {bar: number; label: string}[]; width?: number}> = ({bars, cues, top = 560, height = 900, note, vwapLine, times, width = 960}) => {
  const fr = useCurrentFrame();
  const W = width, L = 60, N = bars.length;
  const {vwap, up, lo} = vwapBands(bars, 1, vwapLine);
  const hi = Math.max(...bars.map((b) => b.h), ...(up as number[])), low = Math.min(...bars.map((b) => b.l), ...(lo as number[]));
  const pad = (hi - low) * 0.08;
  const Y = (v: number) => height - ((v - (low - pad)) / (hi - low + 2 * pad)) * height;
  const step = W / N, cw = step * 0.56;
  const X = (i: number) => i * step + step / 2;
  const reveal = interpolate(fr, [0, sec(1.8)], [0, N], {...clamp, easing: Easing.bezier(0.4, 0, 0.3, 1)});
  const lineP = interpolate(fr, [sec(0.6), sec(2.2)], [0, N], {...clamp, easing: Easing.bezier(0.4, 0, 0.3, 1)});
  const path = (ln: Line) => ln.slice(0, Math.max(1, Math.ceil(lineP))).map((v, i) => `${i ? 'L' : 'M'} ${X(i).toFixed(1)} ${Y(v as number).toFixed(1)}`).join(' ');
  const bandArea = () => {
    const n = Math.max(1, Math.ceil(lineP));
    const a = up.slice(0, n).map((v, i) => `${i ? 'L' : 'M'} ${X(i)} ${Y(v as number)}`).join(' ');
    const b = lo.slice(0, n).map((v, i) => [X(i), Y(v as number)]).reverse().map(([x, y]) => `L ${x} ${y}`).join(' ');
    return `${a} ${b} Z`;
  };
  const active = (t: Cue['target']) => cues.some((c) => c.target === t && fr >= sec(c.at) && fr < sec(c.at + 1.6));
  const lineFor = (t: Cue['target']) => (t === 'vwap' ? vwap : t === 'upper' ? up : t === 'lower' ? lo : bars.map((b) => b.c));
  // slow push toward the newest pointer
  const last = [...cues].reverse().find((c) => fr >= sec(c.at));
  const fx = last ? X(last.bar) : W / 2;
  const zoom = 1 + interpolate(fr, [0, sec(6)], [0, 0.06], clamp);
  return (
    <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `${L + fx}px ${top + height / 2}px`}}>
      <div style={{position: 'absolute', left: L, top, width: W, height}}>
        <svg width={W} height={height} style={{overflow: 'visible'}}>
          <path d={bandArea()} fill="rgba(255,255,255,0.045)" />
          <path d={path(up)} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={active('upper') ? 5 : 2.5} strokeDasharray="10 8" />
          <path d={path(lo)} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={active('lower') ? 5 : 2.5} strokeDasharray="10 8" />
          {bars.map((b, i) => {
            const vis = interpolate(reveal, [i, i + 1], [0, 1], clamp);
            if (vis <= 0) return null;
            const upc = b.c >= b.o, col = upc ? GREEN_D : RED;
            const y1 = Y(Math.max(b.o, b.c)), y2 = Y(Math.min(b.o, b.c));
            return (
              <g key={i} opacity={vis} transform={`translate(0 ${(1 - vis) * 20})`}>
                <line x1={X(i)} x2={X(i)} y1={Y(b.h)} y2={Y(b.l)} stroke={col} strokeWidth={2} />
                <rect x={X(i) - cw / 2} y={y1} width={cw} height={Math.max(2, y2 - y1)} fill={col} rx={2} />
              </g>
            );
          })}
          <path d={path(vwap)} fill="none" stroke={WHITE} strokeWidth={active('vwap') ? 7 : 4} strokeLinejoin="round" style={{filter: active('vwap') ? 'drop-shadow(0 0 10px rgba(255,255,255,0.7))' : undefined}} />
          {cues.map((c, i) => {
            const p = interpolate(fr, [sec(c.at), sec(c.at) + 9], [0, 1], {...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1)});
            const next = cues[i + 1];
            const fade = next ? interpolate(fr, [sec(next.at) - 4, sec(next.at) + 6], [1, 0], clamp) : 1; // only the current pointer stays
            if (p <= 0 || fade <= 0) return null;
            const ln = lineFor(c.target);
            const tx = X(c.bar), ty = Y(ln[c.bar] as number);
            const above = c.target !== 'lower';
            const sx = tx + (c.bar > N * 0.6 ? -170 : 170), sy = ty + (above ? -190 : 190);
            const mx = sx + (tx - sx) * 0.55 + (above ? -30 : 30), my = sy + (ty - sy) * 0.35;
            const ex = sx + (tx - sx) * (0.08 + 0.84 * p), ey = sy + (ty - sy) * (0.08 + 0.84 * p);
            const ang = Math.atan2(ty - my, tx - mx);
            const head = p > 0.9 ? `M ${ex - 30 * Math.cos(ang - 0.5)} ${ey - 30 * Math.sin(ang - 0.5)} L ${ex} ${ey} L ${ex - 30 * Math.cos(ang + 0.5)} ${ey - 30 * Math.sin(ang + 0.5)}` : '';
            return (
              <g key={i} opacity={fade}>
                <path d={`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`} fill="none" stroke={WHITE} strokeWidth={9} strokeLinecap="round" />
                {head ? <path d={head} fill="none" stroke={WHITE} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /> : null}
                <text x={sx} y={sy + (above ? -22 : 48)} textAnchor="middle" fontFamily="Inter Tight" fontWeight={600} fontSize={40} fill={WHITE} opacity={p}>{c.label}</text>
              </g>
            );
          })}
        </svg>
        {times?.map((t) => <div key={t.bar} style={{position: 'absolute', left: X(t.bar) - 60, width: 120, top: height + 14, textAlign: 'center', fontFamily: FONT, fontSize: 22, color: 'rgba(255,255,255,0.35)'}}>{t.label}</div>)}
        {note ? <div style={{position: 'absolute', left: 0, top: height + (times ? 56 : 16), fontFamily: FONT, fontSize: 20, letterSpacing: 2, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase'}}>{note}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

// demo dialogue (made up) -> cues fire on the words "VWAP", "upper band", "lower band"
const DEMO_CAPS = [
  {t: 'Price opened right on VWAP,', s: 0.4, e: 2.0},
  {t: 'ran up into the upper band,', s: 2.1, e: 3.4},
  {t: 'then faded to the lower band.', s: 3.5, e: 5.2},
];
const DemoCaptions: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const c = DEMO_CAPS.find((x) => t >= x.s && t < x.e + 0.3);
  if (!c) return null;
  const p = interpolate(t, [c.s, c.s + 0.15], [0, 1], clamp);
  return <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 50, color: WHITE, opacity: p}}>{c.t}</div>;
};

export const VWAP_DEMO_LEN = sec(6);
export const VwapDemo: React.FC = () => (
  <AbsoluteFill style={{background: '#080808'}}>
    <DarkStudio />
    <VwapChart bars={demoBars()} note="Made-up example · 5-min bars" cues={[
      {at: 1.25, target: 'vwap', label: 'VWAP', bar: 8},
      {at: 2.75, target: 'upper', label: 'Upper band', bar: 15},
      {at: 4.3, target: 'lower', label: 'Lower band', bar: 36},
    ]} />
    <DemoCaptions />
    <NotAdvice />
  </AbsoluteFill>
);
