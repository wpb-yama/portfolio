"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import MODELS from "@/data/brick-models.json";

type Model = (typeof MODELS)[number];
type Slug = "cola" | "fuji" | "duck";

const CFG: Record<Slug, { az0: number; sweep: number; el: number; tint: string; sway?: boolean; zoom: number }> = {
  cola: { az0: 3.35, sweep: 1.9, el: 0.3, tint: "#efdcd6", zoom: 1.12 },
  fuji: { az0: -0.5, sweep: 1.0, el: 0.3, tint: "#d9e5f5", sway: true, zoom: 1.3 },
  duck: { az0: -0.75, sweep: 2.2, el: 0.36, tint: "#f6edc4", zoom: 1.12 },
};
const STEP_SIZE = 4; // pieces per instruction step
const PLATE = 0.4; // plate height in stud units
const LEAD = 0.07, TAIL = 0.1; // share of the scroll held at empty / finished
const hash = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

const geoCache = new Map<string, THREE.BufferGeometry>();
function pieceGeo(w: number, d: number, h: number) {
  const key = `${w}x${d}x${h}`;
  const hit = geoCache.get(key);
  if (hit) return hit;
  const H = h * PLATE;
  const parts: THREE.BufferGeometry[] = [new RoundedBoxGeometry(w - 0.04, H - 0.012, d - 0.04, 2, 0.035)];
  for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) {
    const s = new THREE.CylinderGeometry(0.3, 0.3, 0.17, 18);
    s.translate(i - (w - 1) / 2, H / 2 + 0.07, j - (d - 1) / 2);
    parts.push(s);
  }
  const flat = parts.map((p) => (p.index ? p.toNonIndexed() : p));
  const g = mergeGeometries(flat)!;
  parts.forEach((p) => p.dispose());
  geoCache.set(key, g);
  return g;
}

function buildModel(m: Model) {
  const N = m.pieces.length, W = m.W, D = m.D;
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0, envMapIntensity: 0.85 });
  const cols = m.palette.map((p) => new THREE.Color(p.h));
  const byKey = new Map<string, number[]>();
  m.pieces.forEach((p, i) => { const k = `${p[0]}x${p[1]}x${p[2]}`; if (!byKey.has(k)) byKey.set(k, []); byKey.get(k)!.push(i); });
  const slot = new Int32Array(N), meshOf: THREE.InstancedMesh[] = new Array(N);
  for (const [k, idxs] of byKey) {
    const [w, d, h] = k.split("x").map(Number);
    const im = new THREE.InstancedMesh(pieceGeo(w, d, h), mat, idxs.length);
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
    idxs.forEach((pi, s) => { slot[pi] = s; meshOf[pi] = im; im.setColorAt(s, cols[m.pieces[pi][6]]); });
    im.instanceColor!.needsUpdate = true;
    group.add(im);
  }
  const base = new Float32Array(N * 3), out = new Float32Array(N * 2);
  m.pieces.forEach((p, i) => {
    const x = p[3] + p[0] / 2 - W / 2, z = p[4] + p[1] / 2 - D / 2, y = (p[5] + p[2] / 2) * PLATE;
    base[i * 3] = x; base[i * 3 + 1] = y; base[i * 3 + 2] = z;
    const len = Math.hypot(x, z) || 1;
    out[i * 2] = x / len; out[i * 2 + 1] = z / len;
  });
  const rowOf = new Int16Array(N);
  const rowKey = new Map(m.parts.map((r, i) => [`${r.kind} ${r.name.split(" ").slice(1).join("")}|${r.c}`, i]));
  m.pieces.forEach((p, i) => {
    const lo = Math.min(p[0], p[1]), hi = Math.max(p[0], p[1]);
    rowOf[i] = rowKey.get(`${p[2] === 3 ? "Brick" : "Plate"} ${lo}x${hi}|${p[6]}`) ?? 0;
  });
  const state = new Float32Array(N).fill(-1);
  const dummy = new THREE.Object3D();
  const heightStuds = m.H * PLATE;
  const win = Math.max(8, Math.round(N * 0.018));
  const drop = 5 + heightStuds * 0.12;

  function setBuilt(b: number) {
    const touched = new Set<THREE.InstancedMesh>();
    for (let i = 0; i < N; i++) {
      const l = Math.min(1, Math.max(0, (b - i) / win));
      if (l === state[i]) continue;
      state[i] = l;
      const k = (1 - l) * (1 - l) * (1 - l); // 1 -> 0 as the piece lands
      const r1 = hash(i), r2 = hash(i + 91);
      dummy.position.set(base[i * 3] + out[i * 2] * k * 1.6, base[i * 3 + 1] + k * (drop + r1 * 2.5), base[i * 3 + 2] + out[i * 2 + 1] * k * 1.6);
      dummy.rotation.set(0, k * (0.45 + r2 * 0.5) * (r1 > 0.5 ? 1 : -1), 0);
      dummy.scale.setScalar(l <= 0 ? 0 : Math.min(1, l * 6));
      dummy.updateMatrix();
      meshOf[i].setMatrixAt(slot[i], dummy.matrix);
      touched.add(meshOf[i]);
    }
    touched.forEach((im) => { im.instanceMatrix.needsUpdate = true; });
  }
  return { m, group, mat, N, W, D, rowOf, setBuilt, heightStuds, win, steps: Math.ceil(N / STEP_SIZE) };
}

