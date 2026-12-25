import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";

import { AppShell } from "@/components/shared/AppShell";
import { WorkspaceProvider } from "@/components/shared/WorkspaceContext";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "GeM Advisory Desk — Tender, BOQ Repair & AI Bid Intelligence",
  description:
    "Private GeM procurement intelligence workspace for BOQ re-categorization, deterministic eligibility rules, Margin Lab floor protection, and citation-backed AI bid advisory.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "GeM Desk",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F223D",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        <WorkspaceProvider>
          <AppShell>{children}</AppShell>
        </WorkspaceProvider>
      </body>
    </html>
  );
}
