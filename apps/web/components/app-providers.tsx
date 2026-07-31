"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { SessionProvider } from "./session-provider";

const queryClient = new QueryClient();

export function AppProviders({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <div data-mounted={mounted ? "true" : "false"}>{children}</div>
      </SessionProvider>
    </QueryClientProvider>
  );
}
