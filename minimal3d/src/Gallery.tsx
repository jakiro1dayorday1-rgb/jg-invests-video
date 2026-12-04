// Storyboard gallery: one still per scene idea, minimal-3D look + jg.invests ink-star theme.
import React, {useEffect, useLayoutEffect, useMemo, useState} from 'react';
import {AbsoluteFill, useVideoConfig, delayRender, continueRender, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import '@fontsource/inter-tight/400.css';
import '@fontsource/inter-tight/500.css';
import '@fontsource/inter-tight/600.css';
import '@fontsource/inter-tight/700.css';

const FONT = "'Inter Tight', sans-serif";
const INK = '#f2f2ee';
const DARK = '#111111';
const GREY = '#8d8d88';
const RED = '#e5484d';
const GREEN = '#22a95b';

// ---------- shared helpers ----------
let STAR: HTMLImageElement | null = null;
const tex = (w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d')!;
  draw(x);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const ls = (x: CanvasRenderingContext2D, v: string) => ((x as any).letterSpacing = v);
const roundedRect = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
};

const Setup: React.FC<{cam: [number, number, number]; look: [number, number, number]; fov?: number}> = ({cam, look, fov = 40}) => {
  const {gl, scene, camera} = useThree();
  useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;
    scene.background = new THREE.Color('#0b0b0b');
    scene.fog = new THREE.Fog('#0b0b0b', 9, 24);
  }, [gl, scene]);
  useMemo(() => {
    camera.position.set(...cam);
    camera.lookAt(...look);
    (camera as THREE.PerspectiveCamera).fov = fov;
    camera.updateProjectionMatrix();
  }, [camera, cam, look, fov]);
  return null;
};
const Lights: React.FC = () => (
  <>
    <ambientLight intensity={0.12} />
    <directionalLight position={[4, 9, 5]} intensity={2.2} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
      shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0004} shadow-radius={6} />
    <spotLight position={[-4, 5, -6]} intensity={30} angle={0.7} penumbra={1} />
    <spotLight position={[6, 5, -5]} intensity={26} angle={0.7} penumbra={1} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[80, 80]} />
      <meshStandardMaterial color="#121212" roughness={0.55} metalness={0.2} />
    </mesh>
  </>
);
const Stage: React.FC<{cam: [number, number, number]; look: [number, number, number]; fov?: number; children: React.ReactNode}> = ({cam, look, fov, children}) => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} shadows gl={{antialias: true}} camera={{fov: fov ?? 40, near: 0.1, far: 100, position: cam}}>
        <Setup cam={cam} look={look} fov={fov} />
        <Lights />
        {children}
      </ThreeCanvas>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 760px 1100px at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

// ink-star image drawn into a canvas (optionally tinted, blurred)
const drawStar = (x: CanvasRenderingContext2D, cx: number, cy: number, w: number, alpha = 1, tint?: string, blur = 0) => {
  if (!STAR) return;
  const h = (w * STAR.height) / STAR.width;
  const off = document.createElement('canvas');
  off.width = Math.ceil(w); off.height = Math.ceil(h);
  const o = off.getContext('2d')!;
  o.drawImage(STAR, 0, 0, w, h);
  if (tint) { o.globalCompositeOperation = 'source-in'; o.fillStyle = tint; o.fillRect(0, 0, w, h); }
  x.save(); x.globalAlpha = alpha; if (blur) x.filter = `blur(${blur}px)`;
  x.drawImage(off, cx - w / 2, cy - h / 2); x.restore();
};

// 3D glossy card with a printed face
const GlossCard: React.FC<{face: THREE.Texture; pos?: [number, number, number]; rot?: [number, number, number]; w?: number; h?: number}> = ({face, pos = [0, 1.1, 0], rot = [-0.18, 0.18, 0.04], w = 3.2, h = 2.0}) => {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(roundedRect(w, h, 0.16), {depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 4, curveSegments: 16});
    g.center();
    return g;
  }, [w, h]);
  return (
    <group position={pos} rotation={rot}>
      <mesh geometry={geo} castShadow>
        <meshPhysicalMaterial color="#141414" metalness={0.55} roughness={0.32} clearcoat={1} clearcoatRoughness={0.18} />
      </mesh>
      <mesh position={[0, 0, 0.047]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={face} transparent toneMapped={false} />
      </mesh>
    </group>
  );
};

