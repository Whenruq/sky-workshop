// Sky Workshop — one room, three stations, infinite worlds.
// Skeleton build (2026-12-09): placeholder geometry per station, ready to
// receive V2Fun GLB assets. Drop a .glb into assets/ with the slot name below
// and it replaces the placeholder automatically; missing files keep the
// placeholder, so the page always runs.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// ---------------------------------------------------------------------------
// V2Fun asset slots. Generate in this order (see PAKET-BUILD-V2FUN.md):
// room, drone, map table, mechanic, window, shelf, chair, lantern.
const ASSET_SLOTS = {
  room:      { url: 'assets/room.glb',      scale: 1, position: [0, 0, 0] },
  drone:     { url: 'assets/drone.glb',     scale: 1, position: [0, 0, 0] },
  mapTable:  { url: 'assets/map-table.glb', scale: 1, position: [0, 0, 0] },
  mechanic:  { url: 'assets/mechanic.glb',  scale: 1, position: [0, 0, 0] },
  window:    { url: 'assets/window.glb',    scale: 1, position: [0, 0, 0] },
  shelf:     { url: 'assets/shelf.glb',     scale: 1, position: [0, 0, 0] },
  chair:     { url: 'assets/chair.glb',     scale: 1, position: [0, 0, 0] },
  lantern:   { url: 'assets/lantern.glb',   scale: 1, position: [0, 0, 0] },
};

// ---------------------------------------------------------------------------
// Renderer / scene / camera
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87b5d9);
scene.fog = new THREE.Fog(0x87b5d9, 18, 46);

const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);
camera.position.set(0, 2.6, 7.6);

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 1.5, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 3.2;
controls.maxDistance = 10.5;
controls.minPolarAngle = 0.55;
controls.maxPolarAngle = 1.52;
controls.minAzimuthAngle = -1.15;
controls.maxAzimuthAngle = 1.15;

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ---------------------------------------------------------------------------
// Lights
const sun = new THREE.DirectionalLight(0xfff2d9, 2.4);
sun.position.set(6, 9, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);
scene.add(new THREE.HemisphereLight(0xbfe0ff, 0x6b4a2f, 0.85));

const lanternLight = new THREE.PointLight(0xffb84d, 14, 11, 1.8);
lanternLight.position.set(0, 3.35, 0.4);
scene.add(lanternLight);

// ---------------------------------------------------------------------------
// Small helpers
const mat = (color, opts = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.05, ...opts });

function box(w, h, d, color, x = 0, y = 0, z = 0, opts) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, opts));
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function cyl(rt, rb, h, color, x = 0, y = 0, z = 0, opts, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, opts));
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function ball(r, color, x = 0, y = 0, z = 0, opts) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), mat(color, opts));
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

// ---------------------------------------------------------------------------
// The room (placeholder). Back wall holds the round window; side walls are
// low so the orbit camera always sees in. Floor is a wooden disc on a rock.
const room = new THREE.Group();
scene.add(room);

const floor = cyl(4.4, 4.0, 0.28, 0x8a5a33, 0, -0.14, 0, {}, 40);
floor.receiveShadow = true;
room.add(floor);
for (let i = 0; i < 7; i++) { // plank grooves
  const groove = box(8.4, 0.02, 0.05, 0x6f4525, 0, 0.005, -3.3 + i * 1.1);
  groove.castShadow = false;
  room.add(groove);
}
const rock = new THREE.Mesh(
  new THREE.ConeGeometry(3.4, 3.6, 9),
  mat(0x7d7468, { flatShading: true })
);
rock.rotation.x = Math.PI;
rock.position.y = -2.1;
room.add(rock);

