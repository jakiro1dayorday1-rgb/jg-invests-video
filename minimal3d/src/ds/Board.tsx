// Daily Slice long-form storyboard: 6 beats x 3 style directions, 16:9 stills.
// Topic: "$100 a month in the S&P 500 for 20 years". Numbers marked ## are computed at build from real data.
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Img, staticFile, useVideoConfig, delayRender, continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import '@fontsource/inter-tight/400.css';
import '@fontsource/inter-tight/500.css';
import '@fontsource/inter-tight/600.css';
import '@fontsource/inter-tight/700.css';
import '@fontsource/inter-tight/800.css';
import {INDEX, PORT, PAID, MONTHS, yearOf} from './data';

const F = "'Inter Tight', sans-serif";
const BG = '#0d0f13', PANEL = '#1a1d23', SAFF = '#FFC83E', SAFF2 = '#B8912E', RED = '#E5484D', GREEN = '#2DBE7A', GREY = '#8E9198', INK = '#F2F2EE';
const W = 1920, H = 1080;

// ---------- shared 2D pieces ----------
const SliceMark: React.FC<{size?: number; stroke?: string}> = ({size = 64, stroke = SAFF}) => (
  <svg width={size} height={size} viewBox="-150 -10 300 330">
    <g fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round">
      <path d="M0,300 L-126.8,28.1 A300,300 0 0,1 126.8,28.1 Z" strokeWidth={16} />
      <path d="M-106.5,71.6 A252,252 0 0,1 106.5,71.6" strokeWidth={14} />
      <polygon points="-50.7,122.5 -62,129 -73.3,122.5 -73.3,109.5 -62,103 -50.7,109.5" strokeWidth={12} />
      <polygon points="73.3,117.5 62,124 50.7,117.5 50.7,104.5 62,98 73.3,104.5" strokeWidth={12} />
      <polygon points="19.9,208 6,216 -7.9,208 -7.9,192 6,184 19.9,192" strokeWidth={12} />
    </g>
  </svg>
);
const Brand: React.FC = () => (
  <div style={{position: 'absolute', top: 44, right: 60, display: 'flex', alignItems: 'center', gap: 14}}>
    <SliceMark size={58} />
    <div style={{fontFamily: F, lineHeight: 1}}>
      <div style={{fontWeight: 800, fontSize: 30, color: INK, letterSpacing: 1}}>DAILY</div>
      <div style={{fontWeight: 600, fontSize: 20, color: SAFF, letterSpacing: 7, marginTop: 2}}>SLICE</div>
    </div>
  </div>
);
const Series: React.FC<{text?: string}> = ({text = 'DAILY SLICE EXPLAINS · WHAT IF'}) => (
  <div style={{position: 'absolute', top: 58, left: 70, fontFamily: F, fontWeight: 600, fontSize: 20, letterSpacing: 5, color: GREY}}>{text}</div>
);
const Foot: React.FC<{src: string}> = ({src}) => (
  <div style={{position: 'absolute', bottom: 34, left: 70, right: 70, display: 'flex', justifyContent: 'space-between', fontFamily: F, fontSize: 19, color: '#6c707a'}}>
    <span><b style={{color: SAFF, letterSpacing: 3, fontWeight: 700}}>SOURCE </b>{src}</span>
    <span>Hypothetical, based on historical prices. Not financial advice.</span>
  </div>
);
const Cap: React.FC<{text: string; top?: number}> = ({text, top = 920}) => (
  <div style={{position: 'absolute', top, left: 0, right: 0, textAlign: 'center', fontFamily: F, fontWeight: 600, fontSize: 40, color: INK}}>{text}</div>
);
const Hl: React.FC<{children: React.ReactNode; c?: string}> = ({children, c = SAFF}) => (
  <span style={{background: c, color: c === SAFF ? '#14161B' : '#fff', padding: '0 10px', boxShadow: `0 0 28px ${c}88`, boxDecorationBreak: 'clone' as any}}>{children}</span>
);
const LN: React.FC<{label: string; value: React.ReactNode; color?: string; size?: number; align?: 'left' | 'center' | 'right'; lc?: string}> = ({label, value, color = INK, size = 96, align = 'left', lc = GREY}) => (
  <div style={{textAlign: align}}>
    <div style={{fontFamily: F, fontWeight: 600, fontSize: 24, letterSpacing: 4, color: lc}}>{label}</div>
    <div style={{fontFamily: F, fontWeight: 400, fontSize: size, letterSpacing: -2, color, lineHeight: 1.05, marginTop: 6, whiteSpace: 'nowrap'}}>{value}</div>
  </div>
);
const Tile: React.FC<{icon: React.ReactNode; label: string; glow?: boolean}> = ({icon, label, glow}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
    <div style={{width: 210, height: 210, borderRadius: 22, background: '#20242b', border: `2px solid ${glow ? SAFF : '#3a3f48'}`, boxShadow: glow ? `0 0 40px ${SAFF}55` : '0 18px 40px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{icon}</div>
    <div style={{fontFamily: F, fontWeight: 500, fontSize: 30, color: INK}}>{label}</div>
  </div>
);
const Ico = {
  cash: <svg width={120} height={120} viewBox="0 0 100 100"><rect x={8} y={26} width={84} height={48} rx={6} fill="none" stroke={SAFF} strokeWidth={5} /><circle cx={50} cy={50} r={12} fill="none" stroke={SAFF} strokeWidth={5} /><text x={50} y={57} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={18} fill={SAFF}>$</text></svg>,
  cal: <svg width={120} height={120} viewBox="0 0 100 100"><rect x={12} y={18} width={76} height={70} rx={8} fill="none" stroke={INK} strokeWidth={5} /><line x1={12} y1={38} x2={88} y2={38} stroke={INK} strokeWidth={5} />{[0, 1, 2, 3].map((i) => <rect key={i} x={22 + i * 16} y={50} width={10} height={10} fill={i === 0 ? SAFF : INK} />)}{[0, 1, 2, 3].map((i) => <rect key={'b' + i} x={22 + i * 16} y={68} width={10} height={10} fill={INK} opacity={0.5} />)}</svg>,
  index: <svg width={120} height={120} viewBox="0 0 100 100"><polyline points="10,78 30,62 44,70 62,40 74,48 90,20" fill="none" stroke={GREEN} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" /><line x1={10} y1={88} x2={90} y2={88} stroke={GREY} strokeWidth={4} /></svg>,
  loop: <svg width={120} height={120} viewBox="0 0 100 100"><path d="M78 40 A30 30 0 1 0 80 62" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" /><path d="M66 40 L80 40 L80 26" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /><text x={50} y={58} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={20} fill={SAFF}>DIV</text></svg>,
};

// ---------- chart (SVG + canvas versions) ----------
const lo = Math.min(...PORT), hi = Math.max(...PORT);
type Win = [number, number];
const FULL: Win = [0, MONTHS - 1];
const winMax = (win: Win) => Math.max(...PORT.slice(win[0], win[1] + 1), ...PAID.slice(win[0], win[1] + 1)) * 1.08;
const xOf = (i: number, w: number, win: Win) => ((i - win[0]) / (win[1] - win[0])) * w;
const chartPts = (w: number, h: number, upTo = MONTHS, series = PORT, win: Win = FULL) => {
  const pts: [number, number][] = []; const mx = winMax(win);
  for (let i = win[0]; i <= Math.min(upTo - 1, win[1]); i++) pts.push([xOf(i, w, win), h - (series[i] / mx) * h]);
  return pts;
};
const idxPts = (w: number, h: number, win: Win) => { const sl = INDEX.slice(win[0], win[1] + 1); const mx = Math.max(...sl) * 1.08; return sl.map((v, k) => [xOf(win[0] + k, w, win), h - (v / mx) * h] as [number, number]); };
const under = (() => { const a: number[] = []; PORT.forEach((v, i) => { if (v < PAID[i]) a.push(i); }); return a; })();
const yearsIn = (win: Win) => { const a = Math.ceil(yearOf(win[0])), b = Math.floor(yearOf(win[1])); const span = b - a; const step = span > 10 ? 5 : 1; const out: number[] = []; for (let y = a; y <= b; y += step) out.push(y); return out; };
const crashIdx = [Math.round((2007.8 - 2007) * 12), Math.round((2009.2 - 2007) * 12)];
const peakBefore = (() => { let p = 0; for (let i = 0; i < crashIdx[1]; i++) if (PORT[i] > PORT[p]) p = i; return p; })();
const trough = (() => { let t = peakBefore; for (let i = peakBefore; i < crashIdx[1] + 6; i++) if (PORT[i] < PORT[t]) t = i; return t; })();

const ChartSVG: React.FC<{w: number; h: number; upTo?: number; showPaid?: boolean; crash?: boolean; dd?: boolean; marker?: boolean; win?: Win; idx?: boolean}> = ({w, h, upTo = MONTHS, showPaid, crash, dd, marker, win = FULL, idx}) => {
  const pts = chartPts(w, h, upTo, PORT, win);
  const paid = chartPts(w, h, upTo, PAID, win);
  const d = 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' L');
  const X = (i: number) => xOf(i, w, win);
  const last = pts[pts.length - 1];
  return (
    <svg width={w} height={h + 50} viewBox={`0 0 ${w} ${h + 50}`} style={{overflow: 'visible'}}>
      <defs>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <linearGradient id="fillg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SAFF} stopOpacity="0.22" /><stop offset="1" stopColor={SAFF} stopOpacity="0" /></linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={0} x2={w} y1={h * f} y2={h * f} stroke="#2a2e36" strokeWidth={1.5} />)}
      {crash && <rect x={X(crashIdx[0])} y={0} width={X(crashIdx[1]) - X(crashIdx[0])} height={h} fill={RED} opacity={0.12} />}
      <path d={`${d} L${last[0]},${h} L0,${h} Z`} fill="url(#fillg)" />
      {showPaid && <path d={'M' + paid.map((p) => p.join(',')).join(' L')} fill="none" stroke={GREY} strokeWidth={3} strokeDasharray="10 10" />}
      <path d={d} fill="none" stroke={SAFF} strokeWidth={5} filter="url(#glow)" strokeLinejoin="round" />
      {idx && <path d={'M' + idxPts(w, h, win).slice(0, Math.max(1, upTo - win[0])).map((p) => p.join(',')).join(' L')} fill="none" stroke={RED} strokeWidth={3.5} opacity={0.85} />}
      {dd && (() => {
        const all = chartPts(w, h, MONTHS, PORT, win); const u = under.filter((i) => i >= win[0] && i <= win[1]);
        if (!u.length) return null; const seg = all.slice(u[0] - win[0], u[u.length - 1] + 1 - win[0]);
        return <path d={'M' + seg.map((p) => p.join(',')).join(' L')} fill="none" stroke={RED} strokeWidth={8} filter="url(#glow)" />;
      })()}
      {marker && <circle cx={last[0]} cy={last[1]} r={13} fill={SAFF} filter="url(#glow)" />}
      {yearsIn(win).map((y) => <text key={y} x={xOf((y - 2007) * 12, w, win)} y={h + 42} textAnchor="middle" fontFamily={F} fontSize={24} fill={GREY}>{y}</text>)}
    </svg>
  );
};
const drawChartCanvas = (x: CanvasRenderingContext2D, ox: number, oy: number, w: number, h: number, opts: {crash?: boolean; dd?: boolean; paid?: boolean; win?: Win; idx?: boolean} = {}) => {
  const win = opts.win ?? FULL;
  const pts = chartPts(w, h, MONTHS, PORT, win).map(([a, b]) => [a + ox, b + oy]);
  x.strokeStyle = '#2a2e36'; x.lineWidth = 2;
  [0.25, 0.5, 0.75].forEach((f) => { x.beginPath(); x.moveTo(ox, oy + h * f); x.lineTo(ox + w, oy + h * f); x.stroke(); });
  if (opts.crash) { x.fillStyle = 'rgba(229,72,77,0.14)'; const a = xOf(crashIdx[0], w, win), b = xOf(crashIdx[1], w, win); x.fillRect(ox + a, oy, b - a, h); }
  const g = x.createLinearGradient(0, oy, 0, oy + h); g.addColorStop(0, 'rgba(255,200,62,0.25)'); g.addColorStop(1, 'rgba(255,200,62,0)');
  x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.lineTo(ox + w, oy + h); x.lineTo(ox, oy + h); x.closePath(); x.fillStyle = g; x.fill();
  if (opts.paid) { const pp = chartPts(w, h, MONTHS, PAID, win); x.setLineDash([14, 14]); x.strokeStyle = GREY; x.lineWidth = 4; x.beginPath(); pp.forEach(([a, b], i) => (i ? x.lineTo(a + ox, b + oy) : x.moveTo(a + ox, b + oy))); x.stroke(); x.setLineDash([]); }
  if (opts.idx) { x.strokeStyle = RED; x.globalAlpha = 0.85; x.lineWidth = 5; x.beginPath(); idxPts(w, h, win).forEach(([a, b], i) => (i ? x.lineTo(a + ox, b + oy) : x.moveTo(a + ox, b + oy))); x.stroke(); x.globalAlpha = 1; }
  x.shadowColor = SAFF; x.shadowBlur = 24; x.strokeStyle = SAFF; x.lineWidth = 7; x.lineJoin = 'round';
  x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke();
  if (opts.dd) { const u = under.filter((i) => i >= win[0] && i <= win[1]); x.shadowColor = RED; x.strokeStyle = RED; x.lineWidth = 9; x.beginPath(); pts.slice(u[0] - win[0], u[u.length - 1] + 1 - win[0]).forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); }
  x.shadowBlur = 0;
  x.fillStyle = GREY; x.font = '500 30px "Inter Tight"'; x.textAlign = 'center';
  yearsIn(win).forEach((y) => x.fillText(String(y), ox + xOf((y - 2007) * 12, w, win), oy + h + 48));
  x.textAlign = 'left';
};

