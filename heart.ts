import { glowSprite, rand } from "../engine";
import type { Factory } from "../engine";

const COLORS = ["#ff2d75", "#ff5c8a", "#ff8fab", "#ffb3c6", "#fff0f5"];

export const createHeart: Factory = (w, h, dpr) => {
  const N = w < 520 ? 850 : 1400;
  const S = Math.min((w * 0.8) / 32, (h * 0.55) / 30);
  const cx = w / 2;
  const cy = h * 0.45;
  const sz = 1.6 + S * 0.09;

  const px = new Float32Array(N);
  const py = new Float32Array(N);
  const vx = new Float32Array(N);
  const vy = new Float32Array(N);
  const hx = new Float32Array(N);
  const hy = new Float32Array(N);
  const stiff = new Float32Array(N);
  const buckets: number[][] = COLORS.map(() => []);

  for (let i = 0; i < N; i++) {
    const th = Math.random() * Math.PI * 2;
    const k = i < N * 0.5 ? rand(0.9, 1.02) : Math.sqrt(Math.random()) * 0.9;
    const x = 16 * Math.pow(Math.sin(th), 3);
    const y = -(13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th)) - 2.5;
    hx[i] = x * k + rand(-0.25, 0.25);
    hy[i] = y * k + rand(-0.25, 0.25);
    px[i] = cx + rand(-0.8, 0.8) * w;
    py[i] = cy + rand(-0.8, 0.8) * h;
    stiff[i] = rand(14, 48);
    // colour: brighter toward the middle / randomised
    const b = k < 0.5 ? Math.min(4, 2 + ((Math.random() * 3) | 0)) : (Math.random() * 4) | 0;
    buckets[b].push(i);
  }

  const glow = glowSprite(255, 45, 117, 128, dpr);
  const mouse = { x: -9999, y: -9999 };
  const R = Math.min(w, h) * 0.15;

  const minis = Array.from({ length: 16 }, () => ({
    x: rand(0, w), y: rand(0, h), sp: rand(16, 42), s: rand(10, 24), ph: rand(0, 6.28),
    a: rand(0.25, 0.7),
    col: `hsl(${rand(330, 352)}, 90%, ${rand(62, 80)}%)`,
  }));

  return {
    pointer(type, x, y) {
      if (type === "leave" || type === "up") {
        if (type === "leave") {
          mouse.x = -9999;
          mouse.y = -9999;
        }
        return;
      }
      mouse.x = x;
      mouse.y = y;
    },
    draw(ctx, t, dt) {
      // translucent clear → soft motion trails
      ctx.fillStyle = "rgba(10,2,18,0.3)";
      ctx.fillRect(0, 0, w, h);

      const beat = 1 + 0.075 * Math.pow(Math.max(0, Math.sin(t * 3.1)), 14) + 0.02 * Math.sin(t * 1.5);

      // glow behind the heart
      const gs = S * 40 * beat;
      ctx.globalAlpha = 0.55;
      ctx.drawImage(glow, cx - gs / 2, cy - gs / 2, gs, gs);
      ctx.globalAlpha = 1;

      // physics
      const damp = Math.exp(-7 * dt);
      const R2 = R * R;
      const sc = S * beat;
      for (let i = 0; i < N; i++) {
        const tx = cx + hx[i] * sc;
        const ty = cy + hy[i] * sc;
        let ax = (tx - px[i]) * stiff[i];
        let ay = (ty - py[i]) * stiff[i];
        const dx = px[i] - mouse.x;
        const dy = py[i] - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const f = (1 - d / R) * 2600;
          ax += (dx / d) * f;
          ay += (dy / d) * f;
        }
        vx[i] = (vx[i] + ax * dt) * damp;
        vy[i] = (vy[i] + ay * dt) * damp;
        px[i] += vx[i] * dt;
        py[i] += vy[i] * dt;
      }

      // batched draw: one path + fill per colour
      for (let b = 0; b < COLORS.length; b++) {
        ctx.fillStyle = COLORS[b];
        ctx.beginPath();
        const list = buckets[b];
        for (let j = 0; j < list.length; j++) {
          const i = list[j];
          ctx.rect(px[i] - sz / 2, py[i] - sz / 2, sz, sz);
        }
        ctx.fill();
      }

      // tiny hearts floating up
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const m of minis) {
        m.y -= m.sp * dt;
        if (m.y < -20) {
          m.y = h + 20;
          m.x = rand(0, w);
        }
        ctx.globalAlpha = m.a;
        ctx.fillStyle = m.col;
        ctx.font = `${m.s}px sans-serif`;
        ctx.fillText("♥", m.x + Math.sin(t + m.ph) * 14, m.y);
      }
      ctx.globalAlpha = 1;
    },
  };
};