const backWall = box(8.8, 4.6, 0.25, 0xa9743f, 0, 2.3, -3.6);
room.add(backWall);
room.add(box(0.25, 4.6, 7.2, 0x9c6836, -4.4, 2.3, 0));   // left wall
room.add(box(0.25, 4.6, 7.2, 0x9c6836, 4.4, 2.3, 0));    // right wall
room.add(box(8.8, 0.25, 7.4, 0x7c5228, 0, 4.65, 0));     // ceiling beams slab
for (const bx of [-3, 0, 3]) room.add(box(0.28, 0.3, 7.4, 0x5f3d1e, bx, 4.42, 0));

// Rug
const rug = cyl(1.7, 1.7, 0.03, 0x9e3d34, 0, 0.02, 0.7, {}, 36);
rug.castShadow = false;
room.add(rug);

// Shelf with jars and crystals (placeholder for shelf.glb)
const shelf = new THREE.Group();
shelf.position.set(-4.05, 0, -1.6);
shelf.rotation.y = Math.PI / 2;
for (let i = 0; i < 3; i++) shelf.add(box(2.2, 0.09, 0.5, 0x7c5228, 0, 1.1 + i * 0.85, 0));
shelf.add(box(0.09, 2.9, 0.5, 0x7c5228, -1.05, 1.45, 0));
shelf.add(box(0.09, 2.9, 0.5, 0x7c5228, 1.05, 1.45, 0));
const jarColors = [0x4fa3a5, 0xd98e4a, 0x7fb069, 0xb56576, 0x5e60ce];
for (let i = 0; i < 9; i++) {
  const row = Math.floor(i / 3);
  const jar = cyl(0.13, 0.15, 0.34, jarColors[i % jarColors.length],
    -0.65 + (i % 3) * 0.65, 1.32 + row * 0.85, 0, { roughness: 0.35 });
  shelf.add(jar);
}
const crystal = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.2),
  mat(0x7fe7dc, { emissive: 0x1d7a72, emissiveIntensity: 0.9, roughness: 0.2 })
);
crystal.position.set(0.65, 3.05, 0);
shelf.add(crystal);
room.add(shelf);

// Pilot chair (placeholder for chair.glb)
const chair = new THREE.Group();
chair.position.set(2.9, 0, 1.9);
chair.rotation.y = -0.7;
chair.add(box(0.85, 0.18, 0.8, 0x6e3b2a, 0, 0.62, 0));
chair.add(box(0.85, 1.05, 0.16, 0x7d4630, 0, 1.2, -0.36));
chair.add(cyl(0.09, 0.13, 0.55, 0xb08d57, 0, 0.3, 0, { metalness: 0.7, roughness: 0.35 }));
chair.add(box(0.14, 0.1, 0.6, 0x5f3d1e, -0.52, 0.95, 0));
chair.add(box(0.14, 0.1, 0.6, 0x5f3d1e, 0.52, 0.95, 0));
room.add(chair);

// Hanging lantern (placeholder for lantern.glb)
const lantern = new THREE.Group();
lantern.position.set(0, 4.5, 0.4);
lantern.add(cyl(0.02, 0.02, 0.8, 0x3a3a3a, 0, -0.4, 0));
const lanternCore = ball(0.21, 0xffc978, 0, -1.0, 0,
  { emissive: 0xff9d2e, emissiveIntensity: 1.6, roughness: 0.3 });
lantern.add(lanternCore);
const lanternCap = cyl(0.05, 0.3, 0.22, 0xb08d57, 0, -0.78, 0, { metalness: 0.7, roughness: 0.35 });
lantern.add(lanternCap);
room.add(lantern);

// Mechanic placeholder: simple capsule figure with goggles (mechanic.glb)
const mechanic = new THREE.Group();
mechanic.position.set(-2.5, 0, 1.6);
mechanic.rotation.y = 0.55;
mechanic.add(cyl(0.26, 0.34, 0.95, 0x2e6f73, 0, 0.85, 0));          // overalls body
mechanic.add(ball(0.27, 0xe8b08a, 0, 1.62, 0));                     // head
mechanic.add(cyl(0.3, 0.32, 0.16, 0xd98e4a, 0, 1.84, 0));           // cap
const goggleBand = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.045, 10, 28),
  mat(0x8a5a33));
