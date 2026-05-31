import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Phone, Mail, MapPin, Clock, Package, Truck, RotateCcw, HelpCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Help & Support – Shipping, Returns & FAQs | ValleyNuts",
  description:
    "Get help with your ValleyNuts Kashmiri dry fruits order. Track shipments, understand our return policy, read FAQs, or contact our support team. Mon–Sat, 9am–6pm IST.",
  alternates: { canonical: "https://www.valleynuts.shop/support" },
  openGraph: {
    title: "Help & Support | ValleyNuts – Kashmiri Dry Fruits",
    description:
      "Shipping info, return policy, FAQs & contact details for ValleyNuts customer support.",
    url: "https://www.valleynuts.shop/support",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
};

const faqs = [
  {
    question: "What is your shipping policy?",
    answer: "We offer free shipping on all orders over ₹499. For orders below ₹499, a flat shipping fee of ₹49 applies. Delivery typically takes 3-5 business days for metro cities and 5-7 business days for other locations.",
  },
  {
    question: "How do I track my order?",
    answer: "Once your order is shipped, you will receive an email with a tracking link. You can also track your order by logging into your account and visiting the 'Orders' section.",
  },
  {
    question: "What is your return policy?",
    answer: "We accept returns within 7 days of delivery if the product is unused and in its original packaging. For damaged or defective items, please contact us within 48 hours of delivery with photos.",
  },
  {
    question: "Are your products lab tested?",
    answer: "Yes, all our products undergo rigorous lab testing for aflatoxins, moisture content, and purity. We are FSSAI certified and follow strict quality control measures.",
  },
  {
    question: "Do you offer bulk or corporate orders?",
    answer: "Yes, we offer special pricing for bulk orders and corporate gifting. Please contact us at corporate@valleynuts.shop or call us at +91 98765 43210 for a custom quote.",
  },
  {
    question: "How should I store dry fruits?",
    answer: "Store in an airtight container in a cool, dry place away from direct sunlight. For extended freshness, you can refrigerate nuts and seeds. Always check the best before date on the package.",
  },
];

const contactInfo = [
  {
    icon: Phone,
    title: "Phone",
    details: ["+91 98765 43210", "Mon-Sat, 9am-6pm IST"],
  },
  {
    icon: Mail,
    title: "Email",
    details: ["hello@valleynuts.shop", "corporate@valleynuts.shop"],
  },
  {
    icon: MapPin,
    title: "Address",
    details: ["123 Business Park", "Mumbai, Maharashtra 400001"],
  },
  {
    icon: Clock,
    title: "Working Hours",
    details: ["Monday - Saturday", "9:00 AM - 6:00 PM IST"],
  },
];

export default function SupportPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link href="/" className="hover:text-walnut">Home</Link>
        <span>/</span>
        <span className="text-walnut">Support</span>
      </div>

      <h1 className="text-3xl font-bold text-walnut mb-8">Help & Support</h1>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <Link href="#faq">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-4 text-center">
              <HelpCircle className="h-8 w-8 mx-auto mb-2 text-terracotta" />
              <p className="font-medium text-sm">FAQs</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="#shipping">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-4 text-center">
              <Truck className="h-8 w-8 mx-auto mb-2 text-earth" />
              <p className="font-medium text-sm">Shipping</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="#returns">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-4 text-center">
              <RotateCcw className="h-8 w-8 mx-auto mb-2 text-sage" />
              <p className="font-medium text-sm">Returns</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="#contact">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-4 text-center">
              <Phone className="h-8 w-8 mx-auto mb-2 text-gold" />
              <p className="font-medium text-sm">Contact</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid lg:grid-cols-2 gap-12">
        {/* FAQs */}
        <div>
          <h2 id="faq" className="text-2xl font-bold text-walnut mb-6">Frequently Asked Questions</h2>
          <Accordion className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left font-medium">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        {/* Contact Form */}
        <div id="contact">
          <h2 className="text-2xl font-bold text-walnut mb-6">Contact Us</h2>
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" placeholder="Your name" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="your@email.com" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" placeholder="How can we help?" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" placeholder="Tell us more about your query..." rows={4} />
              </div>
              <Button className="w-full bg-terracotta hover:bg-terracotta/90">
                Send Message
              </Button>
            </CardContent>
          </Card>

          {/* Contact Info */}
          <div className="grid grid-cols-2 gap-4 mt-6">
            {contactInfo.map((info) => (
              <div key={info.title} className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                  <info.icon className="h-5 w-5 text-earth" />
                </div>
                <div>
                  <p className="font-medium text-sm">{info.title}</p>
                  {info.details.map((detail) => (
                    <p key={detail} className="text-xs text-muted-foreground">{detail}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Shipping Info */}
      <div id="shipping" className="mt-16">
        <h2 className="text-2xl font-bold text-walnut mb-6">Shipping Information</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <Package className="h-10 w-10 text-terracotta mb-4" />
              <h3 className="font-semibold text-walnut mb-2">Packaging</h3>
              <p className="text-sm text-muted-foreground">
                All orders are carefully packed in protective packaging to ensure your products arrive in perfect condition.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <Truck className="h-10 w-10 text-earth mb-4" />
              <h3 className="font-semibold text-walnut mb-2">Delivery Time</h3>
              <p className="text-sm text-muted-foreground">
                Metro cities: 3-5 business days. Other locations: 5-7 business days. Remote areas may take longer.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <RotateCcw className="h-10 w-10 text-sage mb-4" />
              <h3 className="font-semibold text-walnut mb-2">Returns</h3>
              <p className="text-sm text-muted-foreground">
                7-day return policy for unused products in original packaging. Contact us for return instructions.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