const Legend: React.FC<{items: [string, string, boolean?][]}> = ({items}) => (
  <div style={{display: 'flex', gap: 30, fontFamily: F, fontSize: 24, color: INK}}>{items.map(([l, c, dash]) => <span key={l} style={{display: 'flex', alignItems: 'center', gap: 10}}><span style={{width: 34, height: 0, borderTop: `4px ${dash ? 'dashed' : 'solid'} ${c}`}} />{l}</span>)}</div>
);
const legendDraw = (x: CanvasRenderingContext2D, ox: number, oy: number, items: [string, string, boolean?][]) => { let cx = ox; x.font = '500 34px "Inter Tight"'; items.forEach(([l, c, d]) => { x.strokeStyle = c; x.lineWidth = 6; x.setLineDash(d ? [10, 8] : []); x.beginPath(); x.moveTo(cx, oy - 11); x.lineTo(cx + 44, oy - 11); x.stroke(); x.setLineDash([]); x.fillStyle = '#f2f2ee'; x.fillText(l, cx + 58, oy); cx += 58 + x.measureText(l).width + 50; }); };
const Headline: React.FC<{outlet: string; date: string; children: React.ReactNode; w?: number}> = ({outlet, date, children, w = 760}) => (
  <div style={{width: w, background: '#fff', borderRadius: 10, boxShadow: '0 30px 70px rgba(0,0,0,0.6)', overflow: 'hidden'}}>
    <div style={{background: '#111', color: '#fff', fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 30, padding: '14px 22px', display: 'flex', justifyContent: 'space-between'}}><span>{outlet}</span><span style={{fontFamily: F, fontSize: 18, fontWeight: 500, color: '#aaa', alignSelf: 'center'}}>{date}</span></div>
    <div style={{padding: '22px 26px 30px', fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 44, lineHeight: 1.18, color: '#111'}}>{children}</div>
    <div style={{padding: '0 26px 18px', fontFamily: F, fontSize: 16, color: '#999', letterSpacing: 2}}>STORYBOARD STAND-IN · REAL CAPTURE AT BUILD</div>
  </div>
);
const Shell: React.FC<{src: string; children: React.ReactNode; bg?: string}> = ({src, children, bg = BG}) => (
  <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
    {children}
    <Series />
    <Brand />
    <Foot src={src} />
  </AbsoluteFill>
);
const SRC = 'S&P 500 total return, monthly · chart shape ILLUSTRATIVE in this storyboard';

