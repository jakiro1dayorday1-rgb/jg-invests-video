// Minimal hook options (Josh, 12/10/2026): graph + the one number + moving captions. No header, no chips, no table.
// Only other text on screen: "Not financial advice" small and faint at the bottom.
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import caps from '../episodes/e13/captions.json';
import {DarkStudio, InkStar, Num, FONT, WHITE, GREEN_D, RED} from '../episodes/e13/kit';

const sec = (s: number) => Math.round(s * 30);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const MIN_HOOK_LEN = sec(3.6);

// covered call P/L at expiry from $109.25 (NBIS when the call was sold): 100 shares + $112 credit
const pl = (s: number) => (Math.min(s, 170) - 109.25) * 100 + 112;
const PTS: [number, number][] = [90, 100, 108.13, 120, 140, 160, 170, 185, 200].map((s) => [s, pl(s)]);

export const NotAdvice: React.FC = () => (
  <div style={{position: 'absolute', bottom: 64, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontSize: 22, letterSpacing: 0.5, color: 'rgba(255,255,255,0.32)'}}>Not financial advice</div>
);

export const Captions: React.FC<{top?: number}> = ({top = 300}) => {
  const t = useCurrentFrame() / 30;
  if (t < 0.4) return null;
  let c: {t: string; s: number; e: number} | undefined;
  for (const x of caps as {t: string; s: number; e: number}[]) if (t >= x.s - 0.05 && t < x.e + 0.35) c = x;
  if (!c) return null;
  const p = interpolate(t, [c.s - 0.05, c.s + 0.12], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, height: 120, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{fontFamily: FONT, fontWeight: 500, fontSize: c.t.length > 32 ? 44 : 50, color: WHITE, whiteSpace: 'nowrap', opacity: p, transform: `translateY(${(1 - p) * 10}px)`}}>{c.t}</div>
    </div>
  );
};

// one glowing line that draws itself; returns tip position for things that ride it
const useLine = (from: number, to: number, W: number, H: number, P: [number, number][] = PTS) => {
  const PTS_ = P;
  const fr = useCurrentFrame();
  const xs = PTS_.map((p) => p[0]), ys = PTS_.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const X = (x: number) => ((x - x0) / (x1 - x0)) * W;
  const Y = (y: number) => H - ((y - y0) / (y1 - y0)) * H;
  const t = interpolate(fr, [sec(from), sec(to)], [0, 1], {...clamp, easing: Easing.bezier(0.45, 0, 0.25, 1)});
  const xt = x0 + (x1 - x0) * t;
  const pts: [number, number][] = [];
  for (let i = 0; i < PTS_.length; i++) {
    const [px, py] = PTS_[i];
    if (px <= xt) pts.push([px, py]);
    else { const [qx, qy] = PTS_[i - 1] ?? PTS_[i]; const k = px === qx ? 0 : (xt - qx) / (px - qx); pts.push([xt, qy + (py - qy) * k]); break; }
  }
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join(' ');
  const tip = pts[pts.length - 1];
  return {d, X, Y, tip: [X(tip[0]), Y(tip[1])] as [number, number], zeroY: Y(0), t};
};

