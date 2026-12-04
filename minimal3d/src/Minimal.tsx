// jg.invests minimal-3D restyle test: 15 s section of Lesson 3 (the $200 premium + the catch).
import React, {useEffect, useLayoutEffect, useMemo, useState} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, delayRender, continueRender, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import '@fontsource/inter-tight/400.css';
import '@fontsource/inter-tight/500.css';
import '@fontsource/inter-tight/600.css';

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
export const MIN_TOTAL = f(15);
const FONT = "'Inter Tight', sans-serif";
const INK = '#f2f2ee';
const DARK = '#111111';
const GREY = '#8d8d88';
const RED = '#e5484d';

const eOut = Easing.bezier(0.16, 1, 0.3, 1);
const eInOut = Easing.bezier(0.65, 0, 0.35, 1);
const lin = (t: number, a: number, b: number, e = eOut) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

const FLASH = 8.25; // dark -> light
const LIGHT_AT = 8.45;

// ---------------- 2D pieces ----------------
const CAPS: [number, number, string][] = [
  [0.25, 1.85, 'Say a stock trades at $100.'],
  [1.85, 3.15, 'You buy a $105 call,'],
  [3.15, 4.2, 'thirty days out.'],
  [4.2, 5.7, 'The premium is $2 a share.'],
  [5.7, 7.0, 'One contract covers 100 shares,'],
  [7.0, 8.25, 'so you pay $200.'],
  [8.5, 9.4, 'Now, the catch.'],
  [9.4, 11.8, 'It has to pass $107 just to break even.'],
  [11.8, 13.4, 'Below $105, it expires worthless,'],
  [13.4, 15.0, 'and the $200 is your max loss.'],
];
const Captions: React.FC<{t: number}> = ({t}) => {
  const c = CAPS.find(([a, b]) => t >= a && t < b);
  if (!c) return null;
  const p = lin(t, c[0], c[0] + 0.25);
  const light = t >= LIGHT_AT;
  return (
    <div style={{position: 'absolute', top: 236, left: 80, right: 80, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 50, lineHeight: 1.2, letterSpacing: -0.3,
      color: light ? DARK : INK, opacity: p, transform: `translateY(${(1 - p) * 10}px)`, filter: `blur(${(1 - p) * 6}px)`}}>
      {c[2]}
    </div>
  );
};
const LabelNum: React.FC<{label: string; value: React.ReactNode; p: number; color?: string; labelColor?: string; size?: number; align?: 'left' | 'center' | 'right'; style?: React.CSSProperties}> = ({label, value, p, color = INK, labelColor = GREY, size = 76, align = 'left', style}) => (
  <div style={{textAlign: align, opacity: p, transform: `translateY(${(1 - p) * 16}px)`, filter: `blur(${(1 - p) * 8}px)`, ...style}}>
    <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 24, letterSpacing: 3.5, color: labelColor}}>{label}</div>
    <div style={{fontFamily: FONT, fontWeight: 400, fontSize: size, letterSpacing: -1.5, color, lineHeight: 1.05, marginTop: 4, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>{value}</div>
  </div>
);
const Chrome: React.FC<{t: number}> = ({t}) => {
  const light = t >= LIGHT_AT;
  return (
    <>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 22, letterSpacing: 5, color: light ? '#9a9a95' : '#6f6f6b'}}>LESSON 3 / 30</div>
      <div style={{position: 'absolute', bottom: 64, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 24, color: light ? '#a3a39e' : '#5f5f5b', letterSpacing: 0.5}}>
        Educational only, not financial advice.
      </div>
    </>
  );
};

// ---------------- 3D pieces ----------------
const SceneSetup: React.FC = () => {
  const {gl, scene} = useThree();
  useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;
    scene.background = new THREE.Color('#0b0b0b');
    scene.fog = new THREE.Fog('#0b0b0b', 9, 22);
  }, [gl, scene]);
  return null;
};

const CameraRig: React.FC<{t: number}> = ({t}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    // 0-4: slow orbit around the card. 3.8-4.9: dolly right to the share stack. 4.9-8.4: rise with the stack.
    const orbit = interpolate(t, [0, 4.2], [-0.42, 0.12], {extrapolateRight: 'clamp'});
    const move = lin(t, 3.7, 4.8, eInOut);
    const rise = lin(t, 4.6, 8.3, Easing.bezier(0.33, 0, 0.2, 1));
    const R0 = 10.5 - t * 0.35; // slow push-in on the card
    const cardPos = new THREE.Vector3(Math.sin(orbit) * R0, 2.6 - t * 0.08, Math.cos(orbit) * R0);
    const stackPos = new THREE.Vector3(4.6 + 2.6 - rise * 0.9, 3.1 + rise * 0.6, 8.6 - rise * 0.8);
    const look = new THREE.Vector3().lerpVectors(new THREE.Vector3(0, 1.0, 0), new THREE.Vector3(4.6, 1.25 + rise * 0.25, 0), move);
    camera.position.lerpVectors(cardPos, stackPos, move);
    camera.lookAt(look);
    (camera as THREE.PerspectiveCamera).fov = 40;
    camera.updateProjectionMatrix();
  }, [t, camera]);
  return null;
};

