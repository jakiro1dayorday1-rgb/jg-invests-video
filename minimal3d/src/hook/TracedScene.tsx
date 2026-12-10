// Day X fallback when Josh has no CSV: a TradingView screenshot traced into bars (tools/trace_tv.py),
// then drawn and animated in the house chart style with our own arrows and labels.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {DarkStudio, FONT, WHITE} from '../episodes/e13/kit';
import {NotAdvice} from './MinimalHooks';
import {VwapChart, Bar} from './VwapScene';
import nbis from './data/nbis_2026-12-10.json';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
type Traced = {bars: (Bar & {vwap: number | null})[]};
export const tracedBars = (d: Traced) => ({bars: d.bars.map(({o, h, l, c, v}) => ({o, h, l, c, v})), vwapLine: d.bars.map((b) => b.vwap)});

// demo dialogue (made up) over the real NBIS 1-min chart of Dec 10 (9:30-10:51, 81 bars)
const CAPS = [
  {t: 'Nebius ripped at the open,', s: 0.4, e: 2.0},
  {t: 'but lost VWAP right at ten,', s: 2.1, e: 3.6},
  {t: 'and never got back above it.', s: 3.7, e: 5.4},
  {t: 'It even broke the lower band.', s: 5.5, e: 7.4},
];
const Caps: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const c = CAPS.find((x) => t >= x.s && t < x.e + 0.3);
  if (!c) return null;
  const p = interpolate(t, [c.s, c.s + 0.15], [0, 1], clamp);
  return <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 50, color: WHITE, opacity: p}}>{c.t}</div>;
};

export const TRACED_DEMO_LEN = 8 * 30;
export const TracedDemo: React.FC = () => {
  const {bars, vwapLine} = tracedBars(nbis as Traced);
  return (
    <AbsoluteFill style={{background: '#080808'}}>
      <DarkStudio />
      <VwapChart bars={bars} vwapLine={vwapLine} width={850} note="Traced from TradingView chart · NBIS 1-min · Dec 10"
        times={[{bar: 0, label: '9:30'}, {bar: 30, label: '10:00'}, {bar: 60, label: '10:30'}]}
        cues={[
          {at: 2.6, target: 'vwap', label: 'VWAP', bar: 31},
          {at: 4.3, target: 'price', label: 'Below VWAP', bar: 55},
          {at: 6.0, target: 'lower', label: 'Lower band', bar: 61},
        ]} />
      <Caps />
      <NotAdvice />
    </AbsoluteFill>
  );
};
