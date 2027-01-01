import type { Metadata } from "next";
import "./globals.css";

const siteTitle = "Cerca.tn | سوق تونس للبيع والشراء والخدمات وفرص العمل";
const siteDescription =
  "Cerca.tn سوق تونسي مفتوح للأفراد والمحلات والشركات: بيع وشراء المنتجات، الخدمات، العقارات، السيارات وفرص العمل في كامل تونس. Marché tunisien de petites annonces, produits, services et emplois dans les 24 gouvernorats.";

export const metadata: Metadata = {
  metadataBase: new URL("https://cerca.tn"),
  title: siteTitle,
  description: siteDescription,
  applicationName: "Cerca.tn",
  alternates: {
    canonical: "/"
  },
  openGraph: {
    type: "website",
    url: "https://cerca.tn",
    siteName: "Cerca.tn",
    locale: "ar_TN",
    alternateLocale: ["fr_TN"],
    title: siteTitle,
    description: siteDescription
  },
  twitter: {
    card: "summary",
    title: siteTitle,
    description: siteDescription
  },
  robots: {
    index: true,
    follow: true
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
