import { Award, BadgeCheck, Gem, ShieldCheck, Star } from "lucide-react";

const ITEMS = [
  { icon: Award, title: "GAF Master Elite", note: "Top 2% of roofers" },
  { icon: Gem, title: "Owens Corning", note: "Platinum Preferred" },
  { icon: BadgeCheck, title: "CertainTeed", note: "Select ShingleMaster" },
  { icon: Star, title: "BBB A+", note: "Accredited Business" },
  { icon: ShieldCheck, title: "$5M Liability", note: "Fully insured" },
];

export function TrustStrip() {
  return (
    <section aria-label="Certifications" className="border-b border-ink/8 bg-alabaster">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-8 px-5 py-10 sm:grid-cols-3 md:px-8 lg:grid-cols-5">
        {ITEMS.map(({ icon: Icon, title, note }) => (
          <li
            key={title}
            className="flex items-center gap-3 grayscale transition hover:grayscale-0"
          >
            <Icon className="size-7 shrink-0 text-ink/70" strokeWidth={1.5} aria-hidden="true" />
            <span className="flex flex-col leading-tight">
              <span className="font-heading text-sm font-bold uppercase tracking-wide text-ink">
                {title}
              </span>
              <span className="text-xs text-ink/55">{note}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
