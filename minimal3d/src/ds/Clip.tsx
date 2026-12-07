// Daily Slice "What If" long-form, Style C (hybrid) 15 s motion test, 1920x1080 @30.
// Hook (gold slice) -> match cut to the 3D chart panel -> 2008 crash + headline -> zoom-out reveal.
// Chart shape is ILLUSTRATIVE (src/ds/data.ts); deposit totals are exact ($100 x months).
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing, delayRender, continueRender} from 'remotion';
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

export const CLIP_TOTAL = 500;
// voice-timed: the hook holds for 36 frames so the narration can finish before the match cut
export const HOLD_AT = 90, HOLD = 36;
const useF = () => { const raw = useCurrentFrame(); return {raw, f: raw < HOLD_AT ? raw : Math.max(HOLD_AT, raw - HOLD)}; };
const F = "'Inter Tight', sans-serif";
const SAFF = '#FFC83E', RED = '#E5484D', GREY = '#8E9198', INK = '#F2F2EE', BG = '#0b0c0f';
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const lin = (f: number, a: number, b: number, from = 0, to = 1, e = ease) => interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

// ---------- chart on a canvas (redrawn every frame into one texture) ----------
type Win = [number, number];
const winMax = (w: Win) => Math.max(...PORT.slice(w[0], Math.floor(w[1]) + 1), ...PAID.slice(w[0], Math.floor(w[1]) + 1)) * 1.1;
const CR: Win = [Math.round(0.8 * 12), Math.round(2.2 * 12)];
const drawChart = (x: CanvasRenderingContext2D, W: number, H: number, s: {win: Win; upTo: number; zone: number; idx: number; paid: number; title: string}) => {
  x.clearRect(0, 0, W, H); x.fillStyle = '#1a1d23'; x.fillRect(0, 0, W, H);
  const ox = 110, oy = 200, w = W - 220, h = H - 380;
  const span = s.win[1] - s.win[0], mx = winMax(s.win);
  const X = (i: number) => ox + ((i - s.win[0]) / span) * w;
  const Y = (v: number) => oy + h - (v / mx) * h;
  x.fillStyle = '#f08a8d'; x.font = '600 60px "Inter Tight"'; x.fillText(s.title, ox, 120);
  x.strokeStyle = '#2a2e36'; x.lineWidth = 2;
  [0.25, 0.5, 0.75, 1].forEach((f) => { x.beginPath(); x.moveTo(ox, oy + h * (1 - f)); x.lineTo(ox + w, oy + h * (1 - f)); x.stroke(); });
  if (s.zone > 0) { x.fillStyle = `rgba(229,72,77,${0.16 * Math.min(1, s.zone * 2)})`; const a = X(CR[0]), b = X(CR[0] + (CR[1] - CR[0]) * s.zone); x.fillRect(a, oy, b - a, h); }
  const end = Math.max(1, Math.min(s.upTo, s.win[1]));
  const pts: [number, number][] = [];
  for (let i = s.win[0]; i <= Math.floor(end); i++) pts.push([X(i), Y(PORT[i])]);
  const fr = end - Math.floor(end), k = Math.floor(end);
  if (fr > 0 && k + 1 < MONTHS) pts.push([X(k + fr), Y(PORT[k] + (PORT[k + 1] - PORT[k]) * fr)]);
  // index line on its own scale
  if (s.idx > 0) {
    const imx = Math.max(...INDEX.slice(s.win[0], Math.floor(s.win[1]) + 1)) * 1.1;
    x.globalAlpha = 0.85 * s.idx; x.strokeStyle = RED; x.lineWidth = 6; x.beginPath();
    for (let i = s.win[0]; i <= Math.floor(end); i++) { const px = X(i), py = oy + h - (INDEX[i] / imx) * h; i === s.win[0] ? x.moveTo(px, py) : x.lineTo(px, py); }
    x.stroke(); x.globalAlpha = 1;
  }
  if (s.paid > 0) {
    x.globalAlpha = s.paid; x.setLineDash([16, 14]); x.strokeStyle = GREY; x.lineWidth = 5; x.beginPath();
    for (let i = s.win[0]; i <= Math.floor(end); i++) i === s.win[0] ? x.moveTo(X(i), Y(PAID[i])) : x.lineTo(X(i), Y(PAID[i]));
    x.stroke(); x.setLineDash([]); x.globalAlpha = 1;
  }
  const g = x.createLinearGradient(0, oy, 0, oy + h); g.addColorStop(0, 'rgba(255,200,62,0.26)'); g.addColorStop(1, 'rgba(255,200,62,0)');
  x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.lineTo(pts[pts.length - 1][0], oy + h); x.lineTo(pts[0][0], oy + h); x.closePath(); x.fillStyle = g; x.fill();
  x.shadowColor = SAFF; x.shadowBlur = 26; x.strokeStyle = SAFF; x.lineWidth = 8; x.lineJoin = 'round';
  x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke();
  const [lx, ly] = pts[pts.length - 1]; x.fillStyle = SAFF; x.beginPath(); x.arc(lx, ly, 14, 0, Math.PI * 2); x.fill(); x.shadowBlur = 0;
  // years
  const a = Math.ceil(yearOf(s.win[0])), b = Math.floor(yearOf(s.win[1])); const step = b - a > 9 ? 5 : 1;
  x.fillStyle = GREY; x.font = '500 34px "Inter Tight"'; x.textAlign = 'center';
  for (let y = a; y <= b; y += step) x.fillText(String(y), X((y - 2007) * 12), oy + h + 56);
  x.textAlign = 'left';
  // legend
  let cx = ox; x.font = '500 36px "Inter Tight"';
  ([['Your account', SAFF, false, 1], ['What you deposited', GREY, true, s.paid], ['S&P 500 index', RED, false, s.idx]] as [string, string, boolean, number][]).forEach(([l, c, d, o]) => {
    if (o <= 0.01) return; x.globalAlpha = o; x.strokeStyle = c; x.lineWidth = 6; x.setLineDash(d ? [10, 8] : []); x.beginPath(); x.moveTo(cx, H - 70); x.lineTo(cx + 46, H - 70); x.stroke(); x.setLineDash([]);
    x.fillStyle = INK; x.fillText(l, cx + 60, H - 58); cx += 60 + x.measureText(l).width + 56; x.globalAlpha = 1;
  });
};