const Line: React.FC<{W: number; H: number; from?: number; to?: number; fill?: boolean; star?: number; points?: [number, number][]}> = ({W, H, from = 0.1, to = 2.9, fill = true, star = 64, points = PTS}) => {
  const {d, tip, zeroY} = useLine(from, to, W, H, points);
  const area = `${d} L ${tip[0]} ${zeroY} L 0 ${zeroY} Z`;
  return (
    <div style={{position: 'relative', width: W, height: H}}>
      <svg width={W} height={H} style={{overflow: 'visible'}}>
        <defs>
          <clipPath id="ab"><rect x={-20} y={-60} width={W + 40} height={zeroY + 60} /></clipPath>
          <clipPath id="be"><rect x={-20} y={zeroY} width={W + 40} height={H} /></clipPath>
          <linearGradient id="gf" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={GREEN_D} stopOpacity={0.22} /><stop offset="1" stopColor={GREEN_D} stopOpacity={0} /></linearGradient>
        </defs>
        {fill ? <path d={area} fill="url(#gf)" clipPath="url(#ab)" /> : null}
        <path d={d} fill="none" stroke={GREEN_D} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" clipPath="url(#ab)" style={{filter: `drop-shadow(0 0 12px ${GREEN_D}99)`}} />
        <path d={d} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" clipPath="url(#be)" />
      </svg>
      {star ? <div style={{position: 'absolute', left: tip[0] - star / 2, top: tip[1] - star / 2}}><InkStar size={star} glow={16} /></div> : null}
    </div>
  );
};

// A: number above, graph below, slow camera push.
export const HookA: React.FC = () => {
  const fr = useCurrentFrame();
  const push = 1 + interpolate(fr, [0, MIN_HOOK_LEN], [0, 0.07], clamp);
  const punch = interpolate(fr, [0, 8], [1.1, 1], {...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1)});
  return (
    <AbsoluteFill>
      <DarkStudio />
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 55%'}}>
        <div style={{position: 'absolute', top: 520, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${punch})`}}>
          <Num size={230} weight={600} color={GREEN_D} style={{filter: `drop-shadow(0 0 24px ${GREEN_D}55)`}}>+$112</Num>
        </div>
        <div style={{position: 'absolute', top: 900, left: 110}}><Line W={860} H={480} /></div>
      </AbsoluteFill>
      <Captions />
      <NotAdvice />
    </AbsoluteFill>
  );
};

// B: the number rides the tip of the graph as it climbs.
export const HookB: React.FC = () => {
  const fr = useCurrentFrame();
  const W = 860, H = 700, L = 110, T = 760;
  const {tip} = useLine(0.1, 2.9, W, H);
  const push = 1 + interpolate(fr, [0, MIN_HOOK_LEN], [0, 0.06], clamp);
  const nx = Math.min(Math.max(tip[0] - 210, -40), W - 420);
  return (
    <AbsoluteFill>
      <DarkStudio />
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <div style={{position: 'absolute', top: T, left: L}}><Line W={W} H={H} star={56} /></div>
        <div style={{position: 'absolute', top: T + tip[1] - 230, left: L + nx, width: 420, textAlign: 'center'}}>
          <Num size={170} weight={600} color={GREEN_D} style={{filter: `drop-shadow(0 0 20px ${GREEN_D}55)`}}>+$112</Num>
        </div>
      </AbsoluteFill>
      <Captions />
      <NotAdvice />
    </AbsoluteFill>
  );
};

// C: graph fills the frame edge to edge; number small and calm in the top-left of the chart, star leads.
export const HookC: React.FC = () => {
  const fr = useCurrentFrame();
  const sway = Math.sin(fr / 40) * 6;
  const push = 1 + interpolate(fr, [0, MIN_HOOK_LEN], [0, 0.08], clamp);
  return (
    <AbsoluteFill>
      <DarkStudio />
      <AbsoluteFill style={{transform: `scale(${push}) translateX(${sway}px)`, transformOrigin: '70% 40%'}}>
        <div style={{position: 'absolute', top: 640, left: 40}}><Line W={1000} H={820} star={76} /></div>
        <div style={{position: 'absolute', top: 520, left: 90}}>
          <Num size={150} weight={500} color={GREEN_D}>+$112</Num>
        </div>
      </AbsoluteFill>
      <Captions />
      <NotAdvice />
    </AbsoluteFill>
  );
};

export const withAudio = (C: React.FC): React.FC => () => (
  <AbsoluteFill style={{background: '#080808'}}>
    <Audio src={staticFile('e13/voice.wav')} />
    <C />
  </AbsoluteFill>
);
export const HookAA = withAudio(HookA), HookBB = withAudio(HookB), HookCC = withAudio(HookC);

// ---- A2 / B2: the production hooks (Josh, 12/10/2026: rotate A2 and B2; softer pop) ----
// Props: value ("+$112"), color (green gain / red loss), points ([x, y] data for the line, real or computed),
// words (voiceover word timestamps [word, start, end]) and impact (seconds when the line tops out).
import {WordCaptions, useKick, Ring} from './Attention';
import e13words from '../episodes/e13/words.json';
export type HookProps = {value?: string; color?: string; points?: [number, number][]; words?: [string, number, number][]; impact?: number};
const DEF: Required<HookProps> = {value: '+$112', color: GREEN_D, points: PTS, words: e13words as [string, number, number][], impact: 2.15};

export const HookA2: React.FC<HookProps> = (props) => {
  const {value, color, points, words, impact} = {...DEF, ...props};
  const fr = useCurrentFrame();
  const kick = useKick(impact);
  const push = (1 + interpolate(fr, [0, MIN_HOOK_LEN], [0, 0.07], clamp)) * kick;
  const punch = interpolate(fr, [0, 8], [1.06, 1], {...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1)});
  const pulse = 1 + 0.05 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (fr - impact * 30) / 10)) * Math.PI));
  const W = 860, H = 480, L = 110, T = 900;
  const {tip} = useLine(0.1, 2.9, W, H, points);
  return (
    <AbsoluteFill>
      <DarkStudio />
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 55%'}}>
        <div style={{position: 'absolute', top: 520, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${punch * pulse})`}}>
          <Num size={230} weight={600} color={color} style={{filter: `drop-shadow(0 0 24px ${color}55)`}}>{value}</Num>
        </div>
        <div style={{position: 'absolute', top: T, left: L}}><Line W={W} H={H} points={points} /></div>
        <Ring x={L + tip[0]} y={T + tip[1]} at={impact} color={color} />
      </AbsoluteFill>
      <WordCaptions words={words} />
      <NotAdvice />
    </AbsoluteFill>
  );
};

export const HookB2: React.FC<HookProps> = (props) => {
  const {value, color, points, words, impact} = {...DEF, ...props};
  const fr = useCurrentFrame();
  const W = 860, H = 700, L = 110, T = 760;
  const {tip} = useLine(0.1, 2.9, W, H, points);
  const kick = useKick(impact);
  const push = (1 + interpolate(fr, [0, MIN_HOOK_LEN], [0, 0.06], clamp)) * kick;
  const nx = Math.min(Math.max(tip[0] - 210, -40), W - 420);
  const pulse = 1 + 0.06 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (fr - impact * 30) / 10)) * Math.PI));
  return (
    <AbsoluteFill>
      <DarkStudio />
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <div style={{position: 'absolute', top: T, left: L}}><Line W={W} H={H} star={56} points={points} /></div>
        <Ring x={L + tip[0]} y={T + tip[1]} at={impact} color={color} />
        <div style={{position: 'absolute', top: T + tip[1] - 230, left: L + nx, width: 420, textAlign: 'center', transform: `scale(${pulse})`}}>
          <Num size={170} weight={600} color={color} style={{filter: `drop-shadow(0 0 20px ${color}55)`}}>{value}</Num>
        </div>
      </AbsoluteFill>
      <WordCaptions words={words} />
      <NotAdvice />
    </AbsoluteFill>
  );
};
export const HookA2A = withAudio(() => <HookA2 />), HookB2A = withAudio(() => <HookB2 />);
