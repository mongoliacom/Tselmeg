import { useEffect, useRef } from "react";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const RE =
  /(\/\/.*)|("[^"\n]*"?)|\b(const|let|function|for|if|return|new|of|while|else)\b|\b(\d+\.?\d*)\b|([A-Za-z_][\w.]*)(?=\()/g;

function highlight(src: string) {
  let out = "";
  let last = 0;
  RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = RE.exec(src))) {
    out += esc(src.slice(last, m.index));
    const cls = m[1] ? "tk-c" : m[2] ? "tk-s" : m[3] ? "tk-k" : m[4] ? "tk-n" : "tk-f";
    out += `<span class="${cls}">${esc(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return out + esc(src.slice(last));
}

export default function CodePanel({ code }: { code: string }) {
  const ref = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let i = 0;
    const caret = '<span class="caret"></span>';
    el.innerHTML = caret;
    const id = window.setInterval(() => {
      i = Math.min(code.length, i + 2);
      el.innerHTML = highlight(code.slice(0, i)) + caret;
      if (i >= code.length) window.clearInterval(id);
    }, 30);
    return () => window.clearInterval(id);
  }, [code]);

  return (
    <div className="w-[min(340px,86vw)] overflow-hidden rounded-xl border border-white/10 bg-[#0d0618]/85 shadow-xl shadow-black/40">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-2 text-[10px] text-white/40">gift.js</span>
      </div>
      <pre
        ref={ref}
        className="m-0 min-h-[210px] whitespace-pre-wrap px-3 py-2.5 text-[11px] leading-[1.55] text-pink-100/90"
      />
    </div>
  );
}