goggleBand.position.y = 1.66; goggleBand.rotation.x = Math.PI / 2;
mechanic.add(goggleBand);
for (const gx of [-0.11, 0.11]) {
  const lens = cyl(0.085, 0.085, 0.05, 0x9fd8e8, gx, 1.66, 0.24,
    { metalness: 0.4, roughness: 0.15 });
  lens.rotation.x = Math.PI / 2;
  mechanic.add(lens);
}
mechanic.add(box(0.62, 0.14, 0.4, 0x5f3d1e, 0, 0.95, 0));           // tool belt
room.add(mechanic);

// ---------------------------------------------------------------------------
// Station 1: workbench (left) + salvage drone
const workbench = new THREE.Group();
workbench.position.set(-2.7, 0, -2.55);
workbench.add(box(2.5, 0.16, 1.05, 0x8a5a33, 0, 1.02, 0));
for (const [lx, lz] of [[-1.1, -0.4], [1.1, -0.4], [-1.1, 0.4], [1.1, 0.4]])
  workbench.add(box(0.14, 0.95, 0.14, 0x6f4525, lx, 0.48, lz));
workbench.add(box(2.3, 0.1, 0.9, 0x7c5228, 0, 0.25, 0));
// tools and parts on top
workbench.add(box(0.5, 0.22, 0.34, 0xb5651d, -0.8, 1.21, 0.1));     // toolbox
const gear = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.07, 8, 14),
  mat(0xb08d57, { metalness: 0.75, roughness: 0.3, flatShading: true }));
gear.position.set(0.85, 1.3, -0.15); gear.rotation.x = Math.PI / 2.4;
gear.castShadow = true;
workbench.add(gear);
const wrench = cyl(0.05, 0.05, 0.55, 0x9aa5b1, 0.25, 1.16, 0.28,
  { metalness: 0.8, roughness: 0.25 });
wrench.rotation.z = Math.PI / 2;
workbench.add(wrench);
room.add(workbench);

// Drone placeholder (drone.glb): orange body, teal accents, propellers, claw
const drone = new THREE.Group();
const droneBody = ball(0.34, 0xe07b39, 0, 0, 0, { roughness: 0.45 });
droneBody.scale.set(1.15, 0.85, 1);
drone.add(droneBody);
const droneEye = ball(0.13, 0x22303c, 0, 0.03, 0.3, { roughness: 0.15, metalness: 0.3 });
drone.add(droneEye);
drone.add(ball(0.045, 0x7fe7dc, 0, 0.05, 0.42,
  { emissive: 0x2ec4b6, emissiveIntensity: 1.4 }));
const propellers = [];
for (const [px, pz] of [[-0.48, -0.3], [0.48, -0.3], [-0.48, 0.3], [0.48, 0.3]]) {
  drone.add(box(0.34, 0.05, 0.08, 0x2e6f73, px * 0.72, 0.16, pz * 0.72));
  const prop = new THREE.Group();
  prop.position.set(px, 0.24, pz);
  prop.add(box(0.52, 0.02, 0.07, 0xd9d9d9, 0, 0, 0, { roughness: 0.4 }));
  prop.add(box(0.07, 0.02, 0.52, 0xd9d9d9, 0, 0, 0, { roughness: 0.4 }));
  prop.add(ball(0.06, 0x2e6f73, 0, 0.02, 0));
  drone.add(prop);
  propellers.push(prop);
}
// claw arm underneath
drone.add(cyl(0.035, 0.035, 0.34, 0x9aa5b1, 0, -0.42, 0, { metalness: 0.8, roughness: 0.3 }));
for (let i = 0; i < 3; i++) {
  const claw = box(0.05, 0.26, 0.05, 0x9aa5b1, 0, -0.68, 0, { metalness: 0.8, roughness: 0.3 });
  const a = (i / 3) * Math.PI * 2;
  claw.position.set(Math.cos(a) * 0.1, -0.68, Math.sin(a) * 0.1);
  claw.rotation.z = Math.cos(a) * 0.45;
  claw.rotation.x = -Math.sin(a) * 0.45;
  drone.add(claw);
}
drone.position.set(-2.7, 1.55, -2.55); // resting on the workbench
room.add(drone);

