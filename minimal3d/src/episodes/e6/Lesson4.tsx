// #6 · Options 101, Lesson 4/30: In / at / out of the money (posts Thu Dec 10, 2026).
// Made-up example. Every number below is computed in code from the inputs Josh says in the voiceover.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import caps from './captions.json';
import {DarkStudio, PaperStudio, InkStar, Stamp, Label, Num, InkBleed, FONT, INK, PAPER, WHITE, GREY, GREEN, GREEN_D, RED, ease, useT} from '../e13/kit';
import {PropHero} from '../../PropHero';

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
export const TOTAL6 = f(117.86);

// ---- the example (made up): stock $100, three 30-day calls ----
const STOCK = 100;
const CALLS = [
  {k: 95, prem: 7.5},
  {k: 100, prem: 4},
  {k: 105, prem: 2},
];
const money = (k: number) => (k < STOCK ? 'In the money' : k === STOCK ? 'At the money' : 'Out of the money');
const intrinsic = (k: number, px: number) => Math.max(0, px - k);
const pl = (k: number, prem: number, px: number) => Math.round((intrinsic(k, px) - prem) * 100);
const be = (k: number, prem: number) => k + prem;
const usd = (n: number, dp = 0) => `$${Math.abs(n).toLocaleString('en-US', {minimumFractionDigits: dp, maximumFractionDigits: dp})}`;
const sgn = (n: number) => (n >= 0 ? `+${usd(n)}` : `−${usd(n)}`);
const pr = (n: number) => (Number.isInteger(n) ? usd(n) : usd(n, 2));

type Cap = {t: string; s: number; e: number};
const T = {
  hook: [0, 7.9], chapter: [7.9, 14.0], labels: [14.0, 28.5], example: [28.5, 42.2], intrinsic: [42.2, 53.9],
  at103: [53.9, 65.7], at108: [65.7, 73.8], catch: [73.8, 83.8], maxloss: [83.8, 92.3], science: [92.3, 98.6],
  recap: [98.6, 105.0], question: [105.0, 109.6], next: [109.6, 113.3], end: [113.3, 117.86],
} as const;
const LIGHT = new Set(['labels', 'at103', 'at108']);
const INKCUTS: number[] = [T.labels[0], T.example[0], T.at103[0], T.catch[0]];
const isLight = (t: number) => (t >= T.labels[0] && t < T.labels[1]) || (t >= T.at103[0] && t < T.at108[1]);
const sf = (abs: number, k: keyof typeof T) => f(abs) - f(T[k][0]);

