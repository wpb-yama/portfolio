import * as THREE from 'three';
import { PALETTE as P, CFG } from './config.js';

// ---------- small helpers ----------

const phong = (color, extra = {}) =>
  new THREE.MeshPhongMaterial({ color, flatShading: true, ...extra });
const lambert = (color) => new THREE.MeshLambertMaterial({ color });

function add(parent, geometry, material, x = 0, y = 0, z = 0, shadows = true) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  if (shadows) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  }
  parent.add(mesh);
  return mesh;
}

// Move a geometry's vertices with a function (x, y, z) => [x, y, z].
function reshape(geometry, fn) {
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = fn(pos.getX(i), pos.getY(i), pos.getZ(i));
    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
}

const fract = (v) => v - Math.floor(v);
const round2 = (v) => Math.round(v * 100) / 100 + 0; // "+ 0" turns -0 into 0
// Same input -> same pseudo-random number. Lets vertices that sit on the same spot move together.
const hash = (x, y, z, seed) =>
  fract(Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed * 4.1414) * 43758.5453);

// ---------- pilot ----------

export class Pilot {
  constructor() {
    this.mesh = new THREE.Group();
    this.hairPhase = 0;

    const skin = lambert(P.pink);
    const brown = lambert(P.brown);

    add(this.mesh, new THREE.BoxGeometry(15, 15, 15), phong(P.brown), 2, -12, 0, false); // body
    add(this.mesh, new THREE.BoxGeometry(10, 10, 10), skin, 0, 0, 0, false); // face

    // hair: a grid of little cubes on top that flutter, plus side and back pieces
    const hairs = new THREE.Group();
    hairs.position.set(-5, 5, 0);
    const hairGeom = new THREE.BoxGeometry(4, 4, 4);
    hairGeom.translate(0, 2, 0); // pivot at the base so scaling looks natural
    this.hairTop = new THREE.Group();
    for (let i = 0; i < 12; i++) {
      const h = new THREE.Mesh(hairGeom, brown);
      h.position.set(-4 + Math.floor(i / 3) * 4, 0, -4 + (i % 3) * 4);
      this.hairTop.add(h);
    }
    hairs.add(this.hairTop);

    const sideGeom = new THREE.BoxGeometry(12, 4, 2);
    sideGeom.translate(-6, 0, 0);
    add(hairs, sideGeom, brown, 8, -2, 6, false);
    add(hairs, sideGeom, brown, 8, -2, -6, false);
    add(hairs, new THREE.BoxGeometry(2, 8, 10), brown, -1, -4, 0, false);
    this.mesh.add(hairs);

    // glasses + ears
    add(this.mesh, new THREE.BoxGeometry(5, 5, 5), brown, 6, 0, 3, false);
    add(this.mesh, new THREE.BoxGeometry(5, 5, 5), brown, 6, 0, -3, false);
    add(this.mesh, new THREE.BoxGeometry(11, 1, 11), brown, 0, 0, 0, false);
    add(this.mesh, new THREE.BoxGeometry(2, 3, 2), skin, 0, 0, 6, false);
    add(this.mesh, new THREE.BoxGeometry(2, 3, 2), skin, 0, 0, -6, false);
  }

  update(speed, dt) {
    const hairs = this.hairTop.children;
    for (let i = 0; i < hairs.length; i++) {
      hairs[i].scale.y = 0.75 + Math.cos(this.hairPhase + i / 3) * 0.25;
    }
    this.hairPhase += speed * dt * 40;
  }
}

// ---------- plane ----------

