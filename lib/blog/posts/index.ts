import type { BlogPost } from "../types";
import { post as adulteration } from "./how-to-detect-adulterated-dry-fruits";
import { post as almonds } from "./kashmiri-vs-california-almonds";
import { post as apricots } from "./why-ladakhi-apricots-are-brown";
import { post as dates } from "./which-dates-for-ramadan";
import { post as walnutGi } from "./what-gi-tag-means-for-walnuts";
import { post as walnutOrigins } from "./kashmiri-chile-california-walnuts";
import { post as wedding } from "./dry-fruits-per-wedding-guest";

/** Every article. Add a new file here, or it does not exist for the site. */
export const posts: BlogPost[] = [adulteration, almonds, apricots, dates, walnutGi, walnutOrigins, wedding];
