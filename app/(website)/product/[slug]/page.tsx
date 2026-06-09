import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug as dbGetProductBySlug, listProducts } from "@/lib/persistence/products";
import { convertDBProduct } from "@/lib/product-conversion";
import ProductPageClient from "./product-client";

interface Props {
  params: Promise<{ slug: string }>;
}

async function getDynamicProduct(slug: string) {
  try {
    const result = await dbGetProductBySlug(slug);
    if (!result) return null;
    return convertDBProduct(result.product as any);
  } catch (error) {
    console.error("Error fetching product by slug:", error);
    return null;
  }
}

export async function generateStaticParams() {
  try {
    const { products } = await listProducts({ limit: 100 });
    return products.map((p) => ({ slug: p.slug }));
  } catch (error) {
    console.error("Error in generateStaticParams:", error);
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getDynamicProduct(slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  const defaultVariant = product.variants[0];
  const title = `${product.name} – Buy Online | ValleyNuts`;
  const description = `${product.shortDescription}. Sourced from ${product.origin}. FSSAI certified, lab-tested. Starting ₹${defaultVariant.price} for ${defaultVariant.weight}${defaultVariant.weightUnit}. Free shipping ₹499+.`;

  return {
    title,
    description,
    keywords: [
      product.name.toLowerCase(),
      `buy ${product.name.toLowerCase()} online`,
      `${product.origin.toLowerCase()} ${product.category}`,
      `kashmiri ${product.category}`,
      "kashmiri dry fruits online",
      "authentic kashmir valley nuts",
      ...product.tags,
      "lab tested dry fruits india",
      "FSSAI certified",
      "GI tagged kashmir",
    ],
    alternates: {
      canonical: `https://www.valleynuts.shop/product/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `https://www.valleynuts.shop/product/${slug}`,
      type: "website",
      images: [
        {
          url: product.images[0] ?? "/og-image.jpg",
          width: 800,
          height: 800,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [product.images[0] ?? "/og-image.jpg"],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getDynamicProduct(slug);

  if (!product) notFound();

  // Product JSON-LD schema
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images,
    brand: {
      "@type": "Brand",
      name: "ValleyNuts",
    },
    sku: product.variants[0].sku,
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      sku: v.sku,
      price: v.price,
      priceCurrency: "INR",
      availability: v.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `https://www.valleynuts.shop/product/${product.slug}`,
      seller: { "@type": "Organization", name: "ValleyNuts" },
    })),
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
      bestRating: 5,
      worstRating: 1,
    },
    additionalProperty: product.certifications.map((cert) => ({
      "@type": "PropertyValue",
      name: "Certification",
      value: cert,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <ProductPageClient product={product} />
    </>
  );
}