export class Plane {
  constructor() {
    this.mesh = new THREE.Group();
    const red = phong(P.red);
    const white = phong(P.white);
    const brown = phong(P.brown);
    const dark = phong(P.brownDark);

    // cabin: a box whose back end is squeezed into a narrower tail
    const cabin = new THREE.BoxGeometry(80, 50, 50);
    reshape(cabin, (x, y, z) =>
      x < 0 ? [x, y > 0 ? y - 10 : y + 30, z > 0 ? z - 20 : z + 20] : [x, y, z]
    );
    add(this.mesh, cabin, red);
    add(this.mesh, new THREE.BoxGeometry(20, 50, 50), white, 50, 0, 0); // engine
    add(this.mesh, new THREE.BoxGeometry(15, 20, 5), red, -40, 20, 0); // tail fin
    add(this.mesh, new THREE.BoxGeometry(30, 5, 120), red, 0, 15, 0); // wing
    add(
      this.mesh,
      new THREE.BoxGeometry(3, 15, 20),
      new THREE.MeshPhongMaterial({ color: P.white, transparent: true, opacity: 0.3, flatShading: true }),
      5, 27, 0
    ); // windshield

    // propeller: a tapered hub with two crossed blades
    const hub = new THREE.BoxGeometry(20, 10, 10);
    reshape(hub, (x, y, z) => (x < 0 ? [x, 0, 0] : [x, y, z]));
    this.propeller = add(this.mesh, hub, brown, 60, 0, 0);
    const bladeGeom = new THREE.BoxGeometry(1, 80, 10);
    add(this.propeller, bladeGeom, dark, 8, 0, 0);
    add(this.propeller, bladeGeom, dark, 8, 0, 0).rotation.x = Math.PI / 2;

    // landing gear
    for (const side of [1, -1]) {
      add(this.mesh, new THREE.BoxGeometry(30, 15, 10), red, 25, -20, 25 * side);
      const tire = add(this.mesh, new THREE.BoxGeometry(24, 24, 4), dark, 25, -28, 25 * side);
      add(tire, new THREE.BoxGeometry(10, 10, 6), brown, 0, 0, 0, false);
    }
    const tailTire = add(this.mesh, new THREE.BoxGeometry(24, 24, 4), dark, -35, -5, 0);
    tailTire.scale.set(0.5, 0.5, 0.5);
    const strutGeom = new THREE.BoxGeometry(4, 20, 4);
    strutGeom.translate(0, 10, 0);
    add(this.mesh, strutGeom, red, -35, -5, 0).rotation.z = -0.3;

    this.pilot = new Pilot();
    this.pilot.mesh.position.set(-10, 27, 0);
    this.mesh.add(this.pilot.mesh);
  }
}

// ---------- sky ----------

const CLOUD_GEOM = new THREE.BoxGeometry(20, 20, 20);
let cloudMat = null;

class Cloud {
  constructor() {
    cloudMat = cloudMat || new THREE.MeshPhongMaterial({ color: P.white });
    this.mesh = new THREE.Group();
    const blocks = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < blocks; i++) {
      const m = new THREE.Mesh(CLOUD_GEOM, cloudMat);
      m.position.set(i * 15, Math.random() * 10, Math.random() * 10);
      m.rotation.z = Math.random() * Math.PI * 2;
      m.rotation.y = Math.random() * Math.PI * 2;
      m.scale.setScalar(0.1 + Math.random() * 0.9);
      this.mesh.add(m);
    }
  }
  drift(dt) {
    const k = dt / 16.7;
    this.mesh.children.forEach((m, i) => {
      m.rotation.z += Math.random() * 0.005 * (i + 1) * k;
      m.rotation.y += Math.random() * 0.002 * (i + 1) * k;
    });
  }
}

export class Sky {
  constructor() {
    this.mesh = new THREE.Group();
    this.clouds = [];
    const count = 20;
    for (let i = 0; i < count; i++) {
      const c = new Cloud();
      const a = ((Math.PI * 2) / count) * i;
      const h = CFG.groundRadius + 150 + Math.random() * 200;
      c.mesh.position.set(Math.cos(a) * h, Math.sin(a) * h, -300 - Math.random() * 500);
      c.mesh.rotation.z = a + Math.PI / 2;
      c.mesh.scale.setScalar(1 + Math.random() * 2);
      this.clouds.push(c);
      this.mesh.add(c.mesh);
    }
  }
  update(speed, dt) {
    this.clouds.forEach((c) => c.drift(dt));
    this.mesh.rotation.z += speed * dt;
  }
}

// ---------- ground (the giant rolling cylinder: pitch, court, track...) ----------

