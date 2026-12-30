/** The page to open after signing in. Only pages of the admin area, so a link cannot lead elsewhere. */
export const pageAfterSignIn = (wanted: unknown) =>
  typeof wanted === "string" && /^\/admin(\/(?!login)[a-z-]+)*$/.test(wanted) ? wanted : "/admin";

/** A full page load, so that nothing of the last person stays in the memory of the page. */
export function goToSignIn(note?: "out" | "ended") {
  const params = new URLSearchParams({ ...(note && { note }), ...(note !== "out" && { next: location.pathname }) });
  location.replace(`/admin/login?${params}`);
}

/** Asks an admin route and returns its data. Fails with a message for the owner. Opens the sign-in page when the session has ended. */
export async function askAdmin<T>(url: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error("There is no connection to the shop. Check the internet and try again.");
  }
  if (response.status === 401) {
    goToSignIn("ended");
    throw new Error("Please sign in again.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.success) throw new Error(data?.error || "That did not work. Please try again.");
  return data as T;
}
