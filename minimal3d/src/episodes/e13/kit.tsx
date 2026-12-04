// Minimal 3D CSS kit (from the Dec 4 #13 build). Fonts load via @fontsource/inter-tight.
import React from 'react';
import '@fontsource/inter-tight/400.css';
import '@fontsource/inter-tight/500.css';
import '@fontsource/inter-tight/600.css';
import '@fontsource/inter-tight/700.css';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const FONT = "'Inter Tight', sans-serif";
export const INK = '#0b0b0b';
export const PAPER = '#ecebe6';
export const WHITE = '#f4f4f1';
export const GREY = '#8d8d88';
export const GREEN = '#22a55a';
export const GREEN_D = '#2fd06f';
export const RED = '#e04444';
export const ease = Easing.bezier(0.22, 1, 0.36, 1);

export const useT = (f0: number, f1: number, e = ease) => {
  const fr = useCurrentFrame();
  return interpolate(fr, [f0, f1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
};
export const usePop = (f0: number, damping = 16) => {
  const fr = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: fr - f0, fps, config: {damping, mass: 0.8}});
};

export const DarkStudio: React.FC = () => (
  <AbsoluteFill style={{background: '#080808'}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 1100px 900px at 50% 8%, rgba(255,255,255,0.13), rgba(255,255,255,0.03) 55%, rgba(0,0,0,0) 75%)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 1000px 420px at 50% 74%, rgba(255,255,255,0.10), rgba(255,255,255,0) 70%)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.35) 100%)'}} />
  </AbsoluteFill>
);
export const PaperStudio: React.FC = () => (
  <AbsoluteFill style={{background: PAPER}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 1100px 900px at 50% 10%, rgba(255,255,255,0.9), rgba(255,255,255,0) 70%)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 70%, rgba(0,0,0,0.06) 100%)'}} />
  </AbsoluteFill>
);

// the real distressed ink star (public/star_white.png); dark version on paper
export const InkStar: React.FC<{size?: number; color?: string; glow?: number; id?: string}> = ({size = 60, color = WHITE, glow = 0}) => (
  <Img
    src={staticFile('star_white.png')}
    style={{width: size, height: size, objectFit: 'contain', filter: [color === INK || color === '#141414' ? 'invert(1)' : '', glow ? `drop-shadow(0 0 ${glow}px rgba(255,255,255,0.75))` : ''].join(' ') || undefined}}
  />
);

