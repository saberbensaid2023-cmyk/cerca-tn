import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cerca.tn — Lo que buscas, más cerca",
  description: "سوق تونس المفتوح للبيع والشراء والخدمات وفرص العمل.",
  metadataBase: new URL("https://cerca.tn"),
  applicationName: "Cerca.tn"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