export const makeCardTexture = () => {
  const c = document.createElement('canvas');
  c.width = 1600; c.height = 1000;
  const x = c.getContext('2d')!;
  const ls = (v: string) => ((x as any).letterSpacing = v);
  x.fillStyle = '#7d7d78'; x.font = '600 44px "Inter Tight"'; ls('10px');
  x.fillText('OPTION CONTRACT', 110, 170);
  x.fillStyle = '#f2f2ee'; x.font = '500 150px "Inter Tight"'; ls('-2px');
  x.fillText('CALL', 102, 360);
  const rows: [string, string][] = [['STRIKE', '$105'], ['EXPIRES', '30 DAYS'], ['PREMIUM', '$2.00']];
  rows.forEach(([k, v], i) => {
    const y = 560 + i * 130;
    x.strokeStyle = 'rgba(255,255,255,0.12)'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(110, y - 92); x.lineTo(1490, y - 92); x.stroke();
    x.fillStyle = '#8d8d88'; x.font = '600 40px "Inter Tight"'; ls('8px');
    x.fillText(k, 110, y);
    x.fillStyle = '#f2f2ee'; x.font = '400 72px "Inter Tight"'; ls('0px');
    x.textAlign = 'right'; x.fillText(v, 1490, y + 6); x.textAlign = 'left';
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

export const roundedRect = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
};

const Card: React.FC<{t: number}> = ({t}) => {
  const tex = useMemo(makeCardTexture, []);
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(roundedRect(3.2, 2.0, 0.16), {depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 4, curveSegments: 16});
    g.center();
    return g;
  }, []);
  const appear = lin(t, 0, 0.9);
  const leave = lin(t, 3.9, 4.9, eInOut);
  const float = Math.sin(t * 1.3) * 0.04;
  return (
    <group position={[-leave * 1.6, 1.1 + float + (1 - appear) * -0.3, 0]} rotation={[-0.18 + Math.sin(t * 0.7) * 0.02, 0.18, 0.04]}>
      <mesh geometry={geo} castShadow>
        <meshPhysicalMaterial color="#141414" metalness={0.55} roughness={0.32} clearcoat={1} clearcoatRoughness={0.18} />
      </mesh>
      {(
        <mesh position={[0, 0, 0.047]}>
          <planeGeometry args={[3.2, 2.0]} />
          <meshBasicMaterial map={tex} transparent toneMapped={false} opacity={appear} />
        </mesh>
      )}
    </group>
  );
};

// 100 "share" sheets drop onto a stack; a red band marks the $200 at risk.
const N = 100;
const SHEET = 0.016;
const Stack: React.FC<{t: number}> = ({t}) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    for (let i = 0; i < N; i++) {
      const start = 4.0 + (i / N) * 2.6;
      const p = lin(t, start, start + 0.32, Easing.bezier(0.3, 0, 0.2, 1));
      const y = SHEET / 2 + i * SHEET + (1 - p) * 0.9;
      tmp.position.set(4.6 + (1 - p) * 0.05 * Math.sin(i), y, 0);
      tmp.rotation.set(0, (1 - p) * 0.25 * Math.sin(i * 1.7) + 0.012 * Math.sin(i * 0.9), 0);
      const s = p > 0 ? 1 : 0.0001;
      tmp.scale.set(s, s, s);
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [t, tmp]);
  const band = lin(t, 7.05, 7.5);
  const H = N * SHEET;
  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, N]} castShadow receiveShadow>
        <boxGeometry args={[2.0, SHEET * 0.92, 1.1]} />
        <meshStandardMaterial color="#e9e9e3" roughness={0.75} metalness={0} />
      </instancedMesh>
      <mesh visible={band > 0.001} position={[4.6, H * 0.5, 0]} scale={[1.05, band * 0.18 + 0.0001, 1.08]}>
        <boxGeometry args={[2.0, H, 1.1]} />
        <meshStandardMaterial color={RED} roughness={0.5} />
      </mesh>
    </group>
  );
};

