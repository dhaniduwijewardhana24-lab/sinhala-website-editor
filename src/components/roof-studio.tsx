import { useEffect, useRef, useState } from "react";
import {
  Clapperboard,
  Download,
  Eye,
  Home,
  Loader2,
  Move3d,
  Plane,
  Square,
  Sun,
  Wind,
  Hourglass,
  Orbit,
} from "lucide-react";
import grassDiff from "@/assets/grass-diff.jpg.asset.json";
import grassNor from "@/assets/grass-nor.jpg.asset.json";
import skyHdr from "@/assets/sky.hdr.asset.json";
import { DRONE_DURATIONS, type DroneDuration } from "@/lib/drone-path";
import type { CameraView, EstateScene } from "@/lib/estate-scene";
import { ROOF_COLORS } from "@/lib/site-data";
import { cn } from "@/lib/utils";
import { useConcierge } from "./concierge-provider";
import { GoldWrite } from "./gold-write";

const VIEW_BUTTONS: { id: CameraView; label: string; icon: typeof Eye }[] = [
  { id: "front", label: "Front Estate View", icon: Eye },
  { id: "top", label: "Top-Down Aerial Roof View", icon: Plane },
  { id: "tour", label: "360° Drone Fly-Around Tour", icon: Orbit },
  { id: "inside", label: "Look Inside the Home", icon: Home },
];

type DroneState = "idle" | "playing" | "recording";

