/**
 * Describes an error for the server log. Database errors carry the full query
 * with its values, which for orders means names, phones and addresses.
 */
export function safeError(error: unknown): string {
  const cause = error instanceof Error && error.cause instanceof Error ? error.cause : error;
  if (!(cause instanceof Error)) {
    // Razorpay rejects with a plain object.
    const { statusCode, error: detail } = (cause ?? {}) as { statusCode?: number; error?: { code?: string; description?: string } };
    return ["Unknown error", statusCode, detail?.code, detail?.description].filter(Boolean).join(" ");
  }
  const code = (cause as { code?: unknown }).code;
  const message = cause.message.startsWith("Failed query") ? "database query failed" : cause.message.split("\n")[0];
  return `${cause.name}${code ? ` ${code}` : ""}: ${message}`;
}
