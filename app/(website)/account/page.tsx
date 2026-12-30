"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Container, TextLink } from "@/components/site/section";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { useProfileForm } from "@/lib/use-profile-form";
import { cn } from "@/lib/utils";
import { ProfileTab } from "./profile-tab";
import { OrdersTab } from "./orders-tab";
import { SettingsTab } from "./settings-tab";
import { HelpTab } from "./help-tab";

const tabs = [
  { id: "orders", label: "Orders" },
  { id: "profile", label: "Profile" },
  { id: "settings", label: "Settings" },
  { id: "help", label: "Help" },
] as const;

type Tab = (typeof tabs)[number]["id"];

function AccountContent() {
  const router = useRouter();
  const tabParam = useSearchParams().get("tab");
  const { user, loading, logout, openAuth } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>(tabs.find((tab) => tab.id === tabParam)?.id ?? "orders");
  const [editMode, setEditMode] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const profile = useProfileForm();

  const signOut = () => {
    logout();
    router.replace("/");
  };

  if (loading) return <Loading />;

  if (!user) {
    return (
      <div className="mx-auto flex min-h-[60svh] w-full max-w-lg flex-col justify-center px-4 py-12 sm:px-6">
        <h1 className="font-heading text-[2rem] leading-[1.15] text-walnut sm:text-[2.5rem]">Your account</h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">Sign in to see your orders and to change your name or email.</p>
        <Button variant="cta" size="xl" onClick={openAuth} className="mt-7">Sign in</Button>
        <TextLink href="/track" className="mt-3 justify-center text-base">Track an order without signing in</TextLink>
      </div>
    );
  }

  return (
    <>
      <div className="border-b border-border bg-sand">
        <Container className="max-w-3xl pt-6 sm:pt-10">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="font-heading text-[2rem] leading-[1.15] text-walnut [overflow-wrap:anywhere] sm:text-[2.5rem]">{user.displayName || "Your account"}</h1>
              <p className="mt-1 text-base text-muted-foreground [overflow-wrap:anywhere]">{user.email ?? user.phoneNumber}</p>
            </div>
            <button type="button" onClick={signOut} className="h-11 shrink-0 text-sm font-semibold text-terracotta underline underline-offset-4">Sign out</button>
          </div>

          <nav aria-label="Your account" className="mt-4 flex gap-5 sm:gap-8">
            {tabs.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-current={activeTab === id ? "page" : undefined}
                onClick={() => setActiveTab(id)}
                className={cn(
                  "h-12 border-b-2 text-base font-medium transition-colors",
                  activeTab === id ? "border-terracotta text-walnut" : "border-transparent text-muted-foreground hover:text-walnut"
                )}
              >
                {label}
              </button>
            ))}
          </nav>
        </Container>
      </div>

      <Container className="min-h-[50svh] max-w-3xl py-6 sm:py-10">
        {activeTab === "orders" && <OrdersTab key={user.uid} expandedOrder={expandedOrder} setExpandedOrder={setExpandedOrder} />}
        {activeTab === "profile" && <ProfileTab key={user.uid} user={user} profile={profile} editMode={editMode} setEditMode={setEditMode} />}
        {activeTab === "settings" && <SettingsTab key={user.uid} uid={user.uid} />}
        {activeTab === "help" && <HelpTab />}
      </Container>
    </>
  );
}

function Loading() {
  return (
    <div role="status" className="flex min-h-[60svh] items-center justify-center gap-2 text-base text-muted-foreground">
      <Loader2 className="size-5 animate-spin" aria-hidden="true" /> Loading your account…
    </div>
  );
}

export default function AccountPage() {
  return <Suspense fallback={<Loading />}><AccountContent /></Suspense>;
}
