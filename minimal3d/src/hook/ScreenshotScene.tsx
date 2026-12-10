// Fallback "Day X" chart (no CSV): a TradingView screenshot as a framed card (not full screen), slow push,
// with short supporting text around it timed to the dialogue (no arrows on the screenshot itself).
import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {DarkStudio, FONT, WHITE} from '../episodes/e13/kit';
import {NotAdvice} from './MinimalHooks';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export type Note = {at: number; text: string; side: 'above' | 'below'};

export const ScreenshotCard: React.FC<{src: string; credit: string; notes: Note[]; top?: number; size?: number}> = ({src, credit, notes, top = 520, size = 900}) => {
  const fr = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const inP = spring({frame: fr, fps, config: {damping: 18, mass: 0.8}});
  const push = 1 + interpolate(fr, [0, durationInFrames], [0, 0.05], clamp);
  const left = (1080 - size) / 2;
  const shown = notes.filter((n) => fr >= n.at * fps);
  const cur = shown[shown.length - 1];
  return (
    <>
      <div style={{position: 'absolute', top, left, width: size, height: size, transform: `scale(${(0.94 + 0.06 * inP) * push})`, opacity: 1, borderRadius: 28, overflow: 'hidden', border: '1.5px solid rgba(255,255,255,0.16)', boxShadow: '0 50px 110px rgba(0,0,0,0.75)'}}>
        <Img src={staticFile(src)} style={{width: size, height: size, display: 'block'}} />
      </div>
      <div style={{position: 'absolute', top: top + size + 22, left, fontFamily: FONT, fontSize: 18, letterSpacing: 2, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase'}}>{credit}</div>
      {cur ? (() => {
        const p = spring({frame: fr - Math.round(cur.at * fps), fps, config: {damping: 14, mass: 0.6}});
        const y = cur.side === 'above' ? top - 104 : top + size + 64;
        return (
          <div key={cur.text} style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <div style={{transform: `translateY(${(1 - p) * 20}px)`, opacity: Math.min(1, p * 1.5), fontFamily: FONT, fontWeight: 600, fontSize: 46, color: WHITE, borderBottom: '4px solid rgba(255,255,255,0.8)', paddingBottom: 6, whiteSpace: 'nowrap'}}>{cur.text}</div>
          </div>
        );
      })() : null}
    </>
  );
};

const DEMO_CAPS = [
  {t: 'Nebius ran early this morning,', s: 0.3, e: 2.0},
  {t: 'then lost VWAP around ten,', s: 2.1, e: 3.8},
  {t: 'and never got back above it.', s: 3.9, e: 5.8},
];
const Caps: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const c = DEMO_CAPS.find((x) => t >= x.s && t < x.e + 0.3);
  if (!c) return null;
  const p = interpolate(t, [c.s, c.s + 0.15], [0, 1], clamp);
  return <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 50, color: WHITE, opacity: p}}>{c.t}</div>;
};

export const SHOT_DEMO_LEN = 6 * 30;
export const ShotDemo: React.FC = () => (
  <AbsoluteFill style={{background: '#080808'}}>
    <DarkStudio />
    <ScreenshotCard src="dayx/nbis_tv_2026-12-10.png" credit="Chart: TradingView · NBIS · 1-min · Dec 10 · 15-min delayed" top={560} size={900} notes={[
      {at: 0.6, text: 'Blue line = VWAP', side: 'below'},
      {at: 2.3, text: 'Lost VWAP ~10:00', side: 'below'},
      {at: 4.1, text: 'Stayed below it', side: 'below'},
    ]} />
    <Caps />
    <NotAdvice />
  </AbsoluteFill>
);
