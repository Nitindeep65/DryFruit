import type { Metadata, Viewport } from "next";
import { Figtree, Marcellus } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { SHOP } from "@/lib/shop-facts";
import { RootOverlays } from "@/components/root-overlays";

const text = Figtree({ variable: "--font-sans", subsets: ["latin"] });
const display = Marcellus({ variable: "--font-display", subsets: ["latin"], weight: "400" });

const description =
  "Buy Kashmiri walnuts and almonds, dried apricots, dates, cherries and mountain honey online in India. The origin of every product is on its page. Free delivery on orders of ₹499 or more.";

// Each page sets its own canonical address. One set here would tell Google that
// every page without its own is a copy of the home page.
export const metadata: Metadata = {
  metadataBase: new URL(SHOP.url),
  title: {
    default: "ValleyNuts – Kashmiri dry fruits, nuts and honey online",
    template: "%s | ValleyNuts",
  },
  description,
  authors: [{ name: SHOP.name, url: SHOP.url }],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SHOP.name,
    // No title or text here: a shared link then shows those of its own page.
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Bowls of walnuts, almonds, cashews, dates, cherries and apricots" }],
  },
  twitter: { card: "summary_large_image", images: ["/og-image.jpg"] },
  category: "food",
  // Codes that show Google and Bing that the shop is ours. They are set at the host and are not secret.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    ...(process.env.BING_SITE_VERIFICATION && { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }),
  },
  icons: { icon: "/logo-mark.png", apple: "/logo-mark.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Lets the page know how much room the phone's home bar takes.
  viewportFit: "cover",
  themeColor: "#24331D",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${text.variable} ${display.variable} h-full antialiased`}>
      <body className="min-h-full bg-background font-sans">
        <AuthProvider>
          {children}
          <RootOverlays />
        </AuthProvider>
      </body>
    </html>
  );
}
