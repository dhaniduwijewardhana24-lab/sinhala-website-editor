import { useEffect, useRef, useState } from "react";
import { SendHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Message = { from: "lead" | "you"; text: string };

const QUICK_REPLIES = [
  "I have hail damage",
  "Quote for a new roof",
  "Copper gutters",
  "Insurance claim help",
];

export function ChatDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      from: "lead",
      text: "Good day, this is Marcus from the SW Developers estate team. What can we help you protect today?",
    },
  ]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((m) => [...m, { from: "you", text: trimmed }]);
    setDraft("");
    window.setTimeout(() => {
      setMessages((m) => [
        ...m,
        {
          from: "lead",
          text: "Thank you. I have flagged this for a senior estimator. Leave your number or email and we will reach you within 15 minutes, or call (214) 892-4410 any time.",
        },
      ]);
    }, 900);
  };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="chat-title"
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md border-l border-white/12 bg-charcoal p-0 text-white shadow-2xl"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-white/10 p-5">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-gold font-heading text-sm font-bold text-obsidian">
              MR
            </span>
            <div>
              <h2 id="chat-title" className="text-base font-bold">
                Marcus Reed
              </h2>
              <p className="flex items-center gap-1.5 text-xs text-white/55">
                <span className="size-2 rounded-full bg-emerald-400" aria-hidden="true" /> Senior
                Project Lead · Online
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="rounded-full p-2 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close messages"
          >
            <X className="size-5" />
          </button>
        </header>

        <div
          ref={listRef}
          className="flex flex-1 flex-col gap-3 overflow-y-auto p-5"
          aria-live="polite"
        >
          {messages.map((m, i) => (
            <p
              key={i}
              className={cn(
                "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                m.from === "lead"
                  ? "self-start rounded-tl-sm bg-white/8 text-white/90"
                  : "self-end rounded-tr-sm bg-gold text-obsidian",
              )}
            >
              {m.text}
            </p>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 px-5 pb-3">
          {QUICK_REPLIES.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => send(q)}
              className="rounded-full border border-white/12 px-3 py-1.5 text-xs text-white/75 transition-colors hover:border-gold hover:text-white"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          className="flex items-center gap-2 border-t border-white/10 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
        >
          <label htmlFor="chat-input" className="sr-only">
            Your message
          </label>
          <input
            id="chat-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.nativeEvent.isComposing || e.keyCode === 229))
                e.preventDefault();
            }}
            placeholder="Type your message…"
            className="flex-1 rounded-full border border-white/12 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-white/40 focus:border-gold"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="flex size-11 items-center justify-center rounded-full bg-gold text-obsidian transition-colors hover:bg-gold-glow"
          >
            <SendHorizontal className="size-4" />
          </button>
        </form>
      </div>
    </dialog>
  );
}