const World: React.FC<{t: number}> = ({t}) => (
  <>
    <SceneSetup />
    <CameraRig t={t} />
    <ambientLight intensity={0.12} />
    <directionalLight position={[4, 9, 5]} intensity={2.2} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
      shadow-camera-left={-12} shadow-camera-right={14} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0004} shadow-radius={6} />
    <spotLight position={[-3, 4, -6]} intensity={30} angle={0.6} penumbra={1} color="#ffffff" />
    <spotLight position={[10, 5, -5]} intensity={28} angle={0.6} penumbra={1} color="#ffffff" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[80, 80]} />
      <meshStandardMaterial color="#121212" roughness={0.55} metalness={0.2} />
    </mesh>
    <Card t={t} />
    <Stack t={t} />
  </>
);

// ---------------- light scene: payoff chart ----------------
const Chart: React.FC<{t: number}> = ({t}) => {
  const W = 960, H = 760, L = 60, R = W - 40, T = 40, B = H - 110;
  const lo = 95, hi = 125, plMin = -500, plMax = 1500, strike = 105, prem = 2, be = 107;
  const X = (p: number) => L + ((p - lo) / (hi - lo)) * (R - L);
  const Y = (v: number) => T + ((plMax - v) / (plMax - plMin)) * (B - T);
  const pl = (p: number) => Math.max(0, p - strike) * 100 - prem * 100;
  const axes = lin(t, 8.6, 9.3);
  const d = interpolate(t, [8.9, 12.2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: eInOut});
  const pEnd = lo + (hi - lo) * d;
  const pts = [lo, strike, pEnd].filter((p, i, a) => p <= pEnd && (i === 0 || p > a[i - 1])).concat(pEnd > strike ? [] : []);
  const path = [lo, Math.min(strike, pEnd), ...(pEnd > strike ? [pEnd] : [])].map((p, i) => `${i ? 'L' : 'M'}${X(p).toFixed(1)},${Y(pl(p)).toFixed(1)}`).join(' ');
  const area = `${path} L${X(pEnd).toFixed(1)},${B} L${X(lo)},${B} Z`;
  const beP = lin(t, 10.3, 10.9);
  const zone = lin(t, 11.9, 12.6);
  const ml = lin(t, 13.45, 14.1);
  const arrow = lin(t, 10.5, 11.1, eInOut);
  const dot = d > 0 ? [X(pEnd), Y(pl(pEnd))] : null;
  void pts;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1a1a" stopOpacity="0.16" /><stop offset="1" stopColor="#1a1a1a" stopOpacity="0.02" /></linearGradient>
        <filter id="gl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <g opacity={axes}>
        {[1500, 1000, 500, 0, -500].map((v) => (
          <g key={v}>
            <line x1={L} x2={R} y1={Y(v)} y2={Y(v)} stroke={v === 0 ? '#9c9c97' : '#d6d6d1'} strokeWidth={v === 0 ? 2 : 1.5} strokeDasharray={v === 0 ? undefined : '6 8'} />
            <text x={L - 12} y={Y(v) + 8} textAnchor="end" fontFamily={FONT} fontWeight={500} fontSize={22} fill="#a3a39e">{v < 0 ? `−$${-v}` : `$${v.toLocaleString('en-US')}`}</text>
          </g>
        ))}
        {[95, 105, 115, 125].map((p) => (
          <text key={p} x={X(p)} y={B + 44} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={24} fill="#8d8d88">${p}</text>
        ))}
        <text x={R} y={B + 92} textAnchor="end" fontFamily={FONT} fontWeight={600} fontSize={20} letterSpacing={3} fill="#a3a39e">STOCK PRICE AT EXPIRATION</text>
      </g>
      <rect x={X(lo)} y={T} width={X(strike) - X(lo)} height={B - T} fill={RED} opacity={0.08 * zone} />
      <line x1={X(strike)} x2={X(strike)} y1={T} y2={B} stroke={RED} strokeWidth={2} strokeDasharray="6 8" opacity={zone * 0.6} />
      {d > 0 && <path d={area} fill="url(#ar)" />}
      {d > 0 && <path d={path} fill="none" stroke={DARK} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />}
      {dot && <g filter="url(#gl)"><circle cx={dot[0]} cy={dot[1]} r={11} fill={DARK} /><circle cx={dot[0]} cy={dot[1]} r={5} fill="#fff" /></g>}
      <g opacity={beP}>
        <circle cx={X(be)} cy={Y(0)} r={12} fill="#fff" stroke={DARK} strokeWidth={4} />
        <path d={`M ${X(be) + 150} ${Y(0) - 175} C ${X(be) + 140} ${Y(0) - 110}, ${X(be) + 70} ${Y(0) - 60}, ${X(be) + 22} ${Y(0) - 22}`} fill="none" stroke={DARK} strokeWidth={3} strokeLinecap="round" strokeDasharray={260} strokeDashoffset={260 * (1 - arrow)} />
        <path d={`M ${X(be) + 22} ${Y(0) - 22} l 6 -22 M ${X(be) + 22} ${Y(0) - 22} l 22 -4`} stroke={DARK} strokeWidth={3} strokeLinecap="round" opacity={arrow > 0.95 ? 1 : 0} />
      </g>
    </svg>
  );
};