export class Ground {
  constructor() {
    const R = CFG.groundRadius;
    const radial = CFG.radialSegments;
    const geom = new THREE.CylinderGeometry(R, R, CFG.groundLength, radial, CFG.heightSegments, true).toNonIndexed();
    geom.rotateX(-Math.PI / 2); // lay it on its side so it rolls towards us
    geom.deleteAttribute('uv');
    geom.deleteAttribute('normal');

    const pos = geom.attributes.position;
    const n = pos.count;
    this.base = Float32Array.from(pos.array);
    this.ang = new Float32Array(n);
    this.amp = new Float32Array(n);
    this.speed = new Float32Array(n);
    this.stripeFine = new Float32Array(n);
    this.stripeWide = new Float32Array(n);

    // per-vertex wave settings (vertices on the same spot share them, so there are no tears)
    for (let i = 0; i < n; i++) {
      const x = round2(this.base[i * 3]);
      const y = round2(this.base[i * 3 + 1]);
      const z = round2(this.base[i * 3 + 2]);
      this.ang[i] = hash(x, y, z, 1) * Math.PI * 2;
      this.amp[i] = CFG.waveMinAmp + hash(x, y, z, 2) * (CFG.waveMaxAmp - CFG.waveMinAmp);
      this.speed[i] = CFG.waveMinSpeed + hash(x, y, z, 3) * (CFG.waveMaxSpeed - CFG.waveMinSpeed);
    }

    // work out which stripe each triangle belongs to (colours are applied per triangle)
    const step = (Math.PI * 2) / radial;
    for (let t = 0; t < n; t += 3) {
      let cx = 0;
      let cy = 0;
      for (let k = 0; k < 3; k++) {
        cx += this.base[(t + k) * 3];
        cy += this.base[(t + k) * 3 + 1];
      }
      const theta = (Math.atan2(cx, cy) + Math.PI * 2) % (Math.PI * 2);
      const seg = Math.floor(theta / step);
      for (let k = 0; k < 3; k++) {
        this.stripeFine[t + k] = seg % 2;
        this.stripeWide[t + k] = Math.floor(seg / 2) % 2;
      }
    }

    geom.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    this.mesh = new THREE.Mesh(geom, new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true }));
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
  }

  // colA / colB are the two stripe colours; wide is 0 (thin stripes) .. 1 (wide stripes)
  setColors(colA, colB, wide) {
    const arr = this.mesh.geometry.attributes.color.array;
    for (let i = 0; i < this.ang.length; i++) {
      const s = this.stripeFine[i] * (1 - wide) + this.stripeWide[i] * wide;
      arr[i * 3] = colA.r + (colB.r - colA.r) * s;
      arr[i * 3 + 1] = colA.g + (colB.g - colA.g) * s;
      arr[i * 3 + 2] = colA.b + (colB.b - colA.b) * s;
    }
    this.mesh.geometry.attributes.color.needsUpdate = true;
  }

  // Each vertex travels in a small circle around where it started, which makes the surface roll.
  update(dt, waveScale) {
    const pos = this.mesh.geometry.attributes.position;
    const arr = pos.array;
    for (let i = 0; i < this.ang.length; i++) {
      this.ang[i] += this.speed[i] * dt;
      const x = this.base[i * 3];
      const y = this.base[i * 3 + 1];
      const r = Math.hypot(x, y);
      const dx = x / r;
      const dy = y / r;
      const up = Math.sin(this.ang[i]) * this.amp[i] * waveScale;
      const side = Math.cos(this.ang[i]) * this.amp[i] * waveScale * 0.5;
      arr[i * 3] = x + dx * up - dy * side;
      arr[i * 3 + 1] = y + dy * up + dx * side;
    }
    pos.needsUpdate = true;
  }
}

// ---------- pickups and obstacles ----------

const CARD_GEOM = new THREE.BoxGeometry(10, 14, 1.6);

let cardMats = null;

// ---- the collectable for each sport (all built from simple low-poly shapes) ----

