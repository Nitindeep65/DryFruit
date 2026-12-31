import { redirect } from "next/navigation";

/** An old address. The page that was here edited texts that the shop no longer shows. */
export default function OldContentPage() {
  redirect("/admin/front-page");
}
