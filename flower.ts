import { clamp01, easeOutBack, easeOutCubic, glowSprite, makeLayer, rand } from "../engine";
import type { Factory } from "../engine";

const GOLDEN = (137.508 * Math.PI) / 180;

/** Pre-render a phyllotaxis (golden-angle) bloom once – animating it is then just a drawImage. */
function makeBloom(R: number, dpr: number, hue: number, N: number) {
  const size = R * 2.3;
  const { canvas, ctx } = makeLayer(size, size, dpr);
  const c0 = size / 2;
  const k = (R * 0.86) / Math.sqrt(N);
  ctx.lineWidth = Math.max(0.5, R * 0.006);
  for (let n = N; n >= 0; n--) {
    const f = n / N;
    const r = k * Math.sqrt(n);
    const a = n * GOLDEN;
    const s = R * (0.045 + 0.1 * f);
    const x = c0 + Math.cos(a) * r;
    const y = c0 + Math.sin(a) * r;
    ctx.fillStyle = `hsl(${hue + (1 - f) * 18}, ${90 - f * 12}%, ${34 + f * 42}%)`;
    ctx.strokeStyle = `hsla(${hue - 10}, 70%, 22%, 0.35)`;
    ctx.beginPath();
    ctx.ellipse(x, y, s * 1.35, s * 0.85, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // soft highlight in the heart of the flower
  const g = ctx.createRadialGradient(c0, c0, 0, c0, c0, R * 0.35);
  g.addColorStop(0, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(c0, c0, R * 0.35, 0, Math.PI * 2);
  ctx.fill();
  return { canvas, size };
}

interface FlowerDef {
  bx: number;
  hx: number;
  hy: number;
  R: number;
  hue: number;
  delay: number;
  ph: number;
  bend: number;
  bloom: { canvas: HTMLCanvasElement; size: number };
}

export const createFlower: Factory = (w, h, dpr) => {
  const ground = h * 0.9;
  const base = Math.min(w * 0.27, h * 0.21);

  // ---- static background ----
  const bg = makeLayer(w, h, dpr);
  {
    const g = bg.ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#0a0220");
    g.addColorStop(0.55, "#1d0838");
    g.addColorStop(1, "#32103f");
    bg.ctx.fillStyle = g;
    bg.ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      bg.ctx.fillStyle = `rgba(255,255,255,${rand(0.15, 0.7)})`;
      const s = rand(0.6, 1.8);
      bg.ctx.fillRect(rand(0, w), rand(0, h * 0.7), s, s);
    }
    const hill = bg.ctx.createLinearGradient(0, ground - 30, 0, h);
    hill.addColorStop(0, "#1a3a2a");
    hill.addColorStop(1, "#0b1a14");
    bg.ctx.fillStyle = hill;
    bg.ctx.beginPath();
    bg.ctx.moveTo(0, h);
    bg.ctx.lineTo(0, ground + 8);
    bg.ctx.quadraticCurveTo(w * 0.5, ground - 36, w, ground + 8);
    bg.ctx.lineTo(w, h);
    bg.ctx.fill();
  }

  const main: FlowerDef = {
    bx: w * 0.5, hx: w * 0.5, hy: h * 0.36, R: base, hue: 335, delay: 0.2, ph: 0, bend: base * 0.35,
    bloom: makeBloom(base, dpr, 335, 460),
  };
  const sideL: FlowerDef = {
    bx: w * 0.14, hx: w * 0.2, hy: h * 0.57, R: base * 0.58, hue: 278, delay: 0.9, ph: 1.7, bend: -base * 0.25,
    bloom: makeBloom(base * 0.58, dpr, 278, 300),
  };
  const sideR: FlowerDef = {
    bx: w * 0.86, hx: w * 0.8, hy: h * 0.52, R: base * 0.62, hue: 14, delay: 1.3, ph: 3.1, bend: base * 0.25,
    bloom: makeBloom(base * 0.62, dpr, 14, 300),
  };
  const smallL: FlowerDef = {
    bx: w * 0.33, hx: w * 0.36, hy: h * 0.73, R: base * 0.3, hue: 48, delay: 1.9, ph: 0.8, bend: base * 0.1,
    bloom: makeBloom(base * 0.3, dpr, 48, 160),
  };
  const smallR: FlowerDef = {
    bx: w * 0.68, hx: w * 0.64, hy: h * 0.7, R: base * 0.33, hue: 205, delay: 2.3, ph: 2.4, bend: -base * 0.1,
    bloom: makeBloom(base * 0.33, dpr, 205, 160),
  };
  const flowers = [sideL, sideR, smallL, smallR, main];

  // fireflies
  const fireGlow = glowSprite(255, 220, 120, 28, dpr);
  const flies = Array.from({ length: 40 }, () => ({
    x: rand(0, w), y: rand(0, h), sp: rand(8, 22), ph: rand(0, 6.28), s: rand(8, 20), tw: rand(1, 3),
  }));

  // falling petals
  const petals = Array.from({ length: 26 }, () => ({
    x: rand(0, w), y: rand(-h, 0), vy: rand(22, 48), vx: rand(-10, 10), rot: rand(0, 6.28),
    vr: rand(-1.5, 1.5), s: rand(3.5, 7), ph: rand(0, 6.28),
    fill: `hsla(${rand(325, 350)}, 85%, ${rand(65, 82)}%, 0.9)`,
  }));

  // grass blades
  const blades = Array.from({ length: Math.round(w / 9) }, () => ({
    x: rand(-5, w + 5), hgt: rand(14, 34), ph: rand(0, 6.28),
  }));

  const bez = (f: FlowerDef, s: number, hx: number) => {
    const p1x = f.bx + (f.hx - f.bx) * 0.2 - f.bend;
    const p1y = (ground + f.hy) / 2;
    const u = 1 - s;
    return [
      u * u * f.bx + 2 * u * s * p1x + s * s * hx,
      u * u * ground + 2 * u * s * p1y + s * s * f.hy,
    ] as const;
  };

  return {
    draw(ctx, t, dt) {
      ctx.drawImage(bg.canvas, 0, 0, w, h);

      // fireflies
      for (const f of flies) {
        const y = (((f.y - t * f.sp) % h) + h) % h;
        const x = f.x + Math.sin(t * 0.6 + f.ph) * 22;
        ctx.globalAlpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * f.tw + f.ph));
        ctx.drawImage(fireGlow, x - f.s / 2, y - f.s / 2, f.s, f.s);
      }
      ctx.globalAlpha = 1;

      // flowers
      for (const f of flowers) {
        const tt = t - f.delay;
        const grow = easeOutCubic(tt / 2.4);
        if (grow <= 0) continue;
        const sway = Math.sin(t * 0.9 + f.ph) * f.R * 0.1 * grow;
        const hx = f.hx + sway;

        // stem
        ctx.strokeStyle = "#3a9d52";
        ctx.lineCap = "round";
        ctx.lineWidth = Math.max(2.5, f.R * 0.06);
        ctx.beginPath();
        ctx.moveTo(f.bx, ground);
        const steps = 22;
        for (let i = 1; i <= steps; i++) {
          const p = bez(f, (i / steps) * grow, hx);
          ctx.lineTo(p[0], p[1]);
        }
        ctx.stroke();

        // leaves
        ctx.fillStyle = "#2f8a49";
        for (const [s, dir] of [[0.38, -1], [0.58, 1]] as const) {
          const lg = clamp01((grow - s) / 0.25);
          if (lg <= 0) continue;
          const [lx, ly] = bez(f, s, hx);
          const L = f.R * 0.55 * lg;
          ctx.beginPath();
          ctx.ellipse(lx + dir * L * 0.5, ly - L * 0.12, L * 0.5, L * 0.19, dir * -0.45, 0, Math.PI * 2);
          ctx.fill();
        }

        // bloom
        const bs = easeOutBack((tt - 1.7) / 1.8);
        if (bs > 0.001) {
          const [tx, ty] = bez(f, grow, hx);
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(t * 0.12 + f.ph + (1 - clamp01((tt - 1.7) / 1.8)) * 1.2);
          ctx.scale(bs, bs);
          ctx.drawImage(f.bloom.canvas, -f.bloom.size / 2, -f.bloom.size / 2, f.bloom.size, f.bloom.size);
          ctx.restore();
        }
      }

      // grass in front
      ctx.strokeStyle = "#2a7a43";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (const b of blades) {
        const sx = Math.sin(t * 1.4 + b.ph) * 5;
        ctx.moveTo(b.x, ground + 14);
        ctx.quadraticCurveTo(b.x + sx * 0.4, ground + 14 - b.hgt * 0.6, b.x + sx, ground + 14 - b.hgt);
      }
      ctx.stroke();

      // petals
      if (t > 3.2) {
        const a = clamp01((t - 3.2) / 2);
        for (const p of petals) {
          p.y += p.vy * dt;
          p.x += (p.vx + Math.sin(t * 1.3 + p.ph) * 22) * dt;
          p.rot += p.vr * dt;
          if (p.y > h + 10) {
            p.y = -10;
            p.x = rand(0, w);
          }
          ctx.globalAlpha = a;
          ctx.fillStyle = p.fill;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.s, p.s * 0.55, p.rot, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    },
  };
};
