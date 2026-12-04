// Selected scenes from the #10 news Short (Video Kit), rendered one at a time for the storyboard.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, spring} from 'remotion';
import {Background, FONT, WHITE, GREY, GREEN, RED, BG, ease, usePop, useLin, InkStar, Thermostat, Pill, Big, Label, Bull, Bear, Person, Chip, Arrow} from './kit';

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const Center: React.FC<{top: number; children: React.ReactNode; style?: React.CSSProperties}> = ({top, children, style}) => (
  <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', ...style}}>{children}</div>
);
const popStyle = (p: number, y = 40): React.CSSProperties => ({opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * y}px) scale(${0.8 + 0.2 * p})`});

const Hook: React.FC = () => {
  const fr = useCurrentFrame();
  const dow = usePop(14);
  const bars = [0.25, 0.4, 0.55, 0.8, 1];
  const forget = usePop(f(2.35));
  const eyes = interpolate(fr, [f(2.4), f(3.2)], [0, -1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const therm = usePop(f(4.4), 12);
  const dowFade = interpolate(fr, [f(4.2), f(4.7)], [1, 0.1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Background />
      <div style={{opacity: dowFade}}>
        <Center top={640} style={popStyle(dow)}>
          <Label size={46}>THE DOW</Label>
          <Big size={130} style={{marginTop: 10}}>BEST WEEK</Big>
          <Big size={96} color={GREEN}>SINCE 2022</Big>
          <svg width={560} height={300} viewBox="0 0 560 300" style={{marginTop: 30}}>
            {bars.map((h, i) => {
              const g = interpolate(fr, [16 + i * 4, 30 + i * 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
              return <rect key={i} x={20 + i * 110} y={290 - 270 * h * g} width={80} height={270 * h * g} rx={10} fill={GREEN} />;
            })}
          </svg>
        </Center>
      </div>
      <Center top={1500} style={{...popStyle(forget), opacity: forget * (1 - therm)}}>
        <div style={{display: 'flex', gap: 30}}>
          {[0, 1, 2, 3, 4].map((i) => (
            <svg key={i} width={110} height={70} viewBox="0 0 110 70">
              <ellipse cx={30} cy={35} rx={24} ry={30} fill={WHITE} />
              <ellipse cx={80} cy={35} rx={24} ry={30} fill={WHITE} />
              <circle cx={30} cy={35 + eyes * 14} r={10} fill={BG} />
              <circle cx={80} cy={35 + eyes * 14} r={10} fill={BG} />
            </svg>
          ))}
        </div>
      </Center>
    </AbsoluteFill>
  );
};

const Seesaw: React.FC = () => {
  const fr = useCurrentFrame();
  const flip = interpolate(fr, [f(2.7), f(3.4)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const ang = interpolate(flip, [0, 1], [-14, 14]);
  const drop = usePop(f(0.8));
  const up = usePop(f(3.3));
  return (
    <AbsoluteFill>
      <Background />
      <Center top={640}>
        <div style={{height: 160, position: 'relative', width: 1000}}>
          <Big size={64} color={RED} style={{position: 'absolute', left: 0, right: 0, whiteSpace: 'normal', ...popStyle(drop), opacity: drop * (1 - flip)}}>LAST WEEK: WORST DROP<br />SINCE APRIL 2025</Big>
          <Big size={96} color={GREEN} style={{position: 'absolute', left: 0, right: 0, whiteSpace: 'normal', ...popStyle(up), opacity: up}}>STOCKS BOUNCED BACK</Big>
        </div>
      </Center>
      <div style={{position: 'absolute', top: 1060, left: 90, width: 900, height: 600}}>
        <div style={{position: 'absolute', left: 0, top: 180, width: 900, height: 22, background: WHITE, borderRadius: 11, transform: `rotate(${ang}deg)`, transformOrigin: '450px 11px'}}>
          <div style={{position: 'absolute', left: 10, top: -250, transform: `rotate(${-ang}deg)`}}><Bull size={250} /></div>
          <div style={{position: 'absolute', right: 10, top: -250, transform: `rotate(${-ang}deg)`}}><Bear size={250} /></div>
        </div>
        <svg width={200} height={200} style={{position: 'absolute', left: 350, top: 195}} viewBox="0 0 200 200">
          <polygon points="100,0 170,150 30,150" fill="#141414" stroke={WHITE} strokeWidth={8} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const Chips: React.FC = () => {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background />
      <Center top={660}>
        <Big size={92}>CHIP + AI STOCKS</Big>
        <Big size={92} color={GREEN}>LED THE COMEBACK</Big>
      </Center>
      <div style={{position: 'absolute', top: 1050, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40}}>
        {['AI', 'GPU', 'CPU'].map((l, i) => {
          const p = spring({frame: fr - 4 - i * 5, fps: FPS, config: {damping: 12}});
          const bob = Math.sin((fr + i * 10) / 6) * 8;
          return (
            <div key={l} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${(1 - p) * 300 + bob}px)`, opacity: p}}>
              <Arrow size={90} />
              <Chip size={250} label={l} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Watching: React.FC = () => {
  const fr = useCurrentFrame();
  const word = usePop(f(1.4));
  return (
    <AbsoluteFill>
      <Background />
      <div style={{position: 'absolute', top: 760, left: 120, transform: `rotate(${Math.sin(fr / 8) * 4}deg)`}}><InkStar size={380} look={3} /></div>
      <svg width={420} height={420} viewBox="0 0 100 100" style={{position: 'absolute', top: 820, left: 470, transform: `translateX(${Math.sin(fr / 10) * 20}px)`}}>
        <circle cx={40} cy={40} r={28} fill="rgba(255,255,255,0.06)" stroke={WHITE} strokeWidth={6} />
        <line x1={60} y1={60} x2={90} y2={90} stroke={WHITE} strokeWidth={10} strokeLinecap="round" />
      </svg>
      <Center top={1330} style={popStyle(word)}>
        <Label size={44}>WHAT I'M WATCHING NEXT</Label>
        <Big size={150} style={{marginTop: 10}}>INFLATION</Big>
      </Center>
    </AbsoluteFill>
  );
};

