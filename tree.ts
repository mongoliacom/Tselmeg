import { clamp01, easeOutCubic, glowSprite, makeLayer, rand } from "../engine";
import type { Factory } from "../engine";

const CODE_CHARS = "{}[]()<>/;=+*#$01&|".split("");
const GREENS = ["#1f9d55", "#2fbf71", "#38d27f", "#16803f", "#5ee59a", "#0f6b35"];
const LIGHT_COLORS: [number, number, number][] = [
  [255, 70, 90],
  [255, 214, 90],
  [90, 170, 255],
  [255, 120, 220],
  [255, 255, 255],
];

export const createTree: Factory = (w, h, dpr) => {
  const TH = Math.min(h * 0.64, w * 1.0);
  const baseY = h * 0.79;
  const topY = baseY - TH;
  const cx = w / 2;
  const FH = TH * 0.88;
  const trunkTop = topY + FH;
  const fs = Math.max(9, Math.min(16, TH / 44));
  const charW = fs * 0.62;

  const tiers = [
    { a: 0, b: 0.38, m: 0.17, first: true },
    { a: 0.2, b: 0.6, m: 0.23, first: false },
    { a: 0.42, b: 0.82, m: 0.29, first: false },
    { a: 0.64, b: 1, m: 0.35, first: false },
  ];
  const halfW = (y: number) => {
    const f = (y - topY) / FH;
    if (f < 0 || f > 1) return 0;
    let hw = 0;
    for (const t of tiers) {
      if (f >= t.a && f <= t.b) {
        const u = (f - t.a) / (t.b - t.a);
        hw = t.m * TH * (t.first ? u : 0.35 + 0.65 * u);
      }
    }
    return hw;
  };

  // ---- static background ----
  const bg = makeLayer(w, h, dpr);
  {
    const c = bg.ctx;
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#050a22");
    g.addColorStop(0.6, "#0d1b3e");
    g.addColorStop(1, "#1b2f5a");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 110; i++) {
      c.fillStyle = `rgba(255,255,255,${rand(0.2, 0.8)})`;
      const s = rand(0.6, 1.7);
      c.fillRect(rand(0, w), rand(0, h * 0.75), s, s);
    }
    // moon
    const mx = w * 0.82;
    const my = h * 0.16;
    const mg = c.createRadialGradient(mx, my, 0, mx, my, 70);
    mg.addColorStop(0, "rgba(255,248,220,0.5)");
    mg.addColorStop(1, "rgba(255,248,220,0)");
    c.fillStyle = mg;
    c.fillRect(mx - 70, my - 70, 140, 140);
    c.fillStyle = "#fff6d6";
    c.beginPath();
    c.arc(mx, my, 16, 0, Math.PI * 2);
    c.fill();
    // snow mound
    const sg = c.createLinearGradient(0, baseY - 10, 0, h);
    sg.addColorStop(0, "#e8f1ff");
    sg.addColorStop(1, "#7f9ccc");
    c.fillStyle = sg;
    c.beginPath();
    c.moveTo(0, h);
    c.lineTo(0, baseY + 18);
    c.quadraticCurveTo(w * 0.5, baseY - 26, w, baseY + 18);
    c.lineTo(w, h);
    c.fill();
  }

  // ---- tree made of code characters ----
  const treeL = makeLayer(w, h, dpr);
  {
    const c = treeL.ctx;
    c.font = `600 ${fs}px "JetBrains Mono", monospace`;
    c.textBaseline = "middle";
    c.textAlign = "center";
    for (let y = topY + fs * 0.5; y < trunkTop; y += fs * 0.95) {
      const hw = halfW(y);
      for (let x = cx - hw; x <= cx + hw; x += charW) {
        const edge = Math.abs(x - cx) > hw - charW * 1.6;
        c.fillStyle = edge ? "#7dffb3" : GREENS[(Math.random() * GREENS.length) | 0];
        c.globalAlpha = edge ? 1 : rand(0.55, 0.95);
        c.fillText(CODE_CHARS[(Math.random() * CODE_CHARS.length) | 0], x, y);
      }
    }
    // trunk
    c.globalAlpha = 1;
    const tw = TH * 0.055;
    for (let y = trunkTop; y < baseY; y += fs * 0.95) {
      for (let x = cx - tw; x <= cx + tw; x += charW) {
        c.fillStyle = Math.random() > 0.5 ? "#9a6234" : "#6e4220";
        c.fillText(Math.random() > 0.5 ? "|" : "#", x, y);
      }
    }
    // gifts
    const gifts: [number, number, number, string, string][] = [
      [cx - TH * 0.27, baseY + 4, TH * 0.095, "#e11d48", "#fde68a"],
      [cx + TH * 0.22, baseY + 6, TH * 0.075, "#3b82f6", "#fff"],
      [cx - TH * 0.1, baseY + 10, TH * 0.06, "#a855f7", "#fbcfe8"],
      [cx + TH * 0.1, baseY + 12, TH * 0.085, "#f59e0b", "#e11d48"],
    ];
    for (const [gx, gy, gs, col, rib] of gifts) {
      c.fillStyle = col;
      c.fillRect(gx - gs / 2, gy - gs, gs, gs);
      c.fillStyle = "rgba(0,0,0,0.18)";
      c.fillRect(gx - gs / 2, gy - gs * 0.25, gs, gs * 0.25);
      c.fillStyle = rib;
      c.fillRect(gx - gs * 0.07, gy - gs, gs * 0.14, gs);
      c.fillRect(gx - gs / 2, gy - gs * 0.58, gs, gs * 0.14);
      c.beginPath();
      c.ellipse(gx - gs * 0.17, gy - gs - gs * 0.08, gs * 0.18, gs * 0.1, -0.4, 0, Math.PI * 2);
      c.ellipse(gx + gs * 0.17, gy - gs - gs * 0.08, gs * 0.18, gs * 0.1, 0.4, 0, Math.PI * 2);
      c.fill();
    }
  }

  // ---- lights ----
  const glows = LIGHT_COLORS.map(([r, g, b]) => glowSprite(r, g, b, 32, dpr));
  const goldGlow = glowSprite(255, 214, 100, 32, dpr);
  const lights = Array.from({ length: 64 }, () => {
    const y = topY + FH * rand(0.1, 0.98);
    const hw = halfW(y);
    return {
      x: cx + rand(-1, 1) * hw * 0.88,
      y,
      c: (Math.random() * glows.length) | 0,
      ph: rand(0, 6.28),
      sp: rand(1.5, 4),
      s: fs * rand(1.6, 2.4),
    };
  });
  const garland = Array.from({ length: 170 }, (_, i) => {
    const s = i / 169;
    const y = topY + FH * (0.06 + s * 0.92);
    return { x: cx + Math.sin(s * 22) * halfW(y) * 0.9, y, s };
  });

  // ---- snow ----
  const flakes = Array.from({ length: 110 }, () => ({
    x: rand(0, w), y: rand(0, h), vy: rand(18, 55), r: rand(0.8, 2.4), ph: rand(0, 6.28), a: rand(8, 24),
  }));

  const starGlow = glowSprite(255, 224, 120, 64, dpr);
  const starPath = (r: number) => {
    const p = new Path2D();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = Math.cos(a) * rr;
      const y = Math.sin(a) * rr;
      if (i === 0) p.moveTo(x, y);
      else p.lineTo(x, y);
    }
    p.closePath();
    return p;
  };
  const star = starPath(fs * 1.9);

  return {
    draw(ctx, t, dt) {
      void dt;
      ctx.drawImage(bg.canvas, 0, 0, w, h);

      const prog = easeOutCubic(t / 3.2);
      const revealY = topY - fs * 3 + (baseY + fs * 3 - (topY - fs * 3)) * prog;

      // tree sprite, revealed top → bottom
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, revealY);
      ctx.clip();
      ctx.drawImage(treeL.canvas, 0, 0, w, h);
      ctx.restore();

      // reveal sparkle
      if (prog < 1) {
        const hw = Math.max(halfW(revealY), fs * 2);
        ctx.globalAlpha = 0.9;
        ctx.drawImage(starGlow, cx - hw, revealY - fs * 1.5, hw * 2, fs * 3);
        ctx.globalAlpha = 1;
      }

      // garland chase
      for (const g of garland) {
        if (g.y > revealY) continue;
        ctx.globalAlpha = 0.15 + 0.85 * Math.pow(0.5 + 0.5 * Math.sin(g.s * 46 - t * 4.5), 2);
        const s = fs * 1.1;
        ctx.drawImage(goldGlow, g.x - s / 2, g.y - s / 2, s, s);
      }

      // twinkling lights
      for (const l of lights) {
        if (l.y > revealY) continue;
        ctx.globalAlpha = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * l.sp + l.ph));
        ctx.drawImage(glows[l.c], l.x - l.s / 2, l.y - l.s / 2, l.s, l.s);
      }
      ctx.globalAlpha = 1;

      // star
      const st = clamp01((t - 2.4) / 1);
      if (st > 0) {
        const pulse = 1 + 0.12 * Math.sin(t * 3);
        const gs = fs * 9 * pulse * st;
        ctx.globalAlpha = 0.9;
        ctx.drawImage(starGlow, cx - gs / 2, topY - gs / 2, gs, gs);
        ctx.globalAlpha = 1;
        ctx.save();
        ctx.translate(cx, topY - fs * 0.2);
        ctx.rotate(Math.sin(t * 1.2) * 0.12);
        ctx.scale(st * pulse, st * pulse);
        ctx.fillStyle = "#ffd84d";
        ctx.fill(star);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = "#fff6c2";
        ctx.stroke(star);
        ctx.restore();
      }

      // snow
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.beginPath();
      for (const f of flakes) {
        const y = (f.y + t * f.vy) % (h + 6);
        const x = f.x + Math.sin(t * 0.8 + f.ph) * f.a;
        ctx.moveTo(x + f.r, y);
        ctx.arc(x, y, f.r, 0, Math.PI * 2);
      }
      ctx.fill();
    },
  };
};