const SPORT_PICKUPS = {
  // white ball with 12 dark patches, placed where a 12-cornered solid has its corners
  football(g) {
    add(g, new THREE.SphereGeometry(6.5, 10, 8), phong(0xf4f4f4, { shininess: 20 }));
    const patchGeom = new THREE.CircleGeometry(2.7, 5);
    const patchMat = phong(0x1f2229, { side: THREE.DoubleSide });
    const corners = new THREE.IcosahedronGeometry(1, 0).attributes.position;
    const seen = new Set();
    for (let i = 0; i < corners.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(corners, i);
      const key = v.toArray().map((n) => n.toFixed(3)).join();
      if (seen.has(key)) continue;
      seen.add(key);
      v.normalize();
      const patch = new THREE.Mesh(patchGeom, patchMat);
      patch.position.copy(v).multiplyScalar(6.4);
      patch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v);
      g.add(patch);
    }
  },

  // orange ball with dark seams
  basketball(g) {
    add(g, new THREE.SphereGeometry(6.5, 10, 8), phong(0xe8833a, { shininess: 10 }));
    const seam = phong(0x2a1a10);
    const ringGeom = new THREE.TorusGeometry(6.4, 0.4, 4, 24);
    const a = new THREE.Mesh(ringGeom, seam);
    const b = new THREE.Mesh(ringGeom, seam);
    b.rotation.y = Math.PI / 2;
    const c = new THREE.Mesh(ringGeom, seam);
    c.rotation.x = Math.PI / 2;
    c.scale.setScalar(0.98);
    g.add(a, b, c);
  },

  // racing tyre with a silver hub
  tyre(g) {
    add(g, new THREE.TorusGeometry(5.2, 2.6, 8, 14), phong(0x2d2d33, { shininess: 5 }));
    const hubGeom = new THREE.CylinderGeometry(3.4, 3.4, 2.4, 8);
    hubGeom.rotateX(Math.PI / 2);
    add(g, hubGeom, phong(0xbcc3cc, { shininess: 60, specular: 0xffffff }), 0, 0, 0, false);
    add(g, new THREE.TorusGeometry(5.2, 0.5, 4, 14), phong(0xe63946), 0, 0, 2.4, false);
  },

  // ice hockey puck
  puck(g) {
    const body = new THREE.CylinderGeometry(6.5, 6.5, 3.4, 16);
    body.rotateX(Math.PI / 2);
    add(g, body, phong(0x23262d, { shininess: 30, specular: 0x888888 }));
    add(g, new THREE.TorusGeometry(4, 0.35, 4, 16), phong(0xe8edf2), 0, 0, 1.75, false);
  },

  // yellow-green ball with white seams (rings sit on the surface, not around it)
  tennis(g) {
    add(g, new THREE.SphereGeometry(5.8, 10, 8), phong(0xd7e84a, { shininess: 5 }));
    const seam = phong(0xf7f7f0);
    const ringGeom = new THREE.TorusGeometry(5.35, 0.4, 4, 20);
    for (const side of [1, -1]) {
      const pivot = new THREE.Group();
      pivot.rotation.set(0.6, 0, 0);
      const ring = new THREE.Mesh(ringGeom, seam);
      ring.position.z = 2.3 * side;
      pivot.add(ring);
      g.add(pivot);
    }
  },
};

export function makeBoost(sport = 'football') {
  const g = new THREE.Group();
  (SPORT_PICKUPS[sport] || SPORT_PICKUPS.football)(g);
  return g;
}

// Yellow / red card
export function makeCard(kind) {
  cardMats = cardMats || {
    yellow: phong(P.yellowCard, { shininess: 10 }),
    red: phong(P.redCard, { shininess: 10 }),
  };
  const m = new THREE.Mesh(CARD_GEOM, cardMats[kind]);
  m.castShadow = true;
  return m;
}

// ---------- particles (little bursts when you grab or hit something) ----------

export class Particles {
  constructor(parent) {
    this.group = new THREE.Group();
    parent.add(this.group);
    this.geom = new THREE.TetrahedronGeometry(3, 0);
    this.mats = new Map();
    this.pool = [];
    this.live = [];
  }

  material(color) {
    if (!this.mats.has(color)) this.mats.set(color, phong(color, { shininess: 0, specular: 0xffffff }));
    return this.mats.get(color);
  }

  burst(pos, count, color, scale) {
    for (let i = 0; i < count; i++) {
      const p = this.pool.pop() || { mesh: new THREE.Mesh(this.geom) };
      p.mesh.material = this.material(color);
      p.mesh.position.copy(pos);
      p.mesh.scale.setScalar(scale);
      p.start = pos.clone();
      p.target = new THREE.Vector3(
        pos.x + (Math.random() * 2 - 1) * 50,
        pos.y + (Math.random() * 2 - 1) * 50,
        0
      );
      p.t = -Math.random() * 100; // tiny random delay
      p.T = 600 + Math.random() * 200;
      p.scale = scale;
      p.spinX = Math.random() * 0.02;
      p.spinY = Math.random() * 0.02;
      this.group.add(p.mesh);
      this.live.push(p);
    }
  }

  update(dt) {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const p = this.live[i];
      p.t += dt;
      if (p.t < 0) continue;
      const k = Math.min(p.t / p.T, 1);
      const e = 1 - (1 - k) * (1 - k); // ease out
      p.mesh.position.x = p.start.x + (p.target.x - p.start.x) * e;
      p.mesh.position.y = p.start.y + (p.target.y - p.start.y) * e;
      p.mesh.scale.setScalar(p.scale * (1 - 0.9 * k));
      p.mesh.rotation.x += p.spinX * dt;
      p.mesh.rotation.y += p.spinY * dt;
      if (k >= 1) {
        this.group.remove(p.mesh);
        this.live.splice(i, 1);
        this.pool.push(p);
      }
    }
  }

  clear() {
    this.live.forEach((p) => {
      this.group.remove(p.mesh);
      this.pool.push(p);
    });
    this.live.length = 0;
  }
}
