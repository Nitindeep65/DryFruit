import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { PICTURE_TYPES, savePicture } from "@/lib/persistence/pictures";

/** The host of the live site takes at most 4.5 MB. The admin area makes pictures much smaller before it sends them. */
const MOST_BYTES = 4 * 1024 * 1024;

const refuse = (error: string, status = 400) => NextResponse.json({ success: false, error }, { status });

export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return refuse("No picture came with it.");
  if (!Object.hasOwn(PICTURE_TYPES, file.type)) return refuse("This is not a picture the shop can show. Use a JPG, PNG or WebP file.");
  if (file.size > MOST_BYTES) return refuse("The picture is too large. Use one under 4 MB.");

  try {
    return NextResponse.json({ success: true, url: await savePicture(file.type, Buffer.from(await file.arrayBuffer())) });
  } catch (error) {
    console.error("Error saving a picture:", error);
    return refuse("The picture could not be saved. Please try again.", 500);
  }
}
