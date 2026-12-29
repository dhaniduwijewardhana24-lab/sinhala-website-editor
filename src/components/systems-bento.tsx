import { ArrowUpRight, CloudLightning, Droplets, Home, Layers } from "lucide-react";
import { PHOTOS } from "@/lib/site-data";
import { cn } from "@/lib/utils";
import { GoldWrite } from "./gold-write";

const SYSTEMS = [
  {
    title: "Full Estate Roof Replacement",
    body: "Complete tear-off to the deck, ice and water shield, synthetic underlayment and your choice of slate, tile or designer shingle. One crew, start to finish.",
    tag: "From 7 working days",
    icon: Home,
    img: PHOTOS.replacement,
    alt: "Roofer working on a dark shingle roof beneath mature oak trees",
    span: "md:col-span-2 md:row-span-2",
  },
  {
    title: "Standing Seam Metal Systems",
    body: "Concealed-fastener panels roll-formed on site, rated to 160 mph winds.",
    tag: "60-year finish",
    icon: Layers,
    img: PHOTOS.metal,
    alt: "Modern home with clean metal and timber facade",
    span: "md:col-span-2",
  },
  {
    title: "24/7 Storm & Hail Restoration",
    body: "Emergency tarping within 4 hours and full insurance claim advocacy.",
    tag: "Crews on call",
    icon: CloudLightning,
    img: PHOTOS.storm,
    alt: "Stone and brick estate home with a multi-gable roof",
    span: "md:col-span-2",
  },
  {
    title: "Custom Copper Gutters & Flashing",
    body: "Hand-soldered half-round copper gutters, bay roofs and chimney flashing that patina beautifully over decades.",
    tag: "Hand-crafted in our shop",
    icon: Droplets,
    img: PHOTOS.copper,
    alt: "Craftsman home with white columns and detailed roofline",
    span: "md:col-span-4",
  },
];

export function SystemsBento() {
  return (
    <section id="systems" className="bg-alabaster py-24 text-ink md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex max-w-3xl flex-col gap-4">
          <GoldWrite
            className="text-xs font-semibold uppercase tracking-[0.22em] text-gold"
            text="Architectural Roofing Systems"
          />
          <h2 className="text-balance text-4xl font-bold leading-tight md:text-5xl">
            Four disciplines. <span className="font-serif font-medium italic text-gold">One</span>{" "}
            standard of craft.
          </h2>
        </div>

        <ul className="mt-12 grid auto-rows-[18rem] gap-4 md:grid-cols-4">
          {SYSTEMS.map(({ title, body, tag, icon: Icon, img, alt, span }, i) => (
            <li
              key={title}
              className={cn(
                "group relative isolate flex flex-col justify-end overflow-hidden rounded-3xl border border-ink/8 p-6 text-white md:p-8",
                span,
              )}
            >
              <img
                src={img}
                alt={alt}
                className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-obsidian via-obsidian/60 to-obsidian/5" />
              <div className="absolute inset-0 -z-10 rounded-3xl ring-1 ring-transparent ring-inset transition group-hover:ring-gold/60" />
              <div className="flex items-start justify-between gap-4">
                <span className="flex size-11 items-center justify-center rounded-xl border border-white/15 bg-slate-900/70 text-gold-glow backdrop-blur-xl">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <ArrowUpRight
                  className="size-5 text-white/50 transition group-hover:text-gold-glow"
                  aria-hidden="true"
                />
              </div>
              <div className="mt-auto flex flex-col gap-2 pt-6">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-glow">
                  {tag}
                </span>
                <h3
                  className={cn(
                    "font-bold leading-tight",
                    i === 0 ? "text-3xl md:text-4xl" : "text-xl",
                  )}
                >
                  {title}
                </h3>
                <p className="max-w-lg text-sm leading-relaxed text-white/70">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
