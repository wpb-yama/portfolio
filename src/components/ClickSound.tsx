"use client";

import { useEffect } from "react";

/**
 * A soft "tick" when you press a nav control or one of the site's small UI buttons.
 * Synthesised with Web Audio (no file to load), so it plays the instant the pointer goes down.
 * Which controls click: anything in the header/nav, plus elements marked data-click-sound.
 * Set localStorage "sound" to "off" to silence it.
 */
const SELECTOR = "header a, header button, nav a, nav button, [data-click-sound]";

let ctx: AudioContext | null = null;

function tick() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const t = ctx.currentTime;

    // a short pitched blip: 2.2kHz falling to 700Hz, gone in ~45ms
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(2200, t);
    osc.frequency.exponentialRampToValueAtTime(700, t + 0.03);

    // plus a whisper of filtered noise for the "physical" edge of a click
    const noise = ctx.createBufferSource();
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.02), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    noise.buffer = buf;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 3200;
    band.Q.value = 0.9;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.09, t + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.35;

    osc.connect(gain);
    noise.connect(band).connect(noiseGain).connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    noise.start(t);
    osc.stop(t + 0.05);
    noise.stop(t + 0.03);
  } catch {
    /* no audio available: stay silent */
  }
}

export default function ClickSound() {
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if (localStorage.getItem("sound") === "off") return;
      const el = (e.target as Element | null)?.closest(SELECTOR);
      if (!el || el.closest("[aria-disabled=true], :disabled")) return;
      tick();
    };
    // keyboard presses get the same feedback
    const onKey = (e: KeyboardEvent) => {
      if ((e.key !== "Enter" && e.key !== " ") || e.repeat) return;
      if (localStorage.getItem("sound") === "off") return;
      if ((e.target as Element | null)?.matches?.(SELECTOR)) tick();
    };
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
  return null;
}
