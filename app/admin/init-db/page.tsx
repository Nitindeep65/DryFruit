import { redirect } from "next/navigation";

/** An old address. Settings says whether the database is connected; /api/admin/init-db still makes the tables of a new one. */
export default function OldDatabasePage() {
  redirect("/admin/settings");
}
