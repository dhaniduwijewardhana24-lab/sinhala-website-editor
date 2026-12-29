import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

type Phase = "waiting" | "writing" | "done";

/** Total length of the effect: written in gold, swells, then settles to its own colour. */
const TOTAL_MS = 4000;
/** The letters are all written within this part of it. */
const WRITE_MS = 2300;

/**
 * Small text that is written out letter by letter in gold, with gold dust falling from the
 * pen, then swells slightly and settles back to its normal size and colour. Runs once, when
 * the text scrolls into view, and takes four seconds.
 */
export function GoldWrite({
  text,
  as: Tag = "p",
  className,
  swell = 1.08,
}: {
  text: string;
  as?: "p" | "span";
  className?: string;
  /** How much the text grows before it settles. Use a small value for long paragraphs. */
  swell?: number;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [phase, setPhase] = useState<Phase>("waiting");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("done");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          setPhase("writing");
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (phase !== "writing") return;
    const id = window.setTimeout(() => setPhase("done"), TOTAL_MS + 100);
    return () => window.clearTimeout(id);
  }, [phase]);

  const setRef = (el: HTMLElement | null) => {
    ref.current = el;
  };

  if (phase !== "writing") {
    return (
      <Tag ref={setRef} className={cn(className, phase === "waiting" && "gw-waiting")}>
        {text}
      </Tag>
    );
  }

  const words = text.split(" ");
  const letters = text.replace(/ /g, "").length || 1;
  const step = WRITE_MS / letters;
  let n = 0;
  return (
    <Tag
      ref={setRef}
      aria-label={text}
      className={cn(className, "gw-writing")}
      style={{ "--gw-swell": swell } as CSSProperties}
    >
      {words.map((word, wi) => (
        <span key={wi} aria-hidden="true">
          <span className="gw-word">
            {Array.from(word).map((ch, ci) => {
              const i = n++;
              const style = {
                "--gw-d": `${Math.round(i * step)}ms`,
                "--gw-x": `${((i * 37) % 9) - 4}px`,
                "--gw-x2": `${((i * 53) % 11) - 5}px`,
              } as CSSProperties;
              return (
                <span key={ci} className={cn("gw-char", i % 2 === 0 && "gw-dust")} style={style}>
                  {ch}
                </span>
              );
            })}
          </span>
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
