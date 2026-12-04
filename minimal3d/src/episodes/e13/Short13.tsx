// #13 · Trade recap: NBIS covered call (Fri Dec 4, 2026). Real trade, still open. Numbers only from Josh's order screen + notes.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';
import caps from './captions.json';
import {DarkStudio, PaperStudio, InkStar, Stamp, Label, Num, ContractCard, InkBleed, FONT, INK, PAPER, WHITE, GREY, GREEN, GREEN_D, RED, ease, useT} from './kit';

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
export const TOTAL13 = f(135.45); // last 1 s cut (breath), Josh 12/4
const TRADE_TYPE = 'Covered call'; // top label: "Trade recap · <trade type>"
const LOGO = 'e13/nebius_logo.png';

type Cap = {t: string; s: number; e: number};
const T = {
  hook: [0, 7.4], chapter: [7.4, 10.7], shares: [10.7, 17.0], contract: [17.0, 21.5], math: [21.5, 30.3],
  covered: [30.3, 35.5], expiry: [35.5, 44.4], gauge: [44.4, 53.0], define: [53.0, 62.8], odds: [62.8, 67.8],
  ladder: [67.8, 84.7], downside: [84.7, 93.1], ticket: [93.1, 99.1], half: [99.1, 107.1], timeval: [107.1, 117.2],
  guide: [117.2, 125.0], status: [125.0, 131.7], end: [131.7, 135.45],
} as const;
const LIGHT = new Set(['expiry', 'ladder']);
const INKCUTS: number[] = [T.expiry[0], T.gauge[0], T.ladder[0], T.downside[0]];
const isLight = (t: number) => (t >= T.expiry[0] && t < T.expiry[1]) || (t >= T.ladder[0] && t < T.ladder[1]);
const CONTRACT_ROWS: [string, string][] = [['Strike', '$170'], ['Expires', 'Dec 31, 2026'], ['Premium', '$1.12 / share']];

