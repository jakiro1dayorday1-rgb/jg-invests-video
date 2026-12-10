// Demo: #13's hook rebuilt with the hook kit (numbers only from Josh's NBIS trade).
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import caps from '../episodes/e13/captions.json';
import {DarkStudio, Label, Stamp, FONT, WHITE} from '../episodes/e13/kit';
import {HookStage, Depth, BigNumber, DrawLine, RowCascade, Chips, LightSweep} from './HookKit';

const f = (s: number) => Math.round(s * 30);
export const HOOK_DEMO_LEN = f(4.5);
// covered call P/L at expiry, measured from $109.25 (NBIS when the call was sold), 100 shares + $112 credit
const pl = (s: number) => (Math.min(s, 170) - 109.25) * 100 + 112;
const PTS: [number, number][] = [90, 100, 108.13, 120, 140, 160, 170, 185, 200].map((s) => [s, pl(s)]);

const Caption: React.FC = () => {
  const t = useCurrentFrame() / 30;
  if (t < 0.5) return null;
  let c: {t: string; s: number; e: number} | undefined;
  for (const x of caps as {t: string; s: number; e: number}[]) if (t >= x.s - 0.05 && t < x.e + 0.35) c = x;
  if (!c) return null;
  const p = interpolate(t, [c.s - 0.05, c.s + 0.12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 300, left: 0, right: 0, height: 120, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{fontFamily: FONT, fontWeight: 500, fontSize: c.t.length > 32 ? 44 : 50, color: WHITE, whiteSpace: 'nowrap', opacity: p, transform: `translateY(${(1 - p) * 10}px)`}}>{c.t}</div>
    </div>
  );
};

export const HookDemo13: React.FC = () => (
  <AbsoluteFill style={{background: '#080808'}}>
    <Audio src={staticFile('e13/voice.wav')} />
    <DarkStudio />
    <HookStage dur={4.5}>
      <Depth depth={0.3}>
        <DrawLine points={PTS} top={880} height={330} from={0.15} to={1.7} marks={[{x: 170, label: 'Capped at $170', at: 1.45}]} note="P/L at expiry from ~$109 · my own trade" />
      </Depth>
      <Depth depth={0.6}>
        <BigNumber text="+$112" top={450} sub="Credit, up front · 1 contract" />
        <Chips items={['NBIS', 'Sold 1 call', 'Own 100 shares']} top={745} start={0.45} gap={0.18} />
      </Depth>
      <Depth depth={0.9}>
        <RowCascade rows={[['Strike', '$170'], ['Expires', 'Dec 31'], ['Premium', '$1.12 / share']]} top={1290} start={1.15} gap={0.28} />
      </Depth>
      <Sequence from={f(2.35)} layout="none">
        <div style={{position: 'absolute', top: 960, left: 0, right: 0}}><Stamp text="Covered call" at={0} size={76} id="hk" /></div>
      </Sequence>
    </HookStage>
    <LightSweep at={0.1} dur={1.3} />
    <div style={{position: 'absolute', top: 168, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
      <Label size={30} color="#d6d6d1">Trade recap · Covered call</Label>
      <Label size={18} color="#7a7a75">My own trade, not a recommendation</Label>
    </div>
    <Caption />
  </AbsoluteFill>
);
