import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { RootOverlays } from "@/components/root-overlays";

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
    "Kashmiri Mamra Almonds GI Tagged",
    "premium walnuts Kashmir",
    "lab tested dry fruits India"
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
          <RootOverlays />
          <Analytics />
        </AuthProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": [
                {
                  "@type": "Question",
                  "name": "Are ValleyNuts dry fruits lab tested?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Yes, every single batch of our almonds, walnuts, and other dry fruits undergoes third-party lab testing for purity, safety, and nutritional value."
                  }
                },
                {
                  "@type": "Question",
                  "name": "Where do ValleyNuts dry fruits come from?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "We source directly from local farms in Kashmir, including regions like Budgam, Shopian, Kargil, and Pahalgam, ensuring authentic, high-quality GI-tagged produce."
                  }
                },
                {
                  "@type": "Question",
                  "name": "What is the delivery time for ValleyNuts orders?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "We deliver across India in 3 to 5 business days, with free shipping on all orders above ₹499."
                  }
                }
              ]
            })
          }}
        />
      </body>
    </html>
  );
}