// ---------------------------------------------------------------------------
// Station 2: round window (back wall center) + sky outside
const windowGroup = new THREE.Group();
windowGroup.position.set(0.9, 2.65, -3.45);
const skyDisc = new THREE.Mesh(
  new THREE.CircleGeometry(1.28, 40),
  new THREE.MeshBasicMaterial({ color: 0xaed6f2 })
);
skyDisc.position.z = -0.06;
windowGroup.add(skyDisc);
const frame = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.13, 14, 44),
  mat(0xb08d57, { metalness: 0.75, roughness: 0.32 }));
frame.castShadow = true;
windowGroup.add(frame);
windowGroup.add(box(0.09, 2.56, 0.07, 0xb08d57, 0, 0, 0.02, { metalness: 0.75, roughness: 0.32 }));
windowGroup.add(box(2.56, 0.09, 0.07, 0xb08d57, 0, 0, 0.02, { metalness: 0.75, roughness: 0.32 }));
for (let i = 0; i < 10; i++) { // rivets
  const a = (i / 10) * Math.PI * 2;
  windowGroup.add(ball(0.05, 0x8a6a3b, Math.cos(a) * 1.32, Math.sin(a) * 1.32, 0.12,
    { metalness: 0.8, roughness: 0.3 }));
}
room.add(windowGroup);

// Floating isles + clouds outside, visible through/above the room
const outside = new THREE.Group();
scene.add(outside);
const isles = [];
function makeIsle(x, y, z, s) {
  const g = new THREE.Group();
  const top = cyl(1.1, 0.85, 0.35, 0x7fb069, 0, 0, 0, { flatShading: true }, 9);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.7, 9),
    mat(0x8a7a63, { flatShading: true }));
  tip.rotation.x = Math.PI; tip.position.y = -1.0;
  g.add(top, tip);
  g.add(cyl(0.07, 0.1, 0.7, 0x6f4525, 0.25, 0.5, 0.1));
  g.add(ball(0.45, 0x5d9c59, 0.25, 1.05, 0.1, { flatShading: true }));
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  g.userData.phase = Math.random() * Math.PI * 2;
  g.userData.baseY = y;
  outside.add(g);
  isles.push(g);
  return g;
}
makeIsle(-9, 2.2, -13, 1.5);
makeIsle(7.5, 3.6, -15, 2.0);
makeIsle(0.5, 0.6, -19, 2.6);
makeIsle(-14, 5, -9, 1.1);
makeIsle(13, 1.2, -10, 1.3);

const clouds = [];
for (let i = 0; i < 14; i++) {
  const c = new THREE.Group();
  const cm = mat(0xffffff, { roughness: 1, transparent: true, opacity: 0.88 });
  for (let j = 0; j < 4; j++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.8 + Math.random() * 0.9, 16, 12), cm);
    puff.position.set(j * 0.9 - 1.3, Math.random() * 0.4, Math.random() * 0.6 - 0.3);
    puff.scale.y = 0.55;
    c.add(puff);
  }
  c.position.set((Math.random() - 0.5) * 42, -3.5 - Math.random() * 3.5, -8 - Math.random() * 16);
  c.userData.speed = 0.14 + Math.random() * 0.22;
  outside.add(c);
  clouds.push(c);
}

