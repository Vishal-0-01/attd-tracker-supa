import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { DataProvider } from "@/lib/dataStore";
import Nav from "@/components/Nav";
import AppGate from "@/components/AppGate";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jbMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jbmono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Attendance",
  description: "Personal attendance tracker",
};

export const viewport: Viewport = {
  themeColor: "#0a0d12",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${jbMono.variable} min-h-screen bg-base-950 font-sans text-base-100 antialiased`}
      >
        <DataProvider>
          <AppGate>
            <Nav />
            <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
              {children}
            </main>
          </AppGate>
        </DataProvider>
      </body>
    </html>
  );
}
