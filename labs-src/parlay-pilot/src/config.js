import * as THREE from 'three';

// Keep colours exactly as written (hex in, same hex out), like classic Three.js.
// This must run before any colour or material is created, so it lives here.
THREE.ColorManagement.enabled = false;

export const PALETTE = {
  red: 0xf25346,
  white: 0xd8d0d1,
  brown: 0x59332e,
  brownDark: 0x23190f,
  pink: 0xf5986e,
  gold: 0xf7c948,
  goldDark: 0xb8860b,
  yellowCard: 0xf6d743,
  redCard: 0xe63946,
  ambient: 0xdc8874,
};

// All the numbers you might want to tune live here.
export const CFG = {
  // world
  groundRadius: 600,
  groundLength: 800,
  radialSegments: 40,
  heightSegments: 10,
  waveMinAmp: 5,
  waveMaxAmp: 20,
  waveMinSpeed: 0.001,
  waveMaxSpeed: 0.003,

  // plane
  planeBaseY: 100,
  planeAmpY: 80,
  planeMinX: -80,
  planeMaxX: -40,
  planeMoveSensitivity: 0.005,
  planeTiltZ: 0.0008,
  planeTiltX: 0.0004,
  planeMinSpeed: 1.2,
  planeMaxSpeed: 1.6,

  // camera
  cameraSensitivity: 0.002,
  fovSlow: 42,
  fovFast: 64,

  // speed / progress
  baseSpeed: 0.00035,
  speedPerLevel: 0.12, // +12% per matchday
  maxSpeedFactor: 2.2,
  distanceRatio: 50,
  distancePerLevel: 1000,

  // bankroll (energy)
  startBankroll: 100,
  drainRatio: 3,
  boostValue: 3,
  yellowDamage: 6,
  redDamage: 14,
  hitKnock: 38,

  // spawning (in distance units)
  boostEvery: 100,
  cardEvery: 50,
  maxCardsPerWave: 6,
  spawnAngle: 1.0,
  despawnAngle: 2.1,
  boostSpeed: 0.5,
  cardSpeed: 0.6,
  boostHit: 15,
  cardHit: 13,
};

// Each matchday switches sport. Colours are hex; "stripe" is how wide the ground bands are.
// "pickup" is the collectable for that sport (football, basketball, tyre, puck, tennis ball).
export const THEMES = [
  { name: 'Football', pickup: 'football', pickupColor: 0xf4f4f4,   skyTop: 0xe4e0ba, skyBottom: 0xf7d9aa, groundA: 0x2b7d37, groundB: 0x3f9b4a, stripe: 'wide', waves: 0.30 },
  { name: 'Basketball', pickup: 'basketball', pickupColor: 0xe8833a, skyTop: 0x5a3a6e, skyBottom: 0xf19a6b, groundA: 0xb9692f, groundB: 0xa05a28, stripe: 'fine', waves: 0.12 },
  { name: 'Grand Prix', pickup: 'tyre', pickupColor: 0xe63946, skyTop: 0x8fc9ea, skyBottom: 0xe6f3fa, groundA: 0x40434d, groundB: 0x5a5e6b, stripe: 'wide', waves: 0.12 },
  { name: 'Ice Hockey', pickup: 'puck', pickupColor: 0x2b2f36, skyTop: 0x6c8fb8, skyBottom: 0xdbe9f5, groundA: 0x9fcfe3, groundB: 0x82bcd6, stripe: 'fine', waves: 0.10 },
  { name: 'Tennis', pickup: 'tennis', pickupColor: 0xd7e84a,     skyTop: 0x6fb7e9, skyBottom: 0xfbe7c6, groundA: 0xb9552f, groundB: 0xa84b29, stripe: 'wide', waves: 0.25 },
];
