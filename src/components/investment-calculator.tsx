import { useState } from "react";
import { cn } from "@/lib/utils";
import { useConcierge } from "./concierge-provider";
import { GoldWrite } from "./gold-write";

const TIERS = [
  {
    id: "designer",
    label: "Designer Shingle",
    note: "GAF Grand Canyon®, CertainTeed Grand Manor®",
    rate: [9, 13],
  },
  { id: "metal", label: "Standing Seam Metal", note: "24-gauge Kynar 500® finish", rate: [15, 21] },
  {
    id: "slate",
    label: "Natural Slate & Copper",
    note: "Vermont or Welsh slate, copper details",
    rate: [26, 38],
  },
] as const;

const URGENCY = [
  { id: "plan", label: "Planning ahead", note: "3+ months", mult: 0.96 },
  { id: "season", label: "This season", note: "Within 6 weeks", mult: 1 },
  { id: "storm", label: "Storm damage", note: "Emergency response", mult: 1.08 },
] as const;

const fmt = (n: number) =>
  `$${(n >= 1000 ? Math.round(n / 500) * 500 : Math.round(n)).toLocaleString("en-US")}`;

export function InvestmentCalculator() {
  const [size, setSize] = useState(3200);
  const [tier, setTier] = useState<(typeof TIERS)[number]["id"]>("designer");
  const [urgency, setUrgency] = useState<(typeof URGENCY)[number]["id"]>("season");
  const { openBooking } = useConcierge();

  const t = TIERS.find((x) => x.id === tier)!;
  const u = URGENCY.find((x) => x.id === urgency)!;
  const roofArea = size * 1.35;
  const low = roofArea * t.rate[0] * u.mult;
  const high = roofArea * t.rate[1] * u.mult;
  const monthly = low * 0.0099;

  return (
    <section id="estimator" className="bg-obsidian py-24 text-white md:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[1fr_26rem]">
        <div className="flex flex-col gap-10">
          <div className="flex flex-col gap-4">
            <GoldWrite
              className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-glow"
              text="Roof Investment Calculator"
            />
            <h2 className="text-balance text-4xl font-bold leading-tight md:text-5xl">
              Know your number in{" "}
              <span className="font-serif font-medium italic text-gold-glow">three</span> steps.
            </h2>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-baseline justify-between gap-4">
              <label htmlFor="home-size" className="font-heading text-lg font-bold">
                <span className="mr-2 text-gold-glow">Step 1.</span>Home size
              </label>
              <output htmlFor="home-size" className="font-heading text-2xl font-bold">
                {size >= 5000 ? "5,000+" : size.toLocaleString("en-US")}{" "}
                <span className="text-sm font-medium text-white/50">sq ft</span>
              </output>
            </div>
            <input
              id="home-size"
              type="range"
              min={1500}
              max={5000}
              step={100}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-full accent-gold"
            />
            <div className="flex justify-between text-xs text-white/40">
              <span>1,500</span>
              <span>5,000+</span>
            </div>
          </div>

          <fieldset className="flex flex-col gap-4">
            <legend className="mb-4 font-heading text-lg font-bold">
              <span className="mr-2 text-gold-glow">Step 2.</span>Material tier
            </legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {TIERS.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  aria-pressed={tier === x.id}
                  onClick={() => setTier(x.id)}
                  className={cn(
                    "flex flex-col gap-1 rounded-2xl border p-4 text-left transition-colors",
                    tier === x.id
                      ? "border-gold bg-gold/10"
                      : "border-white/12 bg-white/3 hover:border-white/30",
                  )}
                >
                  <span className="font-semibold">{x.label}</span>
                  <span className="text-xs leading-relaxed text-white/50">{x.note}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-4">
            <legend className="mb-4 font-heading text-lg font-bold">
              <span className="mr-2 text-gold-glow">Step 3.</span>Urgency
            </legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {URGENCY.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  aria-pressed={urgency === x.id}
                  onClick={() => setUrgency(x.id)}
                  className={cn(
                    "flex flex-col gap-1 rounded-2xl border p-4 text-left transition-colors",
                    urgency === x.id
                      ? "border-gold bg-gold/10"
                      : "border-white/12 bg-white/3 hover:border-white/30",
                  )}
                >
                  <span className="font-semibold">{x.label}</span>
                  <span className="text-xs text-white/50">{x.note}</span>
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <aside
          aria-live="polite"
          className="flex flex-col gap-6 self-start rounded-3xl border border-gold/40 bg-slate-900/75 p-8 shadow-[0_0_60px_-20px_rgba(245,158,11,0.5)] backdrop-blur-xl lg:sticky lg:top-28"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
            Estimated investment
          </p>
          <p className="font-heading text-4xl font-extrabold leading-tight md:text-5xl">
            {fmt(low)}
            <span className="block text-2xl font-bold text-white/50">to {fmt(high)}</span>
          </p>
          <dl className="flex flex-col gap-3 border-y border-white/10 py-5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-white/55">Roof surface</dt>
              <dd className="font-semibold">
                {Math.round(roofArea).toLocaleString("en-US")} sq ft
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-white/55">System</dt>
              <dd className="font-semibold">{t.label}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-white/55">Financing from</dt>
              <dd className="font-semibold text-gold-glow">{fmt(monthly)}/mo</dd>
            </div>
          </dl>
          <p className="text-xs leading-relaxed text-white/45">
            Includes tear-off, decking repairs up to 3 sheets, underlayment, ventilation, permits
            and cleanup. Final quote after a free drone inspection.
          </p>
          <button
            type="button"
            onClick={openBooking}
            className="rounded-full bg-gold py-4 text-sm font-bold text-obsidian transition-colors hover:bg-gold-glow"
          >
            Lock In My Inspection
          </button>
        </aside>
      </div>
    </section>
  );
}
