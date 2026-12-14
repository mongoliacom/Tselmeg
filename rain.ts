import { rand } from "../engine";
import type { Factory } from "../engine";
import { NAME } from "../config";

const CODE = "01{}[]()<>/\\;=+*#$%&|~^?!".split("");
const COLORS = ["#ff6ec7", "#ff8fd8", "#c084fc", "#7dd3fc", "#ff9ecb"];

export const createRain: Factory = (w, h) => {
  const fs = w < 520 ? 14 : 18;
  const cols = Math.ceil(w / fs);
  const rows = Math.ceil(h / fs);
  const words = [NAME.toUpperCase(), NAME.toUpperCase(), "LOVE", "SMILE", "STAR", "♥♥♥"];

  const y = new Float32Array(cols);
  const spd = new Float32Array(cols);
  const prev = new Int32Array(cols).fill(-1);
  const colIdx = new Uint8Array(cols);
  const seq: (string | null)[] = new Array(cols).fill(null);
  const si = new Int32Array(cols);

  const reset = (c: number, initial: boolean) => {
    y[c] = initial ? rand(-rows, rows) : rand(-14, -1);
    spd[c] = rand(7, 20);
    prev[c] = -1;
    colIdx[c] = (Math.random() * COLORS.length) | 0;
    seq[c] = Math.random() < 0.16 ? words[(Math.random() * words.length) | 0] : null;
    si[c] = 0;
  };
  for (let c = 0; c < cols; c++) reset(c, true);

  return {
    draw(ctx, t, dt) {
      void t;
      ctx.fillStyle = `rgba(8,2,20,${1 - Math.exp(-dt * 4.2)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.font = `600 ${fs}px "JetBrains Mono", monospace`;
      ctx.textBaseline = "top";

      for (let c = 0; c < cols; c++) {
        y[c] += spd[c] * dt;
        const r = Math.floor(y[c]);
        if (r !== prev[c] && r >= 0 && r < rows) {
          prev[c] = r;
          const s = seq[c];
          let ch: string;
          if (s) {
            ch = s[si[c] % s.length];
            si[c]++;
            ctx.fillStyle = "#ffe9a8";
          } else {
            ch = CODE[(Math.random() * CODE.length) | 0];
            ctx.fillStyle = Math.random() < 0.08 ? "#ffffff" : COLORS[colIdx[c]];
          }
          ctx.fillText(ch, c * fs, r * fs);
        }
        if (r > rows + 4 && Math.random() < 0.05) reset(c, false);
      }
    },
  };
};
