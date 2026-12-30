"use client";

import { useState, useEffect } from "react";
import {
  FileText, Globe, Sparkles, Save, Layout, Edit3, Eye, Star, Megaphone, CheckCircle2,
  Quote, Plus, Trash2, MapPin, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { NumberField } from "@/components/ui/number-field";
import { toast } from "sonner";

const initialContent = {
  hero: {
    title: "Everyday Nutrition, Honest Dry Fruits",
    subtitle: "From gym bags to gift boxes – premium almonds, walnuts, dates & more. Transparent pricing, trusted sourcing, delivered fresh.",
    ctaPrimary: "Shop Now",
    ctaSecondary: "Explore Gifting",
    badge: "🌿 FSSAI Certified · Lab Tested",
  },
  kashmir: {
    title: "From the Pristine Valleys of Kashmir",
    description: "Our premium walnuts and saffron are sourced directly from the pristine valleys of Kashmir, where the perfect climate and rich soil create nature's finest dry fruits.",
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
    metaDescription: "Everyday nutrition, honest dry fruits – from India to the world. Premium almonds, walnuts, cashews, dates & more.",
    keywords: "dry fruits online, premium almonds, kashmiri walnuts, cashews india",
    ogImage: "/og-image.jpg",
  },
  reviews: {
    showOnHomepage: true,
    minRating: 4,
    maxDisplay: 6,
  },
};

interface Testimonial {
  id: string;
  name: string;
  location: string;
  avatar: string;
  rating: number;
  text: string;
  product: string;
  visible: boolean;
  featured: boolean;
}

const initialTestimonials: Testimonial[] = [
  { id: "t1", name: "Rahul Sharma", location: "Mumbai", avatar: "RS", rating: 5, text: "Best quality almonds I've ever had. The freshness is unmatched and delivery was super fast. Will definitely order again!", product: "Premium California Almonds", visible: true, featured: true },
  { id: "t2", name: "Priya Patel", location: "Delhi", avatar: "PP", rating: 5, text: "Kashmiri walnuts are absolutely divine. You can taste the difference in quality compared to regular store-bought ones.", product: "Kashmiri Walnuts", visible: true, featured: true },
  { id: "t3", name: "Sneha Gupta", location: "Pune", avatar: "SG", rating: 5, text: "Ordered the festive gift box for Diwali and everyone loved it. Beautiful packaging and premium quality inside.", product: "Festive Celebration Box", visible: true, featured: false },
  { id: "t4", name: "Amit Kumar", location: "Bangalore", avatar: "AK", rating: 4, text: "Great trail mix for my gym sessions. High protein and tastes amazing. The portion size is generous too.", product: "Fitness Trail Mix", visible: true, featured: false },
  { id: "t5", name: "Kavya Nair", location: "Kochi", avatar: "KN", rating: 5, text: "The almond butter is pure gold. No added sugar, no preservatives — just pure almonds. Perfect for my morning toast.", product: "Natural Almond Butter", visible: false, featured: false },
];

const emptyTestimonial: Omit<Testimonial, "id"> = {
  name: "", location: "", avatar: "", rating: 5, text: "",
  product: "", visible: true, featured: false,
};

/** A button with only an icon. Its name (`aria-label`) shows above it on hover and focus. */
const iconButton =
  "relative h-7 w-7 rounded-lg flex items-center justify-center after:pointer-events-none after:absolute after:right-0 after:bottom-full after:mb-1 after:rounded-md after:bg-walnut after:px-2 after:py-1 after:text-xs after:whitespace-nowrap after:text-cream after:opacity-0 after:content-[attr(aria-label)] hover:after:opacity-100 focus-visible:after:opacity-100";

export default function ContentPage() {
  const [content, setContent] = useState(initialContent);
  const [hasChanges, setHasChanges] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initialTestimonials);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/content");
        const data = await res.json();
        if (data.success && data.content) {
          const { testimonials: t, ...rest } = data.content;
          setContent((c) => ({ ...c, ...rest }));
          if (t?.length) setTestimonials(t);
        }
      } catch {
        toast.error("Failed to load content");
      }
    })();
  }, []);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [isAddingTestimonial, setIsAddingTestimonial] = useState(false);
  const [testimonialForm, setTestimonialForm] = useState<Omit<Testimonial, "id">>(emptyTestimonial);
  const [testimonialFilter, setTestimonialFilter] = useState<"all" | "visible" | "hidden" | "featured">("all");

  const update = (section: keyof typeof content, field: string, value: unknown) => {
    setContent({ ...content, [section]: { ...content[section], [field]: value } });
    setHasChanges(true);
  };

  const persistContent = async (section: string) => {
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...content, testimonials }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`${section} content saved successfully`);
        setHasChanges(false);
      } else toast.error(data.error || "Save failed");
    } catch {
      toast.error("Failed to save content");
    }
  };

  const handleSave = (section: string) => {
    persistContent(section);
  };

  // Testimonial helpers
  const openAddTestimonial = () => {
    setEditingTestimonial(null);
    setTestimonialForm(emptyTestimonial);
    setIsAddingTestimonial(true);
  };

  const openEditTestimonial = (t: Testimonial) => {
    setEditingTestimonial(t);
    setTestimonialForm({ name: t.name, location: t.location, avatar: t.avatar, rating: t.rating, text: t.text, product: t.product, visible: t.visible, featured: t.featured });
    setIsAddingTestimonial(true);
  };

  const saveTestimonial = async () => {
    if (!testimonialForm.name.trim() || !testimonialForm.text.trim()) {
      toast.error("Name and testimonial text are required");
      return;
    }
    let next: Testimonial[];
    if (editingTestimonial) {
      next = testimonials.map(t => t.id === editingTestimonial.id ? { ...testimonialForm, id: t.id } : t);
    } else {
      const newT: Testimonial = { ...testimonialForm, id: `t${Date.now()}`, avatar: testimonialForm.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) };
      next = [...testimonials, newT];
    }
    setTestimonials(next);
    setIsAddingTestimonial(false);
    setEditingTestimonial(null);
    setTestimonialForm(emptyTestimonial);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...content, testimonials: next }),
      });
      const data = await res.json();
      if (data.success) toast.success(editingTestimonial ? "Testimonial updated" : "Testimonial added");
      else toast.error("Saved locally but API failed");
    } catch {
      toast.error("Failed to save testimonial");
    }
  };

  const deleteTestimonial = async (id: string) => {
    const next = testimonials.filter(t => t.id !== id);
    setTestimonials(next);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...content, testimonials: next }),
      });
      if ((await res.json()).success) toast.success("Testimonial deleted");
    } catch {
      toast.error("Failed to delete testimonial");
    }
  };

  const toggleTestimonialVisibility = (id: string) => {
    setTestimonials(testimonials.map(t => t.id === id ? { ...t, visible: !t.visible } : t));
  };

  const toggleTestimonialFeatured = (id: string) => {
    setTestimonials(testimonials.map(t => t.id === id ? { ...t, featured: !t.featured } : t));
  };

  const filteredTestimonials = testimonials.filter(t => {
    if (testimonialFilter === "visible") return t.visible;
    if (testimonialFilter === "hidden") return !t.visible;
    if (testimonialFilter === "featured") return t.featured;
    return true;
  });

  const metaTitleLen = content.seo.metaTitle.length;
  const metaDescLen = content.seo.metaDescription.length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-walnut">Content Management</h1>
          <p className="text-sm text-muted-foreground">Manage website copy, banners, and SEO</p>
        </div>
        <div className="flex items-center gap-2">
          {hasChanges && (
            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-xs">
              Unsaved Changes
            </Badge>
          )}
          <Button variant="outline" size="sm" className="gap-1.5 h-9 border-earth/20 text-sm"
            onClick={() => { setPreviewMode(!previewMode); toast.info(previewMode ? "Edit mode" : "Preview mode"); }}>
            <Eye className="h-3.5 w-3.5" /> {previewMode ? "Edit" : "Preview"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="hero" className="space-y-5">
        <TabsList className="bg-white border border-earth/15 p-1 h-auto flex-wrap gap-1">
          {[
            { value: "hero", icon: Layout, label: "Hero" },
            { value: "announcement", icon: Megaphone, label: "Banner" },
            { value: "kashmir", icon: Globe, label: "Heritage" },
            { value: "whyUs", icon: Sparkles, label: "Why Us" },
            { value: "testimonials", icon: Quote, label: "Testimonials" },
            { value: "reviews", icon: Star, label: "Reviews" },
            { value: "seo", icon: FileText, label: "SEO" },
          ].map(t => (
            <TabsTrigger key={t.value} value={t.value}
              className="text-xs gap-1.5 data-active:bg-walnut data-active:text-white h-8">
              <t.icon className="h-3.5 w-3.5" />{t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Hero Section */}
        <TabsContent value="hero" className="space-y-4">
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-walnut text-base flex items-center gap-2">
                <Edit3 className="h-4 w-4 text-terracotta" /> Hero Section
              </CardTitle>
              <CardDescription className="text-xs">The main banner on your homepage</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Badge Text</Label>
                <Input value={content.hero.badge} onChange={(e) => update("hero", "badge", e.target.value)} className="h-9" />
                <p className="text-xs text-muted-foreground">Small badge above the headline</p>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Main Headline</Label>
                <Input value={content.hero.title} onChange={(e) => update("hero", "title", e.target.value)} className="h-9 text-base font-medium" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Subtitle</Label>
                <Textarea value={content.hero.subtitle} onChange={(e) => update("hero", "subtitle", e.target.value)} rows={3} className="resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Primary CTA Button</Label>
                  <Input value={content.hero.ctaPrimary} onChange={(e) => update("hero", "ctaPrimary", e.target.value)} className="h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Secondary CTA Button</Label>
                  <Input value={content.hero.ctaSecondary} onChange={(e) => update("hero", "ctaSecondary", e.target.value)} className="h-9" />
                </div>
              </div>

              {/* Live Preview */}
              <div className="p-6 bg-gradient-to-br from-walnut to-earth rounded-xl mt-2">
                <p className="text-xs text-cream/50 mb-3 uppercase tracking-wider">Live Preview</p>
                <div className="inline-block bg-white/10 text-cream/80 text-xs px-3 py-1 rounded-full mb-3">{content.hero.badge}</div>
                <h1 className="text-2xl font-bold text-white mb-2">{content.hero.title}</h1>
                <p className="text-cream/70 text-sm mb-4">{content.hero.subtitle}</p>
                <div className="flex gap-3">
                  <span className="bg-terracotta text-white text-sm px-4 py-2 rounded-lg font-medium">{content.hero.ctaPrimary}</span>
                  <span className="border border-white/30 text-white text-sm px-4 py-2 rounded-lg font-medium">{content.hero.ctaSecondary}</span>
                </div>
              </div>

              <Button size="sm" className="bg-terracotta hover:bg-terracotta/90 h-9 gap-1.5" onClick={() => handleSave("Hero")}>
                <Save className="h-3.5 w-3.5" /> Save Hero Content
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Announcement Banner */}
        <TabsContent value="announcement" className="space-y-4">
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-walnut text-base flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-terracotta" /> Announcement Banner
              </CardTitle>
              <CardDescription className="text-xs">Top-of-page promotional banner</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-walnut">Enable Banner</p>
                  <p className="text-xs text-muted-foreground">Show the announcement bar on all pages</p>
                </div>
                <Switch checked={content.announcement.enabled} onCheckedChange={(v) => update("announcement", "enabled", v)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Banner Text</Label>
                <Input value={content.announcement.text} onChange={(e) => update("announcement", "text", e.target.value)} className="h-9" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Link URL</Label>
                  <Input value={content.announcement.link} onChange={(e) => update("announcement", "link", e.target.value)} className="h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Link Text</Label>
                  <Input value={content.announcement.linkText} onChange={(e) => update("announcement", "linkText", e.target.value)} className="h-9" />
                </div>
              </div>

              {content.announcement.enabled && (
                <div className="p-3 bg-walnut text-white rounded-lg text-sm text-center">
                  {content.announcement.text}
                  {content.announcement.linkText && (
                    <span className="ml-2 underline cursor-pointer">{content.announcement.linkText} →</span>
                  )}
                </div>
              )}

              <Button size="sm" className="bg-terracotta hover:bg-terracotta/90 h-9 gap-1.5" onClick={() => handleSave("Banner")}>
                <Save className="h-3.5 w-3.5" /> Save Banner
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Kashmir Heritage */}
        <TabsContent value="kashmir" className="space-y-4">
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-walnut text-base flex items-center gap-2">
                <Globe className="h-4 w-4 text-emerald-600" /> Kashmir Heritage Section
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Section Title</Label>
                <Input value={content.kashmir.title} onChange={(e) => update("kashmir", "title", e.target.value)} className="h-9" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Highlight Text</Label>
                <Input value={content.kashmir.highlight} onChange={(e) => update("kashmir", "highlight", e.target.value)} className="h-9" />
                <p className="text-xs text-muted-foreground">Short badge/highlight shown with the section</p>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Description</Label>
                <Textarea value={content.kashmir.description} onChange={(e) => update("kashmir", "description", e.target.value)} rows={4} className="resize-none" />
              </div>
              <div className="p-5 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border border-emerald-100">
                <p className="text-xs text-muted-foreground mb-2">Preview:</p>
                <div className="inline-block bg-emerald-100 text-emerald-700 text-xs px-2 py-0.5 rounded-full mb-2">{content.kashmir.highlight}</div>
                <h2 className="text-xl font-bold text-walnut mb-2">{content.kashmir.title}</h2>
                <p className="text-sm text-muted-foreground">{content.kashmir.description}</p>
              </div>
              <Button size="sm" className="bg-terracotta hover:bg-terracotta/90 h-9 gap-1.5" onClick={() => handleSave("Heritage")}>
                <Save className="h-3.5 w-3.5" /> Save Heritage Content
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Why Us */}
        <TabsContent value="whyUs" className="space-y-4">
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-walnut text-base flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-gold" /> Why Choose Us Section
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Section Title</Label>
                <Input value={content.whyUs.title} onChange={(e) => update("whyUs", "title", e.target.value)} className="h-9" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Section Description</Label>
                <Input value={content.whyUs.description} onChange={(e) => update("whyUs", "description", e.target.value)} className="h-9" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Key Points</Label>
                {content.whyUs.points.map((point, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-sage flex-shrink-0" />
                    <Input value={point} onChange={(e) => {
                      const pts = [...content.whyUs.points];
                      pts[i] = e.target.value;
                      update("whyUs", "points", pts);
                    }} className="h-8 text-sm" />
                  </div>
                ))}
              </div>
              <Button size="sm" className="bg-terracotta hover:bg-terracotta/90 h-9 gap-1.5" onClick={() => handleSave("Why Us")}>
                <Save className="h-3.5 w-3.5" /> Save Why Us Content
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Testimonials */}
        <TabsContent value="testimonials" className="space-y-4">
          {/* Stats bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Total", value: testimonials.length, color: "text-walnut" },
              { label: "Visible", value: testimonials.filter(t => t.visible).length, color: "text-sage" },
              { label: "Hidden", value: testimonials.filter(t => !t.visible).length, color: "text-muted-foreground" },
              { label: "Featured", value: testimonials.filter(t => t.featured).length, color: "text-amber-600" },
            ].map(s => (
              <Card key={s.label} className="border-0 shadow-sm bg-white">
                <CardContent className="p-3">
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Add / Edit Form */}
          {isAddingTestimonial ? (
            <Card className="border-0 shadow-sm bg-white border-l-4 border-l-terracotta">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-walnut text-base flex items-center gap-2">
                    <Quote className="h-4 w-4 text-terracotta" />
                    {editingTestimonial ? "Edit Testimonial" : "Add New Testimonial"}
                  </CardTitle>
                  <button onClick={() => { setIsAddingTestimonial(false); setEditingTestimonial(null); setTestimonialForm(emptyTestimonial); }}
                    className="h-7 w-7 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
                    <X className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Customer Name *</Label>
                    <Input value={testimonialForm.name}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, name: e.target.value, avatar: e.target.value.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) })}
                      placeholder="e.g., Rahul Sharma" className="h-9" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Location</Label>
                    <Input value={testimonialForm.location}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, location: e.target.value })}
                      placeholder="e.g., Mumbai" className="h-9" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Product Purchased</Label>
                  <Input value={testimonialForm.product}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, product: e.target.value })}
                    placeholder="e.g., Premium California Almonds" className="h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Rating *</Label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button key={star} type="button"
                        onClick={() => setTestimonialForm({ ...testimonialForm, rating: star })}
                        className="transition-transform hover:scale-110">
                        <Star className={`h-6 w-6 ${star <= testimonialForm.rating ? "text-amber-400 fill-amber-400" : "text-muted-foreground/30"}`} />
                      </button>
                    ))}
                    <span className="text-sm text-muted-foreground ml-2">{testimonialForm.rating} / 5</span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold">Testimonial Text *</Label>
                    <span className={`text-xs ${testimonialForm.text.length > 280 ? "text-red-500" : "text-muted-foreground"}`}>
                      {testimonialForm.text.length}/280
                    </span>
                  </div>
                  <Textarea value={testimonialForm.text}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, text: e.target.value })}
                    placeholder="What did the customer say about your product?" rows={3} className="resize-none" maxLength={300} />
                </div>
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <Switch checked={testimonialForm.visible}
                      onCheckedChange={(v) => setTestimonialForm({ ...testimonialForm, visible: v })} />
                    <Label className="text-sm cursor-pointer">Visible on site</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch checked={testimonialForm.featured}
                      onCheckedChange={(v) => setTestimonialForm({ ...testimonialForm, featured: v })} />
                    <Label className="text-sm cursor-pointer">Featured</Label>
                  </div>
                </div>

                {/* Live card preview */}
                {testimonialForm.name && testimonialForm.text && (
                  <div className="p-4 bg-muted/30 rounded-xl">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Card Preview</p>
                    <div className="bg-white rounded-xl p-4 shadow-sm border border-earth/10 max-w-sm">
                      <div className="flex items-center gap-1 mb-2">
                        {[1,2,3,4,5].map(s => (
                          <Star key={s} className={`h-3.5 w-3.5 ${s <= testimonialForm.rating ? "text-amber-400 fill-amber-400" : "text-muted-foreground/20"}`} />
                        ))}
                      </div>
                      <p className="text-sm text-muted-foreground italic leading-relaxed mb-3">&quot;{testimonialForm.text}&quot;</p>
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-terracotta to-earth flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {testimonialForm.avatar || "?"}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-walnut">{testimonialForm.name}</p>
                          <p className="text-[10px] text-muted-foreground">{testimonialForm.location}{testimonialForm.product ? ` · ${testimonialForm.product}` : ""}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button size="sm" className="bg-terracotta hover:bg-terracotta/90 h-9 gap-1.5" onClick={saveTestimonial}>
                    <Save className="h-3.5 w-3.5" /> {editingTestimonial ? "Update" : "Add Testimonial"}
                  </Button>
                  <Button size="sm" variant="outline" className="h-9 border-earth/20"
                    onClick={() => { setIsAddingTestimonial(false); setEditingTestimonial(null); setTestimonialForm(emptyTestimonial); }}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="flex items-center justify-between">
              {/* Filter pills */}
              <div className="flex items-center gap-1 bg-white rounded-lg border border-earth/15 p-1">
                {(["all", "visible", "hidden", "featured"] as const).map(f => (
                  <button key={f} onClick={() => setTestimonialFilter(f)}
                    className={`text-xs px-3 py-1.5 rounded-md font-medium capitalize transition-all ${testimonialFilter === f ? "bg-walnut text-white shadow-sm" : "text-muted-foreground hover:text-walnut"}`}>
                    {f}
                  </button>
                ))}
              </div>
              <Button size="sm" className="bg-terracotta hover:bg-terracotta/90 h-9 gap-1.5" onClick={openAddTestimonial}>
                <Plus className="h-3.5 w-3.5" /> Add Testimonial
              </Button>
            </div>
          )}

          {/* Testimonials list */}
          {!isAddingTestimonial && (
            <div className="space-y-3">
              {filteredTestimonials.length === 0 ? (
                <Card className="border-0 shadow-sm bg-white">
                  <CardContent className="py-12 text-center">
                    <Quote className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
                    <p className="text-sm text-muted-foreground">No testimonials in this filter</p>
                  </CardContent>
                </Card>
              ) : filteredTestimonials.map((t) => (
                <Card key={t.id} className={`border-0 shadow-sm transition-all ${!t.visible ? "opacity-60 bg-muted/30" : "bg-white"}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      {/* Avatar */}
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 ${t.featured ? "bg-gradient-to-br from-gold to-amber-600" : "bg-gradient-to-br from-earth to-walnut"}`}>
                        {t.avatar}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-semibold text-walnut">{t.name}</p>
                              {t.featured && (
                                <Badge className="bg-gold/20 text-amber-700 border-gold/30 border text-[10px] px-1.5 py-0 gap-0.5">
                                  <Star className="h-2.5 w-2.5 fill-amber-500" /> Featured
                                </Badge>
                              )}
                              {!t.visible && (
                                <Badge className="bg-muted text-muted-foreground border border-earth/20 text-[10px] px-1.5 py-0">
                                  Hidden
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5">
                              {t.location && (
                                <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                                  <MapPin className="h-3 w-3" />{t.location}
                                </span>
                              )}
                              {t.product && (
                                <span className="text-xs text-muted-foreground">· {t.product}</span>
                              )}
                            </div>
                          </div>
                          {/* Star rating */}
                          <div className="flex items-center gap-0.5 flex-shrink-0">
                            {[1,2,3,4,5].map(s => (
                              <Star key={s} className={`h-3.5 w-3.5 ${s <= t.rating ? "text-amber-400 fill-amber-400" : "text-muted-foreground/20"}`} />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground italic leading-relaxed">&quot;{t.text}&quot;</p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          onClick={() => toggleTestimonialFeatured(t.id)}
                          aria-label={t.featured ? "Unfeature" : "Feature"}
                          className={`${iconButton} transition-colors ${t.featured ? "bg-gold/20 text-amber-600 hover:bg-gold/30" : "hover:bg-muted text-muted-foreground hover:text-amber-500"}`}>
                          <Star className={`h-3.5 w-3.5 ${t.featured ? "fill-amber-500" : ""}`} />
                        </button>
                        <button
                          onClick={() => toggleTestimonialVisibility(t.id)}
                          aria-label={t.visible ? "Hide" : "Show"}
                          className={`${iconButton} transition-colors ${t.visible ? "hover:bg-muted text-sage hover:text-muted-foreground" : "hover:bg-muted text-muted-foreground hover:text-sage"}`}>
                          {t.visible ? <Eye className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5 opacity-40" />}
                        </button>
                        <button
                          onClick={() => openEditTestimonial(t)}
                          aria-label="Edit"
                          className={`${iconButton} hover:bg-muted text-muted-foreground hover:text-walnut transition-colors`}>
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => deleteTestimonial(t.id)}
                          aria-label="Delete"
                          className={`${iconButton} hover:bg-red-50 text-muted-foreground hover:text-red-600 transition-colors`}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Save note */}
          {!isAddingTestimonial && testimonials.length > 0 && (
            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-xl border border-earth/10">
              <p className="text-xs text-muted-foreground">
                {testimonials.filter(t => t.visible).length} of {testimonials.length} testimonials visible on site · {testimonials.filter(t => t.featured).length} featured
              </p>
              <Button size="sm" className="bg-terracotta hover:bg-terracotta/90 h-8 gap-1.5 text-xs" onClick={() => toast.success("Testimonial settings saved")}>
                <Save className="h-3 w-3" /> Save Changes
              </Button>
            </div>
          )}
        </TabsContent>

        {/* Reviews */}
        <TabsContent value="reviews" className="space-y-4">
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-walnut text-base flex items-center gap-2">
                <Star className="h-4 w-4 text-gold" /> Review Display Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-walnut">Show Reviews on Homepage</p>
                  <p className="text-xs text-muted-foreground">Display customer reviews section</p>
                </div>
                <Switch checked={content.reviews.showOnHomepage} onCheckedChange={(v) => update("reviews", "showOnHomepage", v)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="minRating" className="text-xs font-semibold">Minimum Rating to Show</Label>
                  <NumberField id="minRating" min={1} max={5} value={content.reviews.minRating}
                    onValueChange={(text) => update("reviews", "minRating", parseInt(text))} className="h-9 pointer-coarse:h-11" />
                  <p className="text-xs text-muted-foreground">Only show reviews with this rating or higher</p>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="maxDisplay" className="text-xs font-semibold">Max Reviews to Display</Label>
                  <NumberField id="maxDisplay" min={1} max={20} value={content.reviews.maxDisplay}
                    onValueChange={(text) => update("reviews", "maxDisplay", parseInt(text))} className="h-9 pointer-coarse:h-11" />
                </div>
              </div>
              <Button size="sm" className="bg-terracotta hover:bg-terracotta/90 h-9 gap-1.5" onClick={() => handleSave("Reviews")}>
                <Save className="h-3.5 w-3.5" /> Save Review Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SEO */}
        <TabsContent value="seo" className="space-y-4">
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-walnut text-base flex items-center gap-2">
                <FileText className="h-4 w-4 text-earth" /> SEO & Meta Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">Meta Title</Label>
                  <span className={`text-xs ${metaTitleLen > 60 ? "text-red-500" : metaTitleLen > 50 ? "text-amber-500" : "text-sage"}`}>
                    {metaTitleLen}/60
                  </span>
                </div>
                <Input value={content.seo.metaTitle} onChange={(e) => update("seo", "metaTitle", e.target.value)} className="h-9" />
                <p className="text-xs text-muted-foreground">Recommended: 50-60 characters</p>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">Meta Description</Label>
                  <span className={`text-xs ${metaDescLen > 160 ? "text-red-500" : metaDescLen > 140 ? "text-amber-500" : "text-sage"}`}>
                    {metaDescLen}/160
                  </span>
                </div>
                <Textarea value={content.seo.metaDescription} onChange={(e) => update("seo", "metaDescription", e.target.value)} rows={3} className="resize-none" />
                <p className="text-xs text-muted-foreground">Recommended: 150-160 characters</p>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Keywords</Label>
                <Input value={content.seo.keywords} onChange={(e) => update("seo", "keywords", e.target.value)} className="h-9" />
                <p className="text-xs text-muted-foreground">Comma-separated keywords</p>
              </div>

              {/* Search Preview */}
              <div className="p-4 bg-muted/30 rounded-xl">
                <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Google Search Preview</p>
                <div className="p-4 bg-white rounded-lg border border-earth/15 shadow-sm">
                  <p className="text-blue-600 text-base font-medium truncate">{content.seo.metaTitle}</p>
                  <p className="text-green-700 text-xs mt-0.5">https://valleynuts.shop</p>
                  <p className="text-gray-600 text-sm mt-1 line-clamp-2">{content.seo.metaDescription}</p>
                </div>
              </div>

              <Button size="sm" className="bg-terracotta hover:bg-terracotta/90 h-9 gap-1.5" onClick={() => handleSave("SEO")}>
                <Save className="h-3.5 w-3.5" /> Save SEO Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