// ---------- 3D ----------
const Rig: React.FC<{cam: [number, number, number]; look: [number, number, number]}> = ({cam, look}) => {
  const {gl, scene, camera} = useThree();
  useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.6;
    scene.background = new THREE.Color(BG); scene.fog = new THREE.Fog(BG, 12, 30);
  }, [gl, scene]);
  camera.position.set(...cam); camera.lookAt(...look); (camera as THREE.PerspectiveCamera).fov = 32; camera.updateProjectionMatrix();
  return null;
};
const GoldSlice: React.FC<{pos: [number, number, number]; rot: [number, number, number]; s: number}> = ({pos, rot, s}) => {
  const geo = useMemo(() => {
    const sh = new THREE.Shape(); const R = 1.6, a = 0.42;
    sh.moveTo(0, 0); sh.lineTo(R * Math.sin(-a), R * Math.cos(a)); sh.absarc(0, 0, R, Math.PI / 2 + a, Math.PI / 2 - a, true); sh.lineTo(0, 0);
    const g = new THREE.ExtrudeGeometry(sh, {depth: 0.16, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 5, curveSegments: 48}); g.center(); return g;
  }, []);
  return (
    <group position={pos} rotation={rot} scale={s}>
      <mesh geometry={geo} castShadow><meshPhysicalMaterial color="#e8b23a" metalness={1} roughness={0.22} clearcoat={0.6} /></mesh>
      {[[-0.3, 0.05], [0.28, 0.0], [0.0, -0.45]].map(([px, py], i) => (
        <mesh key={i} position={[px, py + 0.2, 0.14]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.13, 0.13, 0.06, 6]} /><meshPhysicalMaterial color="#1a1a1a" metalness={0.6} roughness={0.25} clearcoat={1} /></mesh>
      ))}
    </group>
  );
};

