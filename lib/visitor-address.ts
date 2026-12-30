/**
 * The network address of a caller, only for counting repeated attempts. The host (Vercel) sets these
 * headers itself. One home or phone gets a whole block of long IPv6 addresses, so the block counts as one.
 */
export function visitorAddress(headers: Headers) {
  const address = (headers.get("x-real-ip") || headers.get("x-forwarded-for")?.split(",")[0] || "unknown").trim().toLowerCase();
  if (!address.includes(":") || address.startsWith("::ffff:")) return address.replace("::ffff:", "");
  const [start, end] = address.split("::");
  const groups = start.split(":").filter(Boolean);
  if (end !== undefined) while (groups.length < 8 - end.split(":").filter(Boolean).length) groups.push("0");
  return groups.slice(0, 4).map((group) => group.replace(/^0+(?=.)/, "")).join(":");
}
