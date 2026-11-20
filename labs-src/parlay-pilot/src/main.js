import './style.css';
import * as THREE from 'three';
import { CFG, THEMES } from './config.js';
import { Plane, Sky, Ground, Particles, makeBoost, makeCard } from './models.js';
import { Hud } from './hud.js';

const hud = new Hud();
const gameEl = document.getElementById('game');
const worldEl = document.getElementById('world');

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
// map v from [vmin, vmax] into [tmin, tmax], clamped
function normalize(v, vmin, vmax, tmin, tmax) {
  const t = (clamp(v, vmin, vmax) - vmin) / (vmax - vmin);
  return tmin + t * (tmax - tmin);
}

// ---------------------------------------------------------------- scene

let W = window.innerWidth;
let H = window.innerHeight;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xf7d9aa, 100, 950);

const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 10000);
camera.position.set(0, CFG.planeBaseY, 200);

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // matches the colour setting in config.js
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
worldEl.appendChild(renderer.domElement);

window.addEventListener('resize', () => {
  W = window.innerWidth;
  H = window.innerHeight;
  renderer.setSize(W, H);
  camera.aspect = W / H;
  camera.updateProjectionMatrix();
});

// lights (intensities are "old Three.js value x PI" so the mood matches the classic look)
const hemiLight = new THREE.HemisphereLight(0xaaaaaa, 0x000000, 0.9 * Math.PI);
const ambientBase = 0.5 * Math.PI;
const ambientLight = new THREE.AmbientLight(0xdc8874, ambientBase);
const sun = new THREE.DirectionalLight(0xffffff, 0.9 * Math.PI);
sun.position.set(150, 350, 350);
sun.castShadow = true;
sun.shadow.camera.left = -400;
sun.shadow.camera.right = 400;
sun.shadow.camera.top = 400;
sun.shadow.camera.bottom = -400;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 1000;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0008;
scene.add(hemiLight, sun, ambientLight);

// world objects
const ground = new Ground();
ground.mesh.position.y = -CFG.groundRadius;
scene.add(ground.mesh);

const sky = new Sky();
sky.mesh.position.y = -CFG.groundRadius;
scene.add(sky.mesh);

const plane = new Plane();
plane.mesh.scale.setScalar(0.25);
plane.mesh.position.set(CFG.planeMinX, CFG.planeBaseY, 0);
scene.add(plane.mesh);

const holder = new THREE.Group(); // boosts and cards live in here
scene.add(holder);
const particles = new Particles(scene);

// ---------------------------------------------------------------- themes (one sport per matchday)

const themes = THEMES.map((t) => ({
  name: t.name,
  skyTop: new THREE.Color(t.skyTop),
  skyBottom: new THREE.Color(t.skyBottom),
  groundA: new THREE.Color(t.groundA),
  groundB: new THREE.Color(t.groundB),
  wide: t.stripe === 'wide' ? 1 : 0,
  waves: t.waves,
}));

// the colours currently on screen; they ease towards the active theme
const look = {
  skyTop: new THREE.Color(),
  skyBottom: new THREE.Color(),
  groundA: new THREE.Color(),
  groundB: new THREE.Color(),
  wide: 1,
  waves: 0.3,
};
let themeIndex = 0;
let themeBlendMs = 0;

function paintLook() {
  scene.fog.color.copy(look.skyBottom);
  gameEl.style.setProperty('--sky-top', '#' + look.skyTop.getHexString());
  gameEl.style.setProperty('--sky-bottom', '#' + look.skyBottom.getHexString());
  ground.setColors(look.groundA, look.groundB, look.wide);
}

function setTheme(index, instant = false) {
  themeIndex = index;
  const t = themes[index];
  if (instant) {
    look.skyTop.copy(t.skyTop);
    look.skyBottom.copy(t.skyBottom);
    look.groundA.copy(t.groundA);
    look.groundB.copy(t.groundB);
    look.wide = t.wide;
    look.waves = t.waves;
    themeBlendMs = 0;
    paintLook();
  } else {
    themeBlendMs = 4000;
  }
}

function updateTheme(dt) {
  if (themeBlendMs <= 0) return;
  themeBlendMs -= dt;
  const t = themes[themeIndex];
  const k = 1 - Math.exp(-dt * 0.0035);
  look.skyTop.lerp(t.skyTop, k);
  look.skyBottom.lerp(t.skyBottom, k);
  look.groundA.lerp(t.groundA, k);
  look.groundB.lerp(t.groundB, k);
  look.wide = lerp(look.wide, t.wide, k);
  look.waves = lerp(look.waves, t.waves, k);
  paintLook();
}

