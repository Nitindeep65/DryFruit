import { createRemoteJWKSet, jwtVerify } from "jose";

// Server only. Confirms who a customer is from the Firebase ID token their
// browser sends, instead of trusting an email or user id in the request.

const GOOGLE_KEYS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com")
);

export type Customer = {
  uid: string;
  /** Lower case. Null unless the customer has proved they own the address. */
  email: string | null;
  /** With country code. Proved by SMS code at sign in. */
  phone: string | null;
};

export async function getCustomer(request: Request): Promise<Customer | null> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  const token = request.headers.get("authorization")?.match(/^Bearer (\S+)$/)?.[1];
  if (!projectId || !token) return null;

  try {
    const { payload } = await jwtVerify(token, GOOGLE_KEYS, {
      algorithms: ["RS256"],
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
      requiredClaims: ["sub", "exp", "iat"],
    });
    if (!payload.sub) return null;
    return {
      uid: payload.sub,
      email:
        payload.email_verified === true && typeof payload.email === "string"
          ? payload.email.toLowerCase()
          : null,
      phone: typeof payload.phone_number === "string" ? payload.phone_number : null,
    };
  } catch (error) {
    console.warn("[Customer] rejected sign-in token:", (error as { code?: string }).code ?? "unknown");
    return null;
  }
}
