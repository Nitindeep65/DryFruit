import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import dynamic from "next/dynamic";

const AuthModal = dynamic(() => import("@/components/auth-modal").then((mod) => mod.AuthModal), {
  ssr: false,
});

const CookieConsent = dynamic(() => import("@/components/cookie-consent").then((mod) => mod.CookieConsent), {
  ssr: false,
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const siteUrl = "https://www.valleynuts.shop";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ValleyNuts – Premium Kashmiri Dry Fruits | Almonds, Walnuts, Cashews",
    template: "%s | ValleyNuts",
  },
  description:
    "Buy premium lab-tested dry fruits online – Kashmiri walnuts, California almonds, Medjool dates, cashews & more. Free shipping on orders ₹499+. FSSAI certified. Direct from farms.",
  keywords: [
    "buy dry fruits online india",
    "kashmiri walnuts online",
    "premium almonds india",
    "dry fruits free shipping",
    "FSSAI certified dry fruits",
    "cashews online india",
    "medjool dates india",
    "dry fruit gift box",
    "healthy snacks india",
    "lab tested dry fruits",
  ],
  authors: [{ name: "ValleyNuts", url: siteUrl }],
  creator: "ValleyNuts",
  publisher: "ValleyNuts",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "ValleyNuts",
    title: "ValleyNuts – Premium Kashmiri Dry Fruits | Almonds, Walnuts, Cashews",
    description:
      "Buy premium lab-tested dry fruits online – Kashmiri walnuts, California almonds, Medjool dates, cashews & more. Free shipping on orders ₹499+.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "ValleyNuts – Premium Kashmiri Dry Fruits",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ValleyNuts – Premium Kashmiri Dry Fruits",
    description:
      "Lab-tested almonds, walnuts, cashews & more. Direct from Kashmiri farms. Free shipping on ₹499+.",
    images: ["/og-image.jpg"],
    creator: "@valleynuts_in",
  },
  alternates: {
    canonical: siteUrl,
  },
  category: "food",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background font-sans">
        <AuthProvider>
          {children}
          <AuthModal />
          <CookieConsent />
          <Analytics />
        </AuthProvider>
      </body>
    </html>
  );
}