const Pce: React.FC = () => {
  const fr = useCurrentFrame();
  const items = ['GROCERIES', 'RENT', 'GAS', 'HAIRCUT'];
  return (
    <AbsoluteFill>
      <Background />
      <Center top={620}>
        <Pill size={46}>PCE</Pill>
        <Label size={40} style={{marginTop: 20}}>THE FED'S FAVORITE PRICE GAUGE</Label>
      </Center>
      <div style={{position: 'absolute', top: 860, left: 0, right: 0, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 34, padding: '0 90px'}}>
        {items.map((it, i) => {
          const p = spring({frame: fr - f(1.6) - i * 6, fps: FPS, config: {damping: 13}});
          const rise = interpolate(fr, [f(3.5), f(5.5)], [0, -40 - i * 12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div key={it} style={{opacity: p, transform: `translateY(${(1 - p) * 60 + rise}px) rotate(${i % 2 ? 3 : -3}deg)`}}>
              <div style={{border: `4px solid ${WHITE}`, borderRadius: 18, padding: '22px 34px', fontFamily: FONT, fontWeight: 800, fontSize: 46, color: WHITE, background: '#141414', display: 'flex', gap: 18, alignItems: 'center'}}>
                <span style={{width: 18, height: 18, borderRadius: 9, background: WHITE, display: 'inline-block'}} />
                {it}
                <span style={{color: RED}}>▲</span>
              </div>
            </div>
          );
        })}
        <Label size={40} color={WHITE} style={{width: '100%', marginTop: 30}}>WHAT WE PAY FOR EVERYDAY STUFF</Label>
      </div>
    </AbsoluteFill>
  );
};

const Savings: React.FC = () => {
  const fr = useCurrentFrame();
  const fill = useLin(f(1.5), f(3.8));
  const tag = usePop(f(3.2));
  return (
    <AbsoluteFill>
      <Background />
      <Center top={620}><Pill size={40} outline>SAVINGS</Pill></Center>
      <div style={{position: 'absolute', top: 820, left: 110}}><Person name="CHAD" size={300} /></div>
      <div style={{position: 'absolute', top: 800, right: 110}}>
        <svg width={360} height={460} viewBox="0 0 100 128">
          <rect x={30} y={4} width={40} height={12} rx={3} fill={WHITE} />
          <path d="M22 20 H78 Q90 20 90 34 V112 Q90 124 78 124 H22 Q10 124 10 112 V34 Q10 20 22 20 Z" fill="#141414" stroke={WHITE} strokeWidth={4} />
          <rect x={14} y={120 - 70 * (0.35 + 0.45 * fill)} width={72} height={70 * (0.35 + 0.45 * fill)} rx={6} fill={GREEN} opacity={0.9} />
          <text x={50} y={96} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={10} fill={BG}>HIGH-YIELD</text>
        </svg>
      </div>
      <Center top={1380} style={popStyle(tag)}>
        <Big size={88} color={GREEN}>PAYS A BIT MORE</Big>
        <Label size={36} style={{marginTop: 10}}>A HIKE USUALLY MEANS</Label>
      </Center>
    </AbsoluteFill>
  );
};

const Cards: React.FC = () => {
  const tail = useLin(f(1.0), f(4.0));
  const tag = usePop(f(2.0));
  return (
    <AbsoluteFill>
      <Background />
      <Center top={620}><Pill size={40} outline>CREDIT CARDS</Pill></Center>
      <div style={{position: 'absolute', top: 820, left: 90}}><Person name="AVERAGE JOE" size={280} /></div>
      <div style={{position: 'absolute', top: 850, left: 470}}>
        <svg width={520} height={340} viewBox="0 0 160 104">
          <rect x={4} y={4} width={150} height={94} rx={12} fill="#141414" stroke={WHITE} strokeWidth={4} />
          <rect x={18} y={26} width={26} height={18} rx={3} fill={WHITE} />
          <text x={18} y={74} fontFamily={FONT} fontWeight={700} fontSize={11} fill={GREY} letterSpacing={2}>BALANCE</text>
          <text x={18} y={90} fontFamily={FONT} fontWeight={800} fontSize={14} fill={WHITE}>$2,000</text>
        </svg>
        <svg width={520} height={300} viewBox="0 0 520 300" style={{position: 'absolute', top: 300, left: 0}}>
          <path d={`M 260 0 Q 300 ${120 * tail} ${260 + 200 * tail} ${60 + 200 * tail}`} stroke={RED} strokeWidth={18} fill="none" strokeLinecap="round" />
          {tail > 0.6 && <text x={120} y={250} fontFamily={FONT} fontWeight={800} fontSize={48} fill={RED}>+ INTEREST</text>}
        </svg>
      </div>
      <Center top={1530} style={popStyle(tag)}>
        <Big size={78} color={RED}>CAN COST MORE</Big>
        <Label size={36} style={{marginTop: 10}}>CARD RATES TEND TO FOLLOW THE FED</Label>
      </Center>
    </AbsoluteFill>
  );
};

const Goal: React.FC = () => {
  const fr = useCurrentFrame();
  const part2 = 1;
  const dial = interpolate(fr, [f(2.8), f(4.6)], [0, 0.9], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{opacity: part2}}>
        <Center top={640}>
          <Label size={44}>TRADERS EXPECT</Label>
          <Big size={110}>A RATE HIKE</Big>
        </Center>
        <div style={{position: 'absolute', top: 900, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 40}}>
          <Thermostat size={380} dial={dial} />
        </div>
        <Center top={1480}><Pill size={44} outline>FED MEETS DEC 8–9</Pill></Center>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC> = {Hook, Seesaw, Chips, Watching, Pce, Savings, Cards, Goal};

const StaticCaption: React.FC<{text: string; hi: number}> = ({text, hi}) => (
  <div style={{position: 'absolute', top: 300, left: 70, right: 70, height: 230, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 14px', fontFamily: FONT, fontWeight: 800, fontSize: 74, lineHeight: 1.15, color: WHITE, textShadow: '0 4px 18px rgba(0,0,0,0.6)'}}>
      {text.split(' ').map((w, i) => (
        <span key={i} style={{background: i === hi ? WHITE : 'transparent', color: i === hi ? BG : i < hi ? WHITE : 'rgba(245,245,242,0.55)', borderRadius: 16, padding: '0 12px'}}>{w}</span>
      ))}
    </div>
  </div>
);

export const News: React.FC<{scene: string; cap: string; hi: number}> = ({scene, cap, hi}) => {
  const S = SCENES[scene];
  return (
    <AbsoluteFill style={{background: BG}}>
      <S />
      <StaticCaption text={cap} hi={hi} />
      <div style={{position: 'absolute', bottom: 70, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 28, color: GREY, letterSpacing: 1}}>Educational only, not financial advice</div>
    </AbsoluteFill>
  );
};
