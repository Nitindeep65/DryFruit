import { NextRequest, NextResponse } from "next/server";
import { readPicture } from "@/lib/persistence/pictures";

/** A product picture that was uploaded in the admin area. Its address never gets another picture, so it can be kept for good. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  // "?a=1", "?a=2" and so on would each miss the cache and read the picture from the database again.
  if (request.nextUrl.search) return new NextResponse(null, { status: 404 });
  try {
    const picture = await readPicture((await params).id);
    if (!picture) return new NextResponse(null, { status: 404 });
    return new NextResponse(new Uint8Array(picture.bytes), {
      headers: { "Content-Type": picture.type, "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable" },
    });
  } catch (error) {
    console.error("Error reading a picture:", error);
    return new NextResponse(null, { status: 500 });
  }
}
