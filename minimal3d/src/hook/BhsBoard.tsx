// Monday Buy / Hold / Sell opening (Josh, 12/11/2026): three verdict columns flash in (TRIM / HOLD / BUY),
// then each company's logo tile drops in under its column. Logos: captured from each company's own site
// at production time (here: ticker tiles as placeholders). Colour only for meaning: TRIM red, HOLD grey, BUY green.
import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {DarkStudio, FONT, WHITE, GREEN_D, RED} from '../episodes/e13/kit';
import {WordCaptions} from './Attention';
import {NotAdvice} from './MinimalHooks';

export type Pick = {ticker: string; logo?: string};
export type BoardProps = {trim: Pick[]; hold: Pick[]; buy: Pick[]; words?: [string, number, number][]; note?: string};
const GREY_V = '#a9a9a4';
const COLS = [
  {key: 'trim', label: 'TRIM', color: RED},
  {key: 'hold', label: 'HOLD', color: GREY_V},
  {key: 'buy', label: 'BUY', color: GREEN_D},
] as const;

const Tile: React.FC<{p: Pick; at: number}> = ({p, at}) => {
  const fr = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: fr - at, fps, config: {damping: 15, mass: 0.6}});
  if (fr < at) return <div style={{width: 200, height: 200}} />;
  return (
    <div style={{width: 200, height: 200, borderRadius: 44, overflow: 'hidden', transform: `translateY(${(1 - s) * 26}px) scale(${0.9 + 0.1 * s})`, opacity: Math.min(1, s * 1.4),
      background: 'linear-gradient(150deg, #2e2e2e 0%, #141414 45%, #0a0a0a 100%)', border: '1.5px solid rgba(255,255,255,0.16)',
      boxShadow: '0 30px 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      {p.logo ? <Img src={staticFile(p.logo)} style={{width: '78%', height: '78%', objectFit: 'contain'}} />
        : <div style={{fontFamily: FONT, fontWeight: 700, fontSize: p.ticker.length > 3 ? 50 : 60, color: WHITE, letterSpacing: 1}}>{p.ticker}</div>}
    </div>
  );
};

const Header: React.FC<{label: string; color: string; at: number}> = ({label, color, at}) => {
  const fr = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (fr < at) return <div style={{height: 112}} />;
  const s = spring({frame: fr - at, fps, config: {damping: 13, mass: 0.5}});
  const flash = interpolate(fr - at, [0, 3, 9], [1, 1, 0], {extrapolateRight: 'clamp'});
  return (
    <div style={{height: 112, width: 270, borderRadius: 26, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center',
      transform: `scale(${1.25 - 0.25 * s})`, boxShadow: `0 0 ${30 + 50 * flash}px ${color}${flash > 0.05 ? '99' : '44'}, inset 0 2px 0 rgba(255,255,255,0.35)`}}>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 70, letterSpacing: 4, color: '#0b0b0b'}}>{label}</div>
    </div>
  );
};

export const BhsBoard: React.FC<BoardProps> = ({trim, hold, buy, words, note}) => {
  const fr = useCurrentFrame();
  const lists = {trim, hold, buy};
  // headers stamp in one after another (0.0 / 0.25 / 0.5 s), tiles drop in from 0.9 s, 0.18 s apart, column by column
  let n = 0;
  const push = 1 + interpolate(fr, [0, 150], [0, 0.04], {extrapolateRight: 'clamp', easing: Easing.bezier(0.4, 0, 0.3, 1)});
  return (
    <AbsoluteFill>
      <DarkStudio />
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 50%'}}>
        <div style={{position: 'absolute', top: 580, left: 60, width: 900, display: 'flex', justifyContent: 'space-between'}}>
          {COLS.map((c, ci) => (
            <div key={c.key} style={{width: 280, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34}}>
              <Header label={c.label} color={c.color} at={ci * 7} />
              {lists[c.key].map((p) => <Tile key={p.ticker} p={p} at={27 + 5.5 * n++} />)}
            </div>
          ))}
        </div>
      </AbsoluteFill>
      {note ? <div style={{position: 'absolute', top: 1700, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontSize: 22, letterSpacing: 3, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase'}}>{note}</div> : null}
      {words ? <WordCaptions words={words} /> : null}
      <NotAdvice />
    </AbsoluteFill>
  );
};

// mock: Josh's Dec 7 tickers, column placement is placeholder (his Dec 7 calls were all BUY)
const mockWords: [string, number, number][] = [
  ["Here's", 0.3, 0.5], ['what', 0.5, 0.65], ["I'm", 0.65, 0.8], ['trimming,', 0.8, 1.2], ['holding', 1.25, 1.6], ['and', 1.6, 1.7], ['buying', 1.7, 2.05], ['this', 2.05, 2.2], ['week.', 2.2, 2.6],
];
export const BHS_BOARD_LEN = 120;
export const BhsBoardMock: React.FC = () => (
  <BhsBoard trim={[{ticker: 'SLS'}]} hold={[{ticker: 'INTC'}, {ticker: 'BE'}]} buy={[{ticker: 'NBIS'}]} words={mockWords} note="Prices as of Dec 4 close" />
);