// distressed ink stamp (flat: no tilt)
export const Stamp: React.FC<{text: string; at: number; color?: string; size?: number; id: string}> = ({text, at, color = WHITE, size = 64, id}) => {
  const p = usePop(at, 11);
  const fr = useCurrentFrame();
  if (fr < at) return null;
  const s = interpolate(p, [0, 1], [1.6, 1]);
  return (
    <div style={{display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.6)}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={`st${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves={3} seed={7} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={6} result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves={1} seed={2} result="g" />
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.35" result="m" />
          <feComposite in="d" in2="m" operator="in" />
        </filter>
      </svg>
      <div style={{transform: `scale(${s})`, filter: `url(#st${id})`, border: `8px solid ${color}`, borderRadius: 14, padding: '10px 30px', color, fontFamily: FONT, fontWeight: 700, fontSize: size, letterSpacing: 4, whiteSpace: 'nowrap', textTransform: 'uppercase'}}>
        {text}
      </div>
    </div>
  );
};

export const Label: React.FC<{children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties}> = ({children, color = GREY, size = 26, style}) => (
  <div style={{fontFamily: FONT, fontWeight: 600, fontSize: size, letterSpacing: size * 0.16, color, textTransform: 'uppercase', whiteSpace: 'nowrap', ...style}}>{children}</div>
);

export const Num: React.FC<{children: React.ReactNode; color?: string; size?: number; weight?: number; style?: React.CSSProperties}> = ({children, color = WHITE, size = 96, weight = 500, style}) => (
  <div style={{fontFamily: FONT, fontWeight: weight, fontSize: size, letterSpacing: -size * 0.03, color, whiteSpace: 'nowrap', lineHeight: 1, ...style}}>{children}</div>
);

// glossy 3D contract card
export const ContractCard: React.FC<{hl?: number; rows: [string, string][]; title: string; kicker: string; logo?: string; status?: string; statusColor?: string; flat?: boolean}> = ({hl = -1, rows, title, kicker, logo, status, statusColor = WHITE, flat = false}) => {
  const fr = useCurrentFrame();
  const ry = -16 + Math.sin(fr / 70) * 4;
  const rx = 20 + Math.cos(fr / 90) * 2;
  const sheen = ((fr * 4) % 2600) - 900;
  return (
    <div style={{position: 'relative', width: 800, height: 500, perspective: 1800}}>
      <div style={{position: 'absolute', left: 80, right: 80, bottom: -70, height: 90, background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.75), rgba(0,0,0,0) 70%)', filter: 'blur(10px)'}} />
      <div
        style={{
          position: 'absolute', inset: 0, borderRadius: 40, overflow: 'hidden',
          transform: flat ? 'none' : `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(4deg)`,
          background: 'linear-gradient(150deg, #2e2e2e 0%, #141414 38%, #0a0a0a 100%)',
          border: '1.5px solid rgba(255,255,255,0.16)',
          boxShadow: '0 60px 120px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.25)',
          fontFamily: FONT, color: WHITE, padding: '46px 54px', boxSizing: 'border-box',
        }}
      >
        <div style={{position: 'absolute', top: -200, bottom: -200, left: sheen, width: 260, background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.07), rgba(255,255,255,0))', transform: 'rotate(18deg)'}} />
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
            {logo ? <Img src={staticFile(logo)} style={{height: 46, borderRadius: 12}} /> : null}
            <Label size={20} color="#a8a8a3">{kicker}</Label>
          </div>
          <InkStar size={56} />
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 26}}>
          <Num size={92} weight={600}>{title}</Num>
          {status ? (
            <div style={{border: `2.5px solid ${statusColor}`, color: statusColor, borderRadius: 999, padding: '6px 20px', fontSize: 24, fontWeight: 600, letterSpacing: 3}}>{status}</div>
          ) : null}
        </div>
        <div style={{marginTop: 22}}>
          {rows.map(([k, v], i) => (
            <div key={k} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '12px 0', borderTop: '1px solid rgba(255,255,255,0.14)', opacity: hl < 0 || hl === i ? 1 : 0.38}}>
              <Label size={22} color="#b4b4ae">{k}</Label>
              <div style={{fontSize: 36, fontWeight: 500}}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{position: 'absolute', bottom: 22, left: 54}}>
          <Label size={14} color="#6d6d68">jg.invests · my own trade, not a recommendation</Label>
        </div>
      </div>
    </div>
  );
};

// ink-bleed transition with the star at its center
export const InkBleed: React.FC<{at: number; dur?: number; color: string; id: string}> = ({at, dur = 16, color, id}) => {
  const fr = useCurrentFrame();
  if (fr < at || fr > at + dur + 8) return null;
  const t = interpolate(fr, [at, at + dur], [0, 1], {extrapolateRight: 'clamp', easing: Easing.bezier(0.5, 0, 0.3, 1)});
  const op = interpolate(fr, [at + dur, at + dur + 8], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: op, pointerEvents: 'none'}}>
      <svg width={1080} height={1920}>
        <defs>
          <filter id={`ib${id}`} x="-50%" y="-50%" width="200%" height="200%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={4} seed={9} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={160} />
          </filter>
        </defs>
        <circle cx={540} cy={1000} r={t * 1350} fill={color} filter={`url(#ib${id})`} />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 945, display: 'flex', justifyContent: 'center', opacity: interpolate(t, [0, 0.3, 0.8, 1], [0, 1, 1, 0])}}>
        <InkStar size={110} color={color === PAPER ? INK : WHITE} />
      </div>
    </AbsoluteFill>
  );
};
