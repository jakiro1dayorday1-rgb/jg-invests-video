import React from 'react';
import {AbsoluteFill, Freeze, Sequence, interpolate, useCurrentFrame} from 'remotion';
import words from './words.json';
import {Background, FONT, WHITE, GREY, GREEN, RED, BG, ease, usePop, useLin, InkStar, Pill, Big, Label, Payoff} from './kit';

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
export const TOTAL = f(86.81) + 6;

type W = {w: string; s: number; e: number};
const WORDS = words as W[];

const OV = 8;
const Scene: React.FC<{from: number; to: number; dir?: 1 | -1; kind?: 'push' | 'fade' | 'zoom' | 'cut'; noOut?: boolean; children: React.ReactNode}> = ({from, to, dir = 1, kind = 'push', noOut = false, children}) => {
  const start = f(from);
  const dur = f(to) - start + OV;
  return (
    <Sequence from={start} durationInFrames={dur} layout="none">
      <SceneInner dur={dur} dir={dir} kind={kind} first={start === 0} noOut={noOut}>{children}</SceneInner>
    </Sequence>
  );
};
const SceneInner: React.FC<{dur: number; dir: 1 | -1; kind: string; first?: boolean; noOut?: boolean; children: React.ReactNode}> = ({dur, dir, kind, first, noOut, children}) => {
  const fr = useCurrentFrame();
  const inP = first ? 1 : interpolate(fr, [0, OV], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const outP = noOut ? 0 : interpolate(fr, [dur - OV, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  let transform = '';
  let opacity = 1;
  let blur = 0;
  if (kind === 'push') {
    const x = (1 - inP) * 1080 * dir - outP * 1080 * dir;
    transform = `translateX(${x}px)`;
    blur = (1 - inP) * 14 + outP * 14;
  } else if (kind === 'zoom') {
    const sc = 0.85 + 0.15 * inP + outP * 0.25;
    transform = `scale(${sc})`;
    opacity = inP * (1 - outP);
  } else if (kind === 'cut') {
    opacity = inP;
  } else {
    opacity = inP * (1 - outP);
  }
  return <AbsoluteFill style={{transform, opacity, filter: blur > 0.3 ? `blur(${blur}px)` : undefined}}>{children}</AbsoluteFill>;
};

const Center: React.FC<{top: number; children: React.ReactNode; style?: React.CSSProperties}> = ({top, children, style}) => (
  <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', ...style}}>{children}</div>
);
const popStyle = (p: number, y = 30): React.CSSProperties => ({opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * y}px) scale(${0.9 + 0.1 * p})`});

type Chunk = {words: W[]; start: number; end: number};
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  let cur: W[] = [];
  WORDS.forEach((w) => {
    const prev = cur[cur.length - 1];
    if (cur.length && (cur.length >= 4 || /[.,?:!]$/.test(prev.w) || w.s - prev.e > 0.35)) {
      out.push({words: cur, start: cur[0].s, end: 0});
      cur = [];
    }
    cur.push(w);
  });
  if (cur.length) out.push({words: cur, start: cur[0].s, end: 0});
  out.forEach((c, i) => {
    c.end = i < out.length - 1 ? Math.min(out[i + 1].start, c.words[c.words.length - 1].e + 0.4) : c.words[c.words.length - 1].e + 0.4;
  });
  return out;
})();

export const Captions: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const c = CHUNKS.find((k) => t >= k.start - 0.03 && t < k.end);
  if (!c || t < 0.5) return null;
  const local = (t - c.start) * FPS;
  const p = interpolate(local, [0, 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <div style={{position: 'absolute', top: 300, left: 70, right: 70, height: 230, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 14px', fontFamily: FONT, fontWeight: 800, fontSize: 74, lineHeight: 1.15, color: WHITE, opacity: p, transform: `translateY(${(1 - p) * 18}px)`, textShadow: '0 4px 18px rgba(0,0,0,0.6)'}}>
        {c.words.map((w, i) => {
          const active = t >= w.s - 0.02 && t < (c.words[i + 1]?.s ?? c.end);
          const said = t >= w.s - 0.02;
          return (
            <span key={i} style={{background: active ? WHITE : 'transparent', color: active ? BG : said ? WHITE : 'rgba(245,245,242,0.55)', borderRadius: 16, padding: '0 12px'}}>{w.w}</span>
          );
        })}
      </div>
    </div>
  );
};

export const Disclaimer: React.FC = () => (
  <div style={{position: 'absolute', bottom: 60, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 28, color: GREY, letterSpacing: 1}}>Educational only, not financial advice</div>
);
const LessonTag: React.FC = () => (
  <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center'}}>
    <Pill size={30} outline>LESSON 3/30</Pill>
  </div>
);
const MadeUp: React.FC<{top?: number}> = ({top = 1700}) => (
  <div style={{position: 'absolute', top, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 30, color: GREY, letterSpacing: 3}}>MADE-UP PRICES, FOR TEACHING ONLY</div>
);

const Term: React.FC<{name: string; value: string; color?: string; p: number; w?: number; dim?: boolean}> = ({name, value, color = WHITE, p, w = 900, dim}) => (
  <div style={{...popStyle(p, 24), width: w, display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: `4px solid ${color}`, borderRadius: 28, padding: '28px 40px', background: '#121212', opacity: Math.min(1, p * 1.4) * (dim ? 0.35 : 1), boxSizing: 'border-box'}}>
    <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 56, color: WHITE, letterSpacing: 2, whiteSpace: 'nowrap'}}>{name}</span>
    <span style={{fontFamily: FONT, fontWeight: 700, fontSize: 44, color, whiteSpace: 'nowrap'}}>{value}</span>
  </div>
);

const Hook: React.FC = () => {
  const n = 1;
  const c1 = usePop(f(1.5));
  const c2 = usePop(f(1.7));
  const c3 = usePop(f(1.9));
  const red = useLin(f(3.4), f(3.9));
  return (
    <AbsoluteFill>
      <Background />
      <Center top={620} style={popStyle(n)}>
        <Label size={44}>EVERY OPTION COMES DOWN TO</Label>
        <Big size={150} style={{marginTop: 10}}>3 NUMBERS</Big>
      </Center>
      <Center top={980} style={{gap: 30}}>
        <Term name="STRIKE" value="" p={c1} dim={red > 0.5} />
        <Term name="EXPIRATION" value="" p={c2} dim={red > 0.5} />
        <Term name="PREMIUM" value={red > 0.5 ? 'MAX LOSS' : ''} color={red > 0.5 ? RED : WHITE} p={c3} />
      </Center>
    </AbsoluteFill>
  );
};

const Welcome: React.FC = () => {
  const s0 = 4.9;
  const fr = useCurrentFrame();
  const p = usePop(4);
  const bar = useLin(f(5.7 - s0), f(7.4 - s0));
  const real = usePop(f(8.7 - s0));
  const risk = usePop(f(10.2 - s0));
  return (
    <AbsoluteFill>
      <Background />
      <Center top={640} style={popStyle(p)}>
        <Label size={44}>LEARNING OPTIONS</Label>
        <Big size={170} style={{marginTop: 6}}>LESSON 3<span style={{color: GREY}}>/30</span></Big>
      </Center>
      <div style={{position: 'absolute', top: 960, left: 90, width: 900, display: 'flex', gap: 6}}>
        {Array.from({length: 30}, (_, i) => (
          <div key={i} style={{flex: 1, height: 34, borderRadius: 6, background: i < 3 ? WHITE : '#262626', opacity: i < 3 ? interpolate(bar, [i / 3, (i + 1) / 3], [0.15, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1}} />
        ))}
      </div>
      <Center top={1140} style={popStyle(real)}>
        <Big size={96}>REAL NUMBERS</Big>
      </Center>
      <Center top={1290} style={popStyle(risk)}>
        <Label size={52} color={WHITE}>→ WHERE THE RISK SITS</Label>
      </Center>
      <div style={{position: 'absolute', top: 1440, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: risk}}>
        <InkStar size={160} look={interpolate(fr, [0, 200], [-3, 3])} />
      </div>
    </AbsoluteFill>
  );
};

const Defs: React.FC = () => {
  const s0 = 11.8;
  const a = usePop(f(12.05 - s0));
  const b = usePop(f(14.2 - s0));
  const c = usePop(f(16.25 - s0));
  const rows: [string, string, number][] = [
    ['STRIKE', 'the price you can buy at', a],
    ['EXPIRATION', 'the deadline', b],
    ['PREMIUM', 'what the option costs', c],
  ];
  return (
    <AbsoluteFill>
      <Background />
      <Center top={640} style={{gap: 44}}>
        {rows.map(([n, d, p]) => (
          <div key={n} style={{...popStyle(p, 24), width: 900, border: `4px solid ${WHITE}`, borderRadius: 28, padding: '30px 40px', background: '#121212', boxSizing: 'border-box'}}>
            <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 64, color: WHITE, letterSpacing: 2}}>{n}</div>
            <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 46, color: GREY, marginTop: 8}}>= {d}</div>
          </div>
        ))}
      </Center>
    </AbsoluteFill>
  );
};

const Row: React.FC<{k: string; v: string; p: number}> = ({k, v, p}) => (
  <div style={{...popStyle(p, 20), display: 'flex', justifyContent: 'space-between', padding: '18px 0', borderBottom: '2px solid #2a2a2a'}}>
    <span style={{fontFamily: FONT, fontWeight: 700, fontSize: 46, color: GREY, letterSpacing: 2}}>{k}</span>
    <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 56, color: WHITE}}>{v}</span>
  </div>
);
const Ticket: React.FC = () => {
  const s0 = 18.3;
  const fr = useCurrentFrame();
  const head = usePop(4);
  const r1 = usePop(f(19.9 - s0));
  const r2 = usePop(f(21.65 - s0));
  const r3 = usePop(f(23.45 - s0));
  const r4 = usePop(f(24.55 - s0));
  const m1 = usePop(f(26.2 - s0));
  const m2 = usePop(f(27.3 - s0));
  const m3 = usePop(f(28.5 - s0), 11);
  const shift = interpolate(fr, [f(26.0 - s0), f(26.6 - s0)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <AbsoluteFill>
      <Background />
      <div style={{position: 'absolute', top: 620 - shift * 40, left: 120, width: 840, transform: `scale(${1 - shift * 0.12})`, transformOrigin: '50% 0%', ...popStyle(head)}}>
        <div style={{border: `4px solid ${WHITE}`, borderRadius: 32, padding: '30px 50px 20px', background: '#121212'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10}}>
            <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 60, color: WHITE}}>CALL</span>
            <Pill size={28} outline>MADE-UP EXAMPLE</Pill>
          </div>
          <Row k="STOCK" v="$100" p={r1} />
          <Row k="STRIKE" v="$105" p={r2} />
          <Row k="EXPIRATION" v="30 DAYS" p={r3} />
          <Row k="PREMIUM" v="$2.00 / share" p={r4} />
        </div>
      </div>
      <Center top={1290} style={{opacity: shift}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 26, fontFamily: FONT, fontWeight: 800, fontSize: 88, color: WHITE, whiteSpace: 'nowrap'}}>
          <span style={popStyle(m1)}>$2.00</span>
          <span style={{...popStyle(m1), color: GREY}}>×</span>
          <span style={popStyle(m2)}>100</span>
          <span style={{...popStyle(m3), color: GREY}}>=</span>
          <span style={{...popStyle(m3), background: WHITE, color: BG, borderRadius: 24, padding: '0 26px'}}>$200</span>
        </div>
        <Label size={36} style={{marginTop: 22, ...popStyle(m2)}}>1 CONTRACT = 100 SHARES</Label>
      </Center>
      <MadeUp />
    </AbsoluteFill>
  );
};

const CH = {top: 700, left: 70, w: 940, h: 820};

const Catch: React.FC = () => {
  const s0 = 29.3;
  const fr = useCurrentFrame();
  const head = usePop(4);
  const axes = useLin(f(30.6 - s0), f(31.3 - s0));
  const strike = useLin(f(31.9 - s0), f(32.4 - s0));
  const be = useLin(f(34.5 - s0), f(35.0 - s0));
  const pct = usePop(f(35.9 - s0), 11);
  const draw = interpolate(fr, [f(31.2 - s0), f(35.0 - s0)], [0, (107 - 95) / 30], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <AbsoluteFill>
      <Background />
      <Center top={600} style={popStyle(head)}>
        <Pill size={44}>NOW THE CATCH</Pill>
      </Center>
      <div style={{position: 'absolute', top: CH.top, left: CH.left}}>
        <Payoff w={CH.w} h={CH.h} draw={draw} showAxes={axes} strikeShow={strike} beShow={be} />
      </div>
      <div style={{position: 'absolute', top: 760, left: 470, ...popStyle(pct), opacity: pct}}>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 64, color: WHITE, whiteSpace: 'nowrap'}}>$100 → $107</div>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 64, color: WHITE}}>= a +7% move</div>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 34, color: GREY, marginTop: 8}}>strike $105 + premium $2</div>
      </div>
      <MadeUp top={1640} />
    </AbsoluteFill>
  );
};

const Curve: React.FC = () => {
  const s0 = 38.4;
  const fr = useCurrentFrame();
  const draw = interpolate(fr, [0, f(41.6 - s0)], [(107 - 95) / 30, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const m110 = useLin(f(39.9 - s0), f(40.3 - s0));
  const m120 = useLin(f(42.9 - s0), f(43.3 - s0));
  const m100 = useLin(f(44.4 - s0), f(44.9 - s0));
  const worthless = usePop(f(46.6 - s0));
  const zone = useLin(f(44.4 - s0), f(45.2 - s0));
  return (
    <AbsoluteFill>
      <Background />
      <Center top={600}>
        <Pill size={44} outline>PROFIT / LOSS AT EXPIRATION</Pill>
      </Center>
      <div style={{position: 'absolute', top: CH.top, left: CH.left}}>
        <div style={{position: 'absolute', left: 70, top: 30, width: ((105 - 95) / 30) * (CH.w - 100), height: CH.h - 120, background: 'rgba(239,68,68,0.10)', opacity: zone, borderRadius: 12}} />
        <div style={{position: 'relative'}}>
          <Payoff w={CH.w} h={CH.h} draw={draw} showAxes={1} strikeShow={1} beShow={1 - m100 * 0.6}
            marks={[
              {x: 110, show: m110, color: GREEN, label: '+$300'},
              {x: 120, show: m120, color: GREEN, label: '+$1,300'},
              {x: 100, show: m100, color: RED, label: '−$200', below: true},
            ]} />
        </div>
      </div>
      <Center top={1530} style={{...popStyle(worthless), opacity: worthless}}>
        <Big size={50} color={RED}>$105 OR BELOW: EXPIRES WORTHLESS</Big>
      </Center>
      <MadeUp top={1640} />
    </AbsoluteFill>
  );
};

const MaxLoss: React.FC = () => {
  const s0 = 49.3;
  const p = usePop(4, 11);
  const q = usePop(f(51.3 - s0));
  return (
    <AbsoluteFill>
      <Background />
      <Center top={660} style={popStyle(p, 60)}>
        <Label size={48}>THE PREMIUM IS</Label>
        <Big size={108} style={{marginTop: 10}}>YOUR MAX LOSS</Big>
        <div style={{marginTop: 50, border: `6px solid ${RED}`, borderRadius: 40, padding: '20px 70px'}}>
          <Big size={230} color={RED}>−$200</Big>
        </div>
      </Center>
      <Center top={1420} style={popStyle(q)}>
        <Label size={46} color={WHITE}>AS A BUYER</Label>
        <Label size={34} style={{marginTop: 12}}>no matter how far the stock falls</Label>
      </Center>
    </AbsoluteFill>
  );
};

const Box: React.FC<{top: string; mid: string; bot: string; p: number; hl?: boolean}> = ({top, mid, bot, p, hl}) => (
  <div style={{...popStyle(p, 24), width: 420, border: `4px solid ${hl ? WHITE : '#3a3a3a'}`, borderRadius: 28, padding: '28px 20px', background: '#121212', textAlign: 'center', boxSizing: 'border-box'}}>
    <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 36, color: GREY, letterSpacing: 2}}>{top}</div>
    <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 96, color: WHITE, margin: '8px 0', whiteSpace: 'nowrap'}}>{mid}</div>
    <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, color: GREY}}>{bot}</div>
  </div>
);
const Science: React.FC = () => {
  const s0 = 53.4;
  const head = usePop(4);
  const k1 = usePop(f(55.2 - s0));
  const k2 = usePop(f(57.8 - s0));
  const part2 = useLin(f(60.4 - s0), f(60.9 - s0));
  const t1 = usePop(f(60.6 - s0));
  const t2 = usePop(f(61.3 - s0));
  const made = usePop(f(62.7 - s0));
  return (
    <AbsoluteFill>
      <Background />
      <Center top={620} style={popStyle(head)}>
        <Pill size={44} outline>NOT AN EXACT SCIENCE</Pill>
      </Center>
      <div style={{position: 'absolute', top: 780, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40, opacity: 1 - part2}}>
        <Box top="$105 STRIKE" mid="$2.00" bot="needs +7%" p={k1} />
        <Box top="$110 STRIKE" mid="$0.80" bot="needs a bigger move" p={k2} hl />
      </div>
      <div style={{position: 'absolute', top: 780, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40, opacity: part2}}>
        <Box top="30 DAYS" mid="$2.00" bot="less time" p={t1} />
        <Box top="MORE TIME" mid="MORE $" bot="usually costs more" p={t2} hl />
      </div>
      <Center top={1260} style={popStyle(made)}>
        <Big size={70}>MADE-UP PRICES</Big>
        <Label size={40} color={WHITE} style={{marginTop: 14}}>ONLY TO SHOW THE PATTERN</Label>
      </Center>
    </AbsoluteFill>
  );
};

const Recap: React.FC = () => {
  const s0 = 65.3;
  const h = usePop(3);
  const a = usePop(f(66.2 - s0));
  const b = usePop(f(67.8 - s0));
  const c = usePop(f(69.5 - s0));
  const ml = usePop(f(71.4 - s0));
  return (
    <AbsoluteFill>
      <Background />
      <Center top={600} style={popStyle(h)}>
        <Pill size={44}>RECAP</Pill>
      </Center>
      <Center top={780} style={{gap: 30}}>
        <Term name="STRIKE" value="the price" p={a} />
        <Term name="EXPIRATION" value="the deadline" p={b} />
        <Term name="PREMIUM" value={ml > 0.3 ? 'cost + max loss' : 'the cost'} color={ml > 0.3 ? RED : WHITE} p={c} />
      </Center>
      <Center top={1330} style={{...popStyle(ml), opacity: ml}}>
        <Label size={40} color={WHITE}>$2 × 100 = $200 at risk in our example</Label>
      </Center>
    </AbsoluteFill>
  );
};

const Next: React.FC = () => {
  const s0 = 72.3;
  const p = usePop(4);
  const t = usePop(f(74.1 - s0));
  const g = usePop(f(75.7 - s0));
  return (
    <AbsoluteFill>
      <Background />
      <Center top={620} style={popStyle(p)}>
        <Label size={44}>NEXT</Label>
        <Big size={150}>LESSON 4<span style={{color: GREY}}>/30</span></Big>
      </Center>
      <Center top={900} style={popStyle(t)}>
        <div style={{display: 'flex', gap: 24}}>
          <Pill size={52} outline>IN</Pill>
          <Pill size={52} outline>AT</Pill>
          <Pill size={52} outline>OUT</Pill>
        </div>
        <Label size={46} color={WHITE} style={{marginTop: 24}}>OF THE MONEY</Label>
      </Center>
      <Center top={1220} style={popStyle(g)}>
        <Label size={36}>LATER ON</Label>
        <div style={{marginTop: 16, display: 'flex', gap: 18}}>
          {['Δ DELTA', 'Γ GAMMA', 'Θ THETA', 'V VEGA'].map((x) => (
            <span key={x} style={{fontFamily: FONT, fontWeight: 800, fontSize: 40, color: WHITE, border: `3px solid #3a3a3a`, borderRadius: 18, padding: '12px 18px', whiteSpace: 'nowrap'}}>{x}</span>
          ))}
        </div>
        <Big size={80} style={{marginTop: 24}}>THE GREEKS</Big>
      </Center>
    </AbsoluteFill>
  );
};