// ---------------------------------------------------------------- input

const pointer = { x: 0, y: 0 }; // each from -1 to 1
const keys = new Set();

window.addEventListener('pointermove', (e) => {
  pointer.x = -1 + (e.clientX / W) * 2;
  pointer.y = 1 - (e.clientY / H) * 2;
});
window.addEventListener('pointerdown', (e) => {
  pointer.x = -1 + (e.clientX / W) * 2;
  pointer.y = 1 - (e.clientY / H) * 2;
  activate();
});
const MOVE_KEYS = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'];
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (MOVE_KEYS.includes(k)) {
    keys.add(k);
    e.preventDefault();
  } else if (k === ' ' || k === 'enter') {
    activate();
    e.preventDefault();
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

function applyKeyboard(dt) {
  if (!keys.size) return;
  const dx = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
  const dy = (keys.has('arrowup') || keys.has('w') ? 1 : 0) - (keys.has('arrowdown') || keys.has('s') ? 1 : 0);
  pointer.x = clamp(pointer.x + dx * dt * 0.0025, -1, 1);
  pointer.y = clamp(pointer.y + dy * dt * 0.0025, -1, 1);
}

// ---------------------------------------------------------------- game state

let game;
let elapsed = 0; // total ms, used for gentle animations
let best = 0;
try {
  best = Number(localStorage.getItem('parlayPilotBest')) || 0;
} catch (e) {
  /* storage can be unavailable; the game still works */
}

const pools = {}; // keyed by kind + sport, e.g. 'boost:tennis'
const boosts = [];
const cards = [];

function take(kind, variant = 'default') {
  const key = kind + ':' + variant;
  const pool = pools[key] || (pools[key] = []);
  const o = pool.pop() || { kind, key, mesh: kind === 'boost' ? makeBoost(variant) : makeCard(kind), angle: 0, dist: 0 };
  holder.add(o.mesh);
  return o;
}
function release(o) {
  holder.remove(o.mesh);
  pools[o.key].push(o);
}
// objects travel along a circle around the ground's centre
function place(o) {
  o.mesh.position.set(Math.cos(o.angle) * o.dist, -CFG.groundRadius + Math.sin(o.angle) * o.dist, 0);
}
function lane() {
  return CFG.groundRadius + CFG.planeBaseY + (Math.random() * 2 - 1) * (CFG.planeAmpY - 20);
}

function newGame(status) {
  boosts.splice(0).forEach(release);
  cards.splice(0).forEach(release);
  particles.clear();
  game = {
    status, // 'ready' | 'playing' | 'falling' | 'over'
    speed: 0,
    baseSpeed: CFG.baseSpeed,
    planeSpeed: CFG.planeMinSpeed,
    distance: 0,
    energy: CFG.startBankroll,
    level: 1,
    announcedLevel: 1,
    boosts: 0,
    boostAcc: CFG.boostEvery * 0.7, // first boosts come quickly
    cardAcc: CFG.cardEvery * 0.4,
    fallSpeed: 0.001,
    knock: { x: 0, y: 0 },
    levelLength: CFG.distancePerLevel,
  };
  plane.mesh.rotation.set(0, 0, 0);
  plane.mesh.position.y = CFG.planeBaseY;
}

function activate() {
  if (game.status === 'ready') {
    game.status = 'playing';
    hud.hideStart();
    hud.toast('Matchday 1', themes[themeIndex].name);
  } else if (game.status === 'over') {
    hud.hideOver();
    newGame('playing');
    setTheme(0);
    hud.toast('Matchday 1', themes[0].name);
  }
}

// ---------------------------------------------------------------- spawning

function spawnBoosts() {
  const n = 1 + Math.floor(Math.random() * 10);
  const d = lane();
  const wobble = 10 + Math.round(Math.random() * 10);
  const theme = THEMES[themeIndex];
  for (let i = 0; i < n; i++) {
    const o = take('boost', theme.pickup);
    o.color = theme.pickupColor;
    o.angle = CFG.spawnAngle - i * 0.02;
    o.dist = d + Math.cos(i * 0.5) * wobble;
    place(o);
    boosts.push(o);
  }
}

function spawnCards() {
  const n = Math.min(game.level, CFG.maxCardsPerWave);
  const redChance = Math.min(0.25 + 0.05 * game.level, 0.6);
  for (let i = 0; i < n; i++) {
    const o = take(Math.random() < redChance ? 'red' : 'yellow');
    o.angle = CFG.spawnAngle - i * 0.1;
    o.dist = lane();
    o.phase = Math.random() * 6.28;
    place(o);
    cards.push(o);
  }
}

// ---------------------------------------------------------------- per-frame updates

function updatePlane(dt) {
  const g = game;
  const p = plane.mesh.position;

  g.planeSpeed = normalize(pointer.x, -0.5, 0.5, CFG.planeMinSpeed, CFG.planeMaxSpeed);
  let targetY = normalize(pointer.y, -0.75, 0.75, CFG.planeBaseY - CFG.planeAmpY, CFG.planeBaseY + CFG.planeAmpY);
  let targetX = normalize(pointer.x, -1, 1, CFG.planeMinX, CFG.planeMaxX);

  // knock-back from card hits fades away on its own
  const fade = Math.exp(-dt * 0.004);
  g.knock.x *= fade;
  g.knock.y *= fade;
  targetX += g.knock.x;
  targetY = clamp(targetY + g.knock.y, 12, 260);

  const ease = Math.min(1, dt * CFG.planeMoveSensitivity);
  p.y += (targetY - p.y) * ease;
  p.x += (targetX - p.x) * ease;
  plane.mesh.rotation.z = (targetY - p.y) * dt * CFG.planeTiltZ;
  plane.mesh.rotation.x = (p.y - targetY) * dt * CFG.planeTiltX;

  // camera: follow the plane's height, widen the view when flying fast
  const t = (g.planeSpeed - CFG.planeMinSpeed) / (CFG.planeMaxSpeed - CFG.planeMinSpeed);
  camera.fov += (lerp(CFG.fovSlow, CFG.fovFast, t) - camera.fov) * Math.min(1, dt * 0.005);
  camera.updateProjectionMatrix();
  camera.position.y += (p.y - camera.position.y) * Math.min(1, dt * CFG.cameraSensitivity);
}

function updateRun(dt) {
  const g = game;

  // speed ramps up each matchday
  g.level = 1 + Math.floor(g.distance / CFG.distancePerLevel);
  const levelFrac = (g.distance % CFG.distancePerLevel) / CFG.distancePerLevel;
  const factor = Math.min(CFG.maxSpeedFactor, 1 + CFG.speedPerLevel * (g.level - 1) + 0.08 * levelFrac);
  g.baseSpeed += (CFG.baseSpeed * factor - g.baseSpeed) * Math.min(1, dt * 0.02);
  g.speed = g.baseSpeed * g.planeSpeed;

  const step = g.speed * dt * CFG.distanceRatio;
  g.distance += step;
  g.boostAcc += step;
  g.cardAcc += step;
  while (g.boostAcc >= CFG.boostEvery) {
    g.boostAcc -= CFG.boostEvery;
    spawnBoosts();
  }
  while (g.cardAcc >= CFG.cardEvery) {
    g.cardAcc -= CFG.cardEvery;
    spawnCards();
  }

  if (g.level > g.announcedLevel) {
    g.announcedLevel = g.level;
    const idx = (g.level - 1) % themes.length;
    setTheme(idx);
    hud.toast(`Matchday ${g.level}`, themes[idx].name);
  }

  g.energy = Math.max(0, g.energy - g.speed * dt * CFG.drainRatio);
  if (g.energy < 1) g.status = 'falling';
}

function updateObjects(dt, collide) {
  const g = game;
  const pp = plane.mesh.position;

  for (let i = boosts.length - 1; i >= 0; i--) {
    const o = boosts[i];
    o.angle += g.speed * dt * CFG.boostSpeed;
    place(o);
    o.mesh.rotation.y += dt * 0.005;
    const dx = pp.x - o.mesh.position.x;
    const dy = pp.y - o.mesh.position.y;
    if (collide && Math.hypot(dx, dy) < CFG.boostHit) {
      particles.burst(o.mesh.position.clone(), 5, o.color, 0.8);
      g.energy = Math.min(100, g.energy + CFG.boostValue);
      g.boosts++;
      boosts.splice(i, 1);
      release(o);
    } else if (o.angle > CFG.despawnAngle) {
      boosts.splice(i, 1);
      release(o);
    }
  }

  for (let i = cards.length - 1; i >= 0; i--) {
    const o = cards[i];
    o.angle += g.speed * dt * CFG.cardSpeed;
    place(o);
    o.mesh.rotation.y = Math.sin(elapsed * 0.003 + o.phase) * 0.8;
    o.mesh.rotation.z = Math.sin(elapsed * 0.002 + o.phase * 2) * 0.35;
    const dx = pp.x - o.mesh.position.x;
    const dy = pp.y - o.mesh.position.y;
    const d = Math.hypot(dx, dy);
    if (collide && d < CFG.cardHit) {
      const red = o.kind === 'red';
      particles.burst(o.mesh.position.clone(), red ? 18 : 12, red ? 0xe63946 : 0xf6d743, 3);
      g.energy = Math.max(0, g.energy - (red ? CFG.redDamage : CFG.yellowDamage));
      g.knock.x += (dx / (d || 1)) * CFG.hitKnock;
      g.knock.y += (dy / (d || 1)) * CFG.hitKnock;
      ambientLight.intensity = 2 * Math.PI; // brief screen flash
      hud.flashBankroll();
      cards.splice(i, 1);
      release(o);
      if (g.energy < 1) g.status = 'falling';
    } else if (o.angle > CFG.despawnAngle) {
      cards.splice(i, 1);
      release(o);
    }
  }
}

function updateFall(dt) {
  const g = game;
  g.speed *= Math.pow(0.99, dt / 16.7);
  plane.mesh.rotation.z += (-Math.PI / 2 - plane.mesh.rotation.z) * Math.min(1, 0.0002 * dt * 16);
  plane.mesh.rotation.x += 0.0003 * dt;
  g.fallSpeed *= Math.pow(1.05, dt / 16.7);
  plane.mesh.position.y -= g.fallSpeed * dt;
  if (plane.mesh.position.y < -200) {
    g.status = 'over';
    const isNewBest = Math.floor(g.distance) > best;
    if (isNewBest) {
      best = Math.floor(g.distance);
      try {
        localStorage.setItem('parlayPilotBest', String(best));
      } catch (e) {
        /* ignore */
      }
    }
    hud.showOver({ distance: g.distance, boosts: g.boosts, level: g.level, best, isNewBest });
  }
}

function update(dt) {
  elapsed += dt;
  applyKeyboard(dt);
  const g = game;

  if (g.status === 'ready') {
    // idle: the world drifts along and the plane already follows the pointer
    g.baseSpeed = CFG.baseSpeed;
    updatePlane(dt);
    g.speed = g.baseSpeed * g.planeSpeed * 0.8;
  } else if (g.status === 'playing') {
    updatePlane(dt);
    updateRun(dt);
  } else if (g.status === 'falling') {
    updateFall(dt);
  }

  updateObjects(dt, g.status === 'playing');
  particles.update(dt);
  updateTheme(dt);

  plane.propeller.rotation.x += 0.2 + g.planeSpeed * dt * 0.005;
  plane.pilot.update(g.speed, dt);
  ground.mesh.rotation.z += g.speed * dt;
  if (ground.mesh.rotation.z > Math.PI * 2) ground.mesh.rotation.z -= Math.PI * 2;
  ground.update(dt, look.waves);
  sky.update(g.speed, dt);

  ambientLight.intensity += (ambientBase - ambientLight.intensity) * Math.min(1, dt * 0.005);
  hud.update(g);
}

// ---------------------------------------------------------------- go

let lastTime = performance.now();
function frame(now) {
  const dt = clamp(now - lastTime, 0, 50); // never take a giant step (e.g. after switching tabs)
  lastTime = now;
  update(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

newGame('ready');
setTheme(0, true);
hud.showStart(best);
requestAnimationFrame(frame);

// tiny hook so automated checks can inspect / drive the game
window.__parlay = {
  state: () => game,
  setPointer: (x, y) => Object.assign(pointer, { x, y }),
  start: activate,
  setTheme: (i) => setTheme(i, true),
  jump: (distance) => { game.distance = distance; },
  boostAt: (dx, dy) => {
    const o = take('boost', THEMES[themeIndex].pickup);
    o.color = THEMES[themeIndex].pickupColor;
    const x = plane.mesh.position.x + dx;
    const y = plane.mesh.position.y + dy;
    o.angle = Math.atan2(y + CFG.groundRadius, x);
    o.dist = Math.hypot(x, y + CFG.groundRadius);
    place(o);
    boosts.push(o);
  },
  forceCard: (kind) => {
    const o = take(kind);
    const pp = plane.mesh.position;
    o.angle = Math.atan2(pp.y + CFG.groundRadius, pp.x);
    o.dist = Math.hypot(pp.x, pp.y + CFG.groundRadius);
    o.phase = 0;
    place(o);
    cards.push(o);
  },
};
