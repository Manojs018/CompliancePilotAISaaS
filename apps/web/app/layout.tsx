import "./globals.css";
import type { Metadata } from "next";
import { AppProviders } from "@/components/app-providers";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "CompliancePilot AI",
  description: "Your Autonomous AI Compliance & Security Engineer"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
