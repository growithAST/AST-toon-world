// ENGINE kit "station": a space-station exercise module (R21, 2026-12-02), built as a cutaway room open toward +z (the camera side).
// Back wall at z = 3, floor y = 0, ceiling y = 3.2, side walls x = +-6, room runs to z = 14.
// Machines (all deck surfaces flush with the floor so people stay on y = 0):
//   treadmill  centre (-3.2, 5.2), belt along x, bungee cords from the runner's hips to the deck sides
//   bike       centre ( 0.2, 5.2), no seat, flywheel + crank at the rider's feet
//   ARED       centre ( 3.4, 5.0), platform, two guide columns with pistons, bar held by the lifter
// Dynamic pieces read st.gym (see GymState) and the characters' key points (camera/charPts), so bars, cords and pedals follow the rig.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';
import {charPts} from '../../camera/camera';
import type {PersonP} from '../../chars/rig';

export type GymState = {
  belt: number;                       // treadmill belt offset (m)
  screen: 'off' | 'bone' | 'machines' | 'subscribe';
  bone: number;                       // 0..1 bone fade on the screen
  pct: number;                        // counter shown on the bone screen (e.g. -1)
  clockH: number;                     // clock hours (hands)
  crate?: {who: string; k: number};   // crate floating on the pointing finger of `who` (k = fade-in 0..1)
  dumbbell?: {who: string; release: number; f: number; relF: number; relCam?: V3};   // held until frame `release` (local), then drifts up
  float?: number;                     // background floaters on (0..1)
};
export const GYM0: GymState = {belt: 0, screen: 'off', bone: 0, pct: 0, clockH: 7};

