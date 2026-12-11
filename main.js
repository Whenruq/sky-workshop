// Sky Workshop — one room, three stations, infinite worlds.
// V2Fun assets installed 2026-12-11: all eight generated models (room, drone,
// map table, mechanic, window, shelf, chair, lantern) were optimized for the
// web (geometry simplified, 8K textures resized to 1024, meshopt compressed;
// 362 MB of originals down to 5.2 MB total) and live in assets/. Each slot
// below replaces its placeholder automatically; a missing file keeps the
// placeholder, so the page always runs.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

// ---------------------------------------------------------------------------
// V2Fun asset slots. The generated models are normalized (height 1.8, origin
// at center), so each slot sets the scale that fits its place in the room and
// an anchor: 'ground' rests the model on the group origin, 'center' centers
// it there, 'top' hangs it from there.
const ASSET_SLOTS = {
  room:      { url: 'assets/room.glb',      scale: 1.45, anchor: 'ground', rotationY: -Math.PI / 2 + 0.35 },
  drone:     { url: 'assets/drone.glb',     scale: 0.7, anchor: 'center' },
  mapTable:  { url: 'assets/map-table.glb', scale: 1.3,  anchor: 'ground' },
  mechanic:  { url: 'assets/mechanic.glb',  scale: 1.05, anchor: 'ground' },
  window:    { url: 'assets/window.glb',    scale: 1.45, anchor: 'center', position: [0, 0, 0.18] },
  shelf:     { url: 'assets/shelf.glb',     scale: 1.55, anchor: 'ground' },
  chair:     { url: 'assets/chair.glb',     scale: 0.95, anchor: 'ground', rotationY: -Math.PI / 2 },
  lantern:   { url: 'assets/lantern.glb',   scale: 0.65, anchor: 'top' },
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
scene.add(new THREE.HemisphereLight(0xcdeffd, 0xe8c48f, 0.95));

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

const floor = cyl(4.4, 4.0, 0.28, 0xd29a5b, 0, -0.14, 0, {}, 40);
floor.receiveShadow = true;
room.add(floor);
for (let i = 0; i < 7; i++) { // plank grooves
  const groove = box(8.4, 0.02, 0.05, 0xb57a3e, 0, 0.005, -3.3 + i * 1.1);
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

const backWall = box(8.8, 4.6, 0.25, 0xf2dfba, 0, 2.3, -3.6);
room.add(backWall);
room.add(box(0.25, 4.6, 7.2, 0x7fb8ad, -4.4, 2.3, 0));   // left wall
room.add(box(0.25, 4.6, 7.2, 0x74aca6, 4.4, 2.3, 0));    // right wall
room.add(box(8.8, 0.25, 7.4, 0xe8d3a8, 0, 4.65, 0));     // ceiling beams slab
for (const bx of [-3, 0, 3]) room.add(box(0.28, 0.3, 7.4, 0x2e6f73, bx, 4.42, 0));

// Rug
const rug = cyl(1.7, 1.7, 0.03, 0xb5503c, 0, 0.02, 0.7, {}, 36);
rug.castShadow = false;
room.add(rug);
for (const [rr, rc] of [[1.35, 0xf2dfba], [1.0, 0x2e7f86], [0.62, 0xe8a13c]]) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.035, 8, 44), mat(rc));
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, 0.045, 0.7);
  ring.receiveShadow = true;
  room.add(ring);
}
// Teal wainscot + brass trim on the cream back wall
room.add(box(8.8, 1.15, 0.06, 0x5ea39b, 0, 0.58, -3.44));
room.add(box(8.8, 0.09, 0.08, 0xc9973f, 0, 1.19, -3.44, { metalness: 0.65, roughness: 0.35 }));
for (let i = 0; i < 6; i++)
  room.add(box(0.07, 1.15, 0.07, 0x2e6f73, -3.65 + i * 1.46, 0.58, -3.43));