// ================= STYLE A: TERMINAL (flat, chart-first) =================
const A: Record<string, React.FC> = {
  hook: () => (
    <Shell src="Daily Slice · numbers computed at build">
      <AbsoluteFill style={{background: `radial-gradient(ellipse 900px 600px at 50% 40%, ${SAFF}22, transparent 70%)`}} />
      <div style={{position: 'absolute', top: 250, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 46}}>
        <Tile icon={Ico.cash} label="$100 a month" />
        <div style={{fontFamily: F, fontWeight: 300, fontSize: 90, color: GREY}}>×</div>
        <Tile icon={Ico.cal} label="20 years" />
        <div style={{fontFamily: F, fontWeight: 300, fontSize: 90, color: GREY}}>=</div>
        <Tile icon={<div style={{fontFamily: F, fontWeight: 800, fontSize: 130, color: SAFF}}>?</div>} label="How much?" glow />
      </div>
      <Cap text="What if you put $100 a month into the S&P 500 for 20 years?" top={720} />
    </Shell>
  ),
  setup: () => (
    <Shell src="Daily Slice · assumptions shown on screen for the whole video">
      <div style={{position: 'absolute', top: 210, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30}}>
        <Tile icon={Ico.cash} label="$100 every month" />
        <svg width={110} height={20}><line x1={0} y1={10} x2={96} y2={10} stroke={SAFF} strokeWidth={4} strokeDasharray="10 8" /><polygon points="96,2 110,10 96,18" fill={SAFF} /></svg>
        <Tile icon={Ico.index} label="S&P 500 index fund" glow />
        <svg width={110} height={20}><line x1={0} y1={10} x2={96} y2={10} stroke={SAFF} strokeWidth={4} strokeDasharray="10 8" /><polygon points="96,2 110,10 96,18" fill={SAFF} /></svg>
        <Tile icon={Ico.loop} label="Dividends reinvested" />
      </div>
      <div style={{position: 'absolute', top: 640, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 18}}>
        {['Dec 2006 → Nov 2026', '240 deposits', 'No fees or taxes', 'Never sold'].map((t) => (
          <div key={t} style={{fontFamily: F, fontWeight: 600, fontSize: 28, color: INK, border: '2px solid #3a3f48', borderRadius: 999, padding: '12px 26px'}}>{t}</div>
        ))}
      </div>
      <Cap text="Here are the rules: same day every month, no matter what." top={820} />
    </Shell>
  ),
  crash: () => (
    <Shell src={SRC}>
      <div style={{position: 'absolute', top: 140, left: 100, fontFamily: F, fontWeight: 600, fontSize: 42, color: '#f08a8d'}}>Your account, month by month</div>
      <div style={{position: 'absolute', top: 220, left: 100, width: 1140, height: 600, background: PANEL, borderRadius: 24, padding: 40, boxSizing: 'border-box'}}>
        <ChartSVG w={1060} h={430} upTo={30} crash marker win={[0, 47]} idx showPaid /><div style={{marginTop: 4}}><Legend items={[['Your account', SAFF], ['What you deposited', GREY, true], ['S&P 500 index', RED]]} /></div>
      </div>
      <div style={{position: 'absolute', top: 300, left: 1090, transform: 'rotate(2deg)'}}>
        <Headline w={700} outlet="The Newspaper" date="Sept. 15, 2008"><Hl c={RED}>Lehman files for bankruptcy</Hl>, markets plunge</Headline>
      </div>
      <Cap text="Then 2008 happens. The S&P 500 falls by more than half." top={880} />
    </Shell>
  ),
  catch: () => (
    <Shell src={SRC}>
      <div style={{position: 'absolute', top: 140, left: 100, fontFamily: F, fontWeight: 600, fontSize: 42, color: '#f08a8d'}}>The worst stretch</div>
      <div style={{position: 'absolute', top: 220, left: 100, width: 1240, height: 600, background: PANEL, borderRadius: 24, padding: 40, boxSizing: 'border-box'}}>
        <ChartSVG w={1160} h={430} dd showPaid win={[0, 59]} /><div style={{marginTop: 4}}><Legend items={[['Below what you put in', RED], ['What you deposited', GREY, true]]} /></div>
      </div>
      <div style={{position: 'absolute', top: 300, left: 1420}}>
        <LN label="ACCOUNT VS. DEPOSITS" value="−$#,###" color={RED} lc={RED} size={110} />
        <div style={{height: 40}} />
        <LN label="MONTHS BELOW" value="##" size={96} />
      </div>
      <Cap text="Your account sank below what you put in. Would you keep buying?" top={880} />
    </Shell>
  ),
  reveal: () => (
    <Shell src={SRC}>
      <div style={{position: 'absolute', top: 180, left: 100, width: 1100, height: 640, background: PANEL, borderRadius: 24, padding: 40, boxSizing: 'border-box'}}>
        <ChartSVG w={1020} h={510} showPaid marker />
      </div>
      <div style={{position: 'absolute', top: 260, left: 1300}}>
        <LN label="YOU PUT IN" value="$24,000" size={110} />
        <div style={{height: 50}} />
        <LN label="IT GREW TO" value="$##,###" color={SAFF} lc={SAFF} size={140} />
        <div style={{marginTop: 24, fontFamily: F, fontSize: 26, color: GREY}}>Dashed line = what you deposited</div>
      </div>
      <Cap text="You put in $24,000. Here's what it turned into." top={880} />
    </Shell>
  ),
  compare: () => {
    const bars: [string, number, string, string][] = [['Cash', 0.33, '$24,000', GREY], ['Savings acct.', 0.42, '$##,###', '#c9cbd1'], ['S&P 500', 0.95, '$##,###', SAFF]];
    return (
      <Shell src={SRC + ' · savings rate history at build'}>
        <div style={{position: 'absolute', top: 140, left: 100}}><span style={{fontFamily: F, fontWeight: 600, fontSize: 40, background: '#e1306c00', color: '#14161B'}}><Hl>Same $100 a month, three places</Hl></span></div>
        <div style={{position: 'absolute', top: 250, left: 140, width: 1100, height: 560, borderLeft: '2px solid #3a3f48', borderBottom: '2px solid #3a3f48', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around'}}>
          {bars.map(([l, v, s, c]) => (
            <div key={l} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 200}}>
              <div style={{fontFamily: F, fontWeight: 600, fontSize: 36, color: c, marginBottom: 12}}>{s}</div>
              <div style={{width: 130, height: v * 470, background: c, boxShadow: c === SAFF ? `0 0 40px ${SAFF}66` : undefined, borderRadius: '6px 6px 0 0'}} />
              <div style={{position: 'absolute', bottom: -60, fontFamily: F, fontSize: 30, color: INK}} />
            </div>
          ))}
        </div>
        <div style={{position: 'absolute', top: 830, left: 140, width: 1100, display: 'flex', justifyContent: 'space-around', fontFamily: F, fontSize: 30, color: INK}}>{bars.map(([l]) => <span key={l} style={{width: 200, textAlign: 'center'}}>{l}</span>)}</div>
        <div style={{position: 'absolute', top: 300, left: 1360, width: 470, fontFamily: F, fontSize: 34, lineHeight: 1.35, color: INK}}>
          <div style={{fontWeight: 700, letterSpacing: 4, fontSize: 22, color: SAFF, marginBottom: 14}}>MY HONEST TAKE</div>
          The hard part was never picking the fund. It was buying through 2008.
        </div>
      </Shell>
    );
  },
};