// ---------- 2D overlays ----------
const SliceMark: React.FC<{size?: number}> = ({size = 58}) => (
  <svg width={size} height={size} viewBox="-150 -10 300 330"><g fill="none" stroke={SAFF} strokeLinecap="round" strokeLinejoin="round">
    <path d="M0,300 L-126.8,28.1 A300,300 0 0,1 126.8,28.1 Z" strokeWidth={16} /><path d="M-106.5,71.6 A252,252 0 0,1 106.5,71.6" strokeWidth={14} />
    <polygon points="-50.7,122.5 -62,129 -73.3,122.5 -73.3,109.5 -62,103 -50.7,109.5" strokeWidth={12} /><polygon points="73.3,117.5 62,124 50.7,117.5 50.7,104.5 62,98 73.3,104.5" strokeWidth={12} /><polygon points="19.9,208 6,216 -7.9,208 -7.9,192 6,184 19.9,192" strokeWidth={12} /></g></svg>
);
const Cap: React.FC<{text: string; at: number; out?: number; split?: number; at2?: number}> = ({text, at, out = 99999, split = 999, at2 = 0}) => {
  const {f} = useF(); const {fps} = useVideoConfig();
  const words = text.split(' ');
  const o = lin(f, out, out + 8, 1, 0);
  return (
    <div style={{position: 'absolute', top: 930, left: 0, right: 0, textAlign: 'center', fontFamily: F, fontWeight: 600, fontSize: 42, color: INK, opacity: o}}>
      {words.map((w, i) => { const p = spring({frame: f - (i >= split ? at2 + (i - split) * 3 : at + i * 3), fps, config: {damping: 16, mass: 0.6}}); return <span key={i} style={{display: 'inline-block', marginRight: 12, opacity: p, transform: `translateY(${(1 - p) * 16}px)`}}>{w}</span>; })}
    </div>
  );
};