// Festive bunting under the beams: brick, brass, teal, cream flags
const flagColors = [0xc2452d, 0xe8a13c, 0x2e9db0, 0xf2dfba, 0x7fb069];
for (let i = 0; i < 11; i++) {
  const fx = -3.6 + i * 0.72;
  const fy = 4.18 - Math.sin((i / 10) * Math.PI) * 0.34;
  const flag = new THREE.Mesh(
    new THREE.ConeGeometry(0.21, 0.44, 3),
    mat(flagColors[i % flagColors.length], { flatShading: true })
  );
  flag.rotation.x = Math.PI;
  flag.rotation.y = Math.PI / 2;
  flag.scale.z = 0.18;
  flag.position.set(fx, fy, -3.28);
  room.add(flag);
}
// Potted sky plant by the window wall
const plant = new THREE.Group();
plant.position.set(-3.9, 0, 2.5);
plant.add(cyl(0.3, 0.22, 0.5, 0xc2452d, 0, 0.25, 0));
plant.add(cyl(0.05, 0.07, 0.7, 0x4e7a45, 0, 0.8, 0));
for (let i = 0; i < 6; i++) {
  const leaf = ball(0.24, i % 2 ? 0x5d9c59 : 0x7fb069,
    Math.cos(i * 1.05) * 0.3, 1.2 + (i % 3) * 0.18, Math.sin(i * 1.05) * 0.3,
    { flatShading: true });
  leaf.scale.set(1, 0.72, 1);
  plant.add(leaf);
}
room.add(plant);

// Shelf with jars and crystals (placeholder for shelf.glb)
const shelf = new THREE.Group();
shelf.position.set(-4.05, 0, -1.6);
shelf.rotation.y = Math.PI / 2;
for (let i = 0; i < 3; i++) shelf.add(box(2.2, 0.09, 0.5, 0x2e7f86, 0, 1.1 + i * 0.85, 0));
shelf.add(box(0.09, 2.9, 0.5, 0x2e7f86, -1.05, 1.45, 0));
shelf.add(box(0.09, 2.9, 0.5, 0x2e7f86, 1.05, 1.45, 0));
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
chair.add(box(0.85, 0.18, 0.8, 0xb5503c, 0, 0.62, 0));
chair.add(box(0.85, 1.05, 0.16, 0xc25e43, 0, 1.2, -0.36));
chair.add(cyl(0.09, 0.13, 0.55, 0xb08d57, 0, 0.3, 0, { metalness: 0.7, roughness: 0.35 }));
chair.add(box(0.14, 0.1, 0.6, 0xc9973f, -0.52, 0.95, 0));
chair.add(box(0.14, 0.1, 0.6, 0xc9973f, 0.52, 0.95, 0));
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

