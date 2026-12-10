// Draft: Buy / Hold / Sell opening ("logo & label"): company card with the logo + price, then the verdict stamp.
// Logo: captured from the company's own site at production time (here a text placeholder).
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, Easing} from 'remotion';
import {DarkStudio, ContractCard, Stamp, GREEN_D} from '../episodes/e13/kit';
import {WordCaptions} from './Attention';
import {NotAdvice} from './MinimalHooks';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const words: [string, number, number][] = [
  ["Here's", 0.3, 0.5], ['what', 0.5, 0.65], ['stocks', 0.65, 0.95], ["I'm", 0.95, 1.1], ['buying', 1.1, 1.45], ['this', 1.45, 1.6], ['week.', 1.6, 2.0],
];
export const BHS_OPEN_LEN = 105;
export const BhsOpen: React.FC = () => {
  const fr = useCurrentFrame();
  const y = interpolate(fr, [0, 12], [40, 0], {...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1)});
  return (
    <AbsoluteFill>
      <DarkStudio />
      <div style={{position: 'absolute', top: 640 + y, left: 140}}>
        <ContractCard flat title="NBIS" kicker="[ LOGO ]  Nebius Group" rows={[['Price', '$101.65'], ['As of', 'Dec 4 close'], ['My entry', '$165 · Nov']]} />
      </div>
      <div style={{position: 'absolute', top: 1260, left: 0, right: 0}}>
        <Stamp text="BUY" at={36} color={GREEN_D} size={110} id="bhs" />
      </div>
      <WordCaptions words={words} />
      <NotAdvice />
    </AbsoluteFill>
  );
};
