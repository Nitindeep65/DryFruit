"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { SelectField } from "@/components/ui/select-field";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  RefreshCw, Plus, GripVertical, Globe, BarChart3, 
  Shield, Sparkles, Target, Eye, EyeOff, Database
} from "lucide-react";
import { toast } from "sonner";
import type {
  CtaContent, Feature, HeroContent, Product, QualityContent, QualityStat, Stat, TrustBadge,
} from "@/lib/schema";

interface CmsContent {
  hero: HeroContent[];
  stats: Stat[];
  features: Feature[];
  trustBadges: TrustBadge[];
  quality: QualityContent[];
  qualityStats: QualityStat[];
  cta: CtaContent[];
}

const defaultShowcase = [
  { productSlug: "kashmiri-almonds", emoji: "🥜", badge: "Bestseller", color: "from-amber-400/20 to-orange-300/10" },
  { productSlug: "kashmiri-walnuts", emoji: "🌰", badge: "Premium", color: "from-stone-400/20 to-amber-300/10" },
  { productSlug: "premium-cashews", emoji: "🌸", badge: "Pure", color: "from-purple-400/20 to-pink-300/10" }
];

export default function CmsAdminPage() {
  const [content, setContent] = useState<CmsContent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("hero");
  const [productsList, setProductsList] = useState<Pick<Product, "id" | "slug" | "name">[]>([]);

  useEffect(() => {
    fetchContent();
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      if (data.success) {
        setProductsList(data.products || []);
      }
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  }

  async function fetchContent() {
    setIsLoading(true);
    try {
      const res = await fetch("/api/cms?section=all&admin=true");
      const data = await res.json();
      if (data.success) {
        setContent(data.data);
      } else {
        toast.error("Failed to load CMS content");
      }
    } catch {
      toast.error("Error fetching content");
    } finally {
      setIsLoading(false);
    }
  }

  async function seedContent() {
    setIsSaving(true);
    try {
      const res = await fetch("/api/cms/seed", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        toast.success("CMS content seeded! Refreshing...");
        await fetchContent();
      } else {
        toast.error(data.error || "Failed to seed content");
      }
    } catch {
      toast.error("Error seeding content");
    } finally {
      setIsSaving(false);
    }
  }

  async function saveContent(type: string, id: number, data: object) {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/cms/${type}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (res.ok) {
        toast.success("Saved");
        await fetchContent();
      } else {
        toast.error("Failed to save");
      }
    } catch {
      toast.error("Error saving content");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="h-6 w-6 animate-spin text-terracotta" />
          <p className="text-sm text-muted-foreground">Loading content...</p>
        </div>
      </div>
    );
  }

  const isEmpty = content && !content.hero?.length && !content.stats?.length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-walnut">Content Manager</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Texts of the old home page. The new home page does not use them, so changes here do not show in the shop.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={seedContent}
            disabled={isSaving}
            className="gap-2"
          >
            <Database className="h-3.5 w-3.5" />
            {isSaving ? "Seeding..." : "Seed Data"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchContent}
            className="gap-2"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
          <a href="/" target="_blank" rel="noopener noreferrer">
            <Button variant="default" size="sm" className="gap-2 bg-terracotta hover:bg-terracotta/90">
              <Globe className="h-3.5 w-3.5" />
              View Site
            </Button>
          </a>
        </div>
      </div>

      {/* Empty State */}
      {isEmpty && (
        <Card className="border-dashed border-2 border-terracotta/30 bg-terracotta/5">
          <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="h-14 w-14 rounded-2xl bg-terracotta/10 flex items-center justify-center">
              <Database className="h-7 w-7 text-terracotta" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="font-semibold text-walnut">No Content Found</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Your CMS tables are empty. Seed them with default landing page content to get started.
              </p>
            </div>
            <Button onClick={seedContent} disabled={isSaving} className="bg-terracotta hover:bg-terracotta/90 gap-2">
              <Plus className="h-4 w-4" />
              {isSaving ? "Seeding..." : "Seed Default Content"}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      {!isEmpty && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white border shadow-sm p-1 rounded-xl h-auto flex-wrap">
            <TabsTrigger value="hero" className="gap-1.5 data-[state=active]:bg-terracotta data-[state=active]:text-white rounded-lg">
              <Sparkles className="h-3.5 w-3.5" />
              Hero
            </TabsTrigger>
            <TabsTrigger value="stats" className="gap-1.5 data-[state=active]:bg-terracotta data-[state=active]:text-white rounded-lg">
              <BarChart3 className="h-3.5 w-3.5" />
              Stats
            </TabsTrigger>
            <TabsTrigger value="features" className="gap-1.5 data-[state=active]:bg-terracotta data-[state=active]:text-white rounded-lg">
              <Shield className="h-3.5 w-3.5" />
              Features
            </TabsTrigger>
            <TabsTrigger value="trust" className="gap-1.5 data-[state=active]:bg-terracotta data-[state=active]:text-white rounded-lg">
              <Shield className="h-3.5 w-3.5" />
              Trust Badges
            </TabsTrigger>
            <TabsTrigger value="quality" className="gap-1.5 data-[state=active]:bg-terracotta data-[state=active]:text-white rounded-lg">
              <Target className="h-3.5 w-3.5" />
              Quality
            </TabsTrigger>
            <TabsTrigger value="qstats" className="gap-1.5 data-[state=active]:bg-terracotta data-[state=active]:text-white rounded-lg">
              <BarChart3 className="h-3.5 w-3.5" />
              Quality Stats
            </TabsTrigger>
            <TabsTrigger value="cta" className="gap-1.5 data-[state=active]:bg-terracotta data-[state=active]:text-white rounded-lg">
              <Target className="h-3.5 w-3.5" />
              CTA
            </TabsTrigger>
          </TabsList>

          {/* ═══ HERO TAB ═══ */}
          <TabsContent value="hero" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-walnut">Hero Section</h2>
                <p className="text-xs text-muted-foreground">The main banner at the top of the landing page</p>
              </div>
            </div>
            {content?.hero?.map((item) => (
              <Card key={item.id} className="border-earth/15 shadow-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-terracotta/10 flex items-center justify-center">
                        <Sparkles className="h-4 w-4 text-terracotta" />
                      </div>
                      <div>
                        <CardTitle className="text-sm font-semibold">Hero — {item.key}</CardTitle>
                        <CardDescription className="text-xs">Last updated: {item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : "—"}</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={item.isActive ? "default" : "secondary"} className={item.isActive ? "bg-emerald-100 text-emerald-700 border-emerald-200" : ""}>
                        {item.isActive ? <><Eye className="h-3 w-3 mr-1" /> Live</> : <><EyeOff className="h-3 w-3 mr-1" /> Draft</>}
                      </Badge>
                      <Switch
                        checked={item.isActive ?? false}
                        onCheckedChange={(checked) => saveContent("hero", item.id, { isActive: checked })}
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5 pt-0">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Headline</Label>
                    <Input
                      defaultValue={item.headline}
                      onBlur={(e) => saveContent("hero", item.id, { headline: e.target.value })}
                      className="font-medium"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Subheadline</Label>
                    <Textarea
                      defaultValue={item.subheadline || ""}
                      onBlur={(e) => saveContent("hero", item.id, { subheadline: e.target.value })}
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Primary Button Text</Label>
                      <Input
                        defaultValue={item.ctaText || ""}
                        onBlur={(e) => saveContent("hero", item.id, { ctaText: e.target.value })}
                        placeholder="Shop Now"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Primary Button Link</Label>
                      <Input
                        defaultValue={item.ctaLink || ""}
                        onBlur={(e) => saveContent("hero", item.id, { ctaLink: e.target.value })}
                        placeholder="/shop"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Secondary Button Text</Label>
                      <Input
                        defaultValue={item.secondaryCtaText || ""}
                        onBlur={(e) => saveContent("hero", item.id, { secondaryCtaText: e.target.value })}
                        placeholder="Our Story"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Secondary Button Link</Label>
                      <Input
                        defaultValue={item.secondaryCtaLink || ""}
                        onBlur={(e) => saveContent("hero", item.id, { secondaryCtaLink: e.target.value })}
                        placeholder="/why-us"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Badge Text</Label>
                      <Input
                        defaultValue={item.badgeText || ""}
                        onBlur={(e) => saveContent("hero", item.id, { badgeText: e.target.value })}
                        placeholder="FSSAI Certified"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Background Image</Label>
                      <Input
                        defaultValue={item.imageUrl || ""}
                        onBlur={(e) => saveContent("hero", item.id, { imageUrl: e.target.value })}
                        placeholder="/hero/hero.jpg"
                      />
                    </div>
                  </div>

                  {/* Showcase Products Section */}
                  <div className="border-t border-earth/15 pt-5 mt-5 space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold text-walnut">Showcase Products (Carousel)</h4>
                      <p className="text-xs text-muted-foreground">Select and configure the 3 rotating cards in the Hero section</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      {[0, 1, 2].map((idx) => {
                        const showcaseList = item.showcase && Array.isArray(item.showcase) && item.showcase.length > 0
                          ? item.showcase
                          : defaultShowcase;
                        const showcaseItem = showcaseList[idx] || {
                          productSlug: "",
                          emoji: "",
                          badge: "",
                          color: ""
                        };
                        
                        return (
                          <div key={idx} className="bg-muted/30 border border-earth/10 rounded-2xl p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-terracotta uppercase">Card {idx + 1}</span>
                            </div>

                            <div className="space-y-1">
                              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Product</Label>
                              <SelectField
                                aria-label={`Product of card ${idx + 1}`}
                                title="Product"
                                placeholder="-- Select Product --"
                                options={[{ value: "", label: "-- Select Product --" }, ...productsList.map((p) => ({ value: p.slug, label: p.name }))]}
                                defaultValue={showcaseItem.productSlug || ""}
                                onValueChange={(productSlug) => {
                                  const updatedShowcase = [...showcaseList];
                                  updatedShowcase[idx] = { ...showcaseItem, productSlug };
                                  saveContent("hero", item.id, { showcase: updatedShowcase });
                                }}
                                compact
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div className="space-y-1">
                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Emoji</Label>
                                <Input
                                  defaultValue={showcaseItem.emoji || ""}
                                  onBlur={(e) => {
                                    const updatedShowcase = [...showcaseList];
                                    updatedShowcase[idx] = {
                                      ...showcaseItem,
                                      emoji: e.target.value
                                    };
                                    saveContent("hero", item.id, { showcase: updatedShowcase });
                                  }}
                                  placeholder="🥜"
                                />
                              </div>

                              <div className="space-y-1">
                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Badge</Label>
                                <Input
                                  defaultValue={showcaseItem.badge || ""}
                                  onBlur={(e) => {
                                    const updatedShowcase = [...showcaseList];
                                    updatedShowcase[idx] = {
                                      ...showcaseItem,
                                      badge: e.target.value
                                    };
                                    saveContent("hero", item.id, { showcase: updatedShowcase });
                                  }}
                                  placeholder="Bestseller"
                                />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <Label className="text-[10px] font-bold text-muted-foreground uppercase">Color Gradient</Label>
                              <Input
                                defaultValue={showcaseItem.color || ""}
                                onBlur={(e) => {
                                  const updatedShowcase = [...showcaseList];
                                  updatedShowcase[idx] = {
                                    ...showcaseItem,
                                    color: e.target.value
                                  };
                                  saveContent("hero", item.id, { showcase: updatedShowcase });
                                }}
                                placeholder="from-amber-400/20 to-orange-300/10"
                                className="text-xs font-mono"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* ═══ STATS TAB ═══ */}
          <TabsContent value="stats" className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-walnut">Stats & Counters</h2>
              <p className="text-xs text-muted-foreground">Numbers displayed on the hero (rating, customers, etc.)</p>
            </div>
            <div className="grid gap-3">
              {content?.stats?.map((item) => (
                <Card key={item.id} className="border-earth/15 shadow-sm">
                  <CardContent className="py-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
                        <div className="h-9 w-9 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                          <span className="text-sm font-bold text-amber-700">{item.suffix || "#"}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-3 flex-1">
                          <Input
                            defaultValue={item.value}
                            onBlur={(e) => saveContent("stats", item.id, { value: e.target.value })}
                            placeholder="Value"
                            className="font-semibold"
                          />
                          <Input
                            defaultValue={item.label}
                            onBlur={(e) => saveContent("stats", item.id, { label: e.target.value })}
                            placeholder="Label"
                          />
                          <Input
                            defaultValue={item.suffix || ""}
                            onBlur={(e) => saveContent("stats", item.id, { suffix: e.target.value })}
                            placeholder="Suffix (+, ★)"
                          />
                        </div>
                      </div>
                      <Switch
                        checked={item.isActive ?? false}
                        onCheckedChange={(checked) => saveContent("stats", item.id, { isActive: checked })}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* ═══ FEATURES TAB ═══ */}
          <TabsContent value="features" className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-walnut">Hero Features</h2>
              <p className="text-xs text-muted-foreground">Trust badges below the CTA buttons (Lab Tested, Free Shipping, etc.)</p>
            </div>
            <div className="grid gap-3">
              {content?.features?.map((item) => (
                <Card key={item.id} className="border-earth/15 shadow-sm">
                  <CardContent className="py-4">
                    <div className="flex items-center gap-4">
                      <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div className="h-9 w-9 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
                        <Shield className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="grid grid-cols-3 gap-3 flex-1">
                        <Input
                          defaultValue={item.icon}
                          onBlur={(e) => saveContent("features", item.id, { icon: e.target.value })}
                          placeholder="Icon name"
                        />
                        <Input
                          defaultValue={item.title}
                          onBlur={(e) => saveContent("features", item.id, { title: e.target.value })}
                          placeholder="Title"
                          className="font-medium"
                        />
                        <Input
                          defaultValue={item.description || ""}
                          onBlur={(e) => saveContent("features", item.id, { description: e.target.value })}
                          placeholder="Description"
                        />
                      </div>
                      <Switch
                        checked={item.isActive ?? false}
                        onCheckedChange={(checked) => saveContent("features", item.id, { isActive: checked })}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* ═══ TRUST BADGES TAB ═══ */}
          <TabsContent value="trust" className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-walnut">Trust Badges</h2>
              <p className="text-xs text-muted-foreground">Certification badges (FSSAI, Lab Tested, GI Tagged, etc.)</p>
            </div>
            <div className="grid gap-3">
              {content?.trustBadges?.map((item) => (
                <Card key={item.id} className="border-earth/15 shadow-sm">
                  <CardContent className="py-4">
                    <div className="flex items-center gap-4">
                      <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div className="h-9 w-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                        <span className="text-lg">{item.icon}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-3 flex-1">
                        <Input
                          defaultValue={item.icon}
                          onBlur={(e) => saveContent("trust-badges", item.id, { icon: e.target.value })}
                          placeholder="Emoji icon"
                        />
                        <Input
                          defaultValue={item.name}
                          onBlur={(e) => saveContent("trust-badges", item.id, { name: e.target.value })}
                          placeholder="Name"
                          className="font-medium"
                        />
                        <Input
                          defaultValue={item.description || ""}
                          onBlur={(e) => saveContent("trust-badges", item.id, { description: e.target.value })}
                          placeholder="Description"
                        />
                      </div>
                      <Switch
                        checked={item.isActive ?? false}
                        onCheckedChange={(checked) => saveContent("trust-badges", item.id, { isActive: checked })}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* ═══ QUALITY TAB ═══ */}
          <TabsContent value="quality" className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-walnut">Quality Section</h2>
              <p className="text-xs text-muted-foreground">The &ldquo;Why Choose Us&rdquo; section on the landing page</p>
            </div>
            {content?.quality?.map((item) => (
              <Card key={item.id} className="border-earth/15 shadow-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                        <Target className="h-4 w-4 text-emerald-600" />
                      </div>
                      <CardTitle className="text-sm font-semibold">Quality — {item.key}</CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={item.isActive ? "default" : "secondary"} className={item.isActive ? "bg-emerald-100 text-emerald-700 border-emerald-200" : ""}>
                        {item.isActive ? "Live" : "Draft"}
                      </Badge>
                      <Switch
                        checked={item.isActive ?? false}
                        onCheckedChange={(checked) => saveContent("quality", item.id, { isActive: checked })}
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 pt-0">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Eyebrow</Label>
                      <Input
                        defaultValue={item.eyebrow || ""}
                        onBlur={(e) => saveContent("quality", item.id, { eyebrow: e.target.value })}
                        placeholder="Our Promise"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Headline</Label>
                      <Input
                        defaultValue={item.headline}
                        onBlur={(e) => saveContent("quality", item.id, { headline: e.target.value })}
                        className="font-medium"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Subheadline</Label>
                    <Textarea
                      defaultValue={item.subheadline || ""}
                      onBlur={(e) => saveContent("quality", item.id, { subheadline: e.target.value })}
                      rows={2}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">CTA Text</Label>
                      <Input
                        defaultValue={item.ctaText || ""}
                        onBlur={(e) => saveContent("quality", item.id, { ctaText: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">CTA Link</Label>
                      <Input
                        defaultValue={item.ctaLink || ""}
                        onBlur={(e) => saveContent("quality", item.id, { ctaLink: e.target.value })}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* ═══ QUALITY STATS TAB ═══ */}
          <TabsContent value="qstats" className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-walnut">Quality Stats</h2>
              <p className="text-xs text-muted-foreground">Numbers in the quality section (6-Step, 100%, etc.)</p>
            </div>
            <div className="grid gap-3">
              {content?.qualityStats?.map((item) => (
                <Card key={item.id} className="border-earth/15 shadow-sm">
                  <CardContent className="py-4">
                    <div className="flex items-center gap-4">
                      <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div className="h-9 w-9 rounded-lg bg-purple-50 border border-purple-200 flex items-center justify-center shrink-0">
                        <span className="text-lg">{item.icon || "📊"}</span>
                      </div>
                      <div className="grid grid-cols-4 gap-3 flex-1">
                        <Input
                          defaultValue={item.icon || ""}
                          onBlur={(e) => saveContent("quality-stats", item.id, { icon: e.target.value })}
                          placeholder="Icon"
                        />
                        <Input
                          defaultValue={item.value}
                          onBlur={(e) => saveContent("quality-stats", item.id, { value: e.target.value })}
                          placeholder="Value"
                          className="font-semibold"
                        />
                        <Input
                          defaultValue={item.label}
                          onBlur={(e) => saveContent("quality-stats", item.id, { label: e.target.value })}
                          placeholder="Label"
                        />
                        <Input
                          defaultValue={item.sub || ""}
                          onBlur={(e) => saveContent("quality-stats", item.id, { sub: e.target.value })}
                          placeholder="Subtitle"
                        />
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant={item.isHighlighted ? "default" : "outline"} className="text-[10px] cursor-pointer" onClick={() => saveContent("quality-stats", item.id, { isHighlighted: !item.isHighlighted })}>
                          ★
                        </Badge>
                        <Switch
                          checked={item.isActive ?? false}
                          onCheckedChange={(checked) => saveContent("quality-stats", item.id, { isActive: checked })}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* ═══ CTA TAB ═══ */}
          <TabsContent value="cta" className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-walnut">CTA Section</h2>
              <p className="text-xs text-muted-foreground">The call-to-action / offer section on the landing page</p>
            </div>
            {content?.cta?.map((item) => (
              <Card key={item.id} className="border-earth/15 shadow-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-orange-50 flex items-center justify-center">
                        <Target className="h-4 w-4 text-orange-600" />
                      </div>
                      <CardTitle className="text-sm font-semibold">CTA — {item.key}</CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={item.isActive ? "default" : "secondary"} className={item.isActive ? "bg-emerald-100 text-emerald-700 border-emerald-200" : ""}>
                        {item.isActive ? "Live" : "Draft"}
                      </Badge>
                      <Switch
                        checked={item.isActive ?? false}
                        onCheckedChange={(checked) => saveContent("cta", item.id, { isActive: checked })}
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 pt-0">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Eyebrow</Label>
                      <Input
                        defaultValue={item.eyebrow || ""}
                        onBlur={(e) => saveContent("cta", item.id, { eyebrow: e.target.value })}
                        placeholder="Limited Time Offer"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Headline</Label>
                      <Input
                        defaultValue={item.headline}
                        onBlur={(e) => saveContent("cta", item.id, { headline: e.target.value })}
                        className="font-medium"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Subheadline</Label>
                    <Textarea
                      defaultValue={item.subheadline || ""}
                      onBlur={(e) => saveContent("cta", item.id, { subheadline: e.target.value })}
                      rows={2}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Primary CTA Text</Label>
                      <Input
                        defaultValue={item.ctaText || ""}
                        onBlur={(e) => saveContent("cta", item.id, { ctaText: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Primary CTA Link</Label>
                      <Input
                        defaultValue={item.ctaLink || ""}
                        onBlur={(e) => saveContent("cta", item.id, { ctaLink: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Secondary CTA Text</Label>
                      <Input
                        defaultValue={item.secondaryCtaText || ""}
                        onBlur={(e) => saveContent("cta", item.id, { secondaryCtaText: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Secondary CTA Link</Label>
                      <Input
                        defaultValue={item.secondaryCtaLink || ""}
                        onBlur={(e) => saveContent("cta", item.id, { secondaryCtaLink: e.target.value })}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