// NPC mechanic "Mira": stylized figure, clickable for dialog.
// (mechanic.glb slot can still replace the placeholder meshes later.)
const mechanic = new THREE.Group();
mechanic.position.set(-2.35, 0, 1.5);
mechanic.rotation.y = 0.5;
// boots + legs
for (const lx of [-0.14, 0.14]) {
  mechanic.add(cyl(0.1, 0.12, 0.42, 0x2e6f73, lx, 0.28, 0));
  mechanic.add(box(0.2, 0.13, 0.34, 0x8a4b2a, lx, 0.07, 0.06));
}
// overalls body with cream shirt and brick-red scarf
mechanic.add(cyl(0.27, 0.35, 0.78, 0x2e7f86, 0, 0.86, 0));
mechanic.add(cyl(0.29, 0.27, 0.3, 0xf2dfba, 0, 1.32, 0));
mechanic.add(box(0.34, 0.42, 0.06, 0x2e7f86, 0, 1.18, 0.26));      // bib
mechanic.add(ball(0.045, 0xc9973f, -0.11, 1.34, 0.3, { metalness: 0.7, roughness: 0.3 }));
mechanic.add(ball(0.045, 0xc9973f, 0.11, 1.34, 0.3, { metalness: 0.7, roughness: 0.3 }));
const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.075, 10, 24), mat(0xc2452d));
scarf.position.y = 1.5; scarf.rotation.x = Math.PI / 2;
scarf.castShadow = true;
mechanic.add(scarf);
mechanic.add(box(0.16, 0.34, 0.05, 0xc2452d, 0.16, 1.28, 0.27));   // scarf tail
mechanic.add(box(0.62, 0.14, 0.44, 0x8a4b2a, 0, 0.98, 0));          // tool belt
mechanic.add(box(0.16, 0.2, 0.1, 0xe8a13c, 0.3, 0.92, 0.14));       // pouch
// arms on shoulder pivots so they can sway; right hand holds a wrench
function makeArm(side) {
  const arm = new THREE.Group();
  arm.position.set(side * 0.34, 1.42, 0);
  const sleeve = cyl(0.09, 0.08, 0.52, 0xf2dfba, side * 0.07, -0.26, 0);
  sleeve.rotation.z = side * 0.22;
  arm.add(sleeve);
  arm.add(ball(0.1, 0xe8b08a, side * 0.16, -0.55, 0.02));           // hand
  mechanic.add(arm);
  return arm;
}
const armL = makeArm(-1);
const armR = makeArm(1);
const npcWrench = cyl(0.035, 0.035, 0.42, 0x9aa5b1, 0.2, -0.72, 0.06,
  { metalness: 0.8, roughness: 0.25 });
npcWrench.rotation.z = 0.5;
armR.add(npcWrench);
const wrenchHead = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.032, 8, 14),
  mat(0x9aa5b1, { metalness: 0.8, roughness: 0.25 }));
wrenchHead.position.set(0.3, -0.9, 0.06);
armR.add(wrenchHead);
// head group: face, hair bun, cap, goggles pushed up on the forehead
const mechanicHead = new THREE.Group();
mechanicHead.position.y = 1.78;
mechanicHead.add(ball(0.28, 0xe8b08a, 0, 0, 0));
mechanicHead.add(ball(0.16, 0x5a3620, 0, 0.24, -0.16));            // hair bun
for (const ex of [-0.1, 0.1])
  mechanicHead.add(ball(0.035, 0x22303c, ex, 0.03, 0.26, { roughness: 0.2 }));
mechanicHead.add(ball(0.05, 0xd99a6c, 0, -0.05, 0.28));            // nose
const smile = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 8, 18, Math.PI),
  mat(0x8a4b2a));
smile.position.set(0, -0.1, 0.25);
smile.rotation.z = Math.PI;
mechanicHead.add(smile);
for (const cx of [-0.17, 0.17]) {                                   // rosy cheeks
  const cheek = ball(0.055, 0xe88a6c, cx, -0.07, 0.22, { roughness: 0.6 });
  cheek.scale.z = 0.45;
  mechanicHead.add(cheek);
}
mechanicHead.add(cyl(0.3, 0.32, 0.15, 0xc2452d, 0, 0.24, 0));       // cap
const capBrim = cyl(0.2, 0.24, 0.04, 0xa83a24, 0, 0.18, 0.3);
capBrim.scale.z = 0.8;
mechanicHead.add(capBrim);
const goggleBand = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 10, 28),
  mat(0x8a4b2a));
goggleBand.position.y = 0.13; goggleBand.rotation.x = Math.PI / 2 - 0.35;
mechanicHead.add(goggleBand);
for (const gx of [-0.11, 0.11]) {
  const lens = cyl(0.085, 0.085, 0.05, 0x9fd8e8, gx, 0.16, 0.25,
    { metalness: 0.4, roughness: 0.15 });
  lens.rotation.x = Math.PI / 2 - 0.35;
  mechanicHead.add(lens);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.02, 8, 20),
    mat(0xc9973f, { metalness: 0.75, roughness: 0.3 }));
  rim.position.set(gx, 0.16, 0.27);
  rim.rotation.x = -0.35;
  mechanicHead.add(rim);
}
mechanic.add(mechanicHead);
room.add(mechanic);

