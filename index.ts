import type { Factory } from "../engine";
import { createFlower } from "./flower";
import { createTree } from "./tree";
import { createHeart } from "./heart";
import { createRain } from "./rain";
import { createFireworks } from "./fireworks";
import { NAME } from "../config";

export interface SceneMeta {
  id: string;
  label: string;
  emoji: string;
  title: string;
  sub: string;
  code: string;
  factory: Factory;
}

export const SCENES: SceneMeta[] = [
  {
    id: "flower",
    label: "Flowers",
    emoji: "🌸",
    title: `For ${NAME} 🌸`,
    sub: "A garden that blooms from pure code",
    factory: createFlower,
    code: `// 🌸 golden-angle bloom
const GOLDEN = 137.508 * Math.PI / 180;

for (let n = 460; n >= 0; n--) {
  const r = c * Math.sqrt(n);
  const a = n * GOLDEN;
  const x = cx + r * Math.cos(a);
  const y = cy + r * Math.sin(a);
  petal(x, y, a, hsl(335, 88, n));
}

garden.grow().bloom();`,
  },
  {
    id: "tree",
    label: "Tree",
    emoji: "🎄",
    title: `Shine bright, ${NAME} ✨`,
    sub: "Every light on this tree is a line of code",
    factory: createTree,
    code: `// 🎄 a tree made of code
const tree = new Tree({ tiers: 4 });

for (const row of tree.rows) {
  fill(row, "{ } < > / ; 0 1");
}

lights.twinkle(64);
garland.spiral(170, sin(t * 4.5));
star.shine("gold");
snow.fall(110);`,
  },
  {
    id: "heart",
    label: "Heart",
    emoji: "💖",
    title: "Made with love 💖",
    sub: "Touch the heart and watch it react",
    factory: createHeart,
    code: `// 💖 1400 particles
x = 16 * sin(t) ** 3;
y = -(13 * cos(t)
    - 5 * cos(2 * t)
    - 2 * cos(3 * t)
    -     cos(4 * t));

particles.forEach((p) => {
  p.spring(heart.home, 40);
  p.repel(touch, 90);
});
heartbeat(1.075);`,
  },
  {
    id: "rain",
    label: "Matrix",
    emoji: "💻",
    title: NAME,
    sub: "The world runs on code. You run on sparkle.",
    factory: createRain,
    code: `// 💻 love rain
const name = "${NAME.toUpperCase()}";

columns.forEach((col) => {
  col.fall(random(7, 20));
  col.print(random(code));
  if (lucky()) col.print(name);
});

sky.fade(0.07);`,
  },
  {
    id: "fireworks",
    label: "Fireworks",
    emoji: "🎆",
    title: "",
    sub: "",
    factory: createFireworks,
    code: `// 🎆 celebrate!
rocket.launch(x, y);

rocket.onApex(() => {
  burst(90, "circle");
  burst(72, "heart");
});

sky.fade(0.1);
love.send("${NAME}");  // 💌`,
  },
];