export function RoofStudio() {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<EstateScene | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);
  const [view, setView] = useState<CameraView>("front");
  const [pulseKey, setPulseKey] = useState(0);
  const [droneSeconds, setDroneSeconds] = useState<DroneDuration>(20);
  const [droneState, setDroneState] = useState<DroneState>("idle");
  const [droneLeft, setDroneLeft] = useState(0);
  const [droneNote, setDroneNote] = useState<string | null>(null);
  const { openBooking } = useConcierge();

  useEffect(() => {
    let disposed = false;
    import("@/lib/estate-scene")
      .then(({ EstateScene }) => {
        if (disposed || !mountRef.current) return;
        try {
          sceneRef.current = new EstateScene(mountRef.current, ROOF_COLORS[0]?.hex ?? "#18181B", {
            sky: skyHdr.url,
            grass: grassDiff.url,
            grassNormal: grassNor.url,
          });
          setReady(true);
        } catch {
          setFailed(true);
        }
      })
      .catch(() => setFailed(true));
    return () => {
      disposed = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  const selectColor = (i: number) => {
    setActive(i);
    setPulseKey((k) => k + 1);
    const picked = ROOF_COLORS[i];
    if (picked) sceneRef.current?.setRoofColor(picked.hex);
  };

  // count the remaining seconds down while the drone flies
  useEffect(() => {
    if (droneState === "idle") return;
    const id = window.setInterval(() => setDroneLeft((n) => Math.max(0, n - 1)), 1000);
    return () => window.clearInterval(id);
  }, [droneState]);

  const finishDrone = () => {
    setDroneState("idle");
    setView("front");
    sceneRef.current?.setView("front");
  };

  const playDrone = async () => {
    const scene = sceneRef.current;
    if (!scene || droneState !== "idle") return;
    setDroneNote(null);
    setDroneLeft(droneSeconds);
    setDroneState("playing");
    await scene.playDroneShot(droneSeconds);
    finishDrone();
  };

  const downloadDrone = async () => {
    const scene = sceneRef.current;
    if (!scene || droneState !== "idle") return;
    setDroneNote(null);
    setDroneLeft(droneSeconds);
    setDroneState("recording");
    try {
      const { blob, extension } = await scene.recordDroneShot(droneSeconds);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sw-developers-drone-shot-${droneSeconds}s.${extension}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setDroneNote("Your drone video has been downloaded.");
    } catch {
      setDroneNote(
        "This browser cannot record video. Try a recent version of Chrome, Edge or Safari.",
      );
    }
    finishDrone();
  };

  const stopDrone = () => sceneRef.current?.stopDroneShot();

  const selectView = (v: CameraView) => {
    if (droneState !== "idle") return;
    if (v === "tour" && view === "tour") {
      sceneRef.current?.stopTour();
      setView("front");
      return;
    }
    setView(v);
    sceneRef.current?.setView(v);
  };

  const color = ROOF_COLORS[active] ?? ROOF_COLORS[0]!;
  const stats = [
    { icon: Wind, label: "Wind rating", value: `${color.wind} mph` },
    { icon: Hourglass, label: "Lifespan", value: `${color.lifespan}+ yrs` },
    { icon: Sun, label: "Solar reflectivity", value: `${color.reflectivity}%` },
  ];

  return (
    <section id="studio" className="relative bg-charcoal py-24 text-white md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-col gap-4 md:max-w-3xl">
          <GoldWrite
            className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-glow"
            text="Interactive 3D Drone Roof Studio"
          />
          <h2 className="text-balance text-4xl font-bold leading-tight md:text-5xl">
            See your estate in{" "}
            <span className="font-serif font-medium italic text-gold-glow">ten signature</span> roof
            colours before a single shingle is ordered.
          </h2>
          <GoldWrite
            className="max-w-2xl text-pretty leading-relaxed text-white/60"
            swell={1.03}
            text="Drag to orbit, scroll or pinch to zoom. Fly the drone overhead to inspect every hip, ridge and dormer, look inside the home, then switch finishes in real time."
          />
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="flex min-w-0 flex-col gap-4">
            <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-obsidian">
              <div
                ref={mountRef}
                className="h-[420px] w-full sm:h-[520px] lg:h-[640px]"
                aria-label="Interactive 3D model of a luxury estate roof"
                role="img"
              />

              {!ready && !failed && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/60">
                  <Loader2 className="size-6 animate-spin text-gold-glow" aria-hidden="true" />
                  <span className="text-sm">Preparing the drone…</span>
                </div>
              )}
              {failed && (
                <div className="absolute inset-0 flex items-center justify-center p-8 text-center text-sm text-white/60">
                  Your browser could not start WebGL. Try a recent version of Chrome, Safari or Edge
                  to use the 3D studio.
                </div>
              )}

              {pulseKey > 0 && (
                <span
                  key={pulseKey}
                  aria-hidden="true"
                  className="studio-pulse pointer-events-none absolute top-1/2 left-1/2 size-[140%] rounded-full border-2"
                  style={{ borderColor: color.hex, boxShadow: `0 0 80px ${color.hex}` }}
                />
              )}

              {droneState === "recording" && (
                <div className="pointer-events-none absolute top-4 right-4 flex items-center gap-2 rounded-full bg-red-600/90 px-3 py-1.5 text-xs font-bold text-white">
                  <span className="size-2 animate-pulse rounded-full bg-white" aria-hidden="true" />
                  REC {droneLeft}s
                </div>
              )}

              <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 rounded-full border border-white/12 bg-slate-900/75 px-3 py-1.5 text-xs text-white/70 backdrop-blur-xl">
                <Move3d className="size-3.5 text-gold-glow" aria-hidden="true" />
                Drag to rotate · Scroll to zoom
              </div>

              <div className="absolute inset-x-3 bottom-3 flex flex-wrap justify-center gap-2 md:inset-x-auto md:right-4 md:bottom-4 md:left-4 md:justify-start">
                {VIEW_BUTTONS.map(({ id, label, icon: Icon }) => {
                  const on = view === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => selectView(id)}
                      className={cn(
                        "flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold backdrop-blur-xl transition-all sm:text-sm",
                        on
                          ? "border-gold bg-gold text-obsidian shadow-[0_0_24px_-4px_rgba(245,158,11,0.7)]"
                          : "border-white/15 bg-slate-900/75 text-white hover:border-gold/60",
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-4",
                          id === "tour" && on && "animate-spin [animation-duration:3s]",
                        )}
                        aria-hidden="true"
                      />
                      {id === "tour" && on ? "Stop Tour" : label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-4 rounded-3xl border border-white/12 bg-slate-900/75 p-5 backdrop-blur-xl md:flex-row md:items-center md:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-gold-glow">
                  <Clapperboard className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-heading text-base font-bold">Cinematic Drone Shot</p>
                  <p className="text-sm leading-relaxed text-white/55" aria-live="polite">
                    {droneState === "recording"
                      ? `Recording your video… ${droneLeft}s left. Keep this tab open.`
                      : droneState === "playing"
                        ? `Flying… ${droneLeft}s left.`
                        : (droneNote ??
                          "Flies in from far away, circles the home, then rises above the roof.")}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="radiogroup"
                  aria-label="Drone shot length"
                  className="flex rounded-full border border-white/15 p-1"
                >
                  {DRONE_DURATIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      role="radio"
                      aria-checked={droneSeconds === d}
                      disabled={droneState !== "idle"}
                      onClick={() => setDroneSeconds(d)}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50",
                        droneSeconds === d
                          ? "bg-white text-obsidian"
                          : "text-white/70 hover:text-white",
                      )}
                    >
                      {d}s
                    </button>
                  ))}
                </div>
                {droneState === "idle" ? (
                  <>
                    <button
                      type="button"
                      disabled={!ready}
                      onClick={playDrone}
                      className="flex items-center gap-2 rounded-full bg-gold px-4 py-2.5 text-sm font-bold text-obsidian transition-colors hover:bg-gold-glow disabled:opacity-50"
                    >
                      <Plane className="size-4" aria-hidden="true" />
                      Play Drone Shot
                    </button>
                    <button
                      type="button"
                      disabled={!ready}
                      onClick={downloadDrone}
                      className="flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-gold hover:text-gold-glow disabled:opacity-50"
                    >
                      <Download className="size-4" aria-hidden="true" />
                      Download Video
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={stopDrone}
                    className="flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-gold"
                  >
                    <Square className="size-4" aria-hidden="true" />
                    Stop
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5 rounded-3xl border border-white/12 bg-slate-900/75 p-6 backdrop-blur-xl">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/45">
                Selected finish
              </p>
              <p
                key={color.name}
                className="rise-in mt-2 font-heading text-2xl font-bold leading-tight"
              >
                {color.name}
              </p>
              <p className="mt-1 text-sm text-white/55">
                {color.material} · Popular in {color.origin}
              </p>
            </div>

            <div role="radiogroup" aria-label="Roof colour" className="grid grid-cols-5 gap-3">
              {ROOF_COLORS.map((c, i) => {
                const on = i === active;
                return (
                  <button
                    key={c.hex}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={c.name}
                    title={c.name}
                    onClick={() => selectColor(i)}
                    className={cn(
                      "relative aspect-square rounded-full ring-offset-2 ring-offset-charcoal transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-glow",
                      on ? "ring-2 ring-gold-glow" : "ring-1 ring-white/15",
                    )}
                    style={{
                      background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.45), transparent 42%), radial-gradient(circle at 70% 80%, rgba(0,0,0,0.45), transparent 60%), ${c.hex}`,
                    }}
                  >
                    {on && pulseKey > 0 && (
                      <span
                        key={pulseKey}
                        aria-hidden="true"
                        className="swatch-ripple absolute inset-0 rounded-full border-2 border-gold-glow"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <dl className="grid grid-cols-3 gap-2 border-t border-white/10 pt-5">
              {stats.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex flex-col gap-1.5 rounded-2xl bg-white/5 p-3">
                  <Icon className="size-4 text-gold-glow" aria-hidden="true" />
                  <dt className="text-[11px] leading-tight text-white/50">{label}</dt>
                  <dd key={`${label}-${value}`} className="rise-in font-heading text-lg font-bold">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-auto flex flex-col gap-3 border-t border-white/10 pt-5">
              <p className="text-sm leading-relaxed text-white/60">
                Love <span className="text-white">{color.name}</span>? Our designers will bring
                physical samples to your home.
              </p>
              <button
                type="button"
                onClick={openBooking}
                className="rounded-full bg-gold py-3 text-sm font-bold text-obsidian transition-colors hover:bg-gold-glow"
              >
                Request Samples &amp; Inspection
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
