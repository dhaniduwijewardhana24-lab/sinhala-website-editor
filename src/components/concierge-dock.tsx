import { CalendarCheck, MessageSquareText, Phone } from "lucide-react";
import { PHONE_HREF } from "@/lib/site-data";
import { useConcierge } from "./concierge-provider";

function LiveDot() {
  return (
    <span className="relative flex size-2.5" aria-hidden="true">
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70" />
      <span className="relative inline-flex size-2.5 rounded-full bg-emerald-400" />
    </span>
  );
}

export function ConciergeDock() {
  const { openBooking, openChat } = useConcierge();

  return (
    <>
      {/* Desktop floating dock */}
      <aside
        aria-label="Concierge actions"
        className="fixed right-6 bottom-6 z-40 hidden w-64 flex-col gap-1.5 rounded-2xl border border-white/12 bg-slate-900/75 p-2 shadow-2xl shadow-black/40 backdrop-blur-xl md:flex"
      >
        <p className="flex items-center gap-2 px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
          <LiveDot /> Estate Concierge
        </p>
        <a
          href={PHONE_HREF}
          className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/8"
        >
          <span className="relative flex size-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
            <Phone className="size-4" aria-hidden="true" />
            <span className="absolute -top-0.5 -right-0.5">
              <LiveDot />
            </span>
          </span>
          <span className="flex flex-col">
            Call 24/7
            <span className="text-xs font-normal text-white/50">Avg. answer in 9 seconds</span>
          </span>
        </a>
        <button
          type="button"
          onClick={openBooking}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-white transition-colors hover:bg-white/8"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-gold/15 text-gold-glow">
            <CalendarCheck className="size-4" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            Book Appointment
            <span className="text-xs font-normal text-white/50">Takes about 15 seconds</span>
          </span>
        </button>
        <button
          type="button"
          onClick={openChat}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-white transition-colors hover:bg-white/8"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-white/8 text-white">
            <MessageSquareText className="size-4" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            Quick Message
            <span className="text-xs font-normal text-white/50">A project lead replies</span>
          </span>
        </button>
      </aside>

      {/* Mobile sticky bar */}
      <nav
        aria-label="Concierge actions"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-white/12 bg-slate-900/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      >
        <a
          href={PHONE_HREF}
          className="flex flex-col items-center gap-1 py-3 text-xs font-semibold text-white"
        >
          <span className="flex items-center gap-1.5">
            <Phone className="size-4 text-emerald-300" aria-hidden="true" />
            <LiveDot />
          </span>
          Call 24/7
        </a>
        <button
          type="button"
          onClick={openBooking}
          className="flex flex-col items-center gap-1 bg-gold py-3 text-xs font-bold text-obsidian"
        >
          <CalendarCheck className="size-4" aria-hidden="true" />
          Book
        </button>
        <button
          type="button"
          onClick={openChat}
          className="flex flex-col items-center gap-1 py-3 text-xs font-semibold text-white"
        >
          <MessageSquareText className="size-4" aria-hidden="true" />
          Message
        </button>
      </nav>
    </>
  );
}
