// ENGINE kit "office": a modern office in three cutaway rooms (R22, 2026-12-02), each open toward +z (the camera side).
//   OPEN  open-plan floor   x -6..6,    back wall z = 3 (big city window), desks with monitors, a water cooler
//   ROOM  tiny side room     x 17.5..22.5, back wall z = 3, door in the left wall, wall clock, two bare desks, tally marks
//   BOSS  boss's office      x 37..43,   back wall z = 3, big desk with the labour-law book, a window
// Floors y = 0, ceilings 2.8 m. Desk tops 0.62 m (toon scale: seated hips at 0.5 m). Story state comes in OfficeState.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import type {V3} from '../../core/clock';

export type OfficeState = {
  cal: 'off' | 'fri' | 'mon';          // desk calendar in the tiny room
  slip: number;                        // pay slip: -1 none, 0..1 drop progress onto Kenji's desk
  photos: boolean;                     // family photo frames on Kenji's old desk
  vetDesk: 'full' | 'clean';           // the old man's desk: newspaper + mug, or wiped clean
  doorOpen: number;                    // tiny-room door 0 shut .. 1 open
  note: boolean;                       // SUBSCRIBE sticky note on the door
  clockH: number;
};
export const OFFICE0: OfficeState = {cal: 'off', slip: -1, photos: false, vetDesk: 'full', doorOpen: 0, note: false, clockH: 9.2};

// ---------- canvas helpers ----------
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

function drawCarpet(base = '#2f55a8') { const [c, g] = cv(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); }
  g.strokeStyle = 'rgba(30,36,52,.35)'; g.lineWidth = 3; g.strokeRect(1, 1, 254, 254); return c; }
function drawWall(base: string, line: string) { const [c, g] = cv(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  g.fillStyle = line; g.fillRect(0, 196, 256, 6); g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(0, 202, 256, 54); return c; }
function drawCity() {   // night-blue-to-day city through the office window (no logos)
  const [c, g] = cv(1024, 384), sk = g.createLinearGradient(0, 0, 0, 384); sk.addColorStop(0, '#8ec2ec'); sk.addColorStop(1, '#d9ecf8'); g.fillStyle = sk; g.fillRect(0, 0, 1024, 384);
  for (let i = 0; i < 26; i++) { const w = 40 + rnd() * 60, h = 120 + rnd() * 230, x = rnd() * 1024; g.fillStyle = ['#8aa0bc', '#7890b0', '#a3b4cc', '#6c82a2'][i % 4]; g.fillRect(x, 384 - h, w, h);
    g.fillStyle = 'rgba(255,255,255,.45)'; for (let y = 384 - h + 10; y < 380; y += 18) for (let xx = x + 6; xx < x + w - 8; xx += 14) g.fillRect(xx, y, 7, 9); }
  g.strokeStyle = '#3a4256'; g.lineWidth = 14; for (let x = 0; x <= 1024; x += 256) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 384); g.stroke(); } g.strokeRect(0, 0, 1024, 384); return c; }
function drawMonitor() { const [c, g] = cv(256, 160); g.fillStyle = '#1d3a5e'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#e8f1fb'; g.fillRect(10, 10, 236, 18);
  for (let i = 0; i < 7; i++) { g.fillStyle = i % 3 ? '#8fb8e0' : '#f2b234'; g.fillRect(16, 40 + i * 16, 60 + rnd() * 150, 7); } return c; }
function drawClockFace() { const [c, g] = cv(256, 256); g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fillStyle = '#fbf6ea'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#3a4256'; g.stroke();
  g.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.save(); g.translate(128 + 96 * Math.sin(a), 128 - 96 * Math.cos(a)); g.rotate(a); g.fillRect(-4, -12, 8, i % 3 ? 14 : 24); g.restore(); } return c; }
