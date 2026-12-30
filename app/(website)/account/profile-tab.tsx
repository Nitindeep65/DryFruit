"use client";

import type { User as FirebaseUser } from "firebase/auth";
import { useState } from "react";
import { Check } from "lucide-react";
import { TextField } from "@/app/(website)/checkout/form-parts";
import { Button } from "@/components/ui/button";
import { useShopRules } from "@/lib/use-shop-rules";
import type { useProfileForm } from "@/lib/use-profile-form";

const signedInWith: Record<string, string> = { "google.com": "Google", phone: "Your mobile number" };

/** `profile` lives on the page, so what someone typed is still there when they switch tabs. */
export function ProfileTab({ user, profile, editMode, setEditMode }: {
  user: FirebaseUser; profile: ReturnType<typeof useProfileForm>;
  editMode: boolean; setEditMode: (on: boolean) => void;
}) {
  const { email: shopEmail } = useShopRules();
  const [result, setResult] = useState<{ email: string } | "failed" | null>(null);
  const [errors, setErrors] = useState<{ first?: string; email?: string }>({});
  const way = signedInWith[user.providerData?.[0]?.providerId ?? ""];

  const edit = () => {
    setResult(null);
    setErrors({});
    setEditMode(true);
  };

  const cancelEdit = () => {
    profile.reset();
    setResult(null);
    setEditMode(false);
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const { firstName, email } = profile;
    const wrong = {
      first: firstName ? undefined : "Enter your first name",
      email: !email || /^\S+@\S+$/.test(email.trim()) ? undefined : "Enter an email address, like name@email.com",
    };
    setErrors(wrong);
    if (wrong.first || wrong.email) return document.getElementById(wrong.first ? "profile-first" : "profile-email")?.focus();
    try {
      await profile.save();
      setResult({ email });
      setEditMode(false);
    } catch {
      setResult("failed");
    }
  };

  // The sign-in service can keep the old email without an error, so compare instead of trusting it.
  const emailKept = result && result !== "failed" && result.email !== "" && result.email !== (user.email ?? "");

  return (
    <div>
      <h2 className="font-heading text-2xl text-walnut">Personal Information</h2>

      {result && result !== "failed" && (
        <p role="status" className="mt-3 flex items-start gap-2 text-base text-sage">
          <Check className="mt-1 size-4 shrink-0" aria-hidden="true" />
          {emailKept ? `Your name is saved. The email could not be changed here. Write to ${shopEmail} for that.` : "Your details are saved."}
        </p>
      )}

      {editMode ? (
        <form noValidate onSubmit={save} className="mt-5 max-w-lg space-y-5">
          <div className="grid gap-x-4 gap-y-5 min-[360px]:grid-cols-2">
            <TextField id="profile-first" label="First name" autoComplete="given-name" value={profile.firstName} error={errors.first} onChange={(event) => { profile.setField("firstName", event.target.value); setErrors({ ...errors, first: undefined }); }} />
            <TextField id="profile-last" label="Last name" optional autoComplete="family-name" value={profile.lastName} onChange={(event) => profile.setField("lastName", event.target.value)} />
          </div>
          <TextField id="profile-email" label="Email" optional type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} value={profile.email} error={errors.email} onChange={(event) => { profile.setField("email", event.target.value); setErrors({ ...errors, email: undefined }); }} />
          {result === "failed" && <p role="alert" className="text-base text-destructive">Your details could not be saved. Check your connection and try again.</p>}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button type="submit" variant="cta" size="xl" disabled={profile.saving}>{profile.saving ? "Saving…" : "Save"}</Button>
            <Button type="button" variant="quiet" size="xl" onClick={cancelEdit}>Cancel</Button>
          </div>
        </form>
      ) : (
        <>
          <dl className="mt-4 divide-y divide-border rounded-xl border border-border bg-card px-4 sm:px-5">
            <Row name="Name" value={user.displayName} />
            <Row name="Email" value={user.email} />
            <Row name="Phone" value={user.phoneNumber} />
            {way && <Row name="You sign in with" value={way} />}
          </dl>
          <Button variant="quiet" size="xl" onClick={edit} className="mt-5 w-full sm:w-auto">Change name or email</Button>
        </>
      )}
    </div>
  );
}

function Row({ name, value }: { name: string; value?: string | null }) {
  return (
    <div className="py-3.5 sm:flex sm:gap-4">
      <dt className="text-sm text-muted-foreground sm:w-40 sm:shrink-0 sm:text-base">{name}</dt>
      <dd className="min-w-0 text-base font-medium text-walnut [overflow-wrap:anywhere]">{value || <span className="font-normal text-muted-foreground">Not given</span>}</dd>
    </div>
  );
}
