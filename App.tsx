import { useCallback, useEffect, useState } from "react";
import SceneCanvas from "./components/SceneCanvas";
import CodePanel from "./components/CodePanel";
import { SCENES } from "./scenes";
import { createRain } from "./scenes/rain";
import { FINAL_MESSAGE, FINAL_TITLE, FROM, NAME } from "./config";

function Intro({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="absolute inset-0 anim-fade">
      <SceneCanvas factory={createRain} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,2,15,0.88)_0%,rgba(8,2,15,0.55)_70%,rgba(8,2,15,0.35)_100%)]" />
      <div className="absolute inset-0 flex items-center justify-center p-5">
        <div className="w-full max-w-md rounded-2xl border border-pink-300/20 bg-[#0d0618]/90 p-6 text-sm shadow-2xl shadow-fuchsia-900/30 sm:p-8">
          <div className="mb-5 flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]" />
            <span className="ml-2 text-xs text-white/40">terminal</span>
          </div>
          <div className="space-y-2 leading-relaxed">
            <p className="anim-rise text-pink-200/80" style={{ animationDelay: "0.3s" }}>
              <span className="text-emerald-300">$</span> npm run make-gift
            </p>
            <p className="anim-rise text-white/60" style={{ animationDelay: "1.1s" }}>
              <span className="tk-c">// compiling 5 surprises...</span>
            </p>
            <p className="anim-rise" style={{ animationDelay: "1.9s" }}>
              <span className="tk-k">const</span> recipient = <span className="tk-s">"{NAME}"</span>;
            </p>
            <p className="anim-rise" style={{ animationDelay: "2.6s" }}>
              <span className="tk-k">const</span> status = <span className="tk-s">"ready 🎁"</span>;
            </p>
          </div>
          <div className="mt-7 text-center anim-rise" style={{ animationDelay: "3.3s" }}>
            <h1 className="font-script text-5xl text-white neon sm:text-6xl">{NAME}</h1>
            <p className="mt-1 text-xs text-pink-200/60">this one is just for you</p>
            <button
              onClick={onOpen}
              className="mt-6 cursor-pointer rounded-full bg-gradient-to-r from-pink-500 to-fuchsia-600 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-pink-600/40 transition-transform duration-200 hover:scale-105 active:scale-95"
            >
              🎁 Open your gift
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [opened, setOpened] = useState(false);
  const [idx, setIdx] = useState(0);
  const [showCode, setShowCode] = useState(() => (typeof window === "undefined" ? true : window.innerWidth >= 700));

  const go = useCallback((d: number) => {
    setIdx((i) => (i + d + SCENES.length) % SCENES.length);
  }, []);

  useEffect(() => {
    if (!opened) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [opened, go]);

  const scene = SCENES[idx];
  const isLast = scene.id === "fireworks";

  return (
    <div className="relative h-dvh w-full select-none overflow-hidden bg-[#08020f]">
      {!opened ? (
        <Intro onOpen={() => setOpened(true)} />
      ) : (
        <>
          {/* scene */}
          <div key={scene.id} className="absolute inset-0 anim-fade">
            <SceneCanvas factory={scene.factory} />
          </div>

          {/* top bar */}
          <div className="pointer-events-none absolute left-0 right-0 top-0 flex items-start justify-between p-3 sm:p-5">
            <div className="pointer-events-auto flex flex-col gap-2">
              <div className="text-xs text-pink-200/70">
                <span className="text-pink-400">&lt;</span>
                gift for <span className="font-semibold text-white">{NAME}</span>
                <span className="text-pink-400"> /&gt;</span>
              </div>
              {showCode && (
                <div key={scene.id + "-code"} className="anim-fade">
                  <CodePanel code={scene.code} />
                </div>
              )}
            </div>
            <button
              onClick={() => setShowCode((s) => !s)}
              className="pointer-events-auto cursor-pointer rounded-full border border-white/15 bg-[#0d0618]/80 px-3 py-1.5 text-xs text-pink-100 transition-colors hover:bg-[#1a0b2e]"
              aria-label="Toggle code"
            >
              {showCode ? "hide code" : "</> code"}
            </button>
          </div>

          {/* caption */}
          {scene.id === "rain" ? (
            <div key="cap-rain" className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 px-4 text-center anim-pop">
              <h2 className="font-script text-6xl text-white neon sm:text-8xl md:text-9xl">{NAME}</h2>
              <p className="mx-auto mt-3 max-w-md rounded-full bg-[#08020f]/70 px-4 py-1.5 text-xs text-pink-100/90 sm:text-sm">
                {scene.sub}
              </p>
            </div>
          ) : isLast ? (
            <div key="cap-final" className="pointer-events-none absolute inset-x-0 top-[44%] flex -translate-y-1/2 justify-center px-4">
              <div className="anim-pop max-w-lg rounded-3xl border border-pink-300/25 bg-[#0d0618]/80 px-6 py-6 text-center shadow-2xl shadow-fuchsia-900/40 sm:px-9 sm:py-8">
                <h2 className="font-script text-4xl text-white neon sm:text-5xl">{FINAL_TITLE}</h2>
                <p className="mt-4 text-[13px] leading-relaxed text-pink-100/85 sm:text-sm">{FINAL_MESSAGE}</p>
                <p className="mt-4 font-script text-2xl text-pink-300">{FROM}</p>
                <p className="mt-3 text-[10px] text-white/40">tap the sky to launch fireworks ✨</p>
              </div>
            </div>
          ) : (
            <div key={scene.id + "-cap"} className="pointer-events-none absolute inset-x-0 bottom-[84px] px-4 text-center anim-rise">
              <h2 className="soft-shadow font-script text-4xl text-white sm:text-5xl">{scene.title}</h2>
              <p className="soft-shadow mt-1 text-xs text-pink-100/80 sm:text-sm">{scene.sub}</p>
            </div>
          )}

          {/* nav */}
          <div className="absolute inset-x-0 bottom-3 flex justify-center px-3 sm:bottom-5">
            <div className="flex items-center gap-1 rounded-full border border-white/15 bg-[#0d0618]/90 p-1.5 shadow-xl shadow-black/50">
              <button
                onClick={() => go(-1)}
                className="h-9 w-9 shrink-0 cursor-pointer rounded-full text-lg text-pink-100 transition-colors hover:bg-white/10"
                aria-label="Previous"
              >
                ‹
              </button>
              {SCENES.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => setIdx(i)}
                  className={
                    "flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-xs transition-colors sm:px-3.5 " +
                    (i === idx
                      ? "bg-gradient-to-r from-pink-500 to-fuchsia-600 font-semibold text-white"
                      : "text-pink-100/70 hover:bg-white/10")
                  }
                  aria-label={s.label}
                >
                  <span className="text-base leading-none">{s.emoji}</span>
                  <span className={i === idx ? "inline" : "hidden md:inline"}>{s.label}</span>
                </button>
              ))}
              <button
                onClick={() => go(1)}
                className="h-9 w-9 shrink-0 cursor-pointer rounded-full text-lg text-pink-100 transition-colors hover:bg-white/10"
                aria-label="Next"
              >
                ›
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
