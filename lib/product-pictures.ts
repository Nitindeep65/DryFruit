/**
 * The first products came with stock photos from the web or with files that were
 * never added. Some showed the wrong thing (a phone for cashews, a kiwi for
 * apricots) and some do not load, so they are swapped for the shop's own
 * pictures. A photo uploaded in the admin area is never touched.
 */
const OLD_PICTURE = /images\.unsplash\.com|^\/(walnut|almond|cashew|dates)\.webp$/;

/** A bowl of it, and for what is eaten by the handful also one handful from close by. */
const PICTURES: [word: RegExp, files: string[]][] = [
  [/almond/, ["almonds", "almonds-handful"]],
  [/walnut/, ["walnuts", "walnuts-handful"]],
  [/cashew.*w320/, ["cashews", "cashews-w320-handful"]],
  [/cashew/, ["cashews", "cashews-handful"]],
  [/apricot/, ["apricots", "apricots-handful"]],
  [/date/, ["dates", "dates-handful"]],
  [/cherr/, ["cherries", "cherries-handful"]],
  [/shilajit/, ["shilajit"]],
  [/honey/, ["honey"]],
];

/** The pictures that were uploaded for a product, without the old stock photos. */
export const ownPictures = (images: string[] | null | undefined) => (images ?? []).filter((image) => image && !OLD_PICTURE.test(image));

export function productPictures(slug: string, images: string[] | null | undefined): string[] {
  const own = ownPictures(images);
  if (own.length > 0) return own;
  const files = PICTURES.find(([word]) => word.test(slug))?.[1] ?? [];
  return files.map((file) => `/products/${file}.jpg`);
}