// ---------------------------------------------------------------------------
// Station 1: workbench (left) + salvage drone
const workbench = new THREE.Group();
workbench.position.set(-2.7, 0, -2.55);
workbench.add(box(2.5, 0.16, 1.05, 0xe0aa67, 0, 1.02, 0));
for (const [lx, lz] of [[-1.1, -0.4], [1.1, -0.4], [-1.1, 0.4], [1.1, 0.4]])
  workbench.add(box(0.14, 0.95, 0.14, 0x2e6f73, lx, 0.48, lz));
workbench.add(box(2.3, 0.1, 0.9, 0x3d8b8f, 0, 0.25, 0));
// tools and parts on top
workbench.add(box(0.5, 0.22, 0.34, 0xc2452d, -0.8, 1.21, 0.1));     // toolbox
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
// Station 2: round window (back wall center) with a living view outside:
// gradient sky, drifting clouds, floating isles, mountain silhouettes, and
// stars that come out at dusk. The scenery sits just in front of the wall
// inside the brass frame, so it reads clearly from the starting camera.
const windowGroup = new THREE.Group();
windowGroup.position.set(0.9, 2.65, -3.38);
// Living sky view, grouped so it can shrink into the V2Fun porthole glass
// when the window asset loads (see loadSlot call below).
const skyView = new THREE.Group();
windowGroup.add(skyView);

const skyUniforms = {
  topColor: { value: new THREE.Color(0x5ea9dd) },
  bottomColor: { value: new THREE.Color(0xd8f1fb) },
};
const skyDisc = new THREE.Mesh(
  new THREE.CircleGeometry(1.28, 44),
  new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 topColor; uniform vec3 bottomColor; varying vec2 vUv;' +
      'void main(){ gl_FragColor = vec4(mix(bottomColor, topColor, smoothstep(0.05, 0.95, vUv.y)), 1.0); }',
  })
);
skyDisc.position.z = -0.07;
skyView.add(skyDisc);

// Sun / moon disc that travels and changes color with the sky mood
const sunDisc = new THREE.Mesh(
  new THREE.CircleGeometry(0.21, 28),
  new THREE.MeshBasicMaterial({ color: 0xfff3b0 })
);
sunDisc.position.set(0.55, 0.62, -0.05);
skyView.add(sunDisc);
const sunGlow = new THREE.Mesh(
  new THREE.CircleGeometry(0.34, 28),
  new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.35 })
);
sunGlow.position.set(0.55, 0.62, -0.055);
skyView.add(sunGlow);

// Stars, only visible toward dusk
const starGeo = new THREE.BufferGeometry();
{
  const pts = [];
  for (let i = 0; i < 90; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * 1.18;
    pts.push(Math.cos(a) * r, Math.sin(a) * r * 0.92 + 0.12, -0.045);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
}
const starMat = new THREE.PointsMaterial({
  color: 0xffffff, size: 0.035, transparent: true, opacity: 0, depthWrite: false,
});
skyView.add(new THREE.Points(starGeo, starMat));

// Mountain silhouettes along the bottom of the view
const mountainMat = new THREE.MeshBasicMaterial({ color: 0x5b7fa6 });
for (const [mx, mh, mw] of [[-0.85, 0.85, 0.95], [-0.15, 0.62, 0.8], [0.62, 0.95, 1.0], [1.05, 0.55, 0.7]]) {
  const peak = new THREE.Mesh(new THREE.ConeGeometry(mw / 2, mh, 5), mountainMat);
  peak.scale.z = 0.12;
  peak.position.set(mx, -1.28 + mh / 2, -0.04);
  skyView.add(peak);
  const snow = new THREE.Mesh(new THREE.ConeGeometry(mw / 6.5, mh / 3.2, 5),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
  snow.scale.z = 0.12;
  snow.position.set(mx, -1.28 + mh - mh / 6.4, -0.035);
  skyView.add(snow);
}

// Two little floating isles in the view, bobbing gently
const viewIsles = [];
function makeViewIsle(x, y, s) {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.1, 9),
    new THREE.MeshBasicMaterial({ color: 0x6fae5e }));
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 9),
    new THREE.MeshBasicMaterial({ color: 0x8a7a63 }));
  tip.rotation.x = Math.PI;
  tip.position.y = -0.26;
  const tree = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 9),
    new THREE.MeshBasicMaterial({ color: 0x4e8f4a }));
  tree.position.set(0.08, 0.2, 0);
  g.add(top, tip, tree);
  g.position.set(x, y, -0.03);
  g.scale.setScalar(s);
  g.userData = { baseY: y, phase: Math.random() * Math.PI * 2 };
  skyView.add(g);
  viewIsles.push(g);
}
makeViewIsle(-0.72, 0.18, 1);
makeViewIsle(0.78, -0.28, 0.75);