function drawCal(day: 'fri' | 'mon') { const [c, g] = cv(256, 256); g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 256, 256); g.fillStyle = day === 'fri' ? '#3f9a8c' : '#d0532f'; g.fillRect(0, 0, 256, 80);
  g.fillStyle = '#fff'; g.font = `60px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(day === 'fri' ? 'FRIDAY' : 'MONDAY', 128, 42);
  g.fillStyle = INK; g.font = `120px ${FONT}`; g.fillText(day === 'fri' ? '12' : '15', 128, 170); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, 248, 248); return c; }
function drawSlip() { const [c, g] = cv(256, 160); g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#3f9a8c'; g.fillRect(0, 0, 256, 34);
  g.fillStyle = '#fff'; g.font = `24px ${FONT}`; g.textAlign = 'left'; g.fillText('SALARY', 14, 26); g.fillStyle = INK; g.font = `44px ${FONT}`; g.fillText('¥ 320,000', 14, 100);
  g.fillStyle = 'rgba(36,23,38,.4)'; g.fillRect(14, 120, 180, 6); g.fillRect(14, 136, 120, 6); return c; }
function drawPhoto(k: number) { const [c, g] = cv(128, 160); g.fillStyle = '#d9a84a'; g.fillRect(0, 0, 128, 160); g.fillStyle = ['#bfe3f2', '#f6d7b8'][k]; g.fillRect(12, 12, 104, 136);
  const fig = (x: number, y: number, r: number, col: string) => { g.fillStyle = col; g.fillRect(x - r * 0.8, y + r, r * 1.6, r * 2.4); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#fdf9f6'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); };
  if (k === 0) { fig(42, 62, 14, '#d0532f'); fig(84, 60, 15, '#3d4a66'); fig(64, 96, 10, '#f2b234'); } else { fig(64, 60, 18, '#3f9a8c'); fig(40, 100, 10, '#f2b234'); } return c; }
function drawBook() { const [c, g] = cv(256, 96); g.fillStyle = '#7a2f1c'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#e8c060'; g.fillRect(0, 10, 256, 6); g.fillRect(0, 80, 256, 6);
  g.font = `34px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LABOUR LAW', 128, 50); return c; }
function drawTally() { const [c, g] = cv(256, 192); g.clearRect(0, 0, 256, 192); g.strokeStyle = '#3a3240'; g.lineWidth = 5; g.lineCap = 'round';
  for (let grp = 0; grp < 18; grp++) { const x = 14 + (grp % 6) * 40, y = 20 + Math.floor(grp / 6) * 58;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + i * 7, y); g.lineTo(x + i * 7 + 1, y + 40); g.stroke(); } g.beginPath(); g.moveTo(x - 4, y + 32); g.lineTo(x + 28, y + 8); g.stroke(); } return c; }
