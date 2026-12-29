import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={cn("size-10", className)}>
      <rect
        x="1"
        y="1"
        width="46"
        height="46"
        rx="11"
        className="fill-charcoal stroke-gold/40"
        strokeWidth="1"
      />
      <path
        d="M8 27 24 12l16 15"
        fill="none"
        className="stroke-gold-glow"
        strokeWidth="3.4"
        strokeLinejoin="miter"
      />
      <path d="M14 29v9h20v-9" fill="none" className="stroke-gold" strokeWidth="2.4" />
      <path d="M21.5 38v-5h5v5" fill="none" className="stroke-gold" strokeWidth="2" />
      <path d="M30 15.5V11h3.6v7.8" fill="none" className="stroke-gold" strokeWidth="2" />
    </svg>
  );
}

export function BrandTitle({ className }: { className?: string }) {
  return (
    <span className={cn("flex flex-col leading-none", className)}>
      <span className="font-heading text-lg font-extrabold tracking-tight md:text-xl">
        <span className="brand-shimmer-gold">SW</span>{" "}
        <span className="brand-shimmer-white">Developers</span>
      </span>
      <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.22em] text-white/55">
        Architectural Roofing Division
      </span>
    </span>
  );
}