// Clouds drifting slowly across the round view
const viewClouds = [];
const viewCloudMat = new THREE.MeshBasicMaterial({
  color: 0xffffff, transparent: true, opacity: 0.92,
});
for (let i = 0; i < 4; i++) {
  const c = new THREE.Group();
  for (let j = 0; j < 3; j++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.13 + j * 0.035, 14, 10), viewCloudMat);
    puff.position.set(j * 0.16 - 0.16, Math.sin(j * 2.1) * 0.035, 0);
    puff.scale.set(1.25, 0.55, 0.3);
    c.add(puff);
  }
  c.position.set(-0.8 + i * 0.52, 0.72 - (i % 2) * 0.42, -0.02);
  c.userData.speed = 0.035 + i * 0.012;
  skyView.add(c);
  viewClouds.push(c);
}

const frame = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.13, 14, 44),
  mat(0xc9973f, { metalness: 0.75, roughness: 0.32 }));
frame.position.z = 0.05;
frame.castShadow = true;
windowGroup.add(frame);
windowGroup.add(box(0.09, 2.56, 0.07, 0xc9973f, 0, 0, 0.05, { metalness: 0.75, roughness: 0.32 }));
windowGroup.add(box(2.56, 0.09, 0.07, 0xc9973f, 0, 0, 0.05, { metalness: 0.75, roughness: 0.32 }));
for (let i = 0; i < 10; i++) { // rivets
  const a = (i / 10) * Math.PI * 2;
  windowGroup.add(ball(0.05, 0x9a742f, Math.cos(a) * 1.32, Math.sin(a) * 1.32, 0.16,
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
mapTable.add(cyl(1.05, 1.15, 0.14, 0x2e7f86, 0, 0.98, 0, {}, 32));
mapTable.add(cyl(0.2, 0.42, 0.92, 0xc9973f, 0, 0.46, 0));
mapTable.add(cyl(0.62, 0.72, 0.12, 0x2e6f73, 0, 0.06, 0));
const mapDisc = cyl(0.92, 0.92, 0.03, 0xf0d9a0, 0, 1.07, 0, { roughness: 0.6 }, 32);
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
gltfLoader.setMeshoptDecoder(MeshoptDecoder);
async function loadSlot(name, group, { keep = [], onLoad = null } = {}) {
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
    const bounds = new THREE.Box3().setFromObject(model);
    model.scale.setScalar(slot.scale);
    if (slot.rotationY) model.rotation.y = slot.rotationY;
    const pos = slot.position ? [...slot.position] : [0, 0, 0];
    if (slot.anchor === 'ground') pos[1] += -bounds.min.y * slot.scale;
    if (slot.anchor === 'top') pos[1] += -bounds.max.y * slot.scale;
    model.position.fromArray(pos);
    model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    for (const child of [...group.children])
      if (!keep.includes(child)) child.visible = false;
    group.add(model);
    if (onLoad) onLoad();
    console.info(`[sky-workshop] V2Fun asset loaded: ${slot.url}`);
  }, undefined, () => console.info(`[sky-workshop] placeholder kept for ${name}`));
}
loadSlot('drone', drone);
loadSlot('mapTable', mapTable);
loadSlot('mechanic', mechanic);
// Window: keep the living sky view, shrunk into the porthole glass.
loadSlot('window', windowGroup, {
  keep: [skyView],
  onLoad: () => {
    skyView.scale.setScalar(0.52);
    skyView.position.set(0, -0.02, 0.46);
  },
});
loadSlot('shelf', shelf);
loadSlot('chair', chair);
loadSlot('lantern', lantern);
// Room: the generated interior is a narrow vertical slice, so it stands as
// a diorama of the workshop against the right wall instead of replacing the
// playable room.
const roomDiorama = new THREE.Group();
roomDiorama.position.set(3.72, 0, -0.7);
room.add(roomDiorama);
loadSlot('room', roomDiorama);

// ---------------------------------------------------------------------------
// Station state + interactions
const stations = {
  workbench: {
    group: workbench, active: false, dot: document.getElementById('dot-workbench'),
    caption: 'The salvage drone wakes up and circles the room. Click the workbench or the drone again to call her home.',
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
  { group: mechanic, id: 'npc' },
];

const captionEl = document.getElementById('caption');
let captionTimer = null;
function showCaption(text, ms = 5200) {
  captionEl.textContent = text;
  captionEl.hidden = false;
  clearTimeout(captionTimer);
  captionTimer = setTimeout(() => { captionEl.hidden = true; }, ms);
}

// Sky moods cycled by the window station. Each mood drives the room light
// and the whole view outside the round window.
const skyMoods = [
  { // midday
    top: 0x5ea9dd, bottom: 0xd8f1fb, bg: 0x87b5d9, sun: 0xfff2d9, sunI: 2.4, lanternI: 14,
    sunDisc: 0xfff3b0, sunPos: [0.55, 0.62], stars: 0, cloud: 0xffffff, mountain: 0x5b7fa6,
  },
  { // golden hour
    top: 0x7a6fb0, bottom: 0xf7b267, bg: 0xe8a87c, sun: 0xffb37a, sunI: 2.0, lanternI: 20,
    sunDisc: 0xff9e4f, sunPos: [-0.62, -0.18], stars: 0.15, cloud: 0xffd9b0, mountain: 0x6b5b8f,
  },
  { // dusk, stars out, moon up
    top: 0x1d2750, bottom: 0x4a5a8f, bg: 0x232c4a, sun: 0x9db4e8, sunI: 0.9, lanternI: 26,
    sunDisc: 0xe8ecf5, sunPos: [0.48, 0.7], stars: 1, cloud: 0x8fa3cc, mountain: 0x2c3a5e,
  },
  { // bright morning
    top: 0x6fc3e8, bottom: 0xeaf7e0, bg: 0x9fd3e8, sun: 0xffffff, sunI: 2.7, lanternI: 10,
    sunDisc: 0xfff8c9, sunPos: [-0.58, 0.45], stars: 0, cloud: 0xffffff, mountain: 0x6b93b8,
  },
];
let moodIndex = 0;
let moodTarget = null;
function applyMood(m) {
  moodTarget = {
    top: new THREE.Color(m.top), bottom: new THREE.Color(m.bottom),
    bg: new THREE.Color(m.bg), sun: new THREE.Color(m.sun),
    sunI: m.sunI, lanternI: m.lanternI,
    sunDisc: new THREE.Color(m.sunDisc),
    sunPos: new THREE.Vector2(m.sunPos[0], m.sunPos[1]),
    stars: m.stars, cloud: new THREE.Color(m.cloud),
    mountain: new THREE.Color(m.mountain),
  };
}

let droneState = 'docked'; // docked -> flying -> returning -> docked
let droneAngle = 0;
let propSpeed = 2;
let returnFrom = null;
let returnT = 0;
let returnDuration = 2.4;
let holoLevel = 0;          // 0 hidden -> 1 fully risen
let shakeUntil = 0;
let finaleShown = false;

function toggleDrone() {
  if (droneState === 'flying') {
    droneState = 'returning';
    returnFrom = drone.position.clone();
    returnT = 0;
    returnDuration = Math.max(1.6, returnFrom.distanceTo(droneHome) * 0.55);
    showCaption('The drone banks around and heads home to its dock on the workbench.');
  } else {
    droneState = 'flying';
    // Resume the circle from wherever the drone currently is.
    droneAngle = Math.atan2(drone.position.z + 0.4, drone.position.x);
    showCaption(droneState === 'flying' && stations.workbench.active
      ? 'Off it goes again. Click the workbench or the drone to call it home.'
      : stations.workbench.caption);
  }
}

function activate(id) {
  if (id === 'npc') { talkToMira(); return; }
  const st = stations[id];
  if (id === 'window') {
    moodIndex = (moodIndex + 1) % skyMoods.length;
    applyMood(skyMoods[moodIndex]);
    if (st.active) { showCaption('The sky outside changes again.'); return; }
  }
  if (id === 'workbench' && st.active) { toggleDrone(); return; }
  if (st.active) return;
  st.active = true;
  st.dot.classList.add('on');
  showCaption(st.caption);

  if (id === 'workbench') droneState = 'flying';
  if (id === 'map') {
    hologram.visible = true;
    shakeUntil = performance.now() + 2600;
  }
  if (Object.values(stations).every((s) => s.active) && !finaleShown) {
    finaleShown = true;
    setTimeout(() => {
      document.getElementById('finale').hidden = false;
      captionEl.hidden = true;
      dialogEl.hidden = true;
    }, 3400);
  }
}

// ---------------------------------------------------------------------------
// Mira's dialog: click her (or Next) to cycle lines, Close to dismiss.
const miraLines = [
  "Oh, hello! Mind the drone, she gets excited around visitors. I'm Mira, I keep this little sky workshop flying.",
  "That round window? Best seat in the sky. Click it and watch the day change outside, isles and all.",
  "The salvage drone answers to the workbench. Click it to send her circling, click again and she comes home to dock.",
  "See the map table? One tap and the route to the floating isles lights up. The cabin hums every time. I love that part.",
  "People ask how one room can hold so many worlds. Easy: we never stopped adding windows.",
  "If the lantern flickers, that is not a fault. That is her saying hello back.",
  "Golden hour through that window, with tea, is the whole reason I built this place up here.",
  "Anyway, poke around. Everything in this room likes being clicked, including me, apparently.",
];
const dialogEl = document.getElementById('dialog');
const dialogText = document.getElementById('dialog-text');
let miraIndex = -1;
function talkToMira() {
  miraIndex = (miraIndex + 1) % miraLines.length;
  dialogText.textContent = miraLines[miraIndex];
  dialogEl.hidden = false;
  captionEl.hidden = true;
}
document.getElementById('dialog-next').addEventListener('click', talkToMira);
document.getElementById('dialog-close').addEventListener('click', () => {
  dialogEl.hidden = true;
});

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
    if (hovered) setHighlight(hovered === 'npc' ? mechanic : stations[hovered].group, false);
    hovered = id;
    if (hovered) setHighlight(hovered === 'npc' ? mechanic : stations[hovered].group, true);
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
    skyUniforms.topColor.value.lerp(moodTarget.top, k);
    skyUniforms.bottomColor.value.lerp(moodTarget.bottom, k);
    scene.background.lerp(moodTarget.bg, k);
    scene.fog.color.copy(scene.background);
    sun.color.lerp(moodTarget.sun, k);
    sun.intensity += (moodTarget.sunI - sun.intensity) * k;
    sunDisc.material.color.lerp(moodTarget.sunDisc, k);
    sunGlow.material.color.lerp(moodTarget.sunDisc, k);
    sunDisc.position.x += (moodTarget.sunPos.x - sunDisc.position.x) * k;
    sunDisc.position.y += (moodTarget.sunPos.y - sunDisc.position.y) * k;
    sunGlow.position.x = sunDisc.position.x;
    sunGlow.position.y = sunDisc.position.y;
    starMat.opacity += (moodTarget.stars - starMat.opacity) * k;
    viewCloudMat.color.lerp(moodTarget.cloud, k);
    mountainMat.color.lerp(moodTarget.mountain, k);
  }
  // Living window view: clouds drift, isles bob, stars twinkle
  for (const c of viewClouds) {
    c.position.x += dt * c.userData.speed;
    if (c.position.x > 1.05) c.position.x = -1.05;
  }
  for (const isle of viewIsles)
    isle.position.y = isle.userData.baseY + Math.sin(t * 0.7 + isle.userData.phase) * 0.045;
  if (starMat.opacity > 0.02)
    starMat.size = 0.032 + Math.sin(t * 2.4) * 0.007;

  // Drone: docked -> flying in circles -> returning -> docked again.
  // Propellers spin up and down smoothly with the state.
  const propTarget = droneState === 'docked' ? 2 : 55;
  propSpeed += (propTarget - propSpeed) * (1 - Math.pow(0.08, dt));
  for (const p of propellers) p.rotation.y += dt * propSpeed;
  if (droneState === 'flying') {
    droneAngle += dt * 0.55;
    const target = new THREE.Vector3(
      Math.cos(droneAngle) * 2.3,
      2.7 + Math.sin(t * 1.7) * 0.28,
      Math.sin(droneAngle) * 1.7 - 0.4
    );
    drone.position.lerp(target, 1 - Math.pow(0.05, dt));
    drone.rotation.y = -droneAngle;
    drone.rotation.z = Math.sin(t * 2.1) * 0.08;
  } else if (droneState === 'returning') {
    returnT += dt / returnDuration;
    const u = Math.min(1, returnT);
    const ease = u * u * (3 - 2 * u); // smoothstep: gentle start and landing
    drone.position.lerpVectors(returnFrom, droneHome, ease);
    drone.position.y += Math.sin(u * Math.PI) * 0.55; // arc up, then settle down
    drone.rotation.y += (0 - drone.rotation.y) * (1 - Math.pow(0.03, dt));
    drone.rotation.z *= Math.pow(0.05, dt);
    if (u >= 1) {
      droneState = 'docked';
      drone.position.copy(droneHome);
      drone.rotation.set(0, 0, 0);
      showCaption('Docked. The drone settles on the workbench, propellers sighing to a stop.', 3800);
    }
  } else {
    drone.position.copy(droneHome);
    drone.position.y += Math.sin(t * 1.4) * 0.012; // idle breathing
    drone.rotation.set(0, Math.sin(t * 0.6) * 0.08, 0);
  }

  // Mira idle: breathing bob, gentle head turns, arms sway
  mechanic.position.y = Math.sin(t * 1.6) * 0.02;
  mechanic.rotation.y = 0.5 + Math.sin(t * 0.4) * 0.07;
  mechanicHead.rotation.y = Math.sin(t * 0.55) * 0.34;
  mechanicHead.rotation.z = Math.sin(t * 0.8) * 0.045;
  armL.rotation.x = Math.sin(t * 1.6) * 0.1;
  armR.rotation.x = Math.sin(t * 1.6 + Math.PI) * 0.1;
  armL.rotation.z = 0.06 + Math.sin(t * 0.9) * 0.04;
  armR.rotation.z = -0.06 - Math.sin(t * 0.9 + 1) * 0.04;

  // Hologram rises and rotates
  if (stations.map.active && holoLevel < 1) holoLevel = Math.min(1, holoLevel + dt * 0.55);
  if (hologram.visible) {
    holoMat.opacity = 0.85 * holoLevel;
    hologram.position.y = 1.3 + holoLevel * 0.4 + Math.sin(t * 1.3) * 0.03;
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

showCaption('One small room above the clouds. Click the workbench, the window, the map table, and Mira.', 6000);
