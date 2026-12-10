// Attention boosters for the minimal hooks (draft, 12/10/2026):
// 1) Word-by-word captions: each word lands on its timestamp; money/number words pop bigger and green.
// 2) Impact beat: when the graph tops out, a quick camera kick + a ring pulse from the ink star + the number pulses.
import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import words from '../episodes/e13/words.json';
import {FONT, WHITE, GREEN_D} from '../episodes/e13/kit';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
type W = [string, number, number];

export const WordCaptions: React.FC<{top?: number; maxChars?: number; words?: W[]}> = ({top = 300, maxChars = 26, words: wordsIn}) => {
  const fr = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = fr / fps;
  // group words into short lines (<= maxChars), show the line containing the current word
  const W = ((wordsIn ?? words) as W[]).map(([w, s, e]) => [w.replace(/^111$/, '$111'), s, e] as W);
  const lines: W[][] = []; let cur: W[] = [];
  for (const w of W) { const txt = [...cur, w].map((x) => x[0]).join(' '); if (cur.length && txt.length > maxChars) { lines.push(cur); cur = []; } cur.push(w); if (/[.?!]$/.test(w[0])) { lines.push(cur); cur = []; } }
  if (cur.length) lines.push(cur);
  const line = lines.find((l) => t >= l[0][1] - 0.05 && t < l[l.length - 1][2] + 0.3);
  if (!line || t < 0.3) return null;
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, height: 140, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14}}>
      {line.map(([w, s], i) => {
        if (t < s - 0.04) return <span key={i} style={{fontFamily: FONT, fontSize: 54, opacity: 0}}>{w}</span>;
        const key = /\$|\d/.test(w);
        const p = spring({frame: fr - Math.round((s - 0.04) * fps), fps, config: {damping: 16, mass: 0.5}});
        return (
          <span key={i} style={{fontFamily: FONT, fontWeight: key ? 600 : 500, fontSize: key ? 62 : 54, color: key ? GREEN_D : WHITE, display: 'inline-block', transform: `translateY(${(1 - p) * 12}px) scale(${key ? 0.9 + 0.1 * p : 1})`, opacity: Math.min(1, p * 1.5), filter: key ? `drop-shadow(0 0 8px ${GREEN_D}55)` : undefined}}>{w}</span>
        );
      })}
    </div>
  );
};

// camera kick multiplier around an impact time
export const useKick = (at: number) => {
  const fr = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = spring({frame: fr - Math.round(at * fps), fps, config: {damping: 9, mass: 0.6, stiffness: 180}});
  return fr < at * fps ? 1 : 1 + 0.02 * Math.sin(k * Math.PI);
};

export const Ring: React.FC<{x: number; y: number; at: number; color?: string}> = ({x, y, at, color = GREEN_D}) => {
  const fr = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = interpolate(fr, [at * fps, at * fps + 22], [0, 1], clamp);
  if (p <= 0 || p >= 1) return null;
  const r = 20 + 220 * p;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={1080} height={1920}>
        <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={4 * (1 - p) + 1} opacity={0.75 * (1 - p)} />
        <circle cx={x} cy={y} r={r * 0.6} fill="none" stroke={WHITE} strokeWidth={3 * (1 - p)} opacity={(1 - p) * 0.6} />
      </svg>
    </AbsoluteFill>
  );
};
