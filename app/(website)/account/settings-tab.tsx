"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { forgetAddress, loadAddress } from "@/lib/saved-address";

const links = [
  { href: "/terms#privacy", label: "Privacy", text: "What we keep about you, and why" },
  { href: "/terms", label: "Terms", text: "What you and the shop agree to with an order" },
];

/** Says what the account keeps. Switches come back here once something listens to them. */
export function SettingsTab({ uid }: { uid: string }) {
  const [address, setAddress] = useState(() => loadAddress(uid));
  return (
    <div>
      <h2 className="font-heading text-2xl text-walnut">Settings</h2>
      <dl className="mt-4 divide-y divide-border rounded-xl border border-border bg-card px-4 sm:px-5">
        {address ? (
          <div className="py-3.5">
            <dt className="text-base font-semibold text-walnut">Saved Addresses</dt>
            <dd className="mt-0.5 text-base leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
              {address.name}, {address.address}, {address.city}, {address.state} {address.pincode}
              <span className="block text-sm">Remembered on this device only. Signing out removes it.</span>
              <Button variant="quiet" size="touch" className="mt-2" onClick={() => { forgetAddress(uid); setAddress(null); }}>Remove this address</Button>
            </dd>
          </div>
        ) : (
          <Fact name="Saved Addresses" text="None on this device. Tick “Remember this address” at checkout, and the next order needs no typing." />
        )}
        <Fact name="Cards and UPI" text="We do not keep them. Online payments run through Razorpay." />
      </dl>
      <LinkList links={links} />
    </div>
  );
}

function Fact({ name, text }: { name: string; text: string }) {
  return (
    <div className="py-3.5">
      <dt className="text-base font-semibold text-walnut">{name}</dt>
      <dd className="mt-0.5 text-base leading-relaxed text-muted-foreground">{text}</dd>
    </div>
  );
}

export function LinkList({ links }: { links: { href: string; label: string; text: string }[] }) {
  return (
    <ul className="mt-5 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {links.map(({ href, label, text }) => (
        <li key={href}>
          <Link href={href} className="flex min-h-14 items-center gap-3 px-4 py-3 hover:bg-walnut/5 focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-5">
            <span className="min-w-0 flex-1">
              <span className="block text-base font-semibold text-walnut">{label}</span>
              <span className="block text-sm leading-snug text-muted-foreground">{text}</span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-earth" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
