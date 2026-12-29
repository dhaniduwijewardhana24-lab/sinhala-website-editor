import { Mail, MapPin, Phone } from "lucide-react";
import { NAV_LINKS, PHONE_DISPLAY, PHONE_HREF } from "@/lib/site-data";
import { BrandTitle, LogoMark } from "./logo-mark";

export function SiteFooter() {
  return (
    <footer className="bg-obsidian pb-28 text-white md:pb-10">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid gap-12 border-b border-white/10 py-16 md:grid-cols-[1.3fr_1fr_1fr]">
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <LogoMark />
              <BrandTitle />
            </div>
            <p className="max-w-sm leading-relaxed text-white/55">
              Architectural roofing for distinguished homes across North Texas and the South of
              England. Surveyed by drone, built by our own master crews.
            </p>
          </div>
          <nav aria-label="Footer">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-glow">
              Explore
            </h2>
            <ul className="mt-5 flex flex-col gap-3">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-white/65 transition-colors hover:text-white">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-glow">
              Concierge
            </h2>
            <ul className="mt-5 flex flex-col gap-4 text-white/65">
              <li>
                <a
                  href={PHONE_HREF}
                  className="flex items-center gap-3 transition-colors hover:text-white"
                >
                  <Phone className="size-4 text-gold-glow" aria-hidden="true" /> {PHONE_DISPLAY} ·
                  24/7
                </a>
              </li>
              <li>
                <a
                  href="mailto:contact@swdevelopers.com"
                  className="flex items-center gap-3 transition-colors hover:text-white"
                >
                  <Mail className="size-4 text-gold-glow" aria-hidden="true" />{" "}
                  contact@swdevelopers.com
                </a>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="size-4 text-gold-glow" aria-hidden="true" /> 2100 McKinney Ave,
                Dallas, TX 75201
              </li>
            </ul>
          </div>
        </div>
        <p className="py-8 text-center text-xs leading-relaxed text-white/45">
          © 2027 SW Developers. All Rights Reserved. | License #TX-84920 | contact@swdevelopers.com
        </p>
      </div>
    </footer>
  );
}
