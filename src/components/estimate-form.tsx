import { useState } from "react";
import { CheckCircle2, Clock, Lock } from "lucide-react";

const SERVICES = [
  "Full Estate Roof Replacement",
  "Storm & Hail Damage Restoration",
  "Standing Seam Metal System",
  "Natural Slate or Clay Tile",
  "Copper Gutters & Flashing",
  "Leak Repair & Inspection",
];

const fieldClass =
  "w-full rounded-xl border border-white/12 bg-white/5 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/35 focus:border-gold focus:bg-white/8";

export function EstimateForm() {
  const [submitted, setSubmitted] = useState<{ name: string; ref: string } | null>(null);

  return (
    <div className="rise-in rounded-3xl border border-white/12 bg-slate-900/75 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl transition-colors [animation-delay:500ms] hover:border-gold/40 md:p-8">
      {submitted ? (
        <div className="flex flex-col items-center gap-4 py-10 text-center" role="status">
          <CheckCircle2 className="size-14 text-gold-glow" aria-hidden="true" />
          <h2 className="text-2xl font-bold text-white">Request received, {submitted.name}.</h2>
          <p className="max-w-xs leading-relaxed text-white/65">
            A senior estimator is pulling satellite measurements for your property now. Expect your
            estimate within 60 minutes.
          </p>
          <p className="rounded-full border border-white/12 px-4 py-1.5 font-mono text-xs text-white/60">
            Reference {submitted.ref}
          </p>
          <button
            type="button"
            onClick={() => setSubmitted(null)}
            className="text-sm font-semibold text-gold-glow hover:underline"
          >
            Submit another property
          </button>
        </div>
      ) : (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const name = String(data.get("name") ?? "")
              .trim()
              .split(" ")[0];
            setSubmitted({ name, ref: `SW-${Math.floor(100000 + Math.random() * 900000)}` });
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-white md:text-2xl">
              60-Second Instant Roof Estimate
            </h2>
            <Clock className="size-5 shrink-0 text-gold-glow" aria-hidden="true" />
          </div>
          <p className="-mt-2 text-sm leading-relaxed text-white/55">
            No site visit needed. We measure from satellite and drone data.
          </p>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-white/60">
            Service needed
            <select
              name="service"
              required
              defaultValue=""
              className={`${fieldClass} appearance-none`}
            >
              <option value="" disabled className="bg-charcoal">
                Select a service
              </option>
              {SERVICES.map((s) => (
                <option key={s} value={s} className="bg-charcoal">
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-white/60">
            Full name
            <input
              name="name"
              required
              minLength={2}
              maxLength={80}
              autoComplete="name"
              placeholder="Alexandra Whitmore"
              className={fieldClass}
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-xs font-medium text-white/60">
              Zip / Postcode
              <input
                name="zip"
                required
                maxLength={10}
                pattern="[A-Za-z0-9 \-]{3,10}"
                autoComplete="postal-code"
                placeholder="75205 or GU1 3AA"
                className={fieldClass}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-medium text-white/60">
              Phone or email
              <input
                name="contact"
                required
                maxLength={120}
                autoComplete="email"
                placeholder="you@estate.com"
                className={fieldClass}
              />
            </label>
          </div>
          <button
            type="submit"
            className="mt-2 rounded-full bg-gold py-4 text-sm font-bold text-obsidian shadow-[0_0_30px_-6px_rgba(245,158,11,0.7)] transition-colors hover:bg-gold-glow"
          >
            Get My Estimate
          </button>
          <p className="flex items-center justify-center gap-1.5 text-xs text-white/45">
            <Lock className="size-3" aria-hidden="true" /> Private and secure. We never sell your
            details.
          </p>
        </form>
      )}
    </div>
  );
}