const OV = 8;
const Scene: React.FC<{k: keyof typeof T; children: React.ReactNode; match?: boolean}> = ({k, children, match}) => {
  const [a, b] = T[k];
  const start = f(a);
  const isLast = k === 'end';
  const dur = f(b) - start + (isLast ? 0 : OV);
  return (
    <Sequence from={start} durationInFrames={dur} layout="none">
      <SceneInner dur={dur} first={start === 0} ink={INKCUTS.includes(a) || !!match} light={LIGHT.has(k)} last={isLast}>{children}</SceneInner>
    </Sequence>
  );
};
const SceneInner: React.FC<{dur: number; first: boolean; ink: boolean; light: boolean; last: boolean; children: React.ReactNode}> = ({dur, first, ink, light, last, children}) => {
  const fr = useCurrentFrame();
  const inP = first || ink ? 1 : interpolate(fr, [0, OV], [0, 1], {extrapolateRight: 'clamp', easing: ease});
  const outP = last ? 1 : interpolate(fr, [dur - OV, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s = interpolate(inP, [0, 1], [1.04, 1]) * interpolate(fr, [0, dur], [1, 1.025]);
  return (
    <AbsoluteFill style={{opacity: Math.min(inP, outP)}}>
      {light ? <PaperStudio /> : <DarkStudio />}
      <AbsoluteFill style={{transform: `scale(${s})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const Tag: React.FC<{force?: boolean}> = ({force}) => {
  const t = useCurrentFrame() / FPS;
  if (t >= T.end[0] && !force) return null;
  const light = isLight(t);
  return (
    <div style={{position: 'absolute', top: 168, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <Label size={30} color={light ? '#3a3a36' : '#d6d6d1'}>Lesson 4 / 30</Label>
    </div>
  );
};

const Captions: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t < 0.5) return null;
  let c: Cap | undefined;
  for (const x of caps as Cap[]) if (t >= x.s - 0.05 && t < x.e + 0.35) c = x;
  if (!c) return null;
  const p = interpolate(t, [c.s - 0.05, c.s + 0.12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const size = c.t.length > 30 ? 44 : 50;
  return (
    <div style={{position: 'absolute', top: 300, left: 0, right: 0, height: 120, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{fontFamily: FONT, fontWeight: 500, fontSize: size, color: isLight(t) ? '#141414' : WHITE, whiteSpace: 'nowrap', opacity: p, transform: `translateY(${(1 - p) * 10}px)`, letterSpacing: -0.5}}>{c.t}</div>
    </div>
  );
};

const Footer: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return <div style={{position: 'absolute', bottom: 70, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontSize: 24, color: isLight(t) ? '#86867f' : '#7a7a75'}}>Educational only, not financial advice.</div>;
};
const MadeUp: React.FC<{top?: number; light?: boolean}> = ({top = 1640, light}) => (
  <Center top={top}><Label size={20} color={light ? '#86867f' : '#8a8a85'}>Made-up example</Label></Center>
);

const Center: React.FC<{top: number; children: React.ReactNode; style?: React.CSSProperties}> = ({top, children, style}) => (
  <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', ...style}}>{children}</div>
);
const Rise: React.FC<{at: number; children: React.ReactNode; dy?: number}> = ({at, children, dy = 30}) => {
  const fr = useCurrentFrame();
  const p = useT(at, at + 14);
  if (fr < at) return null;
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * dy}px)`}}>{children}</div>;
};

// glossy call row (one strike)
const CallRow: React.FC<{k: number; right?: React.ReactNode; tag?: string; dim?: boolean; light?: boolean; at?: number}> = ({k, right, tag, dim, light, at = -99}) => {
  const fr = useCurrentFrame();
  const p = useT(at, at + 12);
  const sheen = ((fr * 4 + k * 9) % 2200) - 600;
  const shown = at < 0 ? 1 : p;
  return (
    <div style={{opacity: shown * (dim ? 0.35 : 1), transform: `translateY(${(1 - shown) * 24}px)`, position: 'relative', width: 840, height: 150, borderRadius: 30, overflow: 'hidden', boxSizing: 'border-box', padding: '0 44px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: light ? 'linear-gradient(150deg,#ffffff,#e2e1db)' : 'linear-gradient(150deg,#2e2e2e 0%,#141414 45%,#0a0a0a 100%)',
      border: light ? '1.5px solid rgba(0,0,0,0.10)' : '1.5px solid rgba(255,255,255,0.16)',
      boxShadow: light ? '0 30px 60px rgba(0,0,0,0.12)' : '0 40px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.22)'}}>
      {!light ? <div style={{position: 'absolute', top: -200, bottom: -200, left: sheen, width: 200, background: 'linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,0.07),rgba(255,255,255,0))', transform: 'rotate(18deg)'}} /> : null}
      <div>
        <Num size={64} weight={600} color={light ? INK : WHITE}>${k} call</Num>
        {tag ? <Label size={18} color={light ? '#6c6c66' : '#a8a8a3'} style={{marginTop: 10}}>{tag}</Label> : null}
      </div>
      <div style={{textAlign: 'right'}}>{right}</div>
    </div>
  );
};

// ---------- scenes ----------
const Hook: React.FC = () => {
  const px = 103;
  return (
    <>
      <Center top={560}><Label size={26}>Same stock · ends at ${px}</Label></Center>
      <Center top={640} style={{gap: 26}}>
        {CALLS.map(({k, prem}) => {
          const v = pl(k, prem, px);
          const dead = intrinsic(k, px) === 0;
          return <CallRow key={k} k={k} tag={money(k)} right={dead ? <div style={{border: `4px solid ${RED}`, borderRadius: 12, padding: '6px 16px', color: RED, fontFamily: FONT, fontWeight: 700, fontSize: 30, letterSpacing: 3}}>WORTHLESS</div> : <Num size={70} color={v >= 0 ? GREEN_D : RED}>{sgn(v)}</Num>} />;
        })}
      </Center>
      <Center top={1220}><Num size={120} weight={600}>The strike decides</Num></Center>
      <MadeUp top={1400} />
    </>
  );
};

const Chapter: React.FC = () => {
  const fr = useCurrentFrame();
  const bar = useT(10, 40);
  return (
    <>
      <PropHero slug="strike-price-dial" top={430} width={620} />
      <Center top={1290}>
        <Label size={26} color="#a3a39d">Learning options · lesson</Label>
        <div style={{height: 14}} />
        <Num size={150} weight={600}>4<span style={{color: GREY}}> / 30</span></Num>
      </Center>
      <div style={{position: 'absolute', top: 1500, left: 120, width: 840, display: 'flex', gap: 6}}>
        {Array.from({length: 30}, (_, i) => (
          <div key={i} style={{flex: 1, height: 26, borderRadius: 5, background: i < 4 ? WHITE : '#262626', opacity: i < 4 ? interpolate(bar, [i / 4, (i + 1) / 4], [0.15, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1}} />
        ))}
      </div>
      <Rise at={sf(10.9, 'chapter')}><Center top={1580}><Label size={24} color="#b9b9b3">Real numbers · where the risk sits</Label></Center></Rise>
      {fr < 0 ? <InkStar /> : null}
    </>
  );
};

// light price ladder with the three labels
const Labels: React.FC = () => {
  const y = (p: number) => 1450 - ((p - 90) / 20) * 780;
  const x0 = 120, x1 = 960;
  const draw = useT(0, 20);
  const shows = [sf(18.9, 'labels'), sf(22.2, 'labels'), sf(24.5, 'labels')];
  const puts = useT(sf(26.9, 'labels'), sf(27.7, 'labels'));
  const fr = useCurrentFrame();
  const order = [95, 100, 105];
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <line x1={x0} x2={x0 + (x1 - x0) * draw} y1={y(STOCK)} y2={y(STOCK)} stroke="#141414" strokeWidth={4} />
        {order.map((k, i) => (fr >= shows[i] && k !== STOCK ? <line key={k} x1={x0} x2={x1} y1={y(k)} y2={y(k)} stroke="#9a9a93" strokeWidth={2} strokeDasharray="8 8" /> : null))}
      </svg>
      <div style={{position: 'absolute', left: x0, top: y(STOCK) - 70, fontFamily: FONT, fontWeight: 600, fontSize: 30, color: '#141414', opacity: draw}}>STOCK ${STOCK}</div>
      <div style={{position: 'absolute', left: x0 + 210, top: y(STOCK) - 105, opacity: draw}}><InkStar size={80} color={INK} /></div>
      <div style={{position: 'absolute', left: 700, top: 560, width: 260, display: 'flex', justifyContent: 'space-between'}}>
        <Label size={22} color="#3a3a36">Call</Label>
        <div style={{opacity: puts}}><Label size={22} color="#3a3a36">Put</Label></div>
      </div>
      {order.map((k, i) => {
        const callTxt = k < STOCK ? 'IN' : k === STOCK ? 'AT' : 'OUT';
        const putTxt = k > STOCK ? 'IN' : k === STOCK ? 'AT' : 'OUT';
        return (
          <Rise key={k} at={shows[i]} dy={16}>
            <div style={{position: 'absolute', left: x0, top: y(k) + (k === STOCK ? 14 : -60), fontFamily: FONT, fontWeight: 500, fontSize: 40, color: '#141414'}}>${k} strike</div>
            <div style={{position: 'absolute', left: 700, top: y(k) + (k === STOCK ? 14 : -62), width: 260, display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontWeight: 700, fontSize: 40}}>
              <span style={{color: '#141414'}}>{callTxt}</span>
              <span style={{color: '#141414', opacity: puts}}>{putTxt}</span>
            </div>
          </Rise>
        );
      })}
      <Center top={1500}><Label size={24} color="#3a3a36">Calls: strike below the stock = in the money</Label></Center>
      <div style={{position: 'absolute', top: 1560, left: 0, right: 0}}><Stamp text="Puts: flipped" at={sf(27.6, 'labels')} color={INK} size={44} id="flip" /></div>
    </AbsoluteFill>
  );
};

const Example: React.FC = () => {
  const fr = useCurrentFrame();
  const contract = fr >= sf(40.3, 'example');
  const cp = useT(sf(40.3, 'example'), sf(41.2, 'example'));
  const ats = [sf(34.1, 'example'), sf(36.3, 'example'), sf(38.1, 'example')];
  return (
    <>
      <Center top={560}>
        <div style={{display: 'flex', gap: 60, alignItems: 'flex-end'}}>
          <div style={{textAlign: 'center'}}><Label size={22}>Stock</Label><Num size={84}>${STOCK}</Num></div>
          <Rise at={sf(32.1, 'example')}><div style={{textAlign: 'center'}}><Label size={22}>Expires in</Label><Num size={84}>30 days</Num></div></Rise>
        </div>
      </Center>
      <Center top={790} style={{gap: 26}}>
        {CALLS.map(({k, prem}, i) => (
          <CallRow key={k} k={k} at={ats[i]} tag={contract ? `${pr(prem)} × 100 shares` : 'premium / share'} right={<Num size={76} weight={500}>{contract ? usd(prem * 100 * cp) : pr(prem)}</Num>} />
        ))}
      </Center>
      <Rise at={sf(40.3, 'example')}><Center top={1350}><Label size={28} color="#d6d6d1">1 contract = 100 shares</Label></Center></Rise>
      <MadeUp top={1440} />
    </>
  );
};

const Intrinsic: React.FC = () => {
  const fr = useCurrentFrame();
  const S = 80, x0 = 300;
  const iv = useT(sf(44.4, 'intrinsic'), sf(45.6, 'intrinsic'));
  const tv = useT(sf(49.1, 'intrinsic'), sf(50.0, 'intrinsic'));
  const otm = fr >= sf(50.8, 'intrinsic');
  return (
    <>
      <Center top={570}><Label size={26}>What the premium is made of</Label></Center>
      {CALLS.map(({k, prem}, i) => {
        const intr = intrinsic(k, STOCK);
        const time = prem - intr;
        const top = 720 + i * 230;
        const focus = i === 0 ? !otm : i === 2 ? otm : false;
        return (
          <div key={k} style={{position: 'absolute', top, left: 90, width: 870, opacity: focus ? 1 : 0.35}}>
            <div style={{display: 'flex', alignItems: 'center'}}>
              <div style={{width: x0 - 90, fontFamily: FONT, fontWeight: 600, fontSize: 46, color: WHITE}}>${k} call</div>
              {intr > 0 ? <div style={{width: intr * S * (i === 0 ? iv : 1), height: 90, background: 'linear-gradient(180deg,#f4f4f1,#bdbdb7)', borderRadius: '14px 0 0 14px'}} /> : null}
              <div style={{width: time * S * (i === 0 ? tv : 1), height: 90, background: 'repeating-linear-gradient(135deg,#4a4a47 0 12px,#3a3a38 12px 24px)', borderRadius: intr > 0 ? '0 14px 14px 0' : 14}} />
            </div>
            <div style={{display: 'flex', marginLeft: x0 - 90, marginTop: 12, gap: 28, fontFamily: FONT, fontSize: 28, color: '#b9b9b3'}}>
              {intr > 0 ? <span style={{opacity: i === 0 ? iv : 1}}>{pr(intr)} intrinsic (real value)</span> : null}
              <span style={{opacity: i === 0 ? tv : 1}}>{pr(time)} time</span>
            </div>
          </div>
        );
      })}
      {otm ? <div style={{position: 'absolute', top: 1450, left: 0, right: 0}}><Stamp text="All time, no value yet" at={sf(51.7, 'intrinsic')} size={46} id="otm" /></div> : null}
      <MadeUp top={1600} />
    </>
  );
};

// outcome table at expiration (light); used twice for the match cut
const Outcome: React.FC<{px: number; k: 'at103' | 'at108'; ats: number[]}> = ({px, k, ats}) => (
  <>
    <Center top={560}><Label size={24} color="#6c6c66">At expiration, stock ends at</Label><div style={{height: 10}} /><Num size={150} weight={600} color={INK}>${px}</Num></Center>
    <Center top={830} style={{gap: 26}}>
      {CALLS.map(({k: s, prem}, i) => {
        const v = pl(s, prem, px);
        const w = intrinsic(s, px);
        return (
          <CallRow key={s} k={s} light tag={`paid ${usd(prem * 100)} · worth ${usd(w * 100)}`} right={
            <Rise at={sf(ats[i], k)} dy={14}><Num size={74} weight={600} color={v >= 0 ? GREEN : RED}>{sgn(v)}</Num></Rise>
          } />
        );
      })}
    </Center>
    <MadeUp top={1400} light />
  </>
);

const Catch: React.FC = () => {
  const S = 85, x0 = 330;
  const order = [CALLS[2], CALLS[1], CALLS[0]];
  const ats = [sf(78.5, 'catch'), sf(79.5, 'catch'), sf(80.9, 'catch')];
  return (
    <>
      <Center top={560}><Num size={96} weight={600}>Cheaper ≠ safer</Num></Center>
      <Center top={700}><Label size={24}>Move needed from ${STOCK} to break even</Label></Center>
      {order.map(({k, prem}, i) => {
        const b = be(k, prem);
        const mv = ((b - STOCK) / STOCK) * 100;
        return (
          <div key={k} style={{position: 'absolute', top: 820 + i * 210, left: 90, width: 870}}>
            <Rise at={ats[i]} dy={16}>
              <div style={{display: 'flex', alignItems: 'center'}}>
                <div style={{width: x0 - 90, fontFamily: FONT, fontWeight: 600, fontSize: 44, color: WHITE}}>${k} call</div>
                <div style={{width: mv * S, height: 70, background: 'linear-gradient(180deg,#f4f4f1,#bdbdb7)', borderRadius: 12}} />
                <div style={{marginLeft: 18, fontFamily: FONT, fontWeight: 500, fontSize: 40, color: WHITE}}>+{mv.toFixed(1)}%</div>
              </div>
              <div style={{marginLeft: x0 - 90, marginTop: 10, fontFamily: FONT, fontSize: 28, color: '#b9b9b3'}}>break-even {pr(b)} = ${k} + {pr(prem)}</div>
            </Rise>
          </div>
        );
      })}
      <div style={{position: 'absolute', top: 1470, left: 0, right: 0}}><Stamp text="Biggest move needed" at={sf(77.4, 'catch')} size={44} id="big" /></div>
      <MadeUp top={1610} />
    </>
  );
};

const MaxLoss: React.FC = () => {
  const items = [CALLS[0], CALLS[2]];
  const g = useT(sf(86.9, 'maxloss'), sf(88.0, 'maxloss'));
  const g2 = useT(sf(90.5, 'maxloss'), sf(91.3, 'maxloss'));
  return (
    <>
      <Center top={560}><Label size={26}>As a buyer, the most you can lose</Label><div style={{height: 14}} /><Num size={96} weight={600}>= the premium</Num></Center>
      <div style={{position: 'absolute', top: 800, left: 140, right: 140, height: 600, display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end'}}>
        {items.map(({k, prem}, i) => {
          const loss = prem * 100;
          const p = i === 0 ? g : g2;
          const h = (loss / 750) * 300 * p;
          return (
            <div key={k} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 300}}>
              <Num size={72} weight={600} color={RED} style={{opacity: p}}>−{usd(loss)}</Num>
              <div style={{height: 18}} />
              <div style={{width: 180, height: h, borderRadius: 16, background: 'linear-gradient(90deg,#3b1a1a,#e04444 45%,#7a2424)', boxShadow: '0 30px 60px rgba(0,0,0,0.6)'}} />
              <div style={{marginTop: 18, fontFamily: FONT, fontWeight: 600, fontSize: 40, color: WHITE}}>${k} call</div>
              <Label size={18} color="#a8a8a3" style={{marginTop: 8}}>{money(k)}</Label>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 1450, left: 0, right: 0}}><Stamp text="Max loss" at={sf(85.4, 'maxloss')} color={RED} size={60} id="ml" /></div>
      <MadeUp top={1600} />
    </>
  );
};

const Science: React.FC = () => (
  <>
    <PropHero slug="hourglass-ink-star" top={470} width={560} />
    <Center top={1300}><Num size={84} weight={600}>Not an exact science</Num></Center>
    <Center top={1430}>
      <div style={{display: 'flex', gap: 20}}>
        {[['Time', 95.5], ['Volatility', 95.9]].map(([x, s]) => (
          <Rise key={x as string} at={sf(s as number, 'science')}><div style={{border: '2px solid rgba(255,255,255,0.4)', borderRadius: 999, padding: '10px 30px', fontFamily: FONT, fontSize: 34, color: WHITE}}>{x}</div></Rise>
        ))}
      </div>
    </Center>
    <Rise at={sf(96.9, 'science')}><Center top={1560}><Label size={24} color="#b9b9b3">→ the Greeks, later in the series</Label></Center></Rise>
  </>
);

const Recap: React.FC = () => {
  const rows: [string, string, string, number][] = [
    ['In the money', 'Costs more', 'Has value now', 99.7],
    ['Out of the money', 'Costs less', 'Needs a bigger move', 102.2],
  ];
  return (
    <>
      <Center top={570}><Label size={28} color="#d6d6d1">Recap</Label></Center>
      <Center top={680} style={{gap: 40}}>
        {rows.map(([h, a, b, s]) => (
          <Rise key={h} at={sf(s, 'recap')}>
            <div style={{width: 840, borderRadius: 34, padding: '40px 50px', boxSizing: 'border-box', background: 'linear-gradient(150deg,#2e2e2e,#0d0d0d 60%)', border: '1.5px solid rgba(255,255,255,0.16)', boxShadow: '0 40px 80px rgba(0,0,0,0.6)'}}>
              <Num size={70} weight={600}>{h}</Num>
              <div style={{display: 'flex', gap: 30, marginTop: 22, fontFamily: FONT, fontSize: 36, color: '#c9c9c4'}}><span>{a}</span><span style={{color: GREY}}>·</span><span>{b}</span></div>
            </div>
          </Rise>
        ))}
      </Center>
    </>
  );
};

const Question: React.FC = () => (
  <>
    <Center top={640}><Label size={26}>Before today, did you think</Label><div style={{height: 24}} /><Num size={110} weight={600}>Cheaper option</Num><Num size={110} weight={600} style={{marginTop: 10}}>= less risk?</Num></Center>
    <Rise at={sf(108.2, 'question')}><Center top={1150}><div style={{border: `2px solid ${WHITE}`, borderRadius: 999, padding: '14px 40px', fontFamily: FONT, fontSize: 40, color: WHITE}}>Tell me below ↓</div></Center></Rise>
  </>
);

const Next: React.FC = () => (
  <>
    <Center top={640}><Label size={26}>Next</Label><div style={{height: 14}} /><Num size={150} weight={600}>Lesson 5<span style={{color: GREY}}> / 30</span></Num></Center>
    <Rise at={sf(111.2, 'next')}><Center top={900}><Num size={72}>Reading an options chain</Num></Center></Rise>
    <Rise at={sf(112.5, 'next')}><Center top={1060}><Label size={26} color="#b9b9b3">Later on: the Greeks</Label></Center></Rise>
  </>
);

const End: React.FC = () => {
  const fr = useCurrentFrame();
  const glow = 18 + Math.sin(fr / 8) * 10;
  return (
    <>
      <Center top={660}><InkStar size={260} glow={glow} /></Center>
      <Center top={1000}><Num size={96} weight={600}>jg.invests</Num><div style={{height: 18}} /><Label size={24} color="#b9b9b3">Learning options in public</Label></Center>
      <Center top={1220}><div style={{border: '2px solid rgba(255,255,255,0.5)', borderRadius: 999, padding: '12px 36px', fontFamily: FONT, fontSize: 34, color: WHITE}}>Anything unclear? Tell me below</div></Center>
      <Center top={1340}><Label size={20}>Next: Lesson 5 · Reading an options chain</Label></Center>
    </>
  );
};

const LoopIn: React.FC = () => {
  const fr = useCurrentFrame();
  const a = TOTAL6 - 15;
  if (fr < a) return null;
  return (
    <AbsoluteFill style={{opacity: interpolate(fr, [a, TOTAL6 - 1], [0, 1], {extrapolateRight: 'clamp'})}}>
      <DarkStudio />
      <Hook />
      <Tag force />
    </AbsoluteFill>
  );
};

export const Lesson4: React.FC = () => (
  <AbsoluteFill style={{background: '#080808'}}>
    <Audio src={staticFile('e6/voice.wav')} />
    <Scene k="hook"><Hook /></Scene>
    <Scene k="chapter"><Chapter /></Scene>
    <Scene k="labels"><Labels /></Scene>
    <Scene k="example"><Example /></Scene>
    <Scene k="intrinsic"><Intrinsic /></Scene>
    <Scene k="at103"><Outcome px={103} k="at103" ats={[57.5, 60.4, 63.2]} /></Scene>
    <Scene k="at108" match><Outcome px={108} k="at108" ats={[68.6, 70.6, 72.8]} /></Scene>
    <Scene k="catch"><Catch /></Scene>
    <Scene k="maxloss"><MaxLoss /></Scene>
    <Scene k="science"><Science /></Scene>
    <Scene k="recap"><Recap /></Scene>
    <Scene k="question"><Question /></Scene>
    <Scene k="next"><Next /></Scene>
    <Scene k="end"><End /></Scene>
    <InkBleed at={f(T.labels[0]) - 16} color={PAPER} id="a" />
    <InkBleed at={f(T.example[0]) - 16} color="#080808" id="b" />
    <InkBleed at={f(T.at103[0]) - 16} color={PAPER} id="c" />
    <InkBleed at={f(T.catch[0]) - 16} color="#080808" id="d" />
    <Tag />
    <Captions />
    <Footer />
    <LoopIn />
  </AbsoluteFill>
);