export default function BrickBuilder({ slug, prompt, caption }: { slug: Slug; prompt: string; caption: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [view, setView] = useState({ step: 0, total: 0, done: false, pct: 0, now: "" , swatch: "transparent" });
  const [noGl, setNoGl] = useState(false);
  const model = MODELS.find((x) => x.slug === slug)!;
  const cfg = CFG[slug];
  const seekRef = useRef<(p: number) => void>(() => {});
  const playRef = useRef<() => void>(() => {});
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current, stage = stageRef.current, track = trackRef.current;
    if (!canvas || !stage || !track) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      setNoGl(true);
      return;
    }
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.NeutralToneMapping;
    const scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb8c4d6, 0.55));
    const light = new THREE.DirectionalLight(0xffffff, 2.1);
    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048);
    light.shadow.bias = -0.0004;
    light.shadow.normalBias = 0.03;
    scene.add(light, light.target);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.ShadowMaterial({ opacity: 0.2 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.005;
    ground.receiveShadow = true;
    scene.add(ground);

    const b = buildModel(model);
    b.setBuilt(0);
    scene.add(b.group);
    const camera = new THREE.PerspectiveCamera(30, 1, 1, 1200);
    let dist = 100;
    const r = Math.max(b.W, b.D, b.heightStuds) * 0.75 + 4;
    light.position.set(-0.55 * r * 3, r * 3, 0.75 * r * 3);
    light.target.position.set(0, b.heightStuds * 0.4, 0);
    const sc = light.shadow.camera;
    sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = 1; sc.far = r * 9;
    sc.updateProjectionMatrix();

    let vw = 1, vh = 1;
    const resize = () => {
      vw = stage.clientWidth; vh = stage.clientHeight;
      renderer.setSize(vw, vh, false);
      camera.aspect = vw / vh;
      camera.updateProjectionMatrix();
      const fov = THREE.MathUtils.degToRad(camera.fov);
      const wide = Math.max(b.W, b.D) * 1.15, tall = b.heightStuds * 1.12;
      const vExt = tall + 4 + b.D * 0.35, hExt = wide + 6;
      dist = Math.max(vExt / (2 * Math.tan(fov / 2)), hExt / (2 * Math.tan(fov / 2) * camera.aspect)) * cfg.zoom;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    // scroll -> target progress (0..1) inside this track
    let target = 0, smooth = 0, visible = false, last = performance.now(), idle = 0;
    // progress is driven by the play button (or the slider), not by page scroll
    let playing = false;
    const BUILD_SECONDS = 14;
    seekRef.current = (p: number) => {
      playing = false; setPlaying(false);
      target = Math.min(1, Math.max(0, p));
    };
    playRef.current = () => {
      if (playing) { playing = false; setPlaying(false); return; }
      if (target >= 0.999) { target = 0; smooth = 0; }
      playing = true; setPlaying(true);
    };

    // drag to turn
    let dragAz = 0, dragVel = 0, dragging = false, lastX = 0;
    const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; dragAz += dx * 0.006; dragVel = dx * 0.006; };
    const up = () => { dragging = false; };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { rootMargin: "200px" });
    io.observe(track);

    let raf = 0, lastCur = -1, lastPct = -1;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible) { last = now; return; }
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (playing) {
        target = Math.min(1, target + dt / BUILD_SECONDS);
        smooth = target;
        if (target >= 1) { playing = false; setPlaying(false); }
      }
      smooth += (target - smooth) * (reduce ? 1 : 1 - Math.exp(-dt * 9));
      if (Math.abs(target - smooth) < 0.0003) smooth = target;
      const bb = smooth * (b.N + b.win);
      b.setBuilt(bb);
      const cur = Math.max(0, Math.min(b.N, Math.floor(bb)));
      const pct = Math.round(smooth * 100);
      if (cur !== lastCur || pct !== lastPct) {
        lastCur = cur; lastPct = pct;
        const row = cur > 0 ? model.parts[b.rowOf[cur - 1]] : null;
        const col = row ? model.palette[row.c] : null;
        setView({
          step: cur === 0 ? 0 : Math.ceil(cur / STEP_SIZE), total: b.steps, done: cur >= b.N, pct,
          now: row && col ? `${row.name}, ${col.n} (part ${row.part})` : "", swatch: col ? col.h : "transparent",
        });
      }
      const done = smooth > 0.985;
      idle = done ? idle + dt : idle * Math.exp(-dt * 1.5);
      const spin = cfg.sway ? Math.sin(idle * 0.7) * 0.38 * Math.min(1, idle) : idle * 0.22;
      if (!dragging) { dragAz += dragVel; dragVel *= Math.exp(-dt * 4); dragAz *= Math.exp(-dt * 0.22); }
      const az = cfg.az0 + cfg.sweep * smooth + dragAz + spin;
      const d = dist * (0.8 + 0.2 * Math.pow(smooth, 0.8));
      const ty = b.heightStuds * (0.3 + 0.2 * smooth);
      camera.position.set(d * Math.sin(az) * Math.cos(cfg.el), ty + d * Math.sin(cfg.el), d * Math.cos(az) * Math.cos(cfg.el));
      camera.lookAt(0, ty, 0);
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      b.group.children.forEach((c) => (c as THREE.InstancedMesh).dispose());
      b.mat.dispose(); pm.dispose(); renderer.dispose();
    };
  }, [model, cfg]);

  return (
    <div className="mb-10">
      <div ref={trackRef}>
        <div
          ref={stageRef}
          className="rounded-2xl border border-[#EBEBEB]"
          style={{ position: "relative", height: "min(48vh, 380px)", maxWidth: 640, margin: "0 auto", background: cfg.tint, overflow: "hidden", touchAction: "pan-y" }}
        >
          <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", cursor: "grab" }} />
          {noGl && <p style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: 14, color: "#666" }}>This build needs WebGL, which this browser has turned off.</p>}
          {/* the prompt that produced this build */}
          <div style={{ position: "absolute", left: 14, top: 14, maxWidth: "70%", background: "rgba(255,255,255,.92)", borderRadius: 12, padding: "8px 14px", fontSize: 13, color: "var(--ink-soft)", boxShadow: "0 2px 10px rgba(0,0,0,.08)" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--ink-mute)", display: "block", marginBottom: 2 }}>Prompt</span>
            &ldquo;{prompt}&rdquo;
          </div>
          {/* step readout */}
          <div style={{ position: "absolute", left: 14, bottom: 14, right: 14, display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, pointerEvents: "none" }}>
            <div style={{ background: "rgba(255,255,255,.92)", borderRadius: 12, padding: "8px 14px" }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--ink-mute)" }}>{view.done ? "Complete" : "Step"}</div>
              <div style={{ fontFamily: "var(--font-serif)", fontSize: 30, lineHeight: 1.1, color: "var(--ink)" }}>
                {view.step}<span style={{ fontFamily: "var(--font-sans)", fontSize: 12, color: "var(--ink-mute)", marginLeft: 6 }}>{view.done ? "steps" : `of ${view.total}`}</span>
              </div>
            </div>
            {view.now && (
              <div style={{ background: "rgba(255,255,255,.92)", borderRadius: 12, padding: "8px 12px", display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--ink-soft)", maxWidth: "55%" }}>
                <i style={{ width: 12, height: 12, borderRadius: 3, background: view.swatch, border: "1px solid rgba(0,0,0,.2)", flex: "none" }} />
                <span>{view.now}</span>
              </div>
            )}
          </div>
          {/* play / pause */}
          <button
            type="button" onClick={() => playRef.current()}
            aria-label={playing ? "Pause build" : view.done ? "Replay build" : "Play build"}
            style={{ position: "absolute", right: 14, top: 14, width: 40, height: 40, borderRadius: 9999, border: "none", background: "var(--accent, #1C1C1C)", color: "#fff", cursor: "pointer", display: "grid", placeItems: "center", boxShadow: "0 2px 10px rgba(0,0,0,.2)" }}
          >
            {playing ? (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><rect x="2" y="1" width="3.5" height="12" /><rect x="8.5" y="1" width="3.5" height="12" /></svg>
            ) : view.done ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path d="M3 1l10 6-10 6z" /></svg>
            )}
          </button>
          {/* progress rail */}
          <input
            type="range" min={0} max={100} value={view.pct} aria-label={`Build progress for ${caption}`}
            onChange={(e) => seekRef.current(Number(e.target.value) / 100)}
            style={{ position: "absolute", left: 14, right: 14, bottom: 0, width: "calc(100% - 28px)", height: 14, accentColor: "var(--accent)" }}
          />
        </div>
      </div>
      <p className="text-[11px] text-[#AAA] mt-2 text-center">{caption} · {model.pieces.length} pieces · press play to build, drag to turn</p>

      <details className="mt-4 rounded-xl border border-[#EBEBEB] bg-[#FAFAFA] px-4 py-3">
        <summary className="cursor-pointer text-[13px] text-[#555]">Parts list ({model.parts.length} types)</summary>
        <ul className="mt-3 grid gap-x-8 gap-y-1 sm:grid-cols-2" style={{ listStyle: "none", padding: 0, fontSize: 13, color: "var(--ink-soft)" }}>
          {model.parts.map((r) => (
            <li key={`${r.name}-${r.c}`} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <i style={{ width: 12, height: 12, borderRadius: 3, background: model.palette[r.c].h, border: "1px solid rgba(0,0,0,.2)", flex: "none" }} />
              <span style={{ flex: 1 }}>{r.name}, {model.palette[r.c].n} <span style={{ color: "var(--ink-mute)" }}>#{r.part}</span></span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>×{r.qty}</span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
