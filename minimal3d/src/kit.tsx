import React from 'react';
import '@fontsource/inter-tight/400.css';
import '@fontsource/inter-tight/600.css';
import '@fontsource/inter-tight/700.css';
import '@fontsource/inter-tight/800.css';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

export const FONT = "'Inter Tight', sans-serif";
export const BG = '#0a0a0a';
export const WHITE = '#f5f5f2';
export const GREY = '#8a8a86';
export const GREEN = '#22c55e';
export const RED = '#ef4444';

export const ease = Easing.bezier(0.22, 1, 0.36, 1);

export const Background: React.FC = () => (
  <AbsoluteFill style={{background: BG}}>
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(ellipse 900px 620px at 50% -80px, rgba(255,255,255,0.16), rgba(255,255,255,0.04) 55%, rgba(0,0,0,0) 75%)',
      }}
    />
  </AbsoluteFill>
);

export const usePop = (f0: number, damping = 14) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - f0, fps, config: {damping, mass: 0.7}});
};
export const useLin = (f0: number, f1: number) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [f0, f1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
};

export const Distress: React.FC<{id: string; scale?: number}> = ({id, scale = 6}) => (
  <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} result="n" />
    <feDisplacementMap in="SourceGraphic" in2="n" scale={scale} />
  </filter>
);

