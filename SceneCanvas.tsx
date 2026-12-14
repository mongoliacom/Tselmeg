import { useEffect, useRef } from "react";
import { startScene } from "../engine";
import type { Factory } from "../engine";

export default function SceneCanvas({ factory }: { factory: Factory }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return startScene(el, factory);
  }, [factory]);

  return <canvas ref={ref} className="absolute inset-0 block h-full w-full touch-none" />;
}