// ---------------------------------------------------------------------------
// Station 3: map table (right) + hologram route
const mapTable = new THREE.Group();
mapTable.position.set(2.75, 0, -2.4);
mapTable.add(cyl(1.05, 1.15, 0.14, 0x8a5a33, 0, 0.98, 0, {}, 32));
mapTable.add(cyl(0.2, 0.42, 0.92, 0x6f4525, 0, 0.46, 0));
mapTable.add(cyl(0.62, 0.72, 0.12, 0x5f3d1e, 0, 0.06, 0));
const mapDisc = cyl(0.92, 0.92, 0.03, 0xd9c08a, 0, 1.07, 0, { roughness: 0.6 }, 32);
mapTable.add(mapDisc);
room.add(mapTable);

// Hologram: island dots + glowing route, hidden until activated
const hologram = new THREE.Group();
hologram.position.set(2.75, 1.1, -2.4);
const holoMat = new THREE.MeshBasicMaterial({
  color: 0x53e0d4, transparent: true, opacity: 0.0, depthWrite: false,
});
const holoPoints = [
  new THREE.Vector3(-0.62, 0.12, 0.3),
  new THREE.Vector3(-0.2, 0.42, -0.28),
  new THREE.Vector3(0.28, 0.24, 0.34),
  new THREE.Vector3(0.66, 0.58, -0.12),
];
for (const p of holoPoints) {
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), holoMat);
  dot.position.copy(p);
  hologram.add(dot);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, p.y, 6), holoMat);
  beam.position.set(p.x, p.y / 2, p.z);
  hologram.add(beam);
}
const routeCurve = new THREE.CatmullRomCurve3(holoPoints);
const route = new THREE.Mesh(new THREE.TubeGeometry(routeCurve, 48, 0.02, 6), holoMat);
hologram.add(route);
const holoRing = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.015, 8, 48), holoMat);
holoRing.rotation.x = Math.PI / 2;
holoRing.position.y = 0.06;
hologram.add(holoRing);
hologram.visible = false;
room.add(hologram);

// ---------------------------------------------------------------------------
// GLB slot loading: replace placeholder children when a real asset exists.
// The placeholder group keeps its position/rotation; the model is added
// inside it and the placeholder meshes are hidden.
const gltfLoader = new GLTFLoader();
async function loadSlot(name, group) {
  const slot = ASSET_SLOTS[name];
  if (!slot || !group) return;
  try {
    const head = await fetch(slot.url, { method: 'HEAD' });
    if (!head.ok) return; // no asset yet, placeholder stays
  } catch {
    return; // file:// or offline: placeholder stays
  }
  gltfLoader.load(slot.url, (gltf) => {
    const model = gltf.scene;
    model.scale.setScalar(slot.scale);
    model.position.fromArray(slot.position);
    model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    for (const child of [...group.children]) child.visible = false;
    group.add(model);
    console.info(`[sky-workshop] V2Fun asset loaded: ${slot.url}`);
  }, undefined, () => console.info(`[sky-workshop] placeholder kept for ${name}`));
}
loadSlot('drone', drone);
loadSlot('mapTable', mapTable);
loadSlot('mechanic', mechanic);
loadSlot('window', windowGroup);
loadSlot('shelf', shelf);
loadSlot('chair', chair);
loadSlot('lantern', lantern);
// 'room' slot: whole-room asset would replace `room` children; enable after
// checking scale/origin of the generated model, so it is opt-in for now.

// ---------------------------------------------------------------------------
// Station state + interactions
const stations = {
  workbench: {
    group: workbench, active: false, dot: document.getElementById('dot-workbench'),
    caption: 'The salvage drone wakes up, shakes off the dust, and circles the room looking for work.',
  },
  window: {
    group: windowGroup, active: false, dot: document.getElementById('dot-window'),
    caption: 'Outside the round window the sky changes. Drifting isles roll past, and the light in the room follows.',
  },
  map: {
    group: mapTable, active: false, dot: document.getElementById('dot-map'),
    caption: 'The holographic route lights up island by island. The whole cabin hums like a ship leaving port.',
  },
};
// The drone rests on the bench, so clicking it counts as the workbench too.
const clickTargets = [
  { group: workbench, id: 'workbench' },
  { group: drone, id: 'workbench' },
  { group: windowGroup, id: 'window' },
  { group: mapTable, id: 'map' },
  { group: hologram, id: 'map' },
];