const OV = 8;
const Scene: React.FC<{k: keyof typeof T; children: React.ReactNode}> = ({k, children}) => {
  const [a, b] = T[k];
  const start = f(a);
  const isLast = k === 'end';
  const dur = f(b) - start + (isLast ? 0 : OV);
  return (
    <Sequence from={start} durationInFrames={dur} layout="none">
      <SceneInner dur={dur} first={start === 0} ink={INKCUTS.includes(a)} light={LIGHT.has(k)} last={isLast}>{children}</SceneInner>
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

// top label: "Trade recap · Covered call" + the not-a-recommendation line
const Tag: React.FC<{force?: boolean}> = ({force}) => {
  const t = useCurrentFrame() / FPS;
  if (t >= T.end[0] && !force) return null;
  const light = isLight(t);
  return (
    <div style={{position: 'absolute', top: 168, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
      <Label size={30} color={light ? '#3a3a36' : '#d6d6d1'}>Trade recap · {TRADE_TYPE}</Label>
      <Label size={18} color={light ? '#86867f' : '#7a7a75'}>My own trade, not a recommendation</Label>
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
  const size = c.t.length > 32 ? 44 : 50;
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

const Center: React.FC<{top: number; children: React.ReactNode; style?: React.CSSProperties}> = ({top, children, style}) => (
  <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', ...style}}>{children}</div>
);
const Rise: React.FC<{at: number; children: React.ReactNode; dy?: number}> = ({at, children, dy = 30}) => {
  const fr = useCurrentFrame();
  const p = useT(at, at + 14);
  if (fr < at) return null;
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * dy}px)`}}>{children}</div>;
};
const sf = (abs: number, k: keyof typeof T) => f(abs) - f(T[k][0]);

const Hook: React.FC = () => (
  <>
    <Center top={590}><ContractCard title="CALL" kicker="Sold to open" logo={LOGO} rows={CONTRACT_ROWS} status="COVERED" /></Center>
    <Center top={1240}>
      <Num size={190} weight={600} color={GREEN_D}>+$112</Num>
      <div style={{height: 18}} />
      <Label size={28} color="#b9b9b3">Credit, up front · 1 contract</Label>
    </Center>
  </>
);

const Chapter: React.FC = () => {
  const fr = useCurrentFrame();
  const p = useT(0, 16);
  const rot = -10 + Math.sin(fr / 40) * 3;
  return (
    <Center top={640}>
      <div style={{perspective: 1600}}>
        <div style={{transform: `rotateX(16deg) rotateY(${rot}deg) translateZ(${(1 - p) * -120}px)`, width: 820, height: 560, borderRadius: 40, background: 'linear-gradient(150deg,#2b2b2b,#0b0b0b 65%)', border: '1.5px solid rgba(255,255,255,0.16)', boxShadow: '0 60px 120px rgba(0,0,0,0.7)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 26}}>
          <Label size={26} color="#a3a39d">Trade recap · real trade</Label>
          <Num size={112} weight={600}>Covered call</Num>
          <div style={{display: 'flex', gap: 14, marginTop: 10}}>
            {['What it means', 'Where the risk is'].map((x) => (
              <div key={x} style={{border: '2px solid rgba(255,255,255,0.35)', borderRadius: 999, padding: '10px 26px', fontFamily: FONT, fontSize: 28, color: WHITE}}>{x}</div>
            ))}
          </div>
          <div style={{marginTop: 18}}><InkStar size={60} /></div>
        </div>
      </div>
    </Center>
  );
};

const ShareGrid: React.FC<{lit: number}> = ({lit}) => {
  const fr = useCurrentFrame();
  const cubes = [];
  for (let i = 0; i < 100; i++) {
    const r = Math.floor(i / 10), c = i % 10, on = i < lit;
    cubes.push(
      <div key={i} style={{position: 'absolute', left: c * 70, top: r * 70, width: 58, height: 58, transformStyle: 'preserve-3d', transform: `translateZ(${on ? 22 : 6}px)`}}>
        <div style={{position: 'absolute', inset: 0, background: on ? '#e9e9e4' : '#3a3a38', borderRadius: 6, boxShadow: on ? 'inset 0 0 0 1px rgba(255,255,255,0.4)' : 'none'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 58, height: on ? 22 : 6, background: on ? '#9c9c97' : '#232322', transformOrigin: 'top', transform: 'rotateX(-90deg)'}} />
      </div>,
    );
  }
  return (
    <div style={{perspective: 1500}}>
      <div style={{width: 690, height: 690, position: 'relative', transformStyle: 'preserve-3d', transform: `rotateX(52deg) rotateZ(${-8 + Math.sin(fr / 60) * 2}deg)`}}>{cubes}</div>
    </div>
  );
};

const Shares: React.FC = () => {
  const fr = useCurrentFrame();
  const lit = Math.round(interpolate(fr, [4, 40], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}));
  return (
    <>
      <Center top={560}><Img src={staticFile(LOGO)} style={{height: 64, borderRadius: 14}} /></Center>
      <Center top={620}><ShareGrid lit={lit} /></Center>
      <div style={{position: 'absolute', top: 1450, left: 90, right: 90, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}>
        <div><Label size={22}>Shares I own</Label><Num size={92}>100</Num></div>
        <Rise at={sf(13.3, 'shares')}><div style={{textAlign: 'right'}}><Label size={22}>NBIS when I sold</Label><Num size={92}>~$109</Num></div></Rise>
      </div>
      <Rise at={sf(15.1, 'shares')}><Center top={1640}><Label size={24} color="#b9b9b3">+ sold 1 call against them</Label></Center></Rise>
    </>
  );
};

const Contract: React.FC = () => {
  const fr = useCurrentFrame();
  const hl = fr < sf(18.2, 'contract') ? 0 : fr < sf(20.2, 'contract') ? 1 : 2;
  return (
    <>
      <Center top={590}><ContractCard title="CALL" kicker="Sold to open" logo={LOGO} rows={CONTRACT_ROWS} hl={hl} status="COVERED" /></Center>
      <div style={{position: 'absolute', top: 1340, left: 70, right: 70, display: 'flex', justifyContent: 'space-between'}}>
        {([['Strike', '$170', 0], ['Expires', 'Dec 31', 1], ['Premium', '$1.12', 2]] as [string, string, number][]).map(([k, v, i]) => (
          <div key={k} style={{opacity: hl >= i ? 1 : 0.25, textAlign: i === 0 ? 'left' : i === 2 ? 'right' : 'center'}}><Label size={22}>{k}</Label><Num size={84}>{v}</Num></div>
        ))}
      </div>
      <Center top={1520}><Label size={22} color="#9a9a94">~56% above where NBIS traded (~$109.25)</Label></Center>
    </>
  );
};

const Math1: React.FC = () => {
  const fr = useCurrentFrame();
  const fees = sf(27.9, 'math');
  const p = useT(sf(23.9, 'math'), sf(25.2, 'math'));
  return (
    <>
      <Center top={640}><Label size={26}>Premium × shares per contract</Label><div style={{height: 26}} /><Num size={130}>$1.12 × 100</Num></Center>
      <Rise at={sf(23.9, 'math')}>
        <Center top={940}><Num size={240} weight={600} color={GREEN_D}>= ${Math.round(112 * p)}</Num><div style={{height: 20}} /><Label size={26} color="#b9b9b3">Credited to me up front</Label></Center>
      </Rise>
      {fr >= fees ? (
        <Rise at={fees}>
          <Center top={1330}>
            <div style={{display: 'flex', gap: 60, alignItems: 'flex-end'}}>
              <div style={{textAlign: 'center'}}><Label size={22}>Fees</Label><Num size={70} color="#c9c9c4">−$0.66</Num></div>
              <div style={{textAlign: 'center'}}><Label size={22}>Net credit</Label><Num size={70} color={GREEN_D}>$111.34</Num></div>
            </div>
          </Center>
        </Rise>
      ) : null}
    </>
  );
};

const Cube3D: React.FC<{size: number; label: string}> = ({size, label}) => {
  const fr = useCurrentFrame();
  const d = size * 0.42;
  return (
    <div style={{position: 'relative', width: size + d, height: size + d, transform: `translateY(${Math.sin(fr / 40) * 6}px)`, filter: 'drop-shadow(0 40px 50px rgba(0,0,0,0.65))'}}>
      <svg width={size + d} height={size + d} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <linearGradient id="cf" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#efefea" /><stop offset="1" stopColor="#bdbdb7" /></linearGradient>
          <linearGradient id="cs" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#a9a9a4" /><stop offset="1" stopColor="#6f6f6b" /></linearGradient>
        </defs>
        <polygon points={`0,${d} ${d},0 ${size + d},0 ${size},${d}`} fill="#f8f8f4" />
        <polygon points={`${size},${d} ${size + d},0 ${size + d},${size} ${size},${size + d}`} fill="url(#cs)" />
        <rect x={0} y={d} width={size} height={size} fill="url(#cf)" />
      </svg>
      <div style={{position: 'absolute', left: 0, top: d, width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 40, color: INK, textAlign: 'center', lineHeight: 1.1, whiteSpace: 'pre-line'}}>{label}</div>
    </div>
  );
};

const Covered: React.FC = () => {
  const p = useT(0, 18);
  return (
    <>
      <div style={{position: 'absolute', top: 700, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 40}}>
        <Cube3D size={210} label={'100\nNBIS'} />
        <Num size={110} color={GREY}>+</Num>
        <div style={{width: 440, height: 275, position: 'relative'}}>
          <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: 'top left', transform: 'scale(0.55)'}}>
            <ContractCard title="CALL" kicker="Sold" rows={[['Strike', '$170']]} flat />
          </div>
        </div>
      </div>
      <Center top={1180} style={{opacity: p}}><Label size={26}>Shares + a call sold against them</Label></Center>
      <div style={{position: 'absolute', top: 1320, left: 0, right: 0}}><Stamp text="Covered call" at={sf(33.0, 'covered')} size={84} id="cov" /></div>
    </>
  );
};

const Ladder: React.FC<{mode: 'expiry' | 'catch'}> = ({mode}) => {
  const fr = useCurrentFrame();
  const y = (p: number) => 1560 - ((p - 90) / (215 - 90)) * 900;
  const x0 = 210, x1 = 900;
  const draw = useT(0, 24);
  const zoneP = useT(mode === 'expiry' ? 10 : sf(72.5, 'ladder'), mode === 'expiry' ? 30 : sf(73.8, 'ladder'));
  const show200 = mode === 'catch' && fr >= sf(77.1, 'ladder');
  const p200 = useT(sf(77.1, 'ladder'), sf(78.3, 'ladder'));
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {[100, 125, 150, 175, 200].map((t) => (
          <g key={t}>
            <line x1={x0} x2={x1} y1={y(t)} y2={y(t)} stroke="#cfcfc8" strokeDasharray="4 8" />
            <text x={x0 - 20} y={y(t) + 9} textAnchor="end" fontFamily="Inter Tight" fontSize={26} fill="#8a8a83">${t}</text>
          </g>
        ))}
        {mode === 'expiry' ? (
          <rect x={x0} width={(x1 - x0) * zoneP} y={y(170)} height={y(90) - y(170)} fill="rgba(34,165,90,0.12)" />
        ) : (
          <rect x={x0} width={(x1 - x0) * zoneP} y={y(215)} height={y(170) - y(215)} fill="rgba(224,68,68,0.12)" />
        )}
        <line x1={x0} x2={x0 + (x1 - x0) * draw} y1={y(170)} y2={y(170)} stroke="#141414" strokeWidth={4} />
        <text x={x1} y={y(170) - 16} textAnchor="end" fontFamily="Inter Tight" fontWeight={600} fontSize={30} fill="#141414">STRIKE $170</text>
        <line x1={x0} x2={x0 + 250} y1={y(109.25)} y2={y(109.25)} stroke="#141414" strokeWidth={2} strokeDasharray="6 6" opacity={draw} />
        {show200 ? (
          <g opacity={p200}>
            <line x1={x0} x2={x1} y1={y(200)} y2={y(200)} stroke={RED} strokeWidth={3} />
            <text x={x1} y={y(200) - 14} textAnchor="end" fontFamily="Inter Tight" fontWeight={600} fontSize={28} fill={RED}>IF IT RAN TO $200 (ILLUSTRATIVE)</text>
            <path d={`M ${x0 + 600} ${y(200) + 10} L ${x0 + 600} ${y(177)}`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
          </g>
        ) : null}
      </svg>
      <div style={{position: 'absolute', left: x0 + 210, top: y(109.25) - 44, opacity: draw}}><InkStar size={88} color={INK} /></div>
      <div style={{position: 'absolute', left: x0 + 320, top: y(109.25) - 28, fontFamily: FONT, fontWeight: 600, fontSize: 30, color: '#141414', opacity: draw}}>NBIS ~$109 when I sold</div>
      {mode === 'expiry' ? (
        <>
          <Rise at={10}><div style={{position: 'absolute', left: x0 + 30, top: y(166) + 10, fontFamily: FONT, fontSize: 32, fontWeight: 600, color: GREEN}}>Below $170 on Dec 31</div></Rise>
          <div style={{position: 'absolute', top: y(140) - 20, left: 0, right: 0}}><Stamp text="Expires worthless" at={sf(39.6, 'expiry')} color={INK} size={60} id="ew" /></div>
          <Rise at={sf(41.0, 'expiry')}><div style={{position: 'absolute', top: 1620, left: 0, right: 0, textAlign: 'center'}}><Num size={70} color={GREEN} weight={600}>I keep $112 + my shares</Num></div></Rise>
        </>
      ) : (
        <>
          <Rise at={sf(72.5, 'ladder')}><div style={{position: 'absolute', left: x0 + 30, top: y(184) - 18, fontFamily: FONT, fontSize: 30, fontWeight: 600, color: RED}}>Above $170: shares called away at $170</div></Rise>
          {show200 ? (
            <Rise at={sf(78.4, 'ladder')}>
              <div style={{position: 'absolute', left: x0 + 30, top: y(160), fontFamily: FONT}}>
                <Num size={64} color={RED} weight={600}>−$3,000 upside</Num>
                <div style={{fontSize: 24, color: '#6c6c66', marginTop: 6}}>($200 − $170) × 100 shares</div>
              </div>
            </Rise>
          ) : null}
          <Rise at={sf(81.2, 'ladder')}><div style={{position: 'absolute', top: 1620, left: 0, right: 0, textAlign: 'center'}}><Num size={48} color="#141414" weight={600}>OK selling at $170: 100 × $170 = $17,000</Num></div></Rise>
        </>
      )}
    </AbsoluteFill>
  );
};

const Gauge: React.FC<{needleTo: number}> = ({needleTo}) => {
  const fr = useCurrentFrame();
  const R = 360, cx = 450, cy = 420;
  const ang = (d: number) => Math.PI + d * Math.PI;
  const pt = (d: number, r: number) => [cx + r * Math.cos(ang(d)), cy + r * Math.sin(ang(d))];
  const arc = (d0: number, d1: number, r: number) => {
    const [x0, y0] = pt(d0, r), [x1, y1] = pt(d1, r);
    return `M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`;
  };
  const n = pt(needleTo, R - 40);
  return (
    <div style={{perspective: 1600}}>
      <svg width={900} height={520} style={{transform: `rotateX(18deg) rotateY(${Math.sin(fr / 60) * 4}deg)`, overflow: 'visible', filter: 'drop-shadow(0 40px 60px rgba(0,0,0,0.6))'}}>
        <defs><linearGradient id="g1" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#2c2c2c" /><stop offset="1" stopColor="#0d0d0d" /></linearGradient></defs>
        <path d={`${arc(0, 1, R + 50)} L ${cx + R - 120} ${cy} A ${R - 120} ${R - 120} 0 0 0 ${cx - R + 120} ${cy} Z`} fill="url(#g1)" stroke="rgba(255,255,255,0.18)" strokeWidth={2} />
        <path d={arc(0, 1, R)} stroke="#3c3c3a" strokeWidth={34} fill="none" />
        <path d={arc(0, 0.15, R)} stroke={WHITE} strokeWidth={34} fill="none" />
        {[0, 0.15, 0.5, 1].map((d) => {
          const [x, yy] = pt(d, d === 0.15 ? R + 80 : R - 64);
          return <text key={d} x={x} y={yy + 10} textAnchor="middle" fontFamily="Inter Tight" fontSize={30} fill={d === 0.15 ? WHITE : '#8d8d88'} fontWeight={d === 0.15 ? 700 : 400}>{d === 0 ? '0' : d === 1 ? '1.0' : d.toFixed(2)}</text>;
        })}
        <line x1={cx} y1={cy} x2={n[0]} y2={n[1]} stroke={WHITE} strokeWidth={8} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={20} fill={WHITE} />
      </svg>
    </div>
  );
};

const GaugeScene: React.FC = () => {
  const fr = useCurrentFrame();
  const sweep = interpolate(fr, [6, 40], [0.9, 0.15], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.3, 1.3, 0.5, 1)});
  return (
    <>
      <Center top={620}><Label size={26}>Delta</Label></Center>
      <Center top={690}><Gauge needleTo={sweep} /></Center>
      <Rise at={sf(48.6, 'gauge')}><Center top={1260}><Label size={24}>My main gauge</Label><div style={{height: 14}} /><Num size={110} weight={600}>Delta under 0.15</Num></Center></Rise>
      <Rise at={sf(52.0, 'gauge')}><Center top={1500}><Label size={26} color="#c9c9c4">Far out of the money</Label></Center></Rise>
    </>
  );
};

const Define: React.FC = () => {
  const rows: [string, string, string, number][] = [
    ['Δ', 'How much the option’s price moves', 'for each $1 move in the stock', 0],
    ['%', 'Rough odds of finishing', 'in the money at expiration', sf(58.7, 'define')],
  ];
  return (
    <Center top={660}>
      <Label size={26}>What delta tells me</Label>
      <div style={{height: 50}} />
      {rows.map(([icon, a, b, at]) => (
        <Rise key={icon} at={at}>
          <div style={{display: 'flex', alignItems: 'center', gap: 40, width: 900, padding: '40px 0', borderTop: '1px solid rgba(255,255,255,0.14)'}}>
            <div style={{width: 150, height: 150, borderRadius: 32, background: 'linear-gradient(150deg,#2e2e2e,#0d0d0d)', border: '1.5px solid rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 30px 60px rgba(0,0,0,0.6)', fontFamily: FONT, fontSize: 80, color: WHITE, flexShrink: 0}}>{icon}</div>
            <div style={{fontFamily: FONT, color: WHITE}}><div style={{fontSize: 42, fontWeight: 600, whiteSpace: 'nowrap'}}>{a}</div><div style={{fontSize: 38, color: '#b9b9b3', marginTop: 6}}>{b}</div></div>
          </div>
        </Rise>
      ))}
    </Center>
  );
};

const Odds: React.FC = () => (
  <>
    <Center top={700}>
      <Label size={26}>Rough odds it finishes in the money</Label>
      <div style={{height: 30}} />
      <Num size={300} weight={600}>&lt;15%</Num>
      <div style={{height: 20}} />
      <Label size={24} color="#9a9a94">By delta, as a rough measure</Label>
    </Center>
    <div style={{position: 'absolute', top: 1340, left: 0, right: 0}}><Stamp text="Low, not zero" at={sf(66.0, 'odds')} size={80} id="lnz" /></div>
  </>
);

const Downside: React.FC = () => {
  const drop = useT(6, 40);
  const big = 100 * 109.25;
  return (
    <>
      <Center top={600}><Label size={26}>If the stock falls</Label></Center>
      <div style={{position: 'absolute', top: 700, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 120, alignItems: 'flex-end', height: 600}}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
          <div style={{position: 'relative', width: 230, height: 520, display: 'flex', alignItems: 'flex-end'}}>
            <div style={{position: 'absolute', inset: 0, border: `4px dashed ${RED}`, borderRadius: 18, opacity: drop, boxSizing: 'border-box'}} />
            <div style={{width: 230, height: 520 - drop * 170, borderRadius: 18, background: 'linear-gradient(160deg,#e9e9e4,#9d9d97)', boxShadow: '0 40px 80px rgba(0,0,0,0.6)'}} />
          </div>
          <Label size={22}>100 shares (~${Math.round(big).toLocaleString('en-US')} at entry)</Label>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
          <div style={{width: 230, height: 520 * (112 / big) + 6, borderRadius: 6, background: GREEN_D, boxShadow: '0 0 30px rgba(47,208,111,0.5)'}} />
          <Label size={22}>$112 credit</Label>
        </div>
      </div>
      <Rise at={sf(88.5, 'downside')}><Center top={1410}><Num size={74} weight={600}>$112 is a small cushion</Num></Center></Rise>
      <Rise at={sf(90.9, 'downside')}><Center top={1530}><Num size={60} weight={600} color={RED}>The real risk is still the shares</Num></Center></Rise>
    </>
  );
};

const Ticket: React.FC = () => {
  const z = useT(sf(94.2, 'ticket'), sf(95.2, 'ticket'));
  // crop of Josh's order screen (1206x1614): y 380..1614; no account number, order ID or balance on it
  const W = 820, scale = W / 1206, H = Math.round((1614 - 380) * scale);
  return (
    <>
      <Center top={540}>
        <div style={{width: W, height: H, overflow: 'hidden', borderRadius: 34, border: '1.5px solid rgba(255,255,255,0.2)', boxShadow: '0 50px 100px rgba(0,0,0,0.7)', position: 'relative'}}>
          <Img src={staticFile('e13/ticket.jpg')} style={{width: W, display: 'block', marginTop: -380 * scale}} />
          <div style={{position: 'absolute', left: 20, right: 20, top: Math.round((1440 - 380) * scale), height: Math.round(150 * scale), border: `5px solid ${RED}`, borderRadius: 18, opacity: z}} />
        </div>
        <div style={{height: 22}} />
        <Label size={18} color="#6f6f6a">My order screen, Dec 3</Label>
      </Center>
      <div style={{position: 'absolute', top: 1500, left: 0, right: 0}}><Stamp text="Not with 100 shares" at={sf(96.0, 'ticket')} size={64} id="nw" /></div>
    </>
  );
};

const Bar3D: React.FC<{h: number; w?: number; label: string; value: string; ghost?: number}> = ({h, w = 220, label, value, ghost}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
    <Num size={64}>{value}</Num>
    <div style={{position: 'relative', width: w, height: Math.max(ghost ?? 0, h), display: 'flex', alignItems: 'flex-end'}}>
      {ghost ? <div style={{position: 'absolute', bottom: 0, width: w, height: ghost, border: '3px dashed rgba(255,255,255,0.3)', borderRadius: 14, boxSizing: 'border-box'}} /> : null}
      <div style={{width: w, height: h, borderRadius: 14, background: 'linear-gradient(160deg, #e9e9e4, #8f8f8a)', boxShadow: '0 40px 70px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.6)'}} />
    </div>
    <Label size={22}>{label}</Label>
  </div>
);

const Half: React.FC = () => {
  const fr = useCurrentFrame();
  const p = useT(sf(102.6, 'half'), sf(104.2, 'half'));
  const keep = fr >= sf(105.2, 'half');
  return (
    <>
      <Center top={600}><Label size={26}>My plan: the 50% guideline</Label></Center>
      <div style={{position: 'absolute', top: 720, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 140, alignItems: 'flex-end'}}>
        <Bar3D h={560} label="Sold at" value="$1.12" />
        <Bar3D h={560 - p * 280} ghost={560} label="Buy back near" value={p > 0.5 ? '~$0.56' : '…'} />
      </div>
      {keep ? <Rise at={sf(105.2, 'half')}><Center top={1560}><Num size={80} weight={600} color={GREEN_D}>Keep ~$56 (half)</Num></Center></Rise> : null}
    </>
  );
};

const TimeValue: React.FC = () => {
  const fr = useCurrentFrame();
  const shrink = interpolate(fr, [sf(111.9, 'timeval'), sf(114.6, 'timeval')], [1, 0.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <>
      <Center top={600}><Label size={26}>Out of the money = all time value</Label></Center>
      <Center top={720}><Bar3D h={620 * shrink} ghost={620} w={300} label="The call’s price" value="$1.12 → ?" /></Center>
      <div style={{position: 'absolute', top: 1560, left: 100, right: 100, display: 'flex', justifyContent: 'space-between'}}>
        <Rise at={sf(112.6, 'timeval')}><div><Label size={22}>Time passes</Label><Num size={70} weight={600}>Theta</Num></div></Rise>
        <Rise at={sf(114.0, 'timeval')}><div style={{textAlign: 'right'}}><Label size={22}>Volatility drops</Label><Num size={70} weight={600}>Vega</Num></div></Rise>
      </div>
    </>
  );
};

const Guide: React.FC = () => (
  <>
    <Center top={640}>
      <Label size={26}>Why close at half</Label>
      <div style={{height: 40}} />
      <Rise at={0}><div style={{display: 'flex', gap: 30, alignItems: 'center', width: 900}}><div style={{fontFamily: FONT, fontSize: 60, color: GREEN_D, width: 70}}>✓</div><Num size={56} weight={600}>Lock in most of the gain early</Num></div></Rise>
      <div style={{height: 50}} />
      <Rise at={sf(120.0, 'guide')}><div style={{display: 'flex', gap: 30, alignItems: 'center', width: 900}}><div style={{fontFamily: FONT, fontSize: 60, color: RED, width: 70}}>✕</div><Num size={56} weight={600}>Don’t hold the risk for the last $56</Num></div></Rise>
    </Center>
    <div style={{position: 'absolute', top: 1270, left: 0, right: 0}}><Stamp text="Guideline, not a rule" at={sf(123.3, 'guide')} size={66} id="gl" /></div>
  </>
);

const Status: React.FC = () => {
  const fr = useCurrentFrame();
  const q = fr >= sf(129.0, 'status');
  return (
    <>
      <Center top={590}><ContractCard title="CALL" kicker="Sold to open" logo={LOGO} rows={CONTRACT_ROWS} status="STILL OPEN" /></Center>
      <Rise at={sf(126.3, 'status')}><Center top={1220}><Label size={26} color="#c9c9c4">Result posted when it closes · win or loss</Label></Center></Rise>
      {q ? <Rise at={sf(129.0, 'status')}><Center top={1360}><Num size={66} weight={600}>What trades did you take</Num><div style={{height: 12}} /><Num size={66} weight={600}>this week?</Num></Center></Rise> : null}
    </>
  );
};

const End: React.FC = () => {
  const fr = useCurrentFrame();
  const g = 18 + Math.sin(fr / 8) * 6;
  const local = TOTAL13 - f(T.end[0]);
  const out = interpolate(fr, [local - 30, local - 16], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{opacity: out}}>
      <Center top={720}><InkStar size={380} glow={g} /></Center>
      <Center top={1220}><Num size={96} weight={500}>jg.invests</Num><div style={{height: 22}} /><Label size={24}>Learning options in public · trade recaps</Label></Center>
    </div>
  );
};

const LoopIn: React.FC = () => {
  const fr = useCurrentFrame();
  const a = TOTAL13 - 15;
  if (fr < a) return null;
  return (
    <AbsoluteFill style={{opacity: interpolate(fr, [a, TOTAL13 - 1], [0, 1], {extrapolateRight: 'clamp'})}}>
      <DarkStudio />
      <Hook />
      <Tag force />
    </AbsoluteFill>
  );
};

export const Short13: React.FC = () => (
  <AbsoluteFill style={{background: '#080808'}}>
    <Audio src={staticFile('e13/voice.wav')} />
    <Scene k="hook"><Hook /></Scene>
    <Scene k="chapter"><Chapter /></Scene>
    <Scene k="shares"><Shares /></Scene>
    <Scene k="contract"><Contract /></Scene>
    <Scene k="math"><Math1 /></Scene>
    <Scene k="covered"><Covered /></Scene>
    <Scene k="expiry"><Ladder mode="expiry" /></Scene>
    <Scene k="gauge"><GaugeScene /></Scene>
    <Scene k="define"><Define /></Scene>
    <Scene k="odds"><Odds /></Scene>
    <Scene k="ladder"><Ladder mode="catch" /></Scene>
    <Scene k="downside"><Downside /></Scene>
    <Scene k="ticket"><Ticket /></Scene>
    <Scene k="half"><Half /></Scene>
    <Scene k="timeval"><TimeValue /></Scene>
    <Scene k="guide"><Guide /></Scene>
    <Scene k="status"><Status /></Scene>
    <Scene k="end"><End /></Scene>
    <InkBleed at={f(T.expiry[0]) - 16} color={PAPER} id="a" />
    <InkBleed at={f(T.gauge[0]) - 16} color="#080808" id="b" />
    <InkBleed at={f(T.ladder[0]) - 16} color={PAPER} id="c" />
    <InkBleed at={f(T.downside[0]) - 16} color="#080808" id="d" />
    <Tag />
    <Captions />
    <Footer />
    <LoopIn />
  </AbsoluteFill>
);