const LightScene: React.FC<{t: number}> = ({t}) => {
  const z = interpolate(t, [LIGHT_AT, 15], [1.06, 1.0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.2, 0, 0.2, 1)});
  const beP = lin(t, 10.3, 10.9);
  const ml = lin(t, 13.45, 14.1);
  const hook = lin(t, 8.55, 9.1);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 1100px 900px at 50% 20%, #ffffff 0%, #ededea 55%, #dcdcd8 100%)'}}>
      <AbsoluteFill style={{transform: `scale(${z})`}}>
        <div style={{position: 'absolute', top: 470, left: 70}}>
          <LabelNum label="YOU PAID" value="$200" p={hook} color={DARK} labelColor="#8d8d88" size={70} />
        </div>
        <div style={{position: 'absolute', top: 470, right: 90}}>
          <LabelNum label="BREAK-EVEN" value="$107" p={beP} color={DARK} labelColor="#8d8d88" size={70} align="right" />
        </div>
        <div style={{position: 'absolute', top: 690, left: 60}}>
          <Chart t={t} />
        </div>
        <div style={{position: 'absolute', top: 1560, left: 0, right: 0}}>
          <LabelNum label="MAX LOSS" value="−$200" p={ml} color={RED} labelColor={RED} size={96} align="center" />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- dark-scene overlays ----------------
const DarkOverlays: React.FC<{t: number}> = ({t}) => {
  const a = lin(t, 0.5, 1.1), b = lin(t, 1.9, 2.5), c = lin(t, 3.2, 3.8);
  const out1 = 1 - lin(t, 3.85, 4.3);
  const prem = lin(t, 4.3, 4.9), sh = lin(t, 5.7, 6.2), pay = lin(t, 7.05, 7.6);
  const out2 = 1 - lin(t, 8.05, 8.25);
  const n = Math.round(interpolate(t, [4.0, 6.85], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const tot = Math.round(interpolate(t, [7.05, 7.7], [0, 200], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: eOut}));
  return (
    <>
      <div style={{position: 'absolute', top: 1420, left: 80, right: 80, display: 'flex', justifyContent: 'space-between', opacity: out1}}>
        <LabelNum label="STOCK" value="$100" p={a} />
        <LabelNum label="STRIKE" value="$105" p={b} align="center" />
        <LabelNum label="EXPIRES" value="30 days" p={c} align="right" />
      </div>
      <div style={{position: 'absolute', top: 520, left: 80, opacity: out2}}>
        <LabelNum label="PREMIUM" value={<>$2.00<span style={{fontSize: 34, color: GREY}}> / share</span></>} p={prem} />
      </div>
      <div style={{position: 'absolute', top: 520, right: 80, opacity: out2}}>
        <LabelNum label="SHARES" value={`× ${n}`} p={sh} align="right" />
      </div>
      <div style={{position: 'absolute', top: 1440, left: 0, right: 0, opacity: out2}}>
        <LabelNum label="YOU PAY" value={`$${tot}`} p={pay} size={130} align="center" labelColor={RED} />
      </div>
    </>
  );
};

export const Minimal: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = frame / FPS;
  const flashUp = lin(t, FLASH - 0.18, FLASH + 0.12, Easing.bezier(0.5, 0, 1, 1));
  const flashDown = 1 - lin(t, LIGHT_AT, LIGHT_AT + 0.45);
  const flash = t < LIGHT_AT ? flashUp : flashDown;
  const [ready, setReady] = useState(false);
  const [fh] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([400, 500, 600].map((w) => document.fonts.load(`${w} 40px "Inter Tight"`))).then(() => { setReady(true); continueRender(fh); });
  }, [fh]);
  return (
    <AbsoluteFill style={{background: '#0b0b0b'}}>
      {ready && t < LIGHT_AT + 0.05 && (
        <AbsoluteFill>
          <ThreeCanvas width={width} height={height} shadows gl={{antialias: true}} camera={{fov: 32, near: 0.1, far: 100, position: [0, 2, 6]}}>
            <World t={t} />
          </ThreeCanvas>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse 760px 1100px at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
          <DarkOverlays t={t} />
        </AbsoluteFill>
      )}
      {t >= LIGHT_AT && <LightScene t={t} />}
      <AbsoluteFill style={{background: '#fff', opacity: flash, pointerEvents: 'none'}} />
      <Captions t={t} />
      <Chrome t={t} />
    </AbsoluteFill>
  );
};
