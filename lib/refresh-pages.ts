import { revalidatePath } from "next/cache";
import { connection } from "next/server";
import { listProducts } from "@/lib/persistence/products";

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
  revalidatePath("/why-us");
  revalidatePath("/support");
  revalidatePath("/sitemap");
  revalidatePath("/sitemap.xml");
  revalidatePath("/feeds/google.xml");
  // The menu and the footer of every page show the groups that hold something.
  revalidatePath("/", "layout");
}

/** Call after a festival is switched on or off. Its line stands at the top of every page. */
export const refreshAllPages = () => revalidatePath("/", "layout");

/**
 * Products for a page that is built once and kept. If they cannot be read, the
 * page must not be kept without them: after such a build the page is made anew
 * for every visit, and a visit shows an error and tries again next time.
 */
export async function productsForKeptPage(options: Parameters<typeof listProducts>[0]) {
  try {
    // Without a pack size a product has no price and no page.
    return (await listProducts(options)).products.filter((product) => product.variants.length > 0);
  } catch (error) {
    console.error("Error reading products for a page:", error);
    await connection(); // during a build, stops here
    throw error;
  }
}
