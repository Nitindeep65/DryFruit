"use client";

import { MotionConfig } from "framer-motion";

/** Movement follows the visitor's "reduce motion" setting everywhere in the shop. */
export function CalmMotion({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
