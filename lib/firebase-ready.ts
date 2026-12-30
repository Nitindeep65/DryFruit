/** False when the shop has no keys for Firebase. It then runs without sign-in. Here on its own, so that asking does not load Firebase. */
export const hasFirebase = Boolean(
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID && process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.startsWith("AIza")
);
