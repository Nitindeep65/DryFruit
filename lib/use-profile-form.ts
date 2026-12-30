import { useState } from "react";
import type { User } from "firebase/auth";
import { useAuth } from "./auth-context";

function fromUser(user: User | null) {
  const [firstName = "", ...rest] = (user?.displayName ?? "").split(" ");
  return { firstName, lastName: rest.join(" "), email: user?.email ?? "" };
}

/** The name and email form in the header menu and on the account page. */
export function useProfileForm() {
  const { user, updateUserProfile } = useAuth();
  const [form, setForm] = useState(() => fromUser(user));
  const [saving, setSaving] = useState(false);

  // Fill the form again when someone signs in or out.
  const [filledFor, setFilledFor] = useState(user);
  if (filledFor !== user) {
    setFilledFor(user);
    setForm(fromUser(user));
  }

  return {
    ...form,
    saving,
    setField: (field: keyof typeof form, value: string) => setForm((f) => ({ ...f, [field]: value })),
    /** Drops unsaved changes. */
    reset: () => setForm(fromUser(user)),
    save: async () => {
      setSaving(true);
      try {
        await updateUserProfile(form);
      } finally {
        setSaving(false);
      }
    },
  };
}