// text label floating in 3D (faces the camera roughly)
const Label3D: React.FC<{text: string; sub?: string; pos: [number, number, number]; w?: number; color?: string}> = ({text, sub, pos, w = 1.4, color = INK}) => {
  const t = useMemo(() => tex(700, 300, (x) => {
    x.textAlign = 'center';
    if (sub) { x.fillStyle = '#8d8d88'; x.font = '600 40px "Inter Tight"'; ls(x, '8px'); x.fillText(sub, 350, 70); }
    x.fillStyle = color; x.font = '400 120px "Inter Tight"'; ls(x, '-2px'); x.fillText(text, 350, 210);
  }), [text, sub, color]);
  return (
    <mesh position={pos}>
      <planeGeometry args={[w, (w * 300) / 700]} />
      <meshBasicMaterial map={t} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

// ---------- 2D overlay pieces ----------
let CLEAN = false; // thumbnails: hide captions, chrome, labels and stamps
const Cap: React.FC<{text: string; light?: boolean}> = ({text, light}) => CLEAN ? null : (
  <div style={{position: 'absolute', top: 236, left: 80, right: 80, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 50, lineHeight: 1.2, color: light ? DARK : INK}}>{text}</div>
);
const Chrome: React.FC<{light?: boolean; tag?: string}> = ({light, tag = 'LESSON 3 / 30'}) => CLEAN ? null : (
  <>
    <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 22, letterSpacing: 5, color: light ? '#9a9a95' : '#6f6f6b'}}>{tag}</div>
    <div style={{position: 'absolute', bottom: 64, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 24, color: light ? '#a3a39e' : '#5f5f5b'}}>Educational only, not financial advice.</div>
  </>
);
const LN: React.FC<{label: string; value: React.ReactNode; color?: string; lc?: string; size?: number; align?: 'left' | 'center' | 'right'; style?: React.CSSProperties}> = ({label, value, color = INK, lc = GREY, size = 76, align = 'left', style}) => CLEAN ? null : (
  <div style={{textAlign: align, ...style}}>
    <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 24, letterSpacing: 3.5, color: lc}}>{label}</div>
    <div style={{fontFamily: FONT, fontWeight: 400, fontSize: size, letterSpacing: -1.5, color, lineHeight: 1.05, marginTop: 4, whiteSpace: 'nowrap'}}>{value}</div>
  </div>
);
const InkFilter: React.FC<{id: string; scale?: number; freq?: number}> = ({id, scale = 5, freq = 0.9}) => (
  <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={2} seed={7} result="n" />
    <feDisplacementMap in="SourceGraphic" in2="n" scale={scale} />
  </filter>
);
const Stamp: React.FC<{text: string; sub: string; color?: string}> = ({text, sub, color = RED}) => CLEAN ? null : (
  <svg width={620} height={220} viewBox="0 0 620 220">
    <defs><InkFilter id="stamp" scale={7} freq={0.75} /></defs>
    <g filter="url(#stamp)">
      <rect x={10} y={10} width={600} height={200} rx={18} fill="none" stroke={color} strokeWidth={9} />
      <text x={310} y={105} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={70} letterSpacing={10} fill={color}>{text}</text>
      <text x={310} y={175} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={52} fill={color}>{sub}</text>
    </g>
  </svg>
);

// ---------- scenes ----------
const Chapter: React.FC = () => {
  const face = useMemo(() => tex(1600, 1000, (x) => {
    drawStar(x, 1340, 210, 260, 0.9, '#f2f2ee');
    x.fillStyle = '#7d7d78'; x.font = '600 44px "Inter Tight"'; ls(x, '10px'); x.fillText('LEARNING OPTIONS', 110, 170);
    x.fillStyle = '#f2f2ee'; x.font = '400 210px "Inter Tight"'; ls(x, '-6px'); x.fillText('Lesson 3', 96, 450);
    x.fillStyle = '#5f5f5b'; x.fillText('/30', 960, 450);
    for (let i = 0; i < 30; i++) { x.fillStyle = i < 3 ? '#f2f2ee' : '#2c2c2c'; x.fillRect(110 + i * 46, 600, 36, 60); }
    x.fillStyle = '#8d8d88'; x.font = '500 54px "Inter Tight"'; ls(x, '0px'); x.fillText('Strike · Expiration · Premium', 110, 820);
  }), []);
  return (
    <AbsoluteFill>
      <Stage cam={[-2.2, 2.4, 9.6]} look={[0, 1.05, 0]}><GlossCard face={face} /></Stage>
      <Cap text="Welcome to Lesson 3 of 30." />
      <Chrome />
    </AbsoluteFill>
  );
};

