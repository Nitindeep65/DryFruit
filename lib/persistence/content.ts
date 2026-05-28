import { readJsonFile, writeJsonFile } from "@/lib/file-store";

export type Testimonial = {
  id: string;
  name: string;
  location: string;
  avatar: string;
  rating: number;
  text: string;
  product: string;
  visible: boolean;
  featured: boolean;
};

export type SiteContent = {
  hero: {
    title: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    badge: string;
  };
  kashmir: {
    title: string;
    description: string;
    highlight: string;
  };
  whyUs: {
    title: string;
    description: string;
    points: string[];
  };
  announcement: {
    enabled: boolean;
    text: string;
    link: string;
    linkText: string;
  };
  seo: {
    metaTitle: string;
    metaDescription: string;
    keywords: string;
    ogImage: string;
  };
  reviews: {
    showOnHomepage: boolean;
    minRating: number;
    maxDisplay: number;
  };
  testimonials: Testimonial[];
  updatedAt: string;
};

const FILE = "content.json";

export function defaultContent(): SiteContent {
  return {
    hero: {
      title: "Everyday Nutrition, Honest Dry Fruits",
      subtitle:
        "From gym bags to gift boxes – premium almonds, walnuts, dates & more. Transparent pricing, trusted sourcing, delivered fresh.",
      ctaPrimary: "Shop Now",
      ctaSecondary: "Explore Gifting",
      badge: "🌿 FSSAI Certified · Lab Tested",
    },
    kashmir: {
      title: "From the Pristine Valleys of Kashmir",
      description:
        "Our premium walnuts and saffron are sourced directly from the pristine valleys of Kashmir, where the perfect climate and rich soil create nature's finest dry fruits.",
      highlight: "Direct from Kashmiri farmers",
    },
    whyUs: {
      title: "Why Choose ValleyNuts?",
      description: "Quality, transparency, and trust in every bite",
      points: [
        "Lab-tested for purity and quality",
        "Direct sourcing from farms",
        "No artificial preservatives",
        "FSSAI certified products",
      ],
    },
    announcement: {
      enabled: true,
      text: "🎉 Free shipping on orders above ₹499 · Use code FIRST10 for 10% off your first order",
      link: "/shop",
      linkText: "Shop Now",
    },
    seo: {
      metaTitle: "ValleyNuts - Premium Quality Dry Fruits | India to the World",
      metaDescription:
        "Everyday nutrition, honest dry fruits – from India to the world. Premium almonds, walnuts, cashews, dates & more.",
      keywords: "dry fruits online, premium almonds, kashmiri walnuts, cashews india",
      ogImage: "/og-image.jpg",
    },
    reviews: { showOnHomepage: true, minRating: 4, maxDisplay: 6 },
    testimonials: [
      {
        id: "t1",
        name: "Rahul Sharma",
        location: "Mumbai",
        avatar: "RS",
        rating: 5,
        text: "Best quality almonds I've ever had. The freshness is unmatched and delivery was super fast.",
        product: "Premium California Almonds",
        visible: true,
        featured: true,
      },
      {
        id: "t2",
        name: "Priya Patel",
        location: "Delhi",
        avatar: "PP",
        rating: 5,
        text: "Kashmiri walnuts are absolutely divine. You can taste the difference in quality.",
        product: "Kashmiri Walnuts",
        visible: true,
        featured: true,
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}

export async function getContent(): Promise<SiteContent> {
  return readJsonFile(FILE, defaultContent());
}

export async function saveContent(partial: Partial<SiteContent>): Promise<SiteContent> {
  const current = await getContent();
  const next = { ...current, ...partial, updatedAt: new Date().toISOString() };
  await writeJsonFile(FILE, next);
  return next;
}
