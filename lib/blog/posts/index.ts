import type { BlogPost } from "../types";
import { post as adulteration } from "./how-to-detect-adulterated-dry-fruits";
import { post as almonds } from "./kashmiri-vs-california-almonds";
import { post as apricots } from "./why-ladakhi-apricots-are-brown";
import { post as cashewSizes } from "./cashew-sizes-w180-w240-w320";
import { post as dates } from "./which-dates-for-ramadan";
import { post as eid } from "./sheer-khurma-dry-fruits-for-eid";
import { post as exams } from "./nuts-for-exam-tiffin";
import { post as holi } from "./gujiya-dry-fruits-for-holi";
import { post as kahwa } from "./how-to-make-kashmiri-kahwa";
import { post as medjool } from "./medjool-dates-grown-in-india";
import { post as pieces } from "./pieces-in-100-g-of-dry-fruits";
import { post as soaking } from "./soaked-or-raw-almonds";
import { post as storing } from "./store-dry-fruits-in-summer";
import { post as walnutGi } from "./what-gi-tag-means-for-walnuts";
import { post as walnutOrigins } from "./kashmiri-chile-california-walnuts";
import { post as walnutShell } from "./walnuts-in-shell-or-kernels";
import { post as wedding } from "./dry-fruits-per-wedding-guest";

/** Every article. Add a new file here, or it does not exist for the site. */
export const posts: BlogPost[] = [
  adulteration, almonds, apricots, cashewSizes, dates, eid, exams, holi, kahwa,
  medjool, pieces, soaking, storing, walnutGi, walnutOrigins, walnutShell, wedding,
];