// ---------- textures ----------
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#241726';
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** padded wall panels: cream quilted panels, blue-grey seams, velcro patches, little labels (1 tile = 2 m) */
function drawPanels() {
  const [c, g] = cv(512, 512); g.fillStyle = '#e8e2d4'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const x = i * 256, y = j * 256, gr = g.createLinearGradient(x, y, x, y + 256); gr.addColorStop(0, '#efe9dc'); gr.addColorStop(1, '#ddd6c6');
    g.fillStyle = gr; g.fillRect(x + 8, y + 8, 240, 240);
    g.strokeStyle = 'rgba(120,130,150,.35)'; g.lineWidth = 2; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x + 8 + k * 60, y + 12); g.lineTo(x + 8 + k * 60, y + 244); g.stroke(); }
    g.fillStyle = '#7a8496'; g.fillRect(x + 30 + rnd() * 120, y + 40 + rnd() * 120, 34, 22);   // velcro
    g.fillStyle = '#f6f1e4'; g.fillRect(x + 150, y + 200, 60, 16); g.fillStyle = INK; g.fillRect(x + 156, y + 206, 46, 3);
  }
  g.strokeStyle = '#8f9bb0'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 502); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
  return c;
}
function drawFloor() {
  const [c, g] = cv(256, 256); g.fillStyle = '#b9c2cf'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#8e99aa'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 250);
  g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 6; i++) g.fillRect(20 + i * 38, 20, 6, 216);
  g.fillStyle = '#9aa4b4'; for (const [x, y] of [[16, 16], [240, 16], [16, 240], [240, 240]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  return c;
}
function drawBelt() {
  const [c, g] = cv(256, 64); g.fillStyle = '#2e3140'; g.fillRect(0, 0, 256, 64);
  g.fillStyle = '#3f4356'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 14, 64);
  g.fillStyle = '#f2b234'; g.fillRect(0, 0, 256, 5); g.fillRect(0, 59, 256, 5);
  return c;
}
/** Earth through the window: black sky with stars, curved limb, ocean, land, clouds, blue atmosphere glow */
function drawEarth() {
  const [c, g] = cv(512, 512); g.fillStyle = '#05060f'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.7})`; g.fillRect(rnd() * 512, rnd() * 300, 2, 2); }
  const cx = 300, cy = 900, R = 700;
  const at = g.createRadialGradient(cx, cy, R - 10, cx, cy, R + 60); at.addColorStop(0, 'rgba(110,190,255,.95)'); at.addColorStop(1, 'rgba(110,190,255,0)');
  g.fillStyle = at; g.beginPath(); g.arc(cx, cy, R + 60, 0, 7); g.fill();
  const oc = g.createRadialGradient(cx - 200, cy - 650, 40, cx, cy, R); oc.addColorStop(0, '#4fa3e8'); oc.addColorStop(1, '#1d4e9a');
  g.fillStyle = oc; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
  g.fillStyle = '#6fa05a'; for (const [x, y, rx, ry] of [[140, 330, 90, 40], [210, 300, 60, 25], [420, 360, 120, 50], [360, 420, 70, 40]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0.3, 0, 7); g.fill(); }
  g.fillStyle = '#c7a46a'; g.beginPath(); g.ellipse(430, 350, 50, 20, 0.2, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 28; i++) { g.beginPath(); g.ellipse(rnd() * 512, 250 + rnd() * 260, 20 + rnd() * 50, 6 + rnd() * 10, rnd() - 0.5, 0, 7); g.fill(); }
  g.restore();
  return c;
}
/** the clock face (hands are meshes) */
function drawClockFace() {
  const [c, g] = cv(256, 256); g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fillStyle = '#fbf6ea'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#3a4256'; g.stroke();
  g.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.save(); g.translate(128 + 96 * Math.sin(a), 128 - 96 * Math.cos(a)); g.rotate(a); g.fillRect(-4, -12, 8, i % 3 ? 14 : 24); g.restore(); }
  return c;
}
/** wall screen states (each cached by its key) */
const SCREENS: Record<string, THREE.CanvasTexture> = {};
function screenTex(s: GymState) {
  const bk = Math.round(s.bone * 12) / 12, key = s.screen === 'bone' ? `bone:${bk}:${s.pct}` : s.screen;
  if (SCREENS[key]) return SCREENS[key];
  const [c, g] = cv(512, 320); g.fillStyle = '#0f1a2e'; g.fillRect(0, 0, 512, 320);
  g.strokeStyle = 'rgba(90,170,255,.18)'; g.lineWidth = 1; for (let x = 0; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 320); g.stroke(); } for (let y = 0; y < 320; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (s.screen === 'bone') {
    // a big leg bone (femur): two knobs + shaft, glowing; it gets thinner / fainter with bone
    const a = 1 - 0.55 * bk, w = 34 * (1 - 0.35 * bk);
    g.save(); g.translate(190, 165); g.rotate(-0.5); g.globalAlpha = a; g.fillStyle = '#f4efe0'; g.shadowColor = '#9fd4ff'; g.shadowBlur = 24;
    g.fillRect(-110, -w / 2, 220, w);
    for (const x of [-120, 120]) for (const y of [-22, 22]) { g.beginPath(); g.arc(x, y, 28, 0, 7); g.fill(); }
    g.restore(); g.globalAlpha = 1;
    // holes appear as the bone fades
    g.fillStyle = 'rgba(15,26,46,.9)'; for (let i = 0; i < Math.round(bk * 9); i++) { const t = i / 9; g.beginPath(); g.arc(120 + t * 140, 205 - t * 80, 4 + (i % 3) * 2, 0, 7); g.fill(); }
    g.fillStyle = '#ff6b5a'; g.font = 'bold 74px "Archivo Black", Impact, sans-serif'; g.fillText(`${s.pct}%`, 400, 140);
    g.fillStyle = '#cfe6ff'; g.font = 'bold 34px "Archivo Black", Impact, sans-serif'; g.fillText('/ MAHINA', 400, 205);
  } else if (s.screen === 'machines') {
    g.fillStyle = '#cfe6ff'; g.font = 'bold 40px "Archivo Black", Impact, sans-serif'; g.fillText('EXERCISE', 256, 70);
    for (const [i, t] of ['TREADMILL', 'CYCLE', 'ARED'].entries()) { g.fillStyle = ['#3f9a8c', '#4f7fb8', '#c99a4a'][i]; g.fillRect(70, 120 + i * 60, 40, 40); g.fillStyle = '#f4efe0'; g.font = 'bold 32px "Archivo Black", Impact, sans-serif'; g.textAlign = 'left'; g.fillText(t, 130, 141 + i * 60); g.textAlign = 'center'; }
  } else if (s.screen === 'subscribe') {
    g.fillStyle = '#e2312b'; const r = 18, x = 66, y = 150, w = 380, h = 96; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 50px "Archivo Black", Impact, sans-serif'; g.fillText('SUBSCRIBE', 256, 200);
    // bell
    g.save(); g.translate(256, 82); g.fillStyle = '#ffd34d'; g.beginPath(); g.moveTo(-34, 30); g.quadraticCurveTo(-30, -30, 0, -34); g.quadraticCurveTo(30, -30, 34, 30); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 38, 9, 0, 7); g.fill(); g.restore();
    g.fillStyle = '#cfe6ff'; g.font = 'bold 30px "Archivo Black", Impact, sans-serif'; g.fillText('GROW WITH AST', 256, 284);
  }
  return (SCREENS[key] = tx(c));
}

// ---------- materials ----------
export type StationMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon;
  const belt = tx(drawBelt(), 4, 1);
  return {
    wall: toon({map: tx(drawPanels(), 3, 1)}), side: toon({map: tx(drawPanels(), 2, 1)}), ceil: toon({map: tx(drawPanels(), 3, 2)}),
    floor: toon({map: tx(drawFloor(), 6, 6)}), earth: new THREE.MeshBasicMaterial({map: tx(drawEarth()), toneMapped: false}),
    clock: toon({map: tx(drawClockFace())}), belt: toon({map: belt}), beltTex: belt,
    frame: toon({color: '#c9ced8'}), dark: toon({color: '#3a4256'}), blue: toon({color: '#4f7fb8'}), yellow: toon({color: '#f2b234'}),
    rail: toon({color: '#e8c060'}), cord: toon({color: '#d0532f'}), piston: lookToon({color: '#4f7fb8'}, 1.5), chrome: lookToon({color: '#8a93a6'}, 1.5),
    crate: toon({color: '#d8a24a'}), strap: toon({color: '#4a5468'}), dumb: toon({color: '#3a3f52'}), bubble: toon({color: '#9fd4ff', transparent: true, opacity: 0.7}),
    screenFrame: toon({color: '#2c3449'}), screen: new THREE.MeshBasicMaterial({toneMapped: false}),
  };
}
export const useStationMats = () => useMemo(() => makeMats(), []);

// ---------- small geometry helpers ----------
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; shadow?: boolean}> = ({p, s, m, r, shadow = true}) => (
  <mesh position={p} rotation={r} scale={s} material={m} castShadow={shadow} receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>);
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rot?: V3; seg?: number}> = ({p, r, h, m, rot, seg = 18}) => (
  <mesh position={p} rotation={rot} material={m} castShadow receiveShadow><cylinderGeometry args={[r, r, h, seg]} /></mesh>);
/** a rod between two world points */
const Rod: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; m: THREE.Material}> = ({a, b, r, m}) => {
  const d = b.clone().sub(a), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} material={m} castShadow><cylinderGeometry args={[r, r, L, 10]} /></mesh>;
};

// ---------- static room ----------
export const ROOM = {x0: -6, x1: 6, zBack: 3, zFront: 14, h: 3.2};
export const TREAD: V3 = [-3.2, 0, 5.2], BIKE: V3 = [0.95, 0, 5.2], ARED: V3 = [3.4, 0, 5.0];
export const WINDOW: V3 = [-1.6, 1.85, 3.02], SCREEN: V3 = [1.6, 1.9, 3.03], CLOCK: V3 = [4.4, 2.45, 3.03];
const Room: React.FC<{m: StationMats}> = ({m}) => {
  const {x0, x1, zBack, zFront, h} = ROOM, W = x1 - x0, D = zFront - zBack, cz = (zBack + zFront) / 2;
  return (<>
    <mesh position={[0, 0, cz]} rotation={[-Math.PI / 2, 0, 0]} material={m.floor} receiveShadow><planeGeometry args={[W, D]} /></mesh>
    <mesh position={[0, h / 2, zBack]} material={m.wall} receiveShadow><planeGeometry args={[W, h]} /></mesh>
    <mesh position={[0, h, cz]} rotation={[Math.PI / 2, 0, 0]} material={m.ceil}><planeGeometry args={[W, D]} /></mesh>
    <mesh position={[x0, h / 2, cz]} rotation={[0, Math.PI / 2, 0]} material={m.side} receiveShadow><planeGeometry args={[D, h]} /></mesh>
    <mesh position={[x1, h / 2, cz]} rotation={[0, -Math.PI / 2, 0]} material={m.side} receiveShadow><planeGeometry args={[D, h]} /></mesh>
    {/* ceiling light strips */}
    {[-3.5, 0, 3.5].map((x) => <mesh key={x} position={[x, h - 0.01, 6.5]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[1.6, 0.25]} /><meshBasicMaterial color={'#fff8e6'} toneMapped={false} /></mesh>)}
    {/* handrails along the back wall + floor edge trims */}
    <Box p={[0, 1.05, zBack + 0.06]} s={[W - 0.4, 0.05, 0.05]} m={m.rail} />
    <Box p={[0, 2.75, zBack + 0.06]} s={[W - 0.4, 0.05, 0.05]} m={m.rail} />
    {[-5, -2.6, 0.4, 2.2, 5].map((x) => <Box key={x} p={[x, 2.2, zBack + 0.08]} s={[0.12, 0.7, 0.1]} m={m.dark} />)}
    {/* stowage bags + a cable bundle */}
    <Box p={[-4.6, 2.3, zBack + 0.18]} s={[0.7, 0.45, 0.3]} m={m.blue} />
    <Box p={[2.9, 0.45, zBack + 0.2]} s={[0.8, 0.5, 0.35]} m={m.strap} />
    <Rod a={new THREE.Vector3(-6, 2.95, zBack + 0.1)} b={new THREE.Vector3(6, 2.95, zBack + 0.1)} r={0.035} m={m.cord} />
    {/* window with Earth */}
    <mesh position={WINDOW}><circleGeometry args={[0.85, 48]} /><primitive object={m.earth} attach="material" /></mesh>
    <mesh position={[WINDOW[0], WINDOW[1], WINDOW[2] + 0.02]} material={m.dark}><torusGeometry args={[0.88, 0.07, 10, 48]} /></mesh>
    {/* clock */}
    <mesh position={CLOCK} material={m.clock}><circleGeometry args={[0.32, 40]} /></mesh>
  </>);
};

// ---------- machines ----------
const Treadmill: React.FC<{m: StationMats; belt: number}> = ({m, belt}) => {
  m.beltTex.offset.x = -belt / 0.6;   // 1 texture repeat = 0.6 m of belt
  const [x, , z] = TREAD;
  return (<>
    <Box p={[x, 0.012, z]} s={[1.9, 0.024, 0.95]} m={m.frame} />
    <mesh position={[x, 0.026, z]} rotation={[-Math.PI / 2, 0, 0]} material={m.belt} receiveShadow><planeGeometry args={[1.6, 0.6]} /></mesh>
    {[-0.42, 0.42].map((dz) => <Box key={dz} p={[x, 0.08, z + dz]} s={[1.9, 0.12, 0.1]} m={m.dark} />)}
    {/* front console */}
    <Box p={[x - 0.9, 0.55, z]} s={[0.08, 1.1, 0.08]} m={m.frame} />
    <Box p={[x - 0.9, 1.1, z]} s={[0.16, 0.22, 0.7]} m={m.dark} />
  </>);
};
const Bike: React.FC<{m: StationMats; rider?: {c: PersonP; f: number; cam: THREE.Vector3}}> = ({m, rider}) => {
  const [x, , z] = BIKE;
  let fl: THREE.Vector3 | null = null, fr: THREE.Vector3 | null = null;
  if (rider) { const q = charPts(rider.c, rider.f, rider.cam); fl = q.footL; fr = q.footR; }
  const cc = fl && fr ? fl.clone().add(fr).multiplyScalar(0.5) : new THREE.Vector3(x - 0.1, 0.34, z);
  return (<>
    <Box p={[x, 0.03, z]} s={[1.0, 0.06, 0.5]} m={m.frame} />
    {/* flywheel housing under the crank, upright post to the handlebar (no seat post) */}
    <mesh position={[cc.x, cc.y, z - 0.12]} rotation={[Math.PI / 2, 0, 0]} material={m.blue} castShadow><cylinderGeometry args={[0.24, 0.24, 0.1, 32]} /></mesh>
    <Rod a={new THREE.Vector3(cc.x, 0.06, z - 0.12)} b={new THREE.Vector3(cc.x, cc.y, z - 0.12)} r={0.04} m={m.frame} />
    <Rod a={new THREE.Vector3(cc.x, cc.y, z - 0.12)} b={new THREE.Vector3(x - 0.45, 1.0, z - 0.12)} r={0.035} m={m.frame} />
    <Rod a={new THREE.Vector3(x - 0.45, 1.0, z - 0.32)} b={new THREE.Vector3(x - 0.45, 1.0, z + 0.12)} r={0.03} m={m.dark} />
    {fl && fr && <><Rod a={fl} b={fr} r={0.02} m={m.chrome} />
      <Box p={[fl.x, fl.y - 0.03, fl.z]} s={[0.14, 0.03, 0.1]} m={m.yellow} /><Box p={[fr.x, fr.y - 0.03, fr.z]} s={[0.14, 0.03, 0.1]} m={m.yellow} /></>}
  </>);
};
const Ared: React.FC<{m: StationMats; lifter?: {c: PersonP; f: number; cam: THREE.Vector3}}> = ({m, lifter}) => {
  const [x, , z] = ARED;
  let hl: THREE.Vector3 | null = null, hr: THREE.Vector3 | null = null;
  if (lifter) { const q = charPts(lifter.c, lifter.f, lifter.cam); hl = q.handL; hr = q.handR; }
  const barY = hl && hr ? (hl.y + hr.y) / 2 : 1.25, barZ = hl && hr ? (hl.z + hr.z) / 2 : z;
  return (<>
    <Box p={[x, 0.012, z]} s={[1.8, 0.024, 1.0]} m={m.frame} />
    {[-0.78, 0.78].map((dx) => <group key={dx}>
      <Box p={[x + dx, 1.05, z - 0.25]} s={[0.12, 2.1, 0.12]} m={m.dark} />
      {/* piston: outer cylinder fixed low, chrome rod rising to the bar */}
      <Cyl p={[x + dx, 0.45, z - 0.05]} r={0.09} h={0.8} m={m.piston} />
      <Rod a={new THREE.Vector3(x + dx, 0.85, z - 0.05)} b={new THREE.Vector3(x + dx, barY, z - 0.05)} r={0.035} m={m.chrome} />
    </group>)}
    <Box p={[x, 2.1, z - 0.25]} s={[1.7, 0.12, 0.12]} m={m.dark} />
    <Rod a={new THREE.Vector3(x - 0.95, barY, barZ)} b={new THREE.Vector3(x + 0.95, barY, barZ)} r={0.035} m={m.chrome} />
  </>);
};

// ---------- the whole set ----------
type People = PersonP[];
const find = (P: People, who: string) => P.find((p) => p.who === who);
export const StationSet: React.FC<{m: StationMats; f: number; people: People; gym: GymState; cam: THREE.Vector3}> = ({m, f, people, gym, cam}) => {
  const rider = find(people, 'astro'), lifter = find(people, 'astro3'), runner = find(people, 'astro2');
  const onBike = rider && rider.act === 'cycle', onAred = lifter && lifter.act === 'squat', onTread = runner && runner.act === 'run';
  // bungee cords: hips -> deck sides (front and back of the runner)
  let cords: [THREE.Vector3, THREE.Vector3][] = [];
  if (onTread) { const q = charPts(runner!, f, cam), h = q.hips.clone(); cords = [-0.42, 0.42].map((dz) => [h.clone().add(new THREE.Vector3(0, -0.02, 0)), new THREE.Vector3(TREAD[0] + 0.05, 0.12, TREAD[2] + dz)]); }
  // floating crate / dumbbell
  let crate: THREE.Vector3 | null = null, dumb: THREE.Vector3 | null = null;
  if (gym.crate) { const p = find(people, gym.crate.who); if (p) { const q = charPts(p, f, cam); crate = q.handR.clone().add(new THREE.Vector3(0, 0.24 + 0.02 * Math.sin(f * 0.12) - 0.4 * (1 - gym.crate.k) ** 2, 0)); } }
  if (gym.dumbbell) { const d = gym.dumbbell, p = find(people, d.who);
    if (p) { if (d.f < d.release) dumb = charPts(p, f, cam).handR.clone();
      else { const q = charPts({...p}, d.relF, cam).handR.clone(), u = (d.f - d.release) / 30; dumb = q.add(new THREE.Vector3(0.06 * u, 0.2 * u + 0.05 * u * u, 0)); } } }   // slow lazy drift: ~0.45 m over 1.5 s
  const hrA = (gym.clockH % 12) / 12 * Math.PI * 2, mnA = (gym.clockH % 1) * Math.PI * 2;
  return (<>
    <Room m={m} />
    <mesh position={SCREEN} material={m.screenFrame}><boxGeometry args={[1.32, 0.86, 0.04]} /></mesh>
    <mesh position={[SCREEN[0], SCREEN[1], SCREEN[2] + 0.025]}><planeGeometry args={[1.2, 0.75]} /><meshBasicMaterial map={screenTex(gym)} toneMapped={false} /></mesh>
    <group position={[CLOCK[0], CLOCK[1], CLOCK[2] + 0.02]}>
      <group rotation={[0, 0, -hrA]}><mesh position={[0, 0.09, 0.005]} material={m.dark}><boxGeometry args={[0.04, 0.18, 0.01]} /></mesh></group>
      <group rotation={[0, 0, -mnA]}><mesh position={[0, 0.13, 0.01]} material={m.cord}><boxGeometry args={[0.025, 0.26, 0.01]} /></mesh></group>
    </group>
    <Treadmill m={m} belt={gym.belt} />
    <Bike m={m} rider={onBike ? {c: rider!, f, cam} : undefined} />
    <Ared m={m} lifter={onAred ? {c: lifter!, f, cam} : undefined} />
    {cords.map(([a, b], i) => <Rod key={i} a={a} b={b} r={0.018} m={m.cord} />)}
    {crate && <group position={crate} rotation={[0.15 * Math.sin(f * 0.05), 0.3 + 0.004 * f, 0.1]}>
      <mesh material={m.crate} castShadow><boxGeometry args={[0.5, 0.36, 0.4]} /></mesh>
      <mesh material={m.strap}><boxGeometry args={[0.52, 0.06, 0.42]} /></mesh>
      <mesh material={m.strap}><boxGeometry args={[0.06, 0.38, 0.42]} /></mesh>
    </group>}
    {dumb && <group position={dumb} rotation={[0, 0, gym.dumbbell && gym.dumbbell.f >= gym.dumbbell.release ? 0.012 * (gym.dumbbell.f - gym.dumbbell.release) : 0]}>
      <mesh material={m.chrome} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.022, 0.022, 0.3, 10]} /></mesh>
      {[-0.13, 0.13].map((dx) => <mesh key={dx} position={[dx, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={m.dumb} castShadow><cylinderGeometry args={[0.07, 0.07, 0.07, 14]} /></mesh>)}
    </group>}
    {(gym.float ?? 0) > 0 && <>
      <mesh position={[-4.4 + 0.1 * Math.sin(f * 0.03), 2.1 + 0.08 * Math.sin(f * 0.05), 4.0]} material={m.bubble} scale={0.09}><sphereGeometry args={[1, 16, 12]} /></mesh>
      <mesh position={[4.8, 1.6 + 0.1 * Math.sin(f * 0.04 + 1), 4.2]} rotation={[0.4, 0, f * 0.01]} material={m.yellow}><boxGeometry args={[0.18, 0.025, 0.025]} /></mesh>
    </>}
  </>);
};

/** solids: x0 x1 y0 y1 z0 z1 name (camera / occlusion: walls + machine bodies; logic: walls only, people stand on the machines) */
type B = [number, number, number, number, number, number, string];
export function stationSolids(): B[] {
  const {x0, x1, zBack, zFront, h} = ROOM;
  return [
    [x0 - 0.2, x1 + 0.2, -0.2, h + 0.2, zBack - 0.2, zBack + 0.02, 'wall back'],
    [x0 - 0.2, x0 + 0.02, -0.2, h + 0.2, zBack, zFront, 'wall left'],
    [x1 - 0.02, x1 + 0.2, -0.2, h + 0.2, zBack, zFront, 'wall right'],
    [x0, x1, h - 0.02, h + 0.2, zBack, zFront, 'ceiling'],
    [TREAD[0] - 0.95, TREAD[0] - 0.82, 0, 1.2, TREAD[2] - 0.36, TREAD[2] + 0.36, 'treadmill console'],
    [ARED[0] - 0.85, ARED[0] - 0.71, 0, 2.16, ARED[2] - 0.31, ARED[2] - 0.19, 'ARED column L'],
    [ARED[0] + 0.71, ARED[0] + 0.85, 0, 2.16, ARED[2] - 0.31, ARED[2] - 0.19, 'ARED column R'],
  ];
}
export const stationLogicSolids = (): B[] => stationSolids().filter((b) => b[6].startsWith('wall') || b[6].startsWith('ARED column') || b[6] === 'treadmill console');