// ================= 3D helpers (minimal-3D engine, Daily Slice gold) =================
const tex = (w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const ls = (x: CanvasRenderingContext2D, v: string) => ((x as any).letterSpacing = v);
const Setup: React.FC<{cam: [number, number, number]; look: [number, number, number]; fov?: number; warm?: boolean}> = ({cam, look, fov = 32, warm}) => {
  const {gl, scene, camera} = useThree();
  useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.6;
    scene.background = new THREE.Color('#0b0c0f'); scene.fog = new THREE.Fog('#0b0c0f', 12, 30);
  }, [gl, scene]);
  useMemo(() => { camera.position.set(...cam); camera.lookAt(...look); (camera as THREE.PerspectiveCamera).fov = fov; camera.updateProjectionMatrix(); }, [camera, cam, look, fov]);
  return null;
};
const Lights: React.FC = () => (
  <>
    <ambientLight intensity={0.12} />
    <directionalLight position={[4, 9, 6]} intensity={2.0} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} shadow-bias={-0.0004} shadow-radius={6} />
    <spotLight position={[-6, 5, -5]} intensity={40} angle={0.7} penumbra={1} color="#ffd98a" />
    <spotLight position={[7, 5, -4]} intensity={30} angle={0.7} penumbra={1} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[90, 90]} /><meshStandardMaterial color="#111215" roughness={0.5} metalness={0.25} /></mesh>
  </>
);
const Stage: React.FC<{cam: [number, number, number]; look: [number, number, number]; fov?: number; children: React.ReactNode}> = ({cam, look, fov, children}) => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} shadows gl={{antialias: true}} camera={{fov: fov ?? 32, near: 0.1, far: 100, position: cam}}>
        <Setup cam={cam} look={look} fov={fov} /><Lights />{children}
      </ThreeCanvas>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 1300px 800px at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />
    </AbsoluteFill>
  );
};
const rr = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
};
const Card: React.FC<{face: THREE.Texture; pos?: [number, number, number]; rot?: [number, number, number]; w?: number; h?: number; light?: boolean}> = ({face, pos = [0, 1.2, 0], rot = [-0.12, 0.2, 0.02], w = 3.6, h = 2.1, light}) => {
  const geo = useMemo(() => { const g = new THREE.ExtrudeGeometry(rr(w, h, 0.14), {depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 4, curveSegments: 16}); g.center(); return g; }, [w, h]);
  return (
    <group position={pos} rotation={rot}>
      <mesh geometry={geo} castShadow><meshPhysicalMaterial color={light ? '#f3f2ec' : '#16181c'} metalness={light ? 0 : 0.5} roughness={0.3} clearcoat={1} clearcoatRoughness={0.15} /></mesh>
      <mesh position={[0, 0, 0.047]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={face} transparent toneMapped={false} /></mesh>
    </group>
  );
};
// gold pizza-slice object: extruded wedge + crust arc, brushed gold
const GoldSlice: React.FC<{pos?: [number, number, number]; rot?: [number, number, number]; s?: number}> = ({pos = [0, 0, 0], rot = [0, 0, 0], s = 1}) => {
  const geo = useMemo(() => {
    const sh = new THREE.Shape(); const R = 1.6, a = 0.42;
    sh.moveTo(0, 0); sh.lineTo(R * Math.sin(-a), R * Math.cos(a)); sh.absarc(0, 0, R, Math.PI / 2 + a, Math.PI / 2 - a, true); sh.lineTo(0, 0);
    const g = new THREE.ExtrudeGeometry(sh, {depth: 0.16, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 5, curveSegments: 48}); g.center(); return g;
  }, []);
  const crust = useMemo(() => new THREE.TorusGeometry(1.6, 0.11, 24, 64, 0.84), []);
  return (
    <group position={pos} rotation={rot} scale={s}>
      <mesh geometry={geo} castShadow><meshPhysicalMaterial color="#e8b23a" metalness={1} roughness={0.22} clearcoat={0.6} /></mesh>
      <mesh geometry={crust} position={[0, -0.85, 0.08]} rotation={[0, 0, Math.PI / 2 - 0.42]} castShadow><meshPhysicalMaterial color="#c8902a" metalness={1} roughness={0.3} /></mesh>
      {[[-0.3, 0.05], [0.28, 0.0], [0.0, -0.45]].map(([x, y], i) => (
        <mesh key={i} position={[x, y + 0.2, 0.14]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.13, 0.13, 0.06, 6]} /><meshPhysicalMaterial color="#1a1a1a" metalness={0.6} roughness={0.25} clearcoat={1} /></mesh>
      ))}
    </group>
  );
};
const Ov: React.FC<{children: React.ReactNode; src: string}> = ({children, src}) => (
  <>{children}<Series /><Brand /><Foot src={src} /></>
);

