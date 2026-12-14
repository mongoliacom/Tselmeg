import { rand } from "../engine";
import type { Factory } from "../engine";

interface Rocket {
  x: number; y: number; tx: number; ty: number; hue: number;
}
interface Burst {
  hue: number; age: number; life: number; n: number;
  x: Float32Array; y: Float32Array; vx: Float32Array; vy: Float32Array; g: number;
}

export const createFireworks: Factory = (w, h) => {
  const m = Math.min(w, h);
  const rockets: Rocket[] = [];
  const bursts: Burst[] = [];
  let timer = 0.3;

  const launch = (tx?: number, ty?: number) => {
    rockets.push({
      x: tx !== undefined ? tx + rand(-30, 30) : rand(w * 0.2, w * 0.8),
      y: h + 6,
      tx: tx ?? rand(w * 0.15, w * 0.85),
      ty: ty ?? rand(h * 0.12, h * 0.45),
      hue: rand(0, 360),
    });
  };

  const explode = (r: Rocket) => {
    const heart = Math.random() < 0.4;
    const n = heart ? 72 : 90;
    const b: Burst = {
      hue: heart ? rand(325, 350) : r.hue, age: 0, life: rand(1.5, 2.1), n,
      x: new Float32Array(n), y: new Float32Array(n), vx: new Float32Array(n), vy: new Float32Array(n),
      g: heart ? 35 : 95,
    };
    for (let i = 0; i < n; i++) {
      b.x[i] = r.tx;
      b.y[i] = r.ty;
      if (heart) {
        const th = (i / n) * Math.PI * 2;
        const sc = m * 0.0082;
        b.vx[i] = 16 * Math.pow(Math.sin(th), 3) * sc;
        b.vy[i] = -(13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th)) * sc;
      } else {
        const a = rand(0, Math.PI * 2);
        const sp = m * rand(0.07, 0.19);
        b.vx[i] = Math.cos(a) * sp;
        b.vy[i] = Math.sin(a) * sp;
      }
    }
    bursts.push(b);
    if (bursts.length > 14) bursts.shift();
  };

  return {
    pointer(type, x, y) {
      if (type === "down") launch(x, y);
    },
    draw(ctx, t, dt) {
      void t;
      ctx.fillStyle = `rgba(7,3,18,${1 - Math.exp(-dt * 6.5)})`;
      ctx.fillRect(0, 0, w, h);

      timer -= dt;
      if (timer <= 0) {
        launch();
        timer = rand(0.5, 1.1);
      }

      // rockets
      ctx.fillStyle = "#fff6d8";
      ctx.beginPath();
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        const dx = r.tx - r.x;
        const dy = r.ty - r.y;
        const d = Math.hypot(dx, dy);
        const step = Math.max(m * 0.9, 420) * dt;
        if (d <= step) {
          explode(r);
          rockets.splice(i, 1);
          continue;
        }
        r.x += (dx / d) * step;
        r.y += (dy / d) * step;
        ctx.rect(r.x - 1.5, r.y - 1.5, 3, 3);
      }
      ctx.fill();

      // bursts
      const drag = Math.exp(-1.25 * dt);
      for (let k = bursts.length - 1; k >= 0; k--) {
        const b = bursts[k];
        b.age += dt;
        if (b.age >= b.life) {
          bursts.splice(k, 1);
          continue;
        }
        const life = 1 - b.age / b.life;
        ctx.globalAlpha = Math.min(1, life * 1.6);
        ctx.fillStyle = `hsl(${b.hue}, 100%, ${55 + life * 18}%)`;
        ctx.beginPath();
        for (let i = 0; i < b.n; i++) {
          b.vx[i] *= drag;
          b.vy[i] = b.vy[i] * drag + b.g * dt;
          b.x[i] += b.vx[i] * dt;
          b.y[i] += b.vy[i] * dt;
          ctx.rect(b.x[i] - 1.4, b.y[i] - 1.4, 2.8, 2.8);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  };
};
