// Hook kit: motion for the first 3 seconds of every Short (Josh, 12/10/2026).
// Rule: frame 0 is already readable (the hook number/idea is fully on screen), then a new piece moves in
// at least every ~0.5 s through 3.0 s, and the camera never sits still.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT, GREEN_D, RED, WHITE, GREY, InkStar, Label, Num, ease} from '../episodes/e13/kit';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const sec = (s: number) => Math.round(s * 30);

// Continuous camera: slow push + drift for the whole hook; children set their own parallax depth.
export const HookStage: React.FC<{children: React.ReactNode; dur?: number}> = ({children, dur = 4}) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [0, sec(dur)], [0, 1], clamp);
  return (
    <AbsoluteFill style={{transform: `scale(${1 + 0.06 * p}) translateY(${-14 * p}px)`, transformOrigin: '50% 45%'}}>
      {children}
    </AbsoluteFill>
  );
};

// Layer with its own parallax (depth 0 = still, 1 = moves most).
export const Depth: React.FC<{depth: number; children: React.ReactNode}> = ({depth, children}) => {
  const fr = useCurrentFrame();
  const x = Math.sin(fr / 45) * 10 * depth;
  const y = interpolate(fr, [0, sec(4)], [0, -24 * depth], clamp);
  return <AbsoluteFill style={{transform: `translate(${x}px, ${y}px)`}}>{children}</AbsoluteFill>;
};

// The hook number: fully readable at frame 0, with a punch-in and a soft glow pulse.
export const BigNumber: React.FC<{text: string; color?: string; size?: number; top: number; sub?: string}> = ({text, color = GREEN_D, size = 210, top, sub}) => {
  const fr = useCurrentFrame();
  const punch = interpolate(fr, [0, 8], [1.12, 1], {...clamp, easing: ease});
  const glow = 18 + 14 * Math.max(0, Math.sin((fr / 30) * Math.PI * 1.2));
  const subP = interpolate(fr, [sec(0.35), sec(0.75)], [0, 1], {...clamp, easing: ease});
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{transform: `scale(${punch})`, filter: `drop-shadow(0 0 ${glow}px ${color}66)`}}>
        <Num size={size} weight={600} color={color}>{text}</Num>
      </div>
      {sub ? <div style={{marginTop: 16, opacity: subP, transform: `translateY(${(1 - subP) * 16}px)`}}><Label size={28} color="#b9b9b3">{sub}</Label></div> : null}
    </div>
  );
};

// A line chart that draws itself left to right with the ink star riding the tip.
// points: [x, y] in data units. Above `zero` = green, below = red (color only for meaning).
export const DrawLine: React.FC<{
  points: [number, number][]; top: number; left?: number; width?: number; height?: number;
  from?: number; to?: number; zero?: number; note?: string; marks?: {x: number; label: string; at?: number}[];
}> = ({points, top, left = 110, width = 860, height = 400, from = 0.05, to = 1.6, zero = 0, note, marks = []}) => {
  const fr = useCurrentFrame();
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys, zero), y1 = Math.max(...ys, zero);
  const X = (x: number) => ((x - x0) / (x1 - x0)) * width;
  const Y = (y: number) => height - ((y - y0) / (y1 - y0)) * height;
  const t = interpolate(fr, [sec(from), sec(to)], [0, 1], {...clamp, easing: Easing.bezier(0.45, 0, 0.25, 1)});
  // sample the polyline up to progress t (by x)
  const xt = x0 + (x1 - x0) * t;
  const pts: [number, number][] = [];
  for (let i = 0; i < points.length; i++) {
    const [px, py] = points[i];
    if (px <= xt) pts.push([px, py]);
    else {
      const [qx, qy] = points[i - 1] ?? points[i];
      const k = px === qx ? 0 : (xt - qx) / (px - qx);
      pts.push([xt, qy + (py - qy) * k]);
      break;
    }
  }
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join(' ');
  const area = pts.length > 1 ? `${d} L ${X(pts[pts.length - 1][0])} ${Y(zero)} L ${X(pts[0][0])} ${Y(zero)} Z` : '';
  const tip = pts[pts.length - 1];
  const gridP = interpolate(fr, [0, sec(0.4)], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', top, left, width, height}}>
      <svg width={width} height={height} style={{overflow: 'visible'}}>
        <defs>
          <clipPath id="above"><rect x={0} y={-50} width={width} height={Y(zero) + 50} /></clipPath>
          <clipPath id="below"><rect x={0} y={Y(zero)} width={width} height={height} /></clipPath>
          <linearGradient id="gfill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={GREEN_D} stopOpacity={0.28} /><stop offset="1" stopColor={GREEN_D} stopOpacity={0} /></linearGradient>
          <linearGradient id="rfill" x1="0" x2="0" y1="1" y2="0"><stop offset="0" stopColor={RED} stopOpacity={0.28} /><stop offset="1" stopColor={RED} stopOpacity={0} /></linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => <line key={g} x1={0} x2={width * gridP} y1={height * g} y2={height * g} stroke="rgba(255,255,255,0.07)" />)}
        <line x1={0} x2={width * gridP} y1={Y(zero)} y2={Y(zero)} stroke="rgba(255,255,255,0.28)" strokeDasharray="6 8" />
        {area ? <path d={area} fill="url(#gfill)" clipPath="url(#above)" /> : null}
        {area ? <path d={area} fill="url(#rfill)" clipPath="url(#below)" /> : null}
        <path d={d} fill="none" stroke={GREEN_D} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" clipPath="url(#above)" style={{filter: `drop-shadow(0 0 10px ${GREEN_D}88)`}} />
        <path d={d} fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" clipPath="url(#below)" />
        {marks.map((m) => {
          const show = xt >= m.x;
          const p = interpolate(fr, [sec(m.at ?? 0), sec((m.at ?? 0) + 0.3)], [0, 1], clamp);
          return show ? (
            <g key={m.label} opacity={m.at !== undefined ? p : 1}>
              <line x1={X(m.x)} x2={X(m.x)} y1={0} y2={height} stroke="rgba(255,255,255,0.35)" strokeDasharray="4 6" />
              <text x={X(m.x)} y={-14} textAnchor="middle" fontFamily="Inter Tight" fontWeight={600} fontSize={26} fill={WHITE}>{m.label}</text>
            </g>
          ) : null;
        })}
      </svg>
      {tip ? <div style={{position: 'absolute', left: X(tip[0]) - 34, top: Y(tip[1]) - 34}}><InkStar size={68} glow={14} /></div> : null}
      {note ? <div style={{position: 'absolute', left: 0, top: height + 14, fontFamily: FONT, fontSize: 20, letterSpacing: 2, color: '#7d7d78', textTransform: 'uppercase'}}>{note}</div> : null}
    </div>
  );
};

