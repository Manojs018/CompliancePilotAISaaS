"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { readStoredAccessToken, writeStoredAccessToken } from "@/lib/session";

type SessionContextValue = {
  token: string | null;
  hydrated: boolean;
  setToken: (token: string | null) => void;
  clearSession: () => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setTokenState(readStoredAccessToken());
    setHydrated(true);
  }, []);

  const setToken = (nextToken: string | null) => {
    writeStoredAccessToken(nextToken);
    setTokenState(nextToken);
  };

  const clearSession = () => setToken(null);

  return (
    <SessionContext.Provider value={{ token, hydrated, setToken, clearSession }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);

  if (!context) {
    throw new Error("useSession must be used within a SessionProvider");
  }

  return context;
}