export const Clip: React.FC = () => {
  const {f, raw} = useF(); const {fps, width, height} = useVideoConfig();
  const [ready, setReady] = useState(false);
  const [hd] = useState(() => delayRender('fonts'));
  useEffect(() => { Promise.all([400, 500, 600, 700, 800].map((w) => document.fonts.load(`${w} 40px "Inter Tight"`))).then(() => { setReady(true); continueRender(hd); }); }, [hd]);

  // one canvas + texture, redrawn per frame
  const {canvas, texture} = useMemo(() => { const c = document.createElement('canvas'); c.width = 2000; c.height = 1150; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return {canvas: c, texture: t}; }, []);
  const paper = useMemo(() => { const c = document.createElement('canvas'); c.width = 1400; c.height = 560; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return {c, t}; }, []);

  // ---- timeline ----
  const winEnd = interpolate(f, [300, 395], [47, MONTHS - 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const upTo = f < 300 ? lin(f, 150, 265, 0.5, 47, Easing.inOut(Easing.quad)) : winEnd;
  const zone = lin(f, 168, 215);
  const idxO = Math.min(lin(f, 150, 170), lin(f, 300, 330, 1, 0));
  const paidO = lin(f, 230, 250);
  if (ready) {
    drawChart(canvas.getContext('2d')!, canvas.width, canvas.height, {win: [0, winEnd], upTo, zone, idx: idxO, paid: paidO, title: winEnd > 80 ? 'Your account, 2007 to 2026' : 'Your account, 2007 to 2010'});
    texture.needsUpdate = true;
    const hl = lin(f, 218, 232);
    const x = paper.c.getContext('2d')!; x.clearRect(0, 0, 1400, 560);
    x.fillStyle = '#fff'; x.fillRect(0, 0, 1400, 560); x.fillStyle = '#111'; x.fillRect(0, 0, 1400, 100); x.fillStyle = '#fff'; x.font = '700 52px Georgia'; x.fillText('The Newspaper', 40, 68);
    x.fillStyle = '#999'; x.font = '500 30px "Inter Tight"'; x.textAlign = 'right'; x.fillText('Sept. 15, 2008', 1360, 66); x.textAlign = 'left';
    x.font = '700 78px Georgia'; const tw = x.measureText('Lehman files for bankruptcy,').width;
    x.fillStyle = RED; x.fillRect(30, 170, (tw + 40) * hl, 105);
    x.fillStyle = hl > 0.5 ? '#fff' : '#111'; x.fillText('Lehman files for bankruptcy,', 50, 248);
    x.fillStyle = '#111'; x.fillText('markets plunge', 50, 380);
    x.fillStyle = '#aaa'; x.font = '600 26px "Inter Tight"'; (x as any).letterSpacing = '4px'; x.fillText('STORYBOARD STAND-IN · REAL CAPTURE AT BUILD', 50, 510); (x as any).letterSpacing = '0px';
    paper.t.needsUpdate = true;
  }

  // camera: push in on the hook, then a slow drift on the panel
  const cz = f < 120 ? lin(f, 0, 120, 11.2, 9.6) : lin(f, 120, 450, 9.0, 8.3, Easing.inOut(Easing.quad));
  const cx = f < 300 ? 0 : lin(f, 300, 450, 0, 0.35);
  const cy = f < 120 ? lin(f, 0, 120, 2.4, 2.1) : 1.75;
  const look: [number, number, number] = f < 120 ? [0, 1.4, 0] : [cx * 0.4, 1.6, 0];

  // gold slice: in, spin, then match-cut into the corner logo
  const sIn = spring({frame: f, fps, config: {damping: 13, mass: 0.9}});
  const mc = lin(f, 100, 132, 0, 1, Easing.inOut(Easing.cubic));
  const slicePos: [number, number, number] = [interpolate(mc, [0, 1], [0, 3.55]), interpolate(mc, [0, 1], [1.35 + (1 - sIn) * -1.2, 3.25]), interpolate(mc, [0, 1], [0, 0.4])];
  const sliceRot: [number, number, number] = [interpolate(mc, [0, 1], [0.15, 0]), interpolate(mc, [0, 1], [0.35 + raw * 0.035, Math.PI * 2]), interpolate(mc, [0, 1], [0.12, 0])];
  const sliceS = interpolate(mc, [0, 0.85, 1], [0.85 * sIn, 0.16, 0.0001]);
  const brandO = lin(f, 124, 134);

  // panel rises from the floor
  const pr = spring({frame: f - 108, fps, config: {damping: 15, mass: 1}});
  const panelX = f < 300 ? -0.9 : lin(f, 300, 335, -0.9, -1.3);
  const panelY = interpolate(pr, [0, 1], [-1.8, 1.7]);
  const panelTilt = interpolate(pr, [0, 1], [-0.35, 0]);
  const paperIn = spring({frame: f - 200, fps, config: {damping: 14, mass: 0.8}});
  const paperOut = lin(f, 292, 312);
  const paperX = interpolate(paperIn, [0, 1], [6.5, 2.35]) + paperOut * 5;

  // hook text
  const w1 = spring({frame: f - 8, fps, config: {damping: 14}}), w2 = spring({frame: f - 20, fps, config: {damping: 14}});
  const hookOut = lin(f, 96, 112);
  const wipe = lin(f, 44, 60);
  // reveal numbers
  const statIn = spring({frame: f - 318, fps, config: {damping: 15}});
  const paidNow = Math.round(PAID[Math.min(MONTHS - 1, Math.max(0, Math.floor(winEnd)))]);
  const grow = spring({frame: f - 398, fps, config: {damping: 12}});

  return (
    <AbsoluteFill style={{background: BG}}>
      <Audio src={staticFile('ds/whatif_mix.wav')} />
      {ready && (
        <>
          <ThreeCanvas width={width} height={height} shadows gl={{antialias: true}} camera={{fov: 32, near: 0.1, far: 100, position: [0, cy, cz]}}>
            <Rig cam={[cx, cy, cz]} look={look} />
            <ambientLight intensity={0.12} />
            <directionalLight position={[4, 9, 6]} intensity={2.0} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} shadow-bias={-0.0004} shadow-radius={6} />
            <spotLight position={[-6, 5, -5]} intensity={40} angle={0.7} penumbra={1} color="#ffd98a" />
            <spotLight position={[7, 5, -4]} intensity={30} angle={0.7} penumbra={1} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[90, 90]} /><meshStandardMaterial color="#111215" roughness={0.5} metalness={0.25} /></mesh>
            {f < 134 && <GoldSlice pos={slicePos} rot={sliceRot} s={sliceS} />}
            {f >= 106 && (
              <group position={[panelX, panelY, 0]} rotation={[panelTilt, 0, 0]}>
                <mesh castShadow><boxGeometry args={[5.2, 3.0, 0.06]} /><meshPhysicalMaterial color="#1a1d23" metalness={0.3} roughness={0.35} clearcoat={1} clearcoatRoughness={0.12} /></mesh>
                <mesh position={[0, 0, 0.032]}><planeGeometry args={[5.2, 3.0]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>
              </group>
            )}
            {f >= 196 && f < 315 && (
              <mesh position={[paperX, 1.2, 0.9]} rotation={[0, -0.25 * paperIn, 0.04]} castShadow><planeGeometry args={[2.3, 0.92]} /><meshBasicMaterial map={paper.t} toneMapped={false} /></mesh>
            )}
          </ThreeCanvas>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse 1300px 800px at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />

          {/* hook */}
          <div style={{position: 'absolute', top: 190, left: 0, right: 0, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 96, color: INK, letterSpacing: -2, opacity: 1 - hookOut, transform: `translateY(${-hookOut * 40}px)`}}>
            <span style={{display: 'inline-block', opacity: w1, transform: `translateY(${(1 - w1) * 40}px)`}}>$100 a month.</span>{' '}
            <span style={{display: 'inline-block', opacity: w2, transform: `translateY(${(1 - w2) * 40}px)`}}>20 years.</span>
          </div>
          <div style={{position: 'absolute', top: 820, left: 0, right: 0, textAlign: 'center', opacity: (1 - hookOut) * lin(f, 28, 42)}}>
            <span style={{position: 'relative', display: 'inline-block', fontFamily: F, fontWeight: 700, fontSize: 58, color: wipe > 0.4 ? '#14161B' : INK, padding: '2px 14px'}}>
              <span style={{position: 'absolute', inset: 0, background: SAFF, width: `${wipe * 100}%`, boxShadow: `0 0 30px ${SAFF}88`, zIndex: -0}} />
              <span style={{position: 'relative'}}>How much would you have?</span>
            </span>
          </div>

          {/* crash captions */}
          {f >= 140 && f < 300 && <Cap text="Then 2008 happens. The S&P 500 falls by more than half." at={150} split={3} at2={200} out={288} />}
          {f >= 325 && <Cap text="You put in $24,000. Here's what it turned into." at={332} />}

          {/* reveal stats */}
          <div style={{position: 'absolute', top: 260, left: 1395, opacity: statIn, transform: `translateX(${(1 - statIn) * 60}px)`}}>
            <div style={{fontFamily: F, fontWeight: 600, fontSize: 24, letterSpacing: 4, color: GREY}}>YOU PUT IN</div>
            <div style={{fontFamily: F, fontWeight: 400, fontSize: 100, letterSpacing: -2, color: INK, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums'}}>${paidNow.toLocaleString('en-US')}</div>
            <div style={{height: 44}} />
            <div style={{opacity: grow, transform: `scale(${0.9 + 0.1 * grow})`, transformOrigin: 'left center'}}>
              <div style={{fontFamily: F, fontWeight: 600, fontSize: 24, letterSpacing: 4, color: SAFF}}>IT GREW TO</div>
              <div style={{fontFamily: F, fontWeight: 400, fontSize: 108, letterSpacing: -2, color: SAFF, lineHeight: 1.05, textShadow: `0 0 ${30 * grow}px ${SAFF}88`}}>$##,###</div>
              <div style={{fontFamily: F, fontSize: 22, color: GREY, marginTop: 6}}>computed from real data at build</div>
            </div>
          </div>

          {/* chrome */}
          <div style={{position: 'absolute', top: 44, right: 60, display: 'flex', alignItems: 'center', gap: 14, opacity: brandO}}>
            <SliceMark />
            <div style={{fontFamily: F, lineHeight: 1}}><div style={{fontWeight: 800, fontSize: 30, color: INK, letterSpacing: 1}}>DAILY</div><div style={{fontWeight: 600, fontSize: 20, color: SAFF, letterSpacing: 7, marginTop: 2}}>SLICE</div></div>
          </div>
          <div style={{position: 'absolute', bottom: 28, left: 70, right: 70, display: 'flex', flexDirection: 'column', gap: 4, fontFamily: F, color: '#6c707a'}}>
            <span style={{fontSize: 19}}><b style={{color: SAFF, letterSpacing: 3, fontWeight: 700}}>SOURCE </b>S&amp;P 500 total return, monthly · chart shape ILLUSTRATIVE in this mock</span>
            <span style={{fontSize: 14, color: '#80848d'}}>Hypothetical, based on historical prices. Not financial advice.</span>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
