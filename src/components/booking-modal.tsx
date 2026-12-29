import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarCheck, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

const TIMES = ["8:00 AM", "10:30 AM", "1:00 PM", "3:30 PM", "5:30 PM"];

function nextBusinessDays(count: number) {
  const days: Date[] = [];
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  while (days.length < count) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) days.push(new Date(d));
  }
  return days;
}

export function BookingModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const days = useMemo(() => nextBusinessDays(6), []);
  const [day, setDay] = useState<number | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  const handleClose = () => {
    onClose();
    if (confirmed) {
      setConfirmed(false);
      setDay(null);
      setTime(null);
      setName("");
      setPhone("");
    }
  };

  const ready =
    day !== null && time && name.trim().length > 1 && phone.replace(/\D/g, "").length >= 7;

  return (
    <dialog
      ref={ref}
      onClose={handleClose}
      aria-labelledby="booking-title"
      className="m-auto w-[min(92vw,32rem)] rounded-3xl border border-white/12 bg-charcoal p-0 text-white shadow-2xl"
    >
      <div className="flex items-start justify-between gap-4 border-b border-white/10 p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-glow">
            Free Estate Inspection
          </p>
          <h2 id="booking-title" className="mt-1 text-2xl font-bold">
            Reserve your{" "}
            <span className="font-serif font-medium italic text-gold-glow">drone survey</span>
          </h2>
        </div>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          className="rounded-full p-2 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Close booking"
        >
          <X className="size-5" />
        </button>
      </div>

      {confirmed ? (
        <div className="flex flex-col items-center gap-3 p-10 text-center" role="status">
          <span className="flex size-14 items-center justify-center rounded-full bg-gold/15 text-gold-glow">
            <Check className="size-7" aria-hidden="true" />
          </span>
          <h3 className="text-xl font-bold">You&apos;re booked, {name.split(" ")[0]}.</h3>
          <p className="max-w-xs leading-relaxed text-white/65">
            {days[day!].toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}{" "}
            at {time}. Your project lead will text {phone} to confirm within the hour.
          </p>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="mt-3 rounded-full bg-gold px-6 py-2.5 text-sm font-bold text-obsidian transition-colors hover:bg-gold-glow"
          >
            Done
          </button>
        </div>
      ) : (
        <form
          className="flex flex-col gap-6 p-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (ready) setConfirmed(true);
          }}
        >
          <fieldset>
            <legend className="mb-3 text-sm font-semibold text-white/80">1. Pick a day</legend>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {days.map((d, i) => (
                <button
                  key={d.toISOString()}
                  type="button"
                  aria-pressed={day === i}
                  onClick={() => setDay(i)}
                  className={cn(
                    "flex flex-col items-center rounded-xl border py-2 text-xs transition-colors",
                    day === i
                      ? "border-gold bg-gold/15 text-white"
                      : "border-white/12 text-white/70 hover:border-white/30",
                  )}
                >
                  <span className="uppercase">
                    {d.toLocaleDateString("en-US", { weekday: "short" })}
                  </span>
                  <span className="font-heading text-lg font-bold">{d.getDate()}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 text-sm font-semibold text-white/80">2. Pick a time</legend>
            <div className="flex flex-wrap gap-2">
              {TIMES.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={time === t}
                  onClick={() => setTime(t)}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm transition-colors",
                    time === t
                      ? "border-gold bg-gold/15 text-white"
                      : "border-white/12 text-white/70 hover:border-white/30",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="grid gap-3 sm:grid-cols-2">
            <legend className="mb-3 text-sm font-semibold text-white/80">3. Your details</legend>
            <label className="flex flex-col gap-1.5 text-xs text-white/60">
              Full name
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                className="rounded-xl border border-white/12 bg-white/5 px-3 py-2.5 text-sm text-white outline-none focus:border-gold"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs text-white/60">
              Mobile number
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                className="rounded-xl border border-white/12 bg-white/5 px-3 py-2.5 text-sm text-white outline-none focus:border-gold"
              />
            </label>
          </fieldset>
          <button
            type="submit"
            disabled={!ready}
            className="flex items-center justify-center gap-2 rounded-full bg-gold py-3.5 text-sm font-bold text-obsidian shadow-lg shadow-gold/25 transition-colors hover:bg-gold-glow disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CalendarCheck className="size-4" aria-hidden="true" />
            Confirm Inspection
          </button>
        </form>
      )}
    </dialog>
  );
}
