import { BadgeCheck, ChevronDown, Star } from "lucide-react";
import { GoldWrite } from "./gold-write";

const REVIEWS = [
  {
    quote:
      "They flew a drone over the house, showed us every cracked tile on an iPad, and had natural slate on within two weeks. The copper valleys are a work of art.",
    name: "Catherine Ellsworth",
    place: "Preston Hollow, Dallas",
    project: "Vermont slate & copper",
  },
  {
    quote:
      "After the hail storm our insurer offered half of what we needed. SW Developers met the adjuster on the roof and got the full replacement approved.",
    name: "Rajiv & Meera Kapoor",
    place: "Southlake, Texas",
    project: "Storm restoration",
  },
  {
    quote:
      "We tried Aged Copper Patina in their 3D studio and fell for it. The standing seam roof looks exactly as it did on screen, and the crew left the garden spotless.",
    name: "James Harcourt",
    place: "Surrey, United Kingdom",
    project: "Standing seam metal",
  },
];

const FAQS = [
  {
    q: "How long does a full estate roof replacement take?",
    a: "Most homes between 3,000 and 6,000 sq ft are completed in 7 to 14 working days. Slate and clay tile projects can take longer; your project lead gives you a day-by-day schedule before work begins.",
  },
  {
    q: "Do you work directly with my insurance company?",
    a: "Yes. We document damage with drone imagery, meet your adjuster on site, and prepare a line-item supplement so your claim reflects the true cost of restoration.",
  },
  {
    q: "What warranty comes with my roof?",
    a: "As a GAF Master Elite® contractor we can register the GAF Golden Pledge® warranty: 50 years on materials and 25 years on workmanship, backed by the manufacturer.",
  },
  {
    q: "Is the free inspection really free?",
    a: "Completely. There is no obligation, and you keep the full drone report and photos whether or not you choose us.",
  },
  {
    q: "Do you offer financing?",
    a: "We offer terms from 12 to 180 months with approved lenders, including 0% options for 18 months on qualifying projects.",
  },
];

export function ReviewsFaq() {
  return (
    <>
      <section id="reviews" className="bg-alabaster py-24 text-ink md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="flex max-w-3xl flex-col gap-4">
            <GoldWrite
              className="text-xs font-semibold uppercase tracking-[0.22em] text-gold"
              text="Verified Homeowners"
            />
            <h2 className="text-balance text-4xl font-bold leading-tight md:text-5xl">
              Trusted with the homes people{" "}
              <span className="font-serif font-medium italic text-gold">love most</span>.
            </h2>
          </div>
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {REVIEWS.map((r) => (
              <li
                key={r.name}
                className="flex flex-col gap-6 rounded-3xl border border-ink/8 bg-card p-8 shadow-sm transition hover:border-gold/50 hover:shadow-xl"
              >
                <div className="flex gap-0.5" role="img" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="size-4 fill-gold text-gold" aria-hidden="true" />
                  ))}
                </div>
                <blockquote className="font-serif text-xl leading-relaxed text-ink/85 italic">
                  &ldquo;{r.quote}&rdquo;
                </blockquote>
                <footer className="mt-auto flex flex-col gap-1 border-t border-ink/8 pt-5">
                  <span className="flex items-center gap-1.5 font-semibold">
                    {r.name}
                    <BadgeCheck className="size-4 text-gold" aria-label="Verified homeowner" />
                  </span>
                  <span className="text-sm text-ink/55">
                    {r.place} · {r.project}
                  </span>
                </footer>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="faq-title" className="bg-stone py-24 text-ink md:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="flex flex-col gap-4">
            <GoldWrite
              className="text-xs font-semibold uppercase tracking-[0.22em] text-gold"
              text="Questions"
            />
            <h2
              id="faq-title"
              className="text-balance text-4xl font-bold leading-tight md:text-5xl"
            >
              Straight answers,{" "}
              <span className="font-serif font-medium italic text-gold">no fine print</span>.
            </h2>
          </div>
          <div className="flex flex-col">
            {FAQS.map((f, i) => (
              <details
                key={f.q}
                name="faq"
                open={i === 0}
                className="group border-b border-ink/12 py-2"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown
                    className="size-5 shrink-0 text-gold transition-transform duration-300 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="faq-body pb-5 leading-relaxed text-ink/65">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
