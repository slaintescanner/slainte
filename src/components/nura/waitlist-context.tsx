import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type WaitlistContextValue = {
  open: boolean;
  openWaitlist: () => void;
  setOpen: (value: boolean) => void;
};

const WaitlistContext = createContext<WaitlistContextValue | null>(null);

export function WaitlistProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openWaitlist = useCallback(() => setOpen(true), []);
  const value = useMemo(() => ({ open, openWaitlist, setOpen }), [open, openWaitlist]);
  return <WaitlistContext.Provider value={value}>{children}</WaitlistContext.Provider>;
}

export function useWaitlist() {
  const ctx = useContext(WaitlistContext);
  if (!ctx) throw new Error("useWaitlist must be used inside WaitlistProvider");
  return ctx;
}
