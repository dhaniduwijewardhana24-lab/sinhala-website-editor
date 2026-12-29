import { useState } from "react";
import { Menu, Phone, X } from "lucide-react";
import { NAV_LINKS, PHONE_DISPLAY, PHONE_HREF } from "@/lib/site-data";
import { BrandTitle, LogoMark } from "./logo-mark";
import { useConcierge } from "./concierge-provider";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { openBooking } = useConcierge();

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-2xl border border-white/12 bg-slate-900/70 px-4 py-3 shadow-xl shadow-black/20 backdrop-blur-xl md:px-6">
        <a href="#top" className="flex items-center gap-3" aria-label="SW Developers home">
          <LogoMark />
          <BrandTitle />
        </a>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="text-sm font-medium text-white/70 transition-colors hover:text-gold-glow"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={PHONE_HREF}
            className="hidden items-center gap-2 text-sm font-semibold text-white transition-colors hover:text-gold-glow xl:flex"
          >
            <Phone className="size-4 text-gold-glow" aria-hidden="true" />
            <span className="flex flex-col leading-tight">
              <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/50">
                24/7 Line
              </span>
              {PHONE_DISPLAY}
            </span>
          </a>
          <button
            type="button"
            onClick={openBooking}
            className="hidden rounded-full bg-gold px-5 py-2.5 text-sm font-bold text-obsidian shadow-[0_0_24px_-4px_rgba(245,158,11,0.6)] transition-all hover:bg-gold-glow hover:shadow-[0_0_32px_-2px_rgba(245,158,11,0.8)] sm:block"
          >
            Book Free Inspection
          </button>
          <button
            type="button"
            className="rounded-lg p-2 text-white lg:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="mx-auto mt-2 max-w-7xl rounded-2xl border border-white/12 bg-slate-900/90 p-4 backdrop-blur-xl lg:hidden"
        >
          <ul className="flex flex-col">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-3 py-3 text-base font-medium text-white/85 hover:bg-white/5"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-4">
            <a
              href={PHONE_HREF}
              className="flex items-center gap-2 px-3 py-2 font-semibold text-white"
            >
              <Phone className="size-4 text-gold-glow" aria-hidden="true" /> {PHONE_DISPLAY}
            </a>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                openBooking();
              }}
              className="rounded-full bg-gold py-3 text-sm font-bold text-obsidian"
            >
              Book Free Inspection
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
