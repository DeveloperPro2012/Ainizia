import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ainizia",
  description: "Questionario tecnico, stack e prompt per un nuovo prodotto digitale.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
