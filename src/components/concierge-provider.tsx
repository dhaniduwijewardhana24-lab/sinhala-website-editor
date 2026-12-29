import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { BookingModal } from "./booking-modal";
import { ChatDrawer } from "./chat-drawer";
import { ConciergeDock } from "./concierge-dock";

type ConciergeContextValue = {
  openBooking: () => void;
  openChat: () => void;
};

const ConciergeContext = createContext<ConciergeContextValue | null>(null);

export function useConcierge() {
  const ctx = useContext(ConciergeContext);
  if (!ctx) throw new Error("useConcierge must be used inside ConciergeProvider");
  return ctx;
}

export function ConciergeProvider({ children }: { children: React.ReactNode }) {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const openBooking = useCallback(() => {
    setChatOpen(false);
    setBookingOpen(true);
  }, []);
  const openChat = useCallback(() => {
    setBookingOpen(false);
    setChatOpen(true);
  }, []);
  const value = useMemo(() => ({ openBooking, openChat }), [openBooking, openChat]);

  return (
    <ConciergeContext.Provider value={value}>
      {children}
      <ConciergeDock />
      <BookingModal open={bookingOpen} onClose={() => setBookingOpen(false)} />
      <ChatDrawer open={chatOpen} onClose={() => setChatOpen(false)} />
    </ConciergeContext.Provider>
  );
}