const CardScene: React.FC = () => {
  const face = useMemo(() => tex(1600, 1000, (x) => {
    drawStar(x, 1400, 150, 150, 0.85, '#f2f2ee');
    x.fillStyle = '#7d7d78'; x.font = '600 44px "Inter Tight"'; ls(x, '10px'); x.fillText('OPTION CONTRACT', 110, 170);
    x.fillStyle = '#f2f2ee'; x.font = '500 150px "Inter Tight"'; ls(x, '-2px'); x.fillText('CALL', 102, 360);
    [['STRIKE', '$105'], ['EXPIRES', '30 DAYS'], ['PREMIUM', '$2.00']].forEach(([k, v], i) => {
      const y = 560 + i * 130;
      x.strokeStyle = 'rgba(255,255,255,0.12)'; x.lineWidth = 3; x.beginPath(); x.moveTo(110, y - 92); x.lineTo(1490, y - 92); x.stroke();
      x.fillStyle = '#8d8d88'; x.font = '600 40px "Inter Tight"'; ls(x, '8px'); x.fillText(k, 110, y);
      x.fillStyle = '#f2f2ee'; x.font = '400 72px "Inter Tight"'; ls(x, '0px'); x.textAlign = 'right'; x.fillText(v, 1490, y + 6); x.textAlign = 'left';
    });
    x.fillStyle = '#4d4d4a'; x.font = '600 30px "Inter Tight"'; ls(x, '6px'); x.fillText('JG.INVESTS · MADE-UP EXAMPLE', 110, 960);
  }), []);
  return (
    <AbsoluteFill>
      <Stage cam={[-3.6, 2.5, 9.4]} look={[0, 1.0, 0]}><GlossCard face={face} /></Stage>
      <Cap text="You buy a $105 call." />
      <div style={{position: 'absolute', top: 1420, left: 80, right: 80, display: 'flex', justifyContent: 'space-between'}}>
        <LN label="STOCK" value="$100" /><LN label="STRIKE" value="$105" align="center" /><LN label="EXPIRES" value="30 days" align="right" />
      </div>
      <Chrome />
    </AbsoluteFill>
  );
};

const Cubes: React.FC = () => {
  const cubes = useMemo(() => Array.from({length: 100}, (_, i) => [(i % 10) - 4.5, Math.floor(i / 10) - 4.5] as const), []);
  return (
    <AbsoluteFill>
      <Stage cam={[0, 9.6, 9.2]} look={[0, 0.2, 0.2]}>
        {cubes.map(([cx, cz], i) => (
          <mesh key={i} position={[cx * 0.42, 0.17, cz * 0.42]} castShadow receiveShadow>
            <boxGeometry args={[0.34, 0.34, 0.34]} />
            <meshPhysicalMaterial color={i === 0 ? RED : '#ecece6'} roughness={0.35} clearcoat={0.6} />
          </mesh>
        ))}
      </Stage>
      <Cap text="One contract covers 100 shares." />
      <div style={{position: 'absolute', top: 1450, left: 0, right: 0}}><LN label="1 CONTRACT" value="= 100 shares" align="center" size={90} /></div>
      <div style={{position: 'absolute', top: 470, left: 80}}><LN label="1 SHARE" value="$2.00" lc={RED} /></div>
      <Chrome />
    </AbsoluteFill>
  );
};