const captionEl = document.getElementById('caption');
let captionTimer = null;
function showCaption(text, ms = 5200) {
  captionEl.textContent = text;
  captionEl.hidden = false;
  clearTimeout(captionTimer);
  captionTimer = setTimeout(() => { captionEl.hidden = true; }, ms);
}

// Sky moods cycled by the window station
const skyMoods = [
  { sky: 0xaed6f2, bg: 0x87b5d9, sun: 0xfff2d9, sunI: 2.4, lanternI: 14 },
  { sky: 0xf7c59f, bg: 0xe8a87c, sun: 0xffb37a, sunI: 2.0, lanternI: 20 }, // golden hour
  { sky: 0x35406e, bg: 0x232c4a, sun: 0x9db4e8, sunI: 0.9, lanternI: 26 }, // dusk
  { sky: 0xcdeffd, bg: 0x9fd3e8, sun: 0xffffff, sunI: 2.7, lanternI: 10 }, // bright morning
];
let moodIndex = 0;
let moodTarget = null; // {sky:Color, bg:Color, sun:Color, sunI, lanternI}
function applyMood(m) {
  moodTarget = {
    sky: new THREE.Color(m.sky), bg: new THREE.Color(m.bg),
    sun: new THREE.Color(m.sun), sunI: m.sunI, lanternI: m.lanternI,
  };
}

let droneFlying = false;
let droneAngle = 0;
let holoLevel = 0;          // 0 hidden -> 1 fully risen
let shakeUntil = 0;
let finaleShown = false;

function activate(id) {
  const st = stations[id];
  if (id === 'window') {
    moodIndex = (moodIndex + 1) % skyMoods.length;
    applyMood(skyMoods[moodIndex]);
    if (st.active) { showCaption('The sky outside changes again.'); return; }
  }
  if (st.active) return;
  st.active = true;
  st.dot.classList.add('on');
  showCaption(st.caption);

  if (id === 'workbench') droneFlying = true;
  if (id === 'map') {
    hologram.visible = true;
    shakeUntil = performance.now() + 2600;
  }
  if (Object.values(stations).every((s) => s.active) && !finaleShown) {
    finaleShown = true;
    setTimeout(() => {
      document.getElementById('finale').hidden = false;
      captionEl.hidden = true;
    }, 3400);
  }
}

document.getElementById('again').addEventListener('click', () => {
  document.getElementById('finale').hidden = true;
  showCaption('Three stations, three worlds. Click the window to keep changing the sky.', 4200);
});

// Raycast picking with hover highlight; drag-vs-click separated by movement.
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let hovered = null;
const emissiveBackup = new Map();

function setHighlight(group, on) {
  group.traverse((o) => {
    if (!o.isMesh || !o.material || !('emissive' in o.material)) return;
    if (on) {
      if (!emissiveBackup.has(o)) {
        emissiveBackup.set(o, { hex: o.material.emissive.getHex(), i: o.material.emissiveIntensity });
      }
      o.material.emissive.setHex(0xff9d2e);
      o.material.emissiveIntensity = 0.32;
    } else if (emissiveBackup.has(o)) {
      const b = emissiveBackup.get(o);
      o.material.emissive.setHex(b.hex);
      o.material.emissiveIntensity = b.i;
      emissiveBackup.delete(o);
    }
  });
}

