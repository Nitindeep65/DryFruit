/**
 * The words at the top of the front page and the owner's own line above the menu. The owner writes them at
 * /admin/front-page. `DEFAULT_FRONT` counts only until something is saved. While a festival runs, its banner
 * and its line take their place.
 */
export type FrontWords = {
  /** The line above the menu of every page. Empty: it names the delivery instead. */
  strip: string;
  title: string;
  text: string;
  button: string;
  buttonTo: string;
  /** Empty: there is only one button. */
  second: string;
  secondTo: string;
};

export const DEFAULT_FRONT: FrontWords = {
  strip: "",
  title: "Walnuts and almonds from the Kashmir valley",
  text: "With the dried fruits that belong on the same table. Tap a bowl to see what is in it.",
  button: "Shop dry fruits", buttonTo: "/shop",
  second: "Send a gift", secondTo: "/gifting",
};

/** Where a button may lead. Only pages of the shop that are always there. */
export const FRONT_LINKS = [
  { value: "/shop", label: "All products" },
  { value: "/gifting", label: "Gifts" },
  { value: "/dry-fruit-calculator", label: "How much do you need?" },
  { value: "/why-us", label: "Our story" },
  { value: "/blog", label: "Blog" },
  { value: "/nutrition", label: "Nutrition guide" },
  { value: "/support", label: "Help and contact" },
];

export const FRONT_AT_MOST = { strip: 70, title: 60, text: 160, button: 24, second: 24 } as const;

const words = (most: number, isOptional = false) => (value: unknown) =>
  typeof value !== "string" || /\p{Cc}/u.test(value) ? "Write it on one line."
    : !isOptional && !value.trim() ? "Write something here."
      : value.length > most ? `Use ${most} letters at most.` : null;
const link = (value: unknown) => (FRONT_LINKS.some((page) => page.value === value) ? null : "Choose a page.");

/** Says what is wrong with a value, or null. */
const CHECKS: { [Name in keyof FrontWords]: (value: unknown) => string | null } = {
  strip: words(FRONT_AT_MOST.strip, true), title: words(FRONT_AT_MOST.title), text: words(FRONT_AT_MOST.text),
  button: words(FRONT_AT_MOST.button), buttonTo: link, second: words(FRONT_AT_MOST.second, true), secondTo: link,
};
const names = Object.keys(CHECKS) as (keyof FrontWords)[];

export function findFrontErrors(front: FrontWords): Partial<Record<keyof FrontWords, string>> {
  return Object.fromEntries(names.flatMap((name) => {
    const error = CHECKS[name](front[name]);
    return error ? [[name, error]] : [];
  }));
}

/** Known names only, without spaces at the ends. What is missing or broken becomes the default. */
export function frontFrom(saved: unknown): FrontWords {
  const from = Object(saved) as Record<string, unknown>;
  return Object.fromEntries(names.map((name) => [name, CHECKS[name](from[name]) === null ? (from[name] as string).trim() : DEFAULT_FRONT[name]])) as FrontWords;
}