export const InkStar: React.FC<{size?: number; eyes?: boolean; look?: number; style?: React.CSSProperties}> = ({size = 220, eyes = true, look = 0, style}) => {
  const frame = useCurrentFrame();
  const blink = frame % 90 > 84 ? 0.15 : 1;
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 48 : 21;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${50 + r * Math.cos(a)},${53 + r * Math.sin(a)}`);
  }
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
      <defs>
        <Distress id="starInk" scale={4} />
      </defs>
      <polygon points={pts.join(' ')} fill={WHITE} filter="url(#starInk)" />
      {eyes && (
        <g>
          <ellipse cx={43 + look} cy={52} rx={3.2} ry={4.6 * blink} fill={BG} />
          <ellipse cx={57 + look} cy={52} rx={3.2} ry={4.6 * blink} fill={BG} />
        </g>
      )}
    </svg>
  );
};

export const Thermostat: React.FC<{size?: number; dial?: number; label?: string; hikeGlow?: number}> = ({size = 420, dial = 0, label = 'FED', hikeGlow = 0}) => {
  const ang = dial * 70;
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 200 240">
      <rect x={8} y={8} width={184} height={224} rx={34} fill="#141414" stroke={WHITE} strokeWidth={5} />
      <text x={100} y={44} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} fill={WHITE} letterSpacing={4}>{label}</text>
      <circle cx={100} cy={128} r={66} fill="none" stroke={GREY} strokeWidth={3} />
      {[-70, 0, 70].map((a) => (
        <line key={a} x1={100 + 54 * Math.sin((a * Math.PI) / 180)} y1={128 - 54 * Math.cos((a * Math.PI) / 180)} x2={100 + 66 * Math.sin((a * Math.PI) / 180)} y2={128 - 66 * Math.cos((a * Math.PI) / 180)} stroke={WHITE} strokeWidth={3} />
      ))}
      <text x={42} y={186} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={14} fill={GREY}>CUT</text>
      <text x={158} y={186} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={14} fill={dial > 0.5 ? WHITE : GREY}>HIKE</text>
      <text x={100} y={100} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={13} fill={GREY}>HOLD</text>
      <g transform={`rotate(${ang} 100 128)`}>
        <line x1={100} y1={128} x2={100} y2={82} stroke={WHITE} strokeWidth={7} strokeLinecap="round" />
      </g>
      <circle cx={100} cy={128} r={11} fill={WHITE} />
      <text x={100} y={214} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={15} fill={GREY} letterSpacing={2}>INTEREST RATES</text>
      {hikeGlow > 0 && <circle cx={160} cy={96} r={18 * hikeGlow} fill="none" stroke={WHITE} strokeWidth={2} opacity={1 - hikeGlow * 0.6} />}
    </svg>
  );
};

export const Pill: React.FC<{children: React.ReactNode; color?: string; text?: string; size?: number; outline?: boolean}> = ({children, color = WHITE, text = BG, size = 44, outline = false}) => (
  <span style={{display: 'inline-block', whiteSpace: 'nowrap', background: outline ? 'transparent' : color, color: outline ? color : text, border: outline ? `3px solid ${color}` : 'none', borderRadius: 999, padding: `${size * 0.18}px ${size * 0.55}px`, fontFamily: FONT, fontWeight: 800, fontSize: size, letterSpacing: outline ? 3 : 0, lineHeight: 1.1}}>
    {children}
  </span>
);

export const Big: React.FC<{children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties}> = ({children, size = 120, color = WHITE, style}) => (
  <div style={{fontFamily: FONT, fontWeight: 800, fontSize: size, color, lineHeight: 1.02, textAlign: 'center', letterSpacing: -1, whiteSpace: 'nowrap', ...style}}>{children}</div>
);

export const Label: React.FC<{children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties}> = ({children, size = 44, color = GREY, style}) => (
  <div style={{fontFamily: FONT, fontWeight: 700, fontSize: size, color, textAlign: 'center', letterSpacing: 2, ...style}}>{children}</div>
);

export const Bull: React.FC<{size?: number}> = ({size = 260}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M18 30 Q8 14 22 10 Q20 22 30 30 Z" fill={WHITE} />
    <path d="M82 30 Q92 14 78 10 Q80 22 70 30 Z" fill={WHITE} />
    <ellipse cx={50} cy={52} rx={30} ry={28} fill="#141414" stroke={WHITE} strokeWidth={4} />
    <ellipse cx={50} cy={68} rx={16} ry={10} fill={WHITE} />
    <circle cx={44} cy={68} r={2.5} fill={BG} />
    <circle cx={56} cy={68} r={2.5} fill={BG} />
    <circle cx={40} cy={46} r={4} fill={WHITE} />
    <circle cx={60} cy={46} r={4} fill={WHITE} />
  </svg>
);
export const Bear: React.FC<{size?: number}> = ({size = 260}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={26} cy={28} r={11} fill="#141414" stroke={WHITE} strokeWidth={4} />
    <circle cx={74} cy={28} r={11} fill="#141414" stroke={WHITE} strokeWidth={4} />
    <circle cx={50} cy={54} r={32} fill="#141414" stroke={WHITE} strokeWidth={4} />
    <ellipse cx={50} cy={66} rx={13} ry={10} fill={WHITE} />
    <ellipse cx={50} cy={61} rx={5} ry={3.5} fill={BG} />
    <circle cx={39} cy={48} r={4} fill={WHITE} />
    <circle cx={61} cy={48} r={4} fill={WHITE} />
  </svg>
);

export const Person: React.FC<{name: 'CHAD' | 'AVERAGE JOE'; size?: number}> = ({name, size = 300}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    <svg width={size} height={size * 1.15} viewBox="0 0 100 115">
      {name === 'AVERAGE JOE' ? (
        <path d="M28 26 L32 10 L38 22 L44 6 L50 20 L56 6 L62 22 L68 10 L72 26 Z" fill={WHITE} />
      ) : (
        <path d="M29 28 Q34 8 56 10 Q74 12 72 28 Q62 18 48 20 Q38 21 29 28 Z" fill={WHITE} />
      )}
      <circle cx={50} cy={36} r={20} fill="#141414" stroke={WHITE} strokeWidth={4} />
      {name === 'CHAD' ? (
        <g>
          <line x1={30} y1={33} x2={70} y2={33} stroke={WHITE} strokeWidth={2.5} />
          <path d="M33 31 H48 V36 Q48 42 40.5 42 Q33 42 33 36 Z" fill={BG} stroke={WHITE} strokeWidth={2.2} />
          <path d="M52 31 H67 V36 Q67 42 59.5 42 Q52 42 52 36 Z" fill={BG} stroke={WHITE} strokeWidth={2.2} />
          <path d="M42 47 Q51 52 59 45" stroke={WHITE} strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <circle cx={43} cy={35} r={2.8} fill={WHITE} />
          <circle cx={57} cy={35} r={2.8} fill={WHITE} />
          <ellipse cx={50} cy={46} rx={5} ry={3.5} fill={WHITE} />
        </g>
      )}
      <path d="M22 112 Q22 64 50 62 Q78 64 78 112 Z" fill="#141414" stroke={WHITE} strokeWidth={4} />
    </svg>
    <Pill size={34} outline>{name}</Pill>
  </div>
);

export const Chip: React.FC<{size?: number; label?: string}> = ({size = 220, label = 'AI'}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    {[20, 35, 50, 65, 80].map((p) => (
      <g key={p}>
        <line x1={p} y1={4} x2={p} y2={16} stroke={WHITE} strokeWidth={4} />
        <line x1={p} y1={84} x2={p} y2={96} stroke={WHITE} strokeWidth={4} />
        <line x1={4} y1={p} x2={16} y2={p} stroke={WHITE} strokeWidth={4} />
        <line x1={84} y1={p} x2={96} y2={p} stroke={WHITE} strokeWidth={4} />
      </g>
    ))}
    <rect x={16} y={16} width={68} height={68} rx={10} fill="#141414" stroke={WHITE} strokeWidth={5} />
    <rect x={30} y={30} width={40} height={40} rx={4} fill="none" stroke={GREY} strokeWidth={3} />
    <text x={50} y={58} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={20} fill={WHITE}>{label}</text>
  </svg>
);

export const Arrow: React.FC<{up?: boolean; size?: number; color?: string}> = ({up = true, size = 120, color = GREEN}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{transform: up ? undefined : 'rotate(180deg)'}}>
    <path d="M50 8 L90 52 L64 52 L64 92 L36 92 L36 52 L10 52 Z" fill={color} />
  </svg>
);

export const Calendar: React.FC<{size?: number; month?: string; day?: string; circle?: number}> = ({size = 320, month = 'DEC', day = '9', circle = 1}) => {
  const len = 330;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <rect x={10} y={16} width={100} height={94} rx={12} fill="#141414" stroke={WHITE} strokeWidth={4} />
      <rect x={10} y={16} width={100} height={26} rx={12} fill={WHITE} />
      <rect x={10} y={30} width={100} height={12} fill={WHITE} />
      <text x={60} y={36} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={17} fill={BG} letterSpacing={3}>{month}</text>
      <text x={60} y={92} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill={WHITE}>{day}</text>
      <ellipse cx={60} cy={77} rx={30} ry={24} fill="none" stroke={WHITE} strokeWidth={3.5} strokeDasharray={len} strokeDashoffset={len * (1 - circle)} transform="rotate(-20 60 77)" />
    </svg>
  );
};

export const Payoff: React.FC<{
  w?: number; h?: number; strike?: number; prem?: number; lo?: number; hi?: number; plMin?: number; plMax?: number;
  draw?: number; showAxes?: number; marks?: {x: number; show: number; color: string; label: string; below?: boolean}[];
  beShow?: number; strikeShow?: number; fontScale?: number;
}> = ({w = 940, h = 760, strike = 105, prem = 2, lo = 95, hi = 125, plMin = -400, plMax = 1500, draw = 1, showAxes = 1, marks = [], beShow = 0, strikeShow = 0, fontScale = 1}) => {
  const L = 70, R = w - 30, T = 30, B = h - 90;
  const X = (p: number) => L + ((p - lo) / (hi - lo)) * (R - L);
  const Y = (v: number) => T + ((plMax - v) / (plMax - plMin)) * (B - T);
  const pl = (p: number) => Math.max(0, p - strike) * 100 - prem * 100;
  const pEnd = lo + (hi - lo) * draw;
  const flatEnd = Math.min(pEnd, strike);
  const be = strike + prem;
  const fs = 30 * fontScale;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <g opacity={showAxes}>
        <line x1={L} y1={Y(0)} x2={R} y2={Y(0)} stroke={GREY} strokeWidth={3} />
        <line x1={L} y1={T} x2={L} y2={B} stroke={GREY} strokeWidth={3} />
        <text x={L + 12} y={Y(0) - 14} fontFamily={FONT} fontWeight={700} fontSize={fs * 0.85} fill={GREY}>$0</text>
        <text x={R} y={B + 60} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={fs * 0.85} fill={GREY}>STOCK PRICE AT EXPIRATION →</text>
      </g>
      {draw > 0 && <line x1={X(lo)} y1={Y(pl(lo))} x2={X(flatEnd)} y2={Y(pl(flatEnd))} stroke={RED} strokeWidth={12} strokeLinecap="round" />}
      {pEnd > strike && (
        <>
          <line x1={X(strike)} y1={Y(pl(strike))} x2={X(Math.min(pEnd, be))} y2={Y(pl(Math.min(pEnd, be)))} stroke={RED} strokeWidth={12} strokeLinecap="round" />
          {pEnd > be && <line x1={X(be)} y1={Y(0)} x2={X(pEnd)} y2={Y(pl(pEnd))} stroke={GREEN} strokeWidth={12} strokeLinecap="round" />}
        </>
      )}
      <g opacity={strikeShow}>
        <line x1={X(strike)} y1={T} x2={X(strike)} y2={B} stroke={WHITE} strokeWidth={3} strokeDasharray="12 12" opacity={0.6} />
        <text x={X(strike)} y={B + 40} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={fs} fill={WHITE}>${strike}</text>
      </g>
      <g opacity={beShow}>
        <circle cx={X(be)} cy={Y(0)} r={14} fill={WHITE} />
        <text x={X(be) + 22} y={Y(0) + 48} fontFamily={FONT} fontWeight={800} fontSize={fs} fill={WHITE}>BREAK-EVEN ${be}</text>
      </g>
      {marks.map((m, i) => (
        <g key={i} opacity={m.show}>
          <circle cx={X(m.x)} cy={Y(pl(m.x))} r={16} fill={m.color} />
          <text x={X(m.x) + (m.below ? 0 : -24)} y={Y(pl(m.x)) + (m.below ? 64 : -28)} textAnchor={m.below ? 'middle' : 'end'} fontFamily={FONT} fontWeight={800} fontSize={fs * 1.3} fill={m.color}>{m.label}</text>
        </g>
      ))}
    </svg>
  );
};