// Table rows that slide in one after another, each with a quick underline sweep.
export const RowCascade: React.FC<{rows: [string, string][]; top: number; start?: number; gap?: number; left?: number; width?: number}> = ({rows, top, start = 0.9, gap = 0.3, left = 110, width = 860}) => {
  const fr = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{position: 'absolute', top, left, width}}>
      {rows.map(([k, v], i) => {
        const at = sec(start + i * gap);
        const p = spring({frame: fr - at, fps, config: {damping: 18, mass: 0.7}});
        const sweep = interpolate(fr, [at + 4, at + 16], [0, 1], clamp);
        if (fr < at) return <div key={k} style={{height: 92}} />;
        return (
          <div key={k} style={{height: 92, position: 'relative', opacity: Math.min(1, p * 1.4), transform: `translateX(${(1 - p) * 120}px)`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.14)'}}>
            <Label size={24} color="#b4b4ae">{k}</Label>
            <Num size={58} weight={500}>{v}</Num>
            <div style={{position: 'absolute', left: 0, bottom: 0, height: 3, width: `${sweep * 100}%`, background: 'rgba(255,255,255,0.55)', opacity: 1 - sweep * 0.7}} />
          </div>
        );
      })}
    </div>
  );
};

// Small pills that pop in one by one (context chips).
export const Chips: React.FC<{items: string[]; top: number; start?: number; gap?: number}> = ({items, top, start = 0.5, gap = 0.2}) => {
  const fr = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 16}}>
      {items.map((t, i) => {
        const p = spring({frame: fr - sec(start + i * gap), fps, config: {damping: 13, mass: 0.6}});
        return (
          <div key={t} style={{transform: `scale(${p})`, opacity: p > 0.02 ? 1 : 0, border: '2px solid rgba(255,255,255,0.35)', borderRadius: 999, padding: '8px 22px', fontFamily: FONT, fontSize: 26, color: WHITE, whiteSpace: 'nowrap'}}>{t}</div>
        );
      })}
    </div>
  );
};

// A light sweep that crosses the frame once (adds sheen to the hook).
export const LightSweep: React.FC<{at?: number; dur?: number}> = ({at = 0.2, dur = 1.2}) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [sec(at), sec(at + dur)], [-0.4, 1.4], clamp);
  if (p <= -0.4 || p >= 1.4) return null;
  return <AbsoluteFill style={{background: `linear-gradient(105deg, transparent ${p * 100 - 12}%, rgba(255,255,255,0.07) ${p * 100}%, transparent ${p * 100 + 12}%)`, pointerEvents: 'none'}} />;
};

export {GREY};