const N = 100;
const StackScene: React.FC = () => {
  const SH = 0.016, H = N * SH;
  const ref = React.useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < N; i++) { o.position.set(0, SH / 2 + i * SH, 0); o.rotation.set(0, 0.012 * Math.sin(i * 0.9), 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    m.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <AbsoluteFill>
      <Stage cam={[3.0, 3.6, 9.0]} look={[0, 0.9, 0]}>
        {Array.from({length: N}, (_, i) => (
          <mesh key={i} position={[0, SH / 2 + i * SH, 0]} rotation={[0, 0.012 * Math.sin(i * 0.9), 0]} castShadow receiveShadow>
            <boxGeometry args={[2.0, SH * 0.92, 1.1]} />
            <meshStandardMaterial color="#e9e9e3" roughness={0.75} />
          </mesh>
        ))}
        <mesh position={[0, H * 0.5, 0]} scale={[1.05, 0.18, 1.08]}>
          <boxGeometry args={[2.0, H, 1.1]} />
          <meshStandardMaterial color={RED} roughness={0.5} />
        </mesh>
      </Stage>
      <Cap text="That $200 is all you can lose." />
      <div style={{position: 'absolute', top: 1380, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}><Stamp text="MAX LOSS" sub="−$200" /></div>
      <Chrome />
    </AbsoluteFill>
  );
};

const Tiles: React.FC = () => {
  const tiles = useMemo(() => Array.from({length: 30}, (_, i) => [i % 6, Math.floor(i / 6)] as const), []);
  return (
    <AbsoluteFill>
      <Stage cam={[0, 8.8, 8.6]} look={[0, 0.1, 0.2]}>
        <mesh position={[0, 0.06, 0]} receiveShadow castShadow>
          <boxGeometry args={[4.7, 0.12, 3.95]} />
          <meshPhysicalMaterial color="#1a1a1a" roughness={0.4} clearcoat={0.5} />
        </mesh>
        {tiles.map(([c, r], i) => (
          <mesh key={i} position={[(c - 2.5) * 0.72, i < 12 ? 0.15 : 0.2, (r - 2) * 0.72]} castShadow>
            <boxGeometry args={[0.6, i < 12 ? 0.06 : 0.16, 0.6]} />
            <meshPhysicalMaterial color={i < 12 ? '#2a2a2a' : '#ecece6'} roughness={0.4} clearcoat={0.5} />
          </mesh>
        ))}
      </Stage>
      <Cap text="Every day that passes, the clock eats value." />
      <div style={{position: 'absolute', top: 470, left: 80, right: 80, display: 'flex', justifyContent: 'space-between'}}>
        <LN label="DAYS LEFT" value="18 of 30" /><LN label="PREMIUM" value={<>$2.00 <span style={{color: GREY}}>→</span> $1.15</>} align="right" />
      </div>
      <div style={{position: 'absolute', top: 1470, left: 0, right: 0}}><LN label="THETA · TIME DECAY" value="Lesson 7" align="center" size={64} /></div>
      <Chrome tag="PREVIEW · LESSON 7 / 30" />
    </AbsoluteFill>
  );
};

const Flip: React.FC = () => {
  const chars = ['$', '1', '0', '7'];
  const faces = useMemo(() => chars.map((ch) => tex(400, 560, (x) => {
    x.fillStyle = '#f2f2ee'; x.font = '400 380px "Inter Tight"'; x.textAlign = 'center'; x.fillText(ch, 200, 410);
    x.fillStyle = 'rgba(0,0,0,0.55)'; x.fillRect(0, 276, 400, 8);
  })), []);
  return (
    <AbsoluteFill>
      <Stage cam={[1.6, 2.6, 13.5]} look={[0, 1.1, 0]}>
        <mesh position={[0, 0.95, -0.05]} castShadow receiveShadow>
          <boxGeometry args={[4.9, 1.9, 0.5]} />
          <meshPhysicalMaterial color="#1b1b1b" roughness={0.35} metalness={0.4} clearcoat={0.8} />
        </mesh>
        {faces.map((f, i) => (
          <group key={i} position={[(i - 1.5) * 1.12, 0.98, 0.22]}>
            <mesh castShadow><boxGeometry args={[1.0, 1.4, 0.1]} /><meshPhysicalMaterial color="#0e0e0e" roughness={0.3} clearcoat={1} /></mesh>
            <mesh position={[0, 0, 0.051]}><planeGeometry args={[1.0, 1.4]} /><meshBasicMaterial map={f} transparent toneMapped={false} /></mesh>
          </group>
        ))}
      </Stage>
      <Cap text="It has to pass $107 just to break even." />
      <div style={{position: 'absolute', top: 1440, left: 0, right: 0}}><LN label="STRIKE + PREMIUM" value="$105 + $2" align="center" size={80} /></div>
      <Chrome />
    </AbsoluteFill>
  );
};

const Bars: React.FC = () => {
  const data: [string, number, string][] = [['30 DAYS', 2.0, '$2.00'], ['60 DAYS', 3.1, '$3.10'], ['90 DAYS', 3.9, '$3.90']];
  return (
    <AbsoluteFill>
      <Stage cam={[-2.4, 4.0, 13.0]} look={[0, 1.5, 0]}>
        {data.map(([lab, v, s], i) => (
          <group key={lab} position={[(i - 1) * 1.6, 0, 0]}>
            <mesh position={[0, (v * 0.7) / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.05, v * 0.7, 1.05]} />
              <meshPhysicalMaterial color={i === 2 ? '#f4f4ef' : '#9a9a95'} roughness={0.3} clearcoat={0.8} />
            </mesh>
            <Label3D text={s} sub={lab} pos={[0, v * 0.7 + 0.55, 0.3]} w={1.5} />
          </group>
        ))}
      </Stage>
      <Cap text="More time usually costs more." />
      <div style={{position: 'absolute', top: 1450, left: 0, right: 0}}><LN label="SAME $105 STRIKE" value="Premium by expiration" align="center" size={58} /></div>
      <Chrome />
    </AbsoluteFill>
  );
};

const LightChart: React.FC = () => {
  const W = 960, Hh = 760, L = 60, R = W - 40, T = 40, B = Hh - 110;
  const lo = 95, hi = 125, plMin = -500, plMax = 1500, strike = 105, be = 107;
  const X = (p: number) => L + ((p - lo) / (hi - lo)) * (R - L);
  const Y = (v: number) => T + ((plMax - v) / (plMax - plMin)) * (B - T);
  const pl = (p: number) => Math.max(0, p - strike) * 100 - 200;
  const sx = X(118), sy = Y(pl(118));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 1100px 900px at 50% 20%, #ffffff 0%, #ededea 55%, #dcdcd8 100%)'}}>
      <Cap text="Past $107, every dollar up is profit." light />
      <div style={{position: 'absolute', top: 470, left: 70}}><LN label="BREAK-EVEN" value="$107" color={DARK} /></div>
      <div style={{position: 'absolute', top: 470, right: 90}}><LN label="AT $118" value="+$1,100" color={GREEN} lc={GREEN} align="right" /></div>
      <svg width={W} height={Hh} style={{position: 'absolute', top: 690, left: 60, overflow: 'visible'}} viewBox={`0 0 ${W} ${Hh}`}>
        <defs>
          <InkFilter id="brush" scale={4} freq={1.2} />
          <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={GREEN} stopOpacity="0.18" /><stop offset="1" stopColor={GREEN} stopOpacity="0" /></linearGradient>
        </defs>
        {[1500, 1000, 500, 0, -500].map((v) => (
          <g key={v}>
            <line x1={L} x2={R} y1={Y(v)} y2={Y(v)} stroke={v === 0 ? '#9c9c97' : '#d6d6d1'} strokeWidth={v === 0 ? 2 : 1.5} strokeDasharray={v === 0 ? undefined : '6 8'} />
            <text x={L - 12} y={Y(v) + 8} textAnchor="end" fontFamily={FONT} fontWeight={500} fontSize={22} fill="#a3a39e">{v < 0 ? `−$${-v}` : `$${v.toLocaleString('en-US')}`}</text>
          </g>
        ))}
        {[95, 105, 115, 125].map((p) => <text key={p} x={X(p)} y={B + 44} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={24} fill="#8d8d88">${p}</text>)}
        <path d={`M${X(be)},${Y(0)} L${sx},${sy} L${sx},${Y(0)} Z`} fill="url(#g2)" />
        <path d={`M${X(lo)},${Y(-200)} L${X(strike)},${Y(-200)} L${X(be)},${Y(0)}`} fill="none" stroke={DARK} strokeWidth={5} strokeLinejoin="round" />
        <path d={`M${X(be)},${Y(0)} L${sx},${sy}`} fill="none" stroke={GREEN} strokeWidth={6} strokeLinecap="round" />
        <circle cx={X(be)} cy={Y(0)} r={12} fill="#fff" stroke={DARK} strokeWidth={4} />
        {/* ink-brush arrow (the hand-drawn jg.invests mark) */}
        <g filter="url(#brush)">
          <path d={`M ${X(be) + 210} ${Y(0) + 150} C ${X(be) + 170} ${Y(0) + 120}, ${X(be) + 70} ${Y(0) + 90}, ${X(be) + 24} ${Y(0) + 22}`} fill="none" stroke={DARK} strokeWidth={8} strokeLinecap="round" />
          <path d={`M ${X(be) + 24} ${Y(0) + 22} l 30 4 M ${X(be) + 24} ${Y(0) + 22} l 2 30`} stroke={DARK} strokeWidth={8} strokeLinecap="round" />
        </g>
        <text x={X(be) + 220} y={Y(0) + 200} fontFamily={FONT} fontWeight={600} fontSize={26} letterSpacing={3} fill={DARK}>BREAK-EVEN</text>
      </svg>
      {/* the ink star is the moving price marker */}
      <img src={staticFile('star_white.png')} style={{position: 'absolute', left: 60 + sx - 38, top: 690 + sy - 40, width: 76, filter: 'invert(1) drop-shadow(0 0 14px rgba(0,0,0,0.35))'}} />
      <Chrome light />
    </AbsoluteFill>
  );
};