function pick(ev) {
  pointer.x = (ev.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(ev.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  for (const t of clickTargets) {
    if (raycaster.intersectObject(t.group, true).length > 0) return t.id;
  }
  return null;
}

canvas.addEventListener('pointermove', (ev) => {
  if (ev.pointerType !== 'mouse') return;
  const id = pick(ev);
  if (id !== hovered) {
    if (hovered) setHighlight(stations[hovered].group, false);
    hovered = id;
    if (hovered) setHighlight(stations[hovered].group, true);
    canvas.style.cursor = hovered ? 'pointer' : 'grab';
  }
});

let downPos = null;
canvas.addEventListener('pointerdown', (ev) => { downPos = [ev.clientX, ev.clientY]; });
canvas.addEventListener('pointerup', (ev) => {
  if (!downPos) return;
  const moved = Math.hypot(ev.clientX - downPos[0], ev.clientY - downPos[1]);
  downPos = null;
  if (moved > 7) return; // it was a drag, not a click
  const id = pick(ev);
  if (id) activate(id);
});

// ---------------------------------------------------------------------------
// Animation loop
const clock = new THREE.Clock();
const droneHome = new THREE.Vector3(-2.7, 1.55, -2.55);

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  // Gentle room sway, like a cabin hanging in the sky
  room.rotation.z = Math.sin(t * 0.35) * 0.006;
  room.position.y = Math.sin(t * 0.5) * 0.05;
  if (performance.now() < shakeUntil) {
    room.position.x = (Math.random() - 0.5) * 0.03;
    room.position.y += (Math.random() - 0.5) * 0.03;
  } else {
    room.position.x = 0;
  }

  // Lantern flicker + swing
  lantern.rotation.z = Math.sin(t * 0.9) * 0.05;
  lanternLight.intensity += ((moodTarget ? moodTarget.lanternI : 14)
    + Math.sin(t * 11) * 0.7 + Math.sin(t * 23) * 0.4 - lanternLight.intensity) * 0.08;

  // Sky mood transitions
  if (moodTarget) {
    const k = 1 - Math.pow(0.02, dt); // smooth ~1s blend
    skyDisc.material.color.lerp(moodTarget.sky, k);
    scene.background.lerp(moodTarget.bg, k);
    scene.fog.color.copy(scene.background);
    sun.color.lerp(moodTarget.sun, k);
    sun.intensity += (moodTarget.sunI - sun.intensity) * k;
  }

  // Drone: rest -> take off -> circle the room
  for (const p of propellers) p.rotation.y += dt * (droneFlying ? 55 : 2);
  if (droneFlying) {
    droneAngle += dt * 0.55;
    const target = new THREE.Vector3(
      Math.cos(droneAngle) * 2.3,
      2.7 + Math.sin(t * 1.7) * 0.28,
      Math.sin(droneAngle) * 1.7 - 0.4
    );
    drone.position.lerp(target, 1 - Math.pow(0.05, dt));
    drone.rotation.y = -droneAngle;
    drone.rotation.z = Math.sin(t * 2.1) * 0.08;
  } else {
    drone.position.copy(droneHome);
    drone.position.y += Math.sin(t * 1.4) * 0.012; // idle breathing
  }

  // Hologram rises and rotates
  if (stations.map.active && holoLevel < 1) holoLevel = Math.min(1, holoLevel + dt * 0.55);
  if (hologram.visible) {
    holoMat.opacity = 0.85 * holoLevel;
    hologram.position.y = 1.1 + holoLevel * 0.35 + Math.sin(t * 1.3) * 0.03;
    hologram.rotation.y += dt * 0.45;
    const s = 0.6 + holoLevel * 0.4;
    hologram.scale.set(s, s, s);
  }

  // Outside world drifts
  const drift = stations.window.active ? 2.2 : 1;
  for (const isle of isles) {
    isle.position.y = isle.userData.baseY + Math.sin(t * 0.4 + isle.userData.phase) * 0.35;
    isle.rotation.y += dt * 0.02 * drift;
  }
  for (const c of clouds) {
    c.position.x += dt * c.userData.speed * drift;
    if (c.position.x > 26) c.position.x = -26;
  }

  crystal.rotation.y += dt * 0.8;
  controls.update();
  renderer.render(scene, camera);
}
animate();

showCaption('One small room above the clouds. Click the workbench, the window, and the map table.', 6000);
