import { ArrowRight, Box, ShieldCheck, Star } from "lucide-react";
import { PHOTOS } from "@/lib/site-data";
import { EstimateForm } from "./estimate-form";
import { GoldWrite } from "./gold-write";

export function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden bg-obsidian">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <img
          src={PHOTOS.hero}
          alt="Modern luxury estate at dusk with a dark architectural roof and glowing interior"
          className="ken-burns size-full object-cover"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/85 to-obsidian/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/60" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pt-36 pb-20 md:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:pt-44 lg:pb-28">
        <div className="flex flex-col items-start gap-7">
          <p className="rise-in flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-glow">
            <ShieldCheck className="size-4" aria-hidden="true" />
            GAF Master Elite® Top 2% • Licensed &amp; Insured
          </p>

          <h1
            aria-label="Protecting Luxury Estates With Architectural Mastery."
            className="hero-gold-to-white text-balance text-5xl font-extrabold leading-[1.02] sm:text-6xl xl:text-7xl"
          >
            {["Protecting", "Luxury", "Estates", "With", "Architectural"].map((word, i) => (
              <span
                key={word}
                aria-hidden="true"
                className="gold-write inline-block"
                style={{ animationDelay: `${i * 140}ms` }}
              >
                {word}&nbsp;
              </span>
            ))}
            <span
              aria-hidden="true"
              className="gold-write inline-block font-serif font-medium italic"
              style={{ animationDelay: "700ms" }}
            >
              Mastery.
            </span>
          </h1>

          <GoldWrite
            className="max-w-xl text-pretty text-lg leading-relaxed text-white/70"
            swell={1.03}
            text="Slate, copper, standing seam and designer shingle systems engineered for Texas hail and British weather. Every roof is surveyed by drone, built by our own crews, and backed by a 50-year GAF Golden Pledge® warranty."
          />

          <div className="rise-in flex flex-wrap gap-3 [animation-delay:600ms]">
            <a
              href="#studio"
              className="flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-sm font-bold text-obsidian shadow-[0_0_30px_-6px_rgba(245,158,11,0.7)] transition-all hover:bg-gold-glow"
            >
              <Box className="size-4" aria-hidden="true" />
              Launch 3D Drone Roof Studio
            </a>
            <a
              href="#estimator"
              className="flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-gold hover:text-gold-glow"
            >
              Get Instant Estimate
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </div>

          <div className="rise-in flex items-center gap-4 pt-2 [animation-delay:800ms]">
            <div className="flex" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-4 fill-gold-glow text-gold-glow" />
              ))}
            </div>
            <p className="text-sm text-white/60">
              <span className="font-semibold text-white">4.9 / 5</span> from 1,240 verified estate
              owners
            </p>
          </div>
        </div>

        <EstimateForm />
      </div>
    </section>
  );
}