// ================= STYLE B: STUDIO 3D (minimal-3D engine in gold) =================
const B: Record<string, React.FC> = {
  hook: () => (
    <AbsoluteFill>
      <Stage cam={[2.6, 3.2, 9.5]} look={[0, 1.3, 0]}><GoldSlice pos={[1.6, 1.45, 0]} rot={[0.1, -0.5, 0.18]} s={0.95} /></Stage>
      <Ov src="Daily Slice · numbers computed at build">
        <div style={{position: 'absolute', top: 250, left: 110}}>
          <LN label="EVERY MONTH" value="$100" size={150} />
          <div style={{height: 30}} />
          <LN label="FOR" value="20 years" size={110} />
          <div style={{height: 30}} />
          <LN label="WOULD BE WORTH" value="$##,###?" color={SAFF} lc={SAFF} size={110} />
        </div>
      </Ov>
    </AbsoluteFill>
  ),
  setup: () => {
    const face = useMemo(() => tex(1800, 1050, (x) => {
      x.fillStyle = '#7d808a'; x.font = '600 46px "Inter Tight"'; ls(x, '10px'); x.fillText('THE PLAN', 110, 160);
      [['AMOUNT', '$100'], ['HOW OFTEN', 'Every month'], ['FOR', '240 months'], ['INTO', 'S&P 500 index fund'], ['DIVIDENDS', 'Reinvested']].forEach(([k, v], i) => {
        const y = 300 + i * 150;
        x.strokeStyle = 'rgba(255,255,255,0.1)'; x.lineWidth = 3; x.beginPath(); x.moveTo(110, y - 95); x.lineTo(1690, y - 95); x.stroke();
        x.fillStyle = '#8E9198'; x.font = '600 40px "Inter Tight"'; ls(x, '8px'); x.fillText(k, 110, y);
        x.fillStyle = i === 0 ? SAFF : '#f2f2ee'; x.font = '400 72px "Inter Tight"'; ls(x, '0px'); x.textAlign = 'right'; x.fillText(v, 1690, y + 6); x.textAlign = 'left';
      });
    }), []);
    return (
      <AbsoluteFill>
        <Stage cam={[-3.4, 2.6, 8.6]} look={[0.6, 1.25, 0]}><Card face={face} pos={[0.6, 1.3, 0]} w={3.9} h={2.28} /></Stage>
        <Ov src="Daily Slice · assumptions stay on screen"><Cap text="Same day, every month, no matter what." top={900} /></Ov>
      </AbsoluteFill>
    );
  },
  crash: () => {
    const face = useMemo(() => tex(1800, 1050, (x) => {
      x.fillStyle = '#7d808a'; x.font = '600 42px "Inter Tight"'; ls(x, '8px'); x.fillText('YOUR ACCOUNT · MONTH BY MONTH', 90, 120); ls(x, '0px');
      drawChartCanvas(x, 90, 190, 1620, 640, {crash: true, win: [0, 47], idx: true, paid: true}); legendDraw(x, 90, 990, [['Your account', SAFF], ['Deposited', GREY, true], ['S&P 500', RED]]);
    }), []);
    const paper = useMemo(() => tex(1400, 700, (x) => {
      x.fillStyle = '#111'; x.fillRect(0, 0, 1400, 110); x.fillStyle = '#fff'; x.font = '700 54px Georgia'; x.fillText('The Newspaper', 50, 75);
      x.fillStyle = '#999'; x.font = '500 34px "Inter Tight"'; x.textAlign = 'right'; x.fillText('Sept. 15, 2008', 1350, 72); x.textAlign = 'left';
      x.fillStyle = RED; x.fillRect(40, 200, 1110, 110); x.fillStyle = '#fff'; x.font = '700 80px Georgia'; x.fillText('Lehman files for bankruptcy,', 60, 282);
      x.fillStyle = '#111'; x.fillText('markets plunge', 60, 420);
      x.fillStyle = '#aaa'; x.font = '600 28px "Inter Tight"'; ls(x, '4px'); x.fillText('STORYBOARD STAND-IN · REAL CAPTURE AT BUILD', 60, 640);
    }), []);
    return (
      <AbsoluteFill>
        <Stage cam={[-1.6, 2.4, 9.8]} look={[0.4, 1.4, 0]}>
          <Card face={face} pos={[-0.6, 1.5, -0.4]} rot={[-0.06, 0.28, 0]} w={4.2} h={2.45} />
          <Card face={paper} pos={[1.9, 1.15, 0.9]} rot={[-0.1, -0.35, -0.04]} w={2.4} h={1.2} light />
        </Stage>
        <Ov src={SRC}><Cap text="Then 2008 happens. The S&P 500 falls by more than half." top={930} /></Ov>
      </AbsoluteFill>
    );
  },
  catch: () => (
    <AbsoluteFill>
      <Stage cam={[0, 2.4, 9]} look={[0, 1.2, 0]}>{null}</Stage>
      <Img src={staticFile('props/stills/coin-stacks.png')} style={{position: 'absolute', left: 820, top: 140, height: 860}} />
      <Ov src={SRC + ' · hero prop: Blender coin stacks'}>
        <div style={{position: 'absolute', top: 300, left: 110}}>
          <LN label="ACCOUNT VS. DEPOSITS" value="−$#,###" color={RED} lc={RED} size={130} />
          <div style={{height: 40}} />
          <LN label="MONTHS BELOW" value="##" size={100} />
        </div>
        <Cap text="Your account sank below what you put in. Would you keep buying?" top={930} />
      </Ov>
    </AbsoluteFill>
  ),
  reveal: () => {
    const discs = (n: number, x: number, gold: boolean) => Array.from({length: n}, (_, i) => (
      <mesh key={x + '-' + i} position={[x, 0.06 + i * 0.105, 0]} rotation={[0, i * 0.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.62, 0.095, 48]} />
        <meshPhysicalMaterial color={gold ? '#e8b23a' : '#c9cbd1'} metalness={gold ? 1 : 0.7} roughness={0.25} clearcoat={0.5} />
      </mesh>
    ));
    return (
      <AbsoluteFill>
        <Stage cam={[2.2, 3.4, 11]} look={[0.9, 1.6, 0]}>{discs(12, 0, false)}{discs(30, 1.9, true)}</Stage>
        <Ov src={SRC + ' · stack heights illustrative'}>
          <div style={{position: 'absolute', top: 290, left: 110}}>
            <LN label="YOU PUT IN" value="$24,000" size={110} />
            <div style={{height: 50}} />
            <LN label="IT GREW TO" value="$##,###" color={SAFF} lc={SAFF} size={140} />
          </div>
        </Ov>
      </AbsoluteFill>
    );
  },
  compare: () => {
    const bars: [string, number, string, boolean][] = [['CASH', 1.2, '$24,000', false], ['SAVINGS', 1.6, '$##,###', false], ['S&P 500', 3.4, '$##,###', true]];
    const labels = bars.map(([l, , v]) => tex(700, 300, (x) => { x.textAlign = 'center'; x.fillStyle = '#8E9198'; x.font = '600 44px "Inter Tight"'; ls(x, '8px'); x.fillText(l, 350, 80); x.fillStyle = '#f2f2ee'; x.font = '400 110px "Inter Tight"'; ls(x, '-2px'); x.fillText(v, 350, 220); }));
    return (
      <AbsoluteFill>
        <Stage cam={[-2.6, 3.6, 12.5]} look={[0.6, 1.7, 0]}>
          {bars.map(([l, h, , g], i) => (
            <group key={l} position={[(i - 1) * 1.9 + 0.9, 0, 0]}>
              <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[1.2, h, 1.2]} /><meshPhysicalMaterial color={g ? '#e8b23a' : '#9b9da3'} metalness={g ? 1 : 0.3} roughness={0.25} clearcoat={0.8} /></mesh>
              <mesh position={[0, h + 0.6, 0.4]}><planeGeometry args={[1.7, 0.73]} /><meshBasicMaterial map={labels[i]} transparent toneMapped={false} depthWrite={false} /></mesh>
            </group>
          ))}
        </Stage>
        <Ov src={SRC + ' · savings rate history at build'}>
          <div style={{position: 'absolute', top: 320, left: 110, width: 520, fontFamily: F, fontSize: 36, lineHeight: 1.35, color: INK}}>
            <div style={{fontWeight: 700, letterSpacing: 4, fontSize: 22, color: SAFF, marginBottom: 14}}>MY HONEST TAKE</div>
            The hard part was never picking the fund. It was buying through 2008.
          </div>
        </Ov>
      </AbsoluteFill>
    );
  },
};

