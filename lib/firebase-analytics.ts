import { getAnalytics, isSupported } from "firebase/analytics";
import { firebaseApp } from "@/lib/firebase-app";

let started = false;

/** Visitor statistics, only after "Accept All". They are optional, so a failure is ignored. */
export async function startAnalytics() {
  if (started) return;
  started = true;
  try {
    if (await isSupported()) getAnalytics(firebaseApp());
  } catch {}
}
