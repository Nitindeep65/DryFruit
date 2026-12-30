import { redirect } from "next/navigation";
import { getAdminCredentials, isAdmin } from "@/lib/admin-auth";
import { pageAfterSignIn } from "../admin-fetch";
import { SignIn } from "./sign-in";

export const metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { next, note } = await searchParams;
  const goTo = pageAfterSignIn(next);
  if (await isAdmin()) redirect(goTo);
  return <SignIn goTo={goTo} isReady={getAdminCredentials() !== null} note={note === "out" || note === "ended" ? note : undefined} />;
}