// ================= STYLE C: HYBRID (flat glow charts on a 3D stage) =================
const chartFace = (opts: {crash?: boolean; dd?: boolean; paid?: boolean; title: string; win?: Win; idx?: boolean}) => tex(2000, 1150, (x) => {
  x.fillStyle = '#f08a8d'; x.font = '600 58px "Inter Tight"'; x.fillText(opts.title, 90, 120);
  drawChartCanvas(x, 90, 190, 1820, 760, opts);
  legendDraw(x, 90, 1110, opts.idx ? [['Your account', SAFF], ['Deposited', GREY, true], ['S&P 500', RED]] : opts.dd ? [['Below deposits', RED], ['Deposited', GREY, true]] : [['Your account', SAFF], ['Deposited', GREY, true]]);
});
const Panel: React.FC<{face: THREE.Texture; pos?: [number, number, number]; rot?: [number, number, number]}> = ({face, pos = [0, 1.55, 0], rot = [-0.05, 0.12, 0]}) => (
  <group position={pos} rotation={rot}>
    <mesh castShadow><boxGeometry args={[5.2, 3.0, 0.06]} /><meshPhysicalMaterial color="#1a1d23" metalness={0.3} roughness={0.35} clearcoat={1} clearcoatRoughness={0.12} transmission={0} /></mesh>
    <mesh position={[0, 0, 0.032]}><planeGeometry args={[5.2, 3.0]} /><meshBasicMaterial map={face} transparent toneMapped={false} /></mesh>
  </group>
);
const C: Record<string, React.FC> = {
  hook: () => (
    <AbsoluteFill>
      <Stage cam={[0, 2.2, 10.5]} look={[0, 1.35, 0]}><GoldSlice pos={[0, 1.5, 0]} rot={[0.15, 0.35, 0.12]} s={0.85} /></Stage>
      <Ov src="Daily Slice · numbers computed at build">
        <div style={{position: 'absolute', top: 210, left: 0, right: 0, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 92, color: INK, letterSpacing: -2}}>$100 a month. 20 years.</div>
        <div style={{position: 'absolute', top: 800, left: 0, right: 0, textAlign: 'center'}}><span style={{fontFamily: F, fontWeight: 700, fontSize: 56}}><Hl>How much would you have?</Hl></span></div>
      </Ov>
    </AbsoluteFill>
  ),
  setup: () => (
    <AbsoluteFill>
      <Stage cam={[0, 2.0, 10]} look={[0, 1.2, 0]}>{null}</Stage>
      <Ov src="Daily Slice · assumptions stay on screen">
        <div style={{position: 'absolute', top: 250, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40, perspective: 1600}}>
          {[[Ico.cash, '$100 a month', false], [Ico.index, 'S&P 500 fund', true], [Ico.loop, 'Dividends in', false], [Ico.cal, '240 months', false]].map(([ic, l, g], i) => (
            <div key={i} style={{transform: `rotateY(${(i - 1.5) * -9}deg) translateZ(${Math.abs(i - 1.5) * -30}px)`}}><Tile icon={ic as any} label={l as string} glow={g as boolean} /></div>
          ))}
        </div>
        <Cap text="Same day, every month, no matter what." top={700} />
      </Ov>
    </AbsoluteFill>
  ),
  crash: () => {
    const f = useMemo(() => chartFace({crash: true, title: 'Your account, 2007 to 2010', win: [0, 47], idx: true, paid: true}), []);
    const paper = useMemo(() => tex(1400, 560, (x) => {
      x.fillStyle = '#fff'; x.fillRect(0, 0, 1400, 560); x.fillStyle = '#111'; x.fillRect(0, 0, 1400, 100); x.fillStyle = '#fff'; x.font = '700 52px Georgia'; x.fillText('The Newspaper', 40, 68);
      x.fillStyle = RED; x.fillRect(30, 170, 1140, 105); x.fillStyle = '#fff'; x.font = '700 78px Georgia'; x.fillText('Lehman files for bankruptcy,', 50, 248);
      x.fillStyle = '#111'; x.fillText('markets plunge', 50, 380); x.fillStyle = '#aaa'; x.font = '600 26px "Inter Tight"'; ls(x, '4px'); x.fillText('STORYBOARD STAND-IN · REAL CAPTURE AT BUILD', 50, 510);
    }), []);
    return (
      <AbsoluteFill>
        <Stage cam={[0, 1.75, 8.6]} look={[0, 1.6, 0]}>
          <Panel face={f} pos={[-0.9, 1.7, 0]} rot={[0, 0, 0]} />
          <mesh position={[2.35, 1.2, 0.9]} rotation={[0, -0.25, 0.04]} castShadow><planeGeometry args={[2.3, 0.92]} /><meshBasicMaterial map={paper} toneMapped={false} /></mesh>
        </Stage>
        <Ov src={SRC}><Cap text="Then 2008 happens. The S&P 500 falls by more than half." top={940} /></Ov>
      </AbsoluteFill>
    );
  },
  catch: () => {
    const f = useMemo(() => chartFace({dd: true, paid: true, title: 'Below what you put in', win: [0, 59]}), []);
    return (
      <AbsoluteFill>
        <Stage cam={[0, 1.75, 8.6]} look={[0, 1.6, 0]}><Panel face={f} pos={[-1.15, 1.7, 0]} rot={[0, 0, 0]} /><GoldSlice pos={[2.6, 0.3, 1.0]} rot={[-Math.PI / 2 + 0.3, 0, 2.6]} s={0.4} /></Stage>
        <Ov src={SRC}>
          <div style={{position: 'absolute', top: 300, left: 1450}}>
            <LN label="ACCOUNT VS. DEPOSITS" value="−$#,###" color={RED} lc={RED} size={100} />
            <div style={{height: 40}} />
            <LN label="MONTHS BELOW" value="##" size={96} />
          </div>
          <Cap text="Your account sank below what you put in. Would you keep buying?" top={940} />
        </Ov>
      </AbsoluteFill>
    );
  },
  reveal: () => {
    const f = useMemo(() => chartFace({paid: true, title: 'Deposits vs. what they became'}), []);
    return (
      <AbsoluteFill>
        <Stage cam={[0, 1.75, 8.6]} look={[0, 1.6, 0]}><Panel face={f} pos={[-1.15, 1.7, 0]} rot={[0, 0, 0]} /><GoldSlice pos={[3.2, 0.32, 0.6]} rot={[-Math.PI / 2 + 0.25, 0, 0.6]} s={0.45} /></Stage>
        <Ov src={SRC}>
          <div style={{position: 'absolute', top: 250, left: 1400}}>
            <LN label="YOU PUT IN" value="$24,000" size={100} />
            <div style={{height: 40}} />
            <LN label="IT GREW TO" value="$##,###" color={SAFF} lc={SAFF} size={130} />
          </div>
        </Ov>
      </AbsoluteFill>
    );
  },
  compare: () => {
    const bars: [string, number, boolean][] = [['Cash', 1.2, false], ['Savings', 1.6, false], ['S&P 500', 3.4, true]];
    return (
      <AbsoluteFill>
        <Stage cam={[0, 2.8, 12]} look={[-1.4, 1.6, 0]}>
          {bars.map(([l, h, g], i) => (
            <mesh key={l} position={[(i - 1) * 1.5 - 2.2, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[0.95, h, 0.95]} /><meshPhysicalMaterial color={g ? '#e8b23a' : '#3a3e46'} metalness={g ? 1 : 0.4} roughness={0.25} clearcoat={0.8} emissive={g ? '#5a3a00' : '#000'} /></mesh>
          ))}
        </Stage>
        <Ov src={SRC + ' · savings rate history at build'}>
          <div style={{position: 'absolute', top: 900, left: 236, width: 900, display: 'flex', justifyContent: 'space-between', fontFamily: F, fontSize: 30, color: INK}}>{['Cash · $24,000', 'Savings · $##,###', 'S&P 500 · $##,###'].map((t) => <span key={t}>{t}</span>)}</div>
          <div style={{position: 'absolute', top: 300, left: 1300, width: 520, fontFamily: F, fontSize: 36, lineHeight: 1.35, color: INK}}>
            <div style={{fontWeight: 700, letterSpacing: 4, fontSize: 22, color: SAFF, marginBottom: 14}}>MY HONEST TAKE</div>
            The hard part was never picking the fund. It was buying through 2008.
          </div>
        </Ov>
      </AbsoluteFill>
    );
  },
};

const STYLES: Record<string, Record<string, React.FC>> = {A, B, C};
export const Board: React.FC<{style: string; beat: string}> = ({style, beat}) => {
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([400, 500, 600, 700, 800].map((w) => document.fonts.load(`${w} 40px "Inter Tight"`))).then(() => { setReady(true); continueRender(h); });
  }, [h]);
  const S = STYLES[style][beat];
  return <AbsoluteFill style={{background: BG}}>{ready && <S />}</AbsoluteFill>;
};