const Start: React.FC = () => {
  const fr = useCurrentFrame();
  const s0 = 76.9;
  const map = usePop(4);
  const kw = usePop(f(79.5 - s0), 10);
  return (
    <AbsoluteFill>
      <Background />
      <Center top={620} style={popStyle(map)}>
        <Label size={44}>THE FULL</Label>
        <Big size={120}>30-LESSON</Big>
        <Big size={120}>ROADMAP</Big>
      </Center>
      <div style={{position: 'absolute', top: 1000, left: 90, width: 900, display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 10, ...popStyle(map)}}>
        {Array.from({length: 30}, (_, i) => (
          <div key={i} style={{height: 58, borderRadius: 10, background: i < 3 ? WHITE : '#1d1d1d', border: '2px solid #333', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 24, color: i < 3 ? BG : GREY, opacity: interpolate(fr, [4 + i, 10 + i], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>{i + 1}</div>
        ))}
      </div>
      <Center top={1290} style={{...popStyle(kw, 40), opacity: kw}}>
        <Label size={40} color={WHITE}>COMMENT</Label>
        <div style={{marginTop: 14}}>
          <Pill size={110}>START</Pill>
        </div>
      </Center>
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const fr = useCurrentFrame();
  const bub = usePop(4);
  const d = usePop(f(2.6));
  return (
    <AbsoluteFill>
      <Background />
      <Center top={640} style={popStyle(bub)}>
        <div style={{background: WHITE, color: BG, borderRadius: 40, padding: '40px 50px', width: 860, fontFamily: FONT, fontWeight: 800, fontSize: 70, lineHeight: 1.1, textAlign: 'center', position: 'relative', boxSizing: 'border-box'}}>
          Any part unclear?
          <div style={{position: 'absolute', bottom: -38, left: 120, width: 0, height: 0, borderLeft: '30px solid transparent', borderRight: '30px solid transparent', borderTop: `40px solid ${WHITE}`}} />
        </div>
      </Center>
      <div style={{position: 'absolute', top: 960, left: 110, transform: `rotate(${Math.sin(fr / 7) * 5}deg)`}}>
        <InkStar size={260} look={-3} />
      </div>
      <div style={{position: 'absolute', top: 1030, right: 100, ...popStyle(d)}}>
        <Pill size={50}>TELL ME BELOW ↓</Pill>
      </div>
      <Center top={1330} style={{opacity: d}}>
        <Label size={40} color={WHITE}>I'll reply with more insight</Label>
      </Center>
    </AbsoluteFill>
  );
};

export const Lesson3: React.FC = () => {
  const fr = useCurrentFrame();
  const endFade = interpolate(fr, [TOTAL - 8, TOTAL - 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: BG}}>
      <Scene from={0} to={4.9} kind="fade"><Hook /></Scene>
      <Scene from={4.9} to={11.8} kind="zoom"><Welcome /></Scene>
      <Scene from={11.8} to={18.3} dir={1}><Defs /></Scene>
      <Scene from={18.3} to={29.3} dir={-1}><Ticket /></Scene>
      <Scene from={29.3} to={38.4} dir={1} noOut><Catch /></Scene>
      <Scene from={38.4} to={49.3} kind="cut"><Curve /></Scene>
      <Scene from={49.3} to={53.4} kind="zoom"><MaxLoss /></Scene>
      <Scene from={53.4} to={65.3} dir={-1}><Science /></Scene>
      <Scene from={65.3} to={72.3} dir={1}><Recap /></Scene>
      <Scene from={72.3} to={76.9} dir={-1}><Next /></Scene>
      <Scene from={76.9} to={81.2} kind="zoom"><Start /></Scene>
      <Scene from={81.2} to={(TOTAL - 16) / FPS} kind="fade"><Cta /></Scene>
      {fr > 15 && <LessonTag />}
      <Captions />
      {fr > 15 && <Disclaimer />}
      <AbsoluteFill style={{opacity: endFade}}>
        <Freeze frame={f(2.5)}><Hook /></Freeze>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