const InkWipe: React.FC = () => (
  <AbsoluteFill style={{background: '#0b0b0b'}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
      <defs><InkFilter id="bleed" scale={110} freq={0.012} /></defs>
      <circle cx={540} cy={1000} r={560} fill="#efefeb" filter="url(#bleed)" />
      <circle cx={540} cy={1000} r={430} fill="#f6f6f3" filter="url(#bleed)" opacity={0.9} />
    </svg>
    <img src={staticFile('star_white.png')} style={{position: 'absolute', left: 540 - 150, top: 1000 - 150, width: 300, filter: 'invert(1)'}} />
    <Cap text="Now, the catch." />
    <Chrome />
  </AbsoluteFill>
);

const EndCard: React.FC = () => {
  const glow = useMemo(() => tex(900, 900, (x) => { drawStar(x, 450, 450, 520, 0.9, '#ffffff', 40); drawStar(x, 450, 450, 520, 1, '#f2f2ee'); }), []);
  return (
    <AbsoluteFill>
      <Stage cam={[0, 2.0, 8.6]} look={[0, 1.4, 0]}>
        <mesh position={[0, 1.6, 0]} rotation={[0, -0.25, 0]}>
          <planeGeometry args={[2.6, 2.6]} />
          <meshBasicMaterial map={glow} transparent toneMapped={false} />
        </mesh>
      </Stage>
      <div style={{position: 'absolute', top: 1330, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 84, letterSpacing: -1.5, color: INK}}>jg.invests</div>
      <div style={{position: 'absolute', top: 1450, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 24, letterSpacing: 5, color: GREY}}>LEARNING OPTIONS IN PUBLIC · NEXT: LESSON 4</div>
      <Chrome tag="" />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC> = {Chapter, CardScene, Cubes, StackScene, Tiles, Flip, Bars, LightChart, InkWipe, EndCard};

export const Gallery: React.FC<{scene: string; clean?: boolean}> = ({scene, clean}) => {
  CLEAN = !!clean;
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender('fonts+star'));
  useEffect(() => {
    const img = new Image();
    const imgP = new Promise<void>((res) => { img.onload = () => res(); img.src = staticFile('star_white.png'); });
    Promise.all([imgP, ...[400, 500, 600, 700].map((w) => document.fonts.load(`${w} 40px "Inter Tight"`))]).then(() => { STAR = img; setReady(true); continueRender(h); });
  }, [h]);
  const S = SCENES[scene];
  return <AbsoluteFill style={{background: '#0b0b0b'}}>{ready && <S />}</AbsoluteFill>;
};