function drawNote() { const [c, g] = cv(256, 256); g.fillStyle = '#ffe36a'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, 0, 256, 34);
  g.fillStyle = '#e2312b'; g.font = `46px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SUBSCRIBE', 128, 104);
  g.fillStyle = INK; g.font = `26px ${FONT}`; g.fillText('+ BELL', 128, 156); g.fillText('GROW WITH AST', 128, 206); return c; }
function drawPaper() { const [c, g] = cv(256, 180); g.fillStyle = '#efe9da'; g.fillRect(0, 0, 256, 180); g.fillStyle = INK; g.fillRect(12, 12, 232, 24);
  g.fillStyle = 'rgba(36,23,38,.45)'; for (let y = 50; y < 170; y += 12) { g.fillRect(12, y, 110, 5); g.fillRect(134, y, 110, 5); } return c; }

/** soft light patch (window light on floors / walls) */
function drawGlow(col: string) { const [c, g] = cv(256, 256), r = g.createLinearGradient(0, 0, 256, 0); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(0.18, col); r.addColorStop(0.82, col); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256); g.globalCompositeOperation = 'destination-in'; const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.15, 'rgba(0,0,0,1)'); v.addColorStop(0.85, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = v; g.fillRect(0, 0, 256, 256); return c; }
/** dark gradient (top dark -> clear) for room corners and ceiling edges */
function drawShade() { const [c, g] = cv(64, 256), v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(20,14,40,0.95)'); v.addColorStop(1, 'rgba(20,14,40,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 256); return c; }
function drawPoster(k: number) { const [c, g] = cv(192, 256); g.fillStyle = ['#d0532f', '#3f9a8c'][k]; g.fillRect(0, 0, 192, 256); g.fillStyle = '#fbf3e0'; g.fillRect(10, 10, 172, 236);
  g.fillStyle = ['#f2b234', '#d0532f'][k]; if (k === 0) { g.beginPath(); g.moveTo(30, 200); g.lineTo(96, 60); g.lineTo(162, 200); g.closePath(); g.fill(); } else { g.beginPath(); g.arc(96, 120, 62, 0, 7); g.fill(); }
  g.fillStyle = INK; g.font = `30px ${FONT}`; g.textAlign = 'center'; g.fillText(['GO!', 'TEAM'][k], 96, 238); return c; }
function drawBinders() { const [c, g] = cv(256, 96); const cols = ['#d0532f', '#3f9a8c', '#f2b234', '#5b7fb5', '#8f6aa8', '#3d4a66'];
  for (let i = 0; i < 16; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(i * 16, 8 + (i % 3) * 3, 14, 88); g.fillStyle = '#fbf3e0'; g.fillRect(i * 16 + 3, 40, 8, 14); } return c; }

// ---------- materials ----------
export type OfficeMats = ReturnType<typeof makeMats>;
function makeMats() {
  const toon = lookToon;
  return {
    carpet: toon({map: tx(drawCarpet(), 8, 8)}), carpetRoom: toon({map: tx(drawCarpet('#4a5a8c'), 4, 4)}), carpetBoss: toon({map: tx(drawCarpet('#8a2f2a'), 4, 4)}),
    wallOpen: toon({map: tx(drawWall('#8fd0c0', '#2f6f73'), 6, 1)}), wallRoom: toon({map: tx(drawWall('#e2b84a', '#8a5a2a'), 3, 1)}),
    wallBoss: toon({map: tx(drawWall('#a8442e', '#4a1e14'), 4, 1)}), ceil: toon({color: '#f1efe8'}),
    city: new THREE.MeshBasicMaterial({map: tx(drawCity()), toneMapped: false}),
    desk: toon({color: '#f0c77a'}), deskLeg: toon({color: '#3d4a66'}), part: toon({color: '#f2992a'}), chair: toon({color: '#d0532f'}),
    monitor: new THREE.MeshBasicMaterial({map: tx(drawMonitor()), toneMapped: false}), dark: toon({color: '#2c3040'}),
    clock: toon({map: tx(drawClockFace())}), hand: toon({color: '#2c3040'}), handM: toon({color: '#d0532f'}),
    calFri: toon({map: tx(drawCal('fri'))}), calMon: toon({map: tx(drawCal('mon'))}), slip: toon({map: tx(drawSlip())}),
    photo0: toon({map: tx(drawPhoto(0))}), photo1: toon({map: tx(drawPhoto(1))}), book: toon({map: tx(drawBook())}), bookSide: toon({color: '#f1e6cc'}),
    tally: new THREE.MeshBasicMaterial({map: tx(drawTally()), transparent: true}), note: toon({map: tx(drawNote())}), paper: toon({map: tx(drawPaper())}),
    door: toon({color: '#3f8a86'}), knob: toon({color: '#e8c060'}), cooler: toon({color: '#e8eef4'}), water: toon({color: '#7ec4ec', transparent: true, opacity: 0.8}),
    tray: toon({color: '#3f9a8c'}), mug: toon({color: '#d0532f'}), plant: toon({color: '#5a9a4a'}), pot: toon({color: '#b9552f'}), bossDesk: toon({color: '#5a2e1c'}),
    sunPatch: new THREE.MeshBasicMaterial({map: tx(drawGlow('rgba(255,214,120,1)')), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false}),
    shade: new THREE.MeshBasicMaterial({map: tx(drawShade()), transparent: true, opacity: 0.55, depthWrite: false}),
    poster0: toon({map: tx(drawPoster(0))}), poster1: toon({map: tx(drawPoster(1))}), binders: toon({map: tx(drawBinders())}), shelf: toon({color: '#5a3a24'}),
  };
}
export const useOfficeMats = () => useMemo(() => makeMats(), []);

// ---------- geometry helpers ----------
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => (
  <mesh position={p} rotation={r} scale={s} material={m} castShadow={cast} receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>);
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3}> = ({p, s, m, r}) => (
  <mesh position={p} rotation={r} material={m} receiveShadow><planeGeometry args={s} /></mesh>);

/** a cutaway room: floor, back wall, side walls, ceiling */
const Shell: React.FC<{x0: number; x1: number; z0: number; z1: number; h: number; wall: THREE.Material; m: OfficeMats; skipLeft?: boolean; floor?: THREE.Material}> = ({x0, x1, z0, z1, h, wall, m, skipLeft, floor}) => {
  const W = x1 - x0, D = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  return (<>
    <Plane p={[cx, 0, cz]} s={[W, D]} m={floor ?? m.carpet} r={[-Math.PI / 2, 0, 0]} />
    {/* shadowed upper walls + corners (the reference-style deep corners) */}
    <mesh position={[cx, h - 0.45, z0 + 0.012]} material={m.shade}><planeGeometry args={[W, 0.9]} /></mesh>
    <mesh position={[x1 - 0.012, h - 0.45, cz]} rotation={[0, -Math.PI / 2, 0]} material={m.shade}><planeGeometry args={[D, 0.9]} /></mesh>
    {!skipLeft && <mesh position={[x0 + 0.012, h - 0.45, cz]} rotation={[0, Math.PI / 2, 0]} material={m.shade}><planeGeometry args={[D, 0.9]} /></mesh>}
    <Plane p={[cx, h / 2, z0]} s={[W, h]} m={wall} />
    <mesh position={[cx, h, cz]} rotation={[Math.PI / 2, 0, 0]} material={m.ceil}><planeGeometry args={[W, D]} /></mesh>
    {!skipLeft && <Plane p={[x0, h / 2, cz]} s={[D, h]} m={wall} r={[0, Math.PI / 2, 0]} />}
    <Plane p={[x1, h / 2, cz]} s={[D, h]} m={wall} r={[0, -Math.PI / 2, 0]} />
    {[0.3, 0.7].map((k) => <mesh key={k} position={[x0 + W * k, h - 0.01, z0 + 2.5]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[1.4, 0.3]} /><meshBasicMaterial color={'#fffaf0'} toneMapped={false} /></mesh>)}
  </>);
};
/** office desk with the front panel toward +z (the camera); top at 0.62 m; centre (x, z) = desk centre */
const Desk: React.FC<{x: number; z: number; m: OfficeMats; w?: number; mon?: boolean; mat?: THREE.Material}> = ({x, z, m, w = 1.3, mon = true, mat}) => (<>
  <Box p={[x, 0.6, z]} s={[w, 0.05, 0.62]} m={mat ?? m.desk} />
  <Box p={[x, 0.3, z + 0.28]} s={[w - 0.04, 0.56, 0.03]} m={m.deskLeg} />
  {[-1, 1].map((sx) => <Box key={sx} p={[x + sx * (w / 2 - 0.03), 0.3, z]} s={[0.04, 0.6, 0.58]} m={m.deskLeg} />)}
  {mon && <group position={[x + 0.4, 0.62, z - 0.16]} rotation={[0, -0.35, 0]}>   {/* to the side so the sitter's face stays clear */}
    <Box p={[0, 0.03, 0]} s={[0.18, 0.02, 0.12]} m={m.dark} /><Box p={[0, 0.12, 0]} s={[0.03, 0.18, 0.03]} m={m.dark} />
    <Box p={[0, 0.33, 0]} s={[0.52, 0.34, 0.03]} m={m.dark} />
    <mesh position={[0, 0.33, 0.017]} material={m.monitor}><planeGeometry args={[0.48, 0.3]} /></mesh>
  </group>}
</>);
/** office chair (seat 0.45 m) */
const Chair: React.FC<{x: number; z: number; m: OfficeMats}> = ({x, z, m}) => (<>
  <Box p={[x, 0.43, z]} s={[0.42, 0.06, 0.4]} m={m.chair} />
  <Box p={[x, 0.75, z - 0.2]} s={[0.4, 0.56, 0.06]} m={m.chair} />
  <Box p={[x, 0.22, z]} s={[0.05, 0.4, 0.05]} m={m.deskLeg} />
  <Box p={[x, 0.03, z]} s={[0.5, 0.04, 0.5]} m={m.deskLeg} />
</>);
const Clock: React.FC<{p: V3; h: number; m: OfficeMats; r?: number}> = ({p, h, m, r = 0.3}) => {
  const a = (h % 12) / 12 * Math.PI * 2, b = (h % 1) * Math.PI * 2;
  return (<group position={p}>
    <mesh material={m.clock}><circleGeometry args={[r, 40]} /></mesh>
    <group rotation={[0, 0, -a]}><mesh position={[0, r * 0.27, 0.01]} material={m.hand}><boxGeometry args={[r * 0.12, r * 0.55, 0.01]} /></mesh></group>
    <group rotation={[0, 0, -b]}><mesh position={[0, r * 0.38, 0.02]} material={m.handM}><boxGeometry args={[r * 0.07, r * 0.78, 0.01]} /></mesh></group>
  </group>);
};

// ---------- the three rooms ----------
export const OPEN = {x0: -6, x1: 6, z0: 3, z1: 14, h: 2.8};
export const ROOM = {x0: 17.5, x1: 22.5, z0: 3, z1: 13, h: 2.8};
export const BOSS = {x0: 37, x1: 43, z0: 3, z1: 13, h: 2.8};
/** desks: [x, z]; people sit 0.55 m behind (z - 0.55) facing the camera */
export const OPEN_DESKS: [number, number][] = [[-3.6, 6.2], [-1.4, 6.2], [0.8, 6.2], [3.0, 6.2]];
export const KENJI_OLD = OPEN_DESKS[1];
export const ROOM_DESK: [number, number] = [19.4, 5.6], VET_DESK: [number, number] = [21.4, 4.4];
export const COOLER: V3 = [5.0, 0, 8.0];
export const ROOM_CLOCK: V3 = [20.2, 2.05, 3.02], ROOM_DOOR: V3 = [17.52, 0, 7.2];
export const seatOf = (d: [number, number]): V3 => [d[0], 0, d[1] - 0.55];

export const OfficeSet: React.FC<{m: OfficeMats; f: number; st: OfficeState}> = ({m, f, st}) => {
  const [kx, kz] = KENJI_OLD, [rx, rz] = ROOM_DESK, [vx, vz] = VET_DESK;
  const slipY = st.slip < 0 ? -1 : 0.64 + 0.9 * (1 - Math.min(1, st.slip)) ** 2;
  return (<>
    {/* ===== OPEN-PLAN FLOOR ===== */}
    <Shell {...OPEN} wall={m.wallOpen} m={m} />
    <mesh position={[0, 1.55, OPEN.z0 + 0.02]} material={m.city}><planeGeometry args={[9, 1.9]} /></mesh>
    {OPEN_DESKS.map(([x, z], i) => <group key={i}><Desk x={x} z={z} m={m} /><Chair x={x} z={z - 0.6} m={m} />
      <Box p={[x - 0.66, 0.85, z - 0.1]} s={[0.04, 0.5, 0.7]} m={m.part} /></group>)}
    <Box p={[kx - 0.35, 0.66, kz + 0.05]} s={[0.34, 0.06, 0.24]} m={m.tray} />
    {st.photos && <>
      <mesh position={[kx - 0.42, 0.75, kz + 0.02]} rotation={[-0.15, 0.25, 0]} material={m.photo0}><boxGeometry args={[0.16, 0.2, 0.02]} /></mesh>
      <mesh position={[kx - 0.18, 0.73, kz + 0.1]} rotation={[-0.15, -0.2, 0]} material={m.photo1}><boxGeometry args={[0.13, 0.16, 0.02]} /></mesh>
    </>}
    <group position={COOLER}>
      <Box p={[0, 0.45, 0]} s={[0.36, 0.9, 0.36]} m={m.cooler} />
      <mesh position={[0, 1.08, 0]} material={m.water}><cylinderGeometry args={[0.15, 0.15, 0.36, 18]} /></mesh>
    </group>
    <group position={[-5.2, 0, 4.0]}><mesh position={[0, 0.2, 0]} material={m.pot}><cylinderGeometry args={[0.18, 0.14, 0.4, 14]} /></mesh>
      <mesh position={[0, 0.7, 0]} material={m.plant}><sphereGeometry args={[0.38, 12, 10]} /></mesh></group>
    <Clock p={[4.6, 2.3, OPEN.z0 + 0.02]} h={st.clockH} m={m} r={0.22} />
    {/* window light raking across the floor and the right wall */}
    {[-3.2, -0.2, 2.8].map((x) => <mesh key={x} position={[x + 0.9, 0.006, 5.2]} rotation={[-Math.PI / 2, 0, -0.5]} material={m.sunPatch}><planeGeometry args={[1.6, 3.6]} /></mesh>)}
    <mesh position={[OPEN.x1 - 0.015, 1.2, 6.5]} rotation={[0, -Math.PI / 2, 0.35]} material={m.sunPatch}><planeGeometry args={[2.4, 1.1]} /></mesh>
    <mesh position={[-5.98, 1.5, 7.2]} rotation={[0, Math.PI / 2, 0]} material={m.poster0}><planeGeometry args={[0.6, 0.8]} /></mesh>
    <mesh position={[5.98, 1.6, 9.6]} rotation={[0, -Math.PI / 2, 0]} material={m.poster1}><planeGeometry args={[0.6, 0.8]} /></mesh>
    <Box p={[-5.75, 0.55, 9.5]} s={[0.4, 1.1, 1.6]} m={m.shelf} />
    <mesh position={[-5.54, 0.85, 9.5]} rotation={[0, Math.PI / 2, 0]} material={m.binders}><planeGeometry args={[1.5, 0.5]} /></mesh>

    {/* ===== TINY SIDE ROOM ===== */}
    <Shell {...ROOM} wall={m.wallRoom} m={m} floor={m.carpetRoom} />
    <mesh position={[18.6, 2.35, ROOM.z0 + 0.02]} material={m.city}><planeGeometry args={[0.9, 0.45]} /></mesh>
    <mesh position={[19.2, 1.45, ROOM.z0 + 0.015]} rotation={[0, 0, -0.45]} material={m.sunPatch}><planeGeometry args={[0.8, 1.6]} /></mesh>
    <mesh position={[19.8, 0.006, 4.4]} rotation={[-Math.PI / 2, 0, -0.45]} material={m.sunPatch}><planeGeometry args={[0.7, 1.8]} /></mesh>
    <Desk x={rx} z={rz} m={m} mon={false} /><Chair x={rx} z={rz - 0.6} m={m} />
    <Desk x={vx} z={vz} m={m} mon={false} w={1.0} /><Chair x={vx} z={vz - 0.6} m={m} />
    {st.vetDesk === 'full' && <>
      <mesh position={[vx + 0.2, 0.65, vz + 0.05]} rotation={[-Math.PI / 2, 0, 0.2]} material={m.paper}><planeGeometry args={[0.42, 0.3]} /></mesh>
      <mesh position={[vx - 0.3, 0.69, vz]} material={m.mug}><cylinderGeometry args={[0.05, 0.05, 0.12, 12]} /></mesh>
    </>}
    <mesh position={[ROOM.x1 - 0.02, 1.5, 4.6]} rotation={[0, -Math.PI / 2, 0]} material={m.tally}><planeGeometry args={[1.1, 0.82]} /></mesh>
    <Clock p={ROOM_CLOCK} h={st.clockH} m={m} />
    {st.cal !== 'off' && <mesh position={[rx + 0.38, 0.73, rz + 0.08]} rotation={[-0.35, -0.3, 0]} material={st.cal === 'fri' ? m.calFri : m.calMon}><boxGeometry args={[0.22, 0.22, 0.03]} /></mesh>}
    {st.slip >= 0 && <mesh position={[rx - 0.1, slipY, rz + 0.05]} rotation={[-Math.PI / 2 + 0.3 * (1 - Math.min(1, st.slip)), 0, 0.3 + 2 * (1 - Math.min(1, st.slip))]} material={m.slip}><planeGeometry args={[0.34, 0.21]} /></mesh>}
    {/* door in the left wall: hinge at its far edge, swings into the room */}
    <group position={[ROOM_DOOR[0] + 0.02, 0, ROOM_DOOR[2] - 0.5]} rotation={[0, -st.doorOpen * 1.3, 0]}>
      <Box p={[0.03, 1.05, 0.5]} s={[0.05, 2.1, 1.0]} m={m.door} />
      <mesh position={[0.07, 1.0, 0.85]} material={m.knob}><sphereGeometry args={[0.04, 10, 8]} /></mesh>
      {st.note && <mesh position={[0.062, 1.35, 0.5]} rotation={[0, Math.PI / 2, 0.06]} material={m.note}><planeGeometry args={[0.5, 0.5]} /></mesh>}
    </group>

    {/* ===== BOSS OFFICE ===== */}
    <Shell {...BOSS} wall={m.wallBoss} m={m} floor={m.carpetBoss} />
    <mesh position={[40.6, 0.006, 5.0]} rotation={[-Math.PI / 2, 0, -0.5]} material={m.sunPatch}><planeGeometry args={[2.2, 2.6]} /></mesh>
    <Box p={[37.3, 1.0, 6.5]} s={[0.4, 2.0, 1.6]} m={m.shelf} />
    <mesh position={[37.51, 1.3, 6.5]} rotation={[0, Math.PI / 2, 0]} material={m.binders}><planeGeometry args={[1.5, 0.5]} /></mesh>
    <mesh position={[40, 1.6, BOSS.z0 + 0.02]} material={m.city}><planeGeometry args={[3.2, 1.4]} /></mesh>
    <Desk x={40} z={5.6} m={m} w={1.8} mon={false} mat={m.bossDesk} />
    <group position={[39.75, 0.62, 5.7]}>
      <Box p={[0, 0.1, 0]} s={[0.62, 0.2, 0.44]} m={m.bookSide} />
      <mesh position={[0, 0.1, 0.223]} material={m.book}><planeGeometry args={[0.62, 0.2]} /></mesh>
      <Box p={[0, 0.205, 0]} s={[0.64, 0.015, 0.46]} m={m.book} />
    </group>
    <group position={[42.2, 0, 4.0]}><mesh position={[0, 0.2, 0]} material={m.pot}><cylinderGeometry args={[0.18, 0.14, 0.4, 14]} /></mesh>
      <mesh position={[0, 0.7, 0]} material={m.plant}><sphereGeometry args={[0.38, 12, 10]} /></mesh></group>
  </>);
};

/** solids x0 x1 y0 y1 z0 z1 name. Camera / occlusion: walls, ceilings, partitions, cooler. Logic: desks + walls + cooler. */
type B = [number, number, number, number, number, number, string];
const shellBoxes = (r: {x0: number; x1: number; z0: number; z1: number; h: number}, n: string): B[] => [
  [r.x0 - 0.2, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0 - 0.2, r.z0 + 0.02, `${n} wall back`],
  [r.x0 - 0.2, r.x0 + 0.02, -0.2, r.h + 0.2, r.z0, r.z1, `${n} wall left`],
  [r.x1 - 0.02, r.x1 + 0.2, -0.2, r.h + 0.2, r.z0, r.z1, `${n} wall right`],
  [r.x0, r.x1, r.h - 0.02, r.h + 0.2, r.z0, r.z1, `${n} ceiling`]];
const deskBox = (x: number, z: number, w: number, n: string): B => [x - w / 2, x + w / 2, 0, 0.64, z - 0.31, z + 0.31, n];
export function officeSolids(): B[] {
  return [...shellBoxes(OPEN, 'open'), ...shellBoxes(ROOM, 'room'), ...shellBoxes(BOSS, 'boss'),
    ...OPEN_DESKS.map(([x, z], i) => deskBox(x, z, 1.3, `desk ${i}`)), ...OPEN_DESKS.map(([x, z], i): B => [x - 0.68, x - 0.64, 0, 1.1, z - 0.45, z + 0.25, `partition ${i}`]),
    deskBox(ROOM_DESK[0], ROOM_DESK[1], 1.3, 'room desk'), deskBox(VET_DESK[0], VET_DESK[1], 1.0, 'old desk'), deskBox(40, 5.6, 1.8, 'boss desk'),
    [COOLER[0] - 0.18, COOLER[0] + 0.18, 0, 1.26, COOLER[2] - 0.18, COOLER[2] + 0.18, 'cooler']];
}
export const officeLogicSolids = (): B[] => officeSolids().filter((b) => !b[6].includes('ceiling'));
