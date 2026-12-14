// Tiny canvas engine: one rAF loop, DPR-capped, pauses when tab hidden.

export interface Painter {
  draw(ctx: CanvasRenderingContext2D, t: number, dt: number): void;
  pointer?(type: "down" | "move" | "up" | "leave", x: number, y: number): void;
}

export type Factory = (w: number, h: number, dpr: number) => Painter;

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const easeOutBack = (x: number) => {
  const v = clamp01(x);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2);
};

/** Offscreen layer sized in CSS px, rendered at device pixel ratio. */
export function makeLayer(w: number, h: number, dpr: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * dpr));
  canvas.height = Math.max(1, Math.round(h * dpr));
  const ctx = canvas.getContext("2d")!;
  ctx.scale(dpr, dpr);
  return { canvas, ctx };
}

/** Pre-rendered soft glow dot – drawing this with drawImage is far cheaper than shadowBlur. */
export function glowSprite(r: number, g: number, b: number, size: number, dpr: number) {
  const { canvas, ctx } = makeLayer(size, size, dpr);
  const c = size / 2;
  const grd = ctx.createRadialGradient(c, c, 0, c, c, c);
  grd.addColorStop(0, `rgba(255,255,255,1)`);
  grd.addColorStop(0.18, `rgba(${r},${g},${b},0.95)`);
  grd.addColorStop(0.5, `rgba(${r},${g},${b},0.28)`);
  grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

export function startScene(canvas: HTMLCanvasElement, factory: Factory): () => void {
  const ctx = canvas.getContext("2d", { alpha: false })!;
  let painter: Painter | null = null;
  let raf = 0;
  let last = performance.now();
  let t = 0;
  let alive = true;
  let dpr = 1;
  let resizeTimer = 0;

  const setup = () => {
    const r = canvas.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#08020f";
    ctx.fillRect(0, 0, r.width, r.height);
    painter = factory(r.width, r.height, dpr);
    t = 0;
  };

  const frame = (now: number) => {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!painter) return;
    t += dt;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    painter.draw(ctx, t, dt);
  };

  const onResize = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(setup, 150);
  };

  const onVisibility = () => {
    cancelAnimationFrame(raf);
    if (!document.hidden && alive) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  const toLocal = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };
  const onDown = (e: PointerEvent) => {
    const [x, y] = toLocal(e);
    painter?.pointer?.("down", x, y);
  };
  const onMove = (e: PointerEvent) => {
    const [x, y] = toLocal(e);
    painter?.pointer?.("move", x, y);
  };
  const onUp = (e: PointerEvent) => {
    const [x, y] = toLocal(e);
    painter?.pointer?.("up", x, y);
  };
  const onLeave = () => painter?.pointer?.("leave", -9999, -9999);

  setup();
  const ro = new ResizeObserver(onResize);
  ro.observe(canvas);
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointercancel", onLeave);
  raf = requestAnimationFrame(frame);

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    window.clearTimeout(resizeTimer);
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointerleave", onLeave);
    canvas.removeEventListener("pointercancel", onLeave);
  };
}
