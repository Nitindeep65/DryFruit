import { revalidatePath } from "next/cache";
import { connection } from "next/server";
import { listProducts } from "@/lib/persistence/products";
import { getFront, getGoogleCode, getRules } from "@/lib/persistence/settings";

/**
 * Call after any change to products. These pages are built once and kept, so
 * without this they show the old price and stock until the next deploy.
 */
export function refreshProductPages() {
  // With a type, the path is the folder path, so it includes the route group.
  revalidatePath("/(website)/product/[slug]", "page");
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/(website)/shop/[group]", "page");
  revalidatePath("/gifting");
  revalidatePath("/(website)/blog/[slug]", "page");
  revalidatePath("/nutrition");
  revalidatePath("/dry-fruit-calculator");
  revalidatePath("/why-us");
  revalidatePath("/support");
  revalidatePath("/sitemap");
  revalidatePath("/sitemap.xml");
  revalidatePath("/feeds/google.xml");
  // The menu and the footer of every page show the groups that hold something.
  revalidatePath("/", "layout");
}

/** Call after a change that shows on every page: a festival, a fee, the phone number. */
export function refreshAllPages() {
  revalidatePath("/", "layout");
  revalidatePath("/feeds/google.xml");
}

/**
 * Products for a page that is built once and kept. If they cannot be read, the
 * page must not be kept without them: after such a build the page is made anew
 * for every visit, and a visit shows an error and tries again next time.
 */
export const productsForKeptPage = (options: Parameters<typeof listProducts>[0]) =>
  // Without a pack size a product has no price and no page.
  forKeptPage("products", async () => (await listProducts(options)).products.filter((product) => product.variants.length > 0));

/** The owner's fees, delivery and contact, for a page that is built once and kept. */
export const rulesForKeptPage = () => forKeptPage("settings", getRules);

/** The owner's words for the top of the front page and the line above the menu. */
export const frontForKeptPage = () => forKeptPage("words of the front page", getFront);

/** The code that Google looks for on the front page. */
export const googleCodeForKeptPage = () => forKeptPage("code for Google", getGoogleCode);

async function forKeptPage<T>(what: string, read: () => Promise<T>): Promise<T> {
  try {
    return await read();
  } catch (error) {
    console.error(`Error reading the ${what} for a page:`, error);
    await connection(); // during a build, stops here
    throw error;
  }
}
