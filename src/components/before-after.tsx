import { useCallback, useRef, useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { PHOTOS } from "@/lib/site-data";
import { GoldWrite } from "./gold-write";

export function BeforeAfter() {
  const frameRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);
  const dragging = useRef(false);

  const update = useCallback((clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPos(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
  }, []);

  return (
    <section id="before-after" className="bg-stone py-24 text-ink md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="flex max-w-2xl flex-col gap-4">
            <GoldWrite
              className="text-xs font-semibold uppercase tracking-[0.22em] text-gold"
              text="Before & After"
            />
            <h2 className="text-balance text-4xl font-bold leading-tight md:text-5xl">
              From storm-worn to{" "}
              <span className="font-serif font-medium italic text-gold">heirloom</span>.
            </h2>
          </div>
          <GoldWrite
            className="max-w-md leading-relaxed text-ink/60"
            swell={1.03}
            text="A Highland Park residence after the April hail event, re-roofed in 11 working days with Charcoal Slate Grey designer shingles, copper valleys and new ridge ventilation."
          />
        </div>

        <div
          ref={frameRef}
          className="relative mt-12 aspect-[4/3] w-full cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-3xl shadow-2xl shadow-ink/20 sm:aspect-[16/9]"
          onPointerDown={(e) => {
            dragging.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            update(e.clientX);
          }}
          onPointerMove={(e) => dragging.current && update(e.clientX)}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
        >
          <img
            src={PHOTOS.after}
            alt="After: the same limestone estate with a new charcoal slate grey roof and copper gutters"
            className="absolute inset-0 size-full object-cover"
            draggable={false}
          />
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            <img
              src={PHOTOS.before}
              alt="Before: the limestone estate after a hail storm, with missing shingles, a blue tarp and debris on the lawn"
              className="absolute inset-0 size-full object-cover"
              draggable={false}
            />
          </div>

          <span className="absolute top-4 left-4 rounded-full bg-obsidian/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white backdrop-blur">
            Before
          </span>
          <span className="absolute top-4 right-4 rounded-full bg-gold px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-obsidian">
            After
          </span>

          <div
            className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,0.5)]"
            style={{ left: `${pos}%` }}
          />
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(pos)}
            onChange={(e) => setPos(Number(e.target.value))}
            aria-label="Reveal before and after"
            className="peer absolute inset-0 size-full cursor-ew-resize opacity-0"
            onPointerDown={(e) => e.preventDefault()}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-gold text-obsidian shadow-xl peer-focus-visible:ring-4 peer-focus-visible:ring-gold-glow/60"
            style={{ left: `${pos}%` }}
          >
            <ChevronsLeftRight className="size-5" />
          </span>
        </div>
      </div>
    </section>
  );
}
