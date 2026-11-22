// Visual effects for the CRT aesthetic. Currently: the noise-grain overlay.
// The noise loop pauses when CRT effects are off, and renders a single static
// frame (no animation) when the user prefers reduced motion.
//
// Cost matters here: this runs on the main thread, the same one that handles
// typing. The old loop called Math.random() for every pixel of a fresh
// ImageData on every frame (~340k calls at 60-120 fps), which starved input -
// badly so in Safari after a sleep/wake. Now a few small grain tiles are
// generated once, and each frame just fills the canvas with one of them at a
// random offset (a GPU-friendly pattern fill), at grain speed, not display
// refresh rate.

import { noiseCanvas } from "./dom.js";

const TILE = 256;          // px; at 3.5% opacity a shifting tile never reads as a grid
const TILE_COUNT = 4;
const FRAME_MS = 1000 / 18; // film grain doesn't need 60-120 fps

function makeTile(ctx) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = TILE;
  const tctx = tile.getContext("2d");
  const img = tctx.createImageData(TILE, TILE);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.random() * 255;
    data[i] = data[i + 1] = data[i + 2] = v;
    data[i + 3] = 255;
  }
  tctx.putImageData(img, 0, 0);
  return ctx.createPattern(tile, "repeat");
}

export function initNoise() {
  const ctx = noiseCanvas.getContext("2d");
  let w, h;
  let running = false;
  let last = 0;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const patterns = Array.from({ length: TILE_COUNT }, () => makeTile(ctx));

  function resize() {
    w = noiseCanvas.width  = noiseCanvas.offsetWidth / 2;
    h = noiseCanvas.height = noiseCanvas.offsetHeight / 2;
    if (!running && document.documentElement.dataset.crt !== "off") paintFrame();
  }
  resize();
  window.addEventListener("resize", resize);

  function paintFrame() {
    const dx = Math.floor(Math.random() * TILE);
    const dy = Math.floor(Math.random() * TILE);
    ctx.setTransform(1, 0, 0, 1, -dx, -dy);
    ctx.fillStyle = patterns[Math.floor(Math.random() * TILE_COUNT)];
    ctx.fillRect(0, 0, w + dx, h + dy);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  function loop(now) {
    if (!running) return;
    if (now - last >= FRAME_MS) { last = now; paintFrame(); }
    requestAnimationFrame(loop);
  }

  function start() {
    if (document.documentElement.dataset.crt === "off") { stop(); return; }
    if (reduceMotion) { paintFrame(); return; } // one static frame, no loop
    if (!running) { running = true; requestAnimationFrame(loop); }
  }

  function stop() {
    running = false;
    ctx.clearRect(0, 0, w, h);
  }

  window.addEventListener("crtchange", start);
  start();
}
