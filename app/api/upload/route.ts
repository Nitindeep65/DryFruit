import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir, unlink } from "fs/promises";
import path from "path";
import { requireAdmin } from "@/lib/admin-auth";

const uploadDir = () => path.join(process.cwd(), "public", "uploads");

export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // The extension comes from this list, never from the uploaded file name, so
    // an HTML or SVG file cannot be stored and served as a page.
    const extensions: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/gif": "gif",
    };
    const ext = Object.hasOwn(extensions, file.type) ? extensions[file.type] : null;
    if (!ext) {
      return NextResponse.json({ error: "Invalid file type. Only JPEG, PNG, WebP, GIF allowed." }, { status: 400 });
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "File too large. Max 5MB." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const filename = `product-${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const dir = uploadDir();

    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, filename), buffer);

    return NextResponse.json({ success: true, url: `/uploads/${filename}` });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { searchParams } = new URL(req.url);
    const url = searchParams.get("url");

    if (!url) {
      return NextResponse.json({ error: "Missing url parameter" }, { status: 400 });
    }

    if (!url.startsWith("/uploads/")) {
      return NextResponse.json({ success: true, message: "External URL — skipped file delete" });
    }

    const filename = url.replace("/uploads/", "");
    if (filename.includes("..") || filename.includes("/")) {
      return NextResponse.json({ error: "Invalid path" }, { status: 400 });
    }

    const filePath = path.join(uploadDir(), filename);
    try {
      await unlink(filePath);
    } catch {
      // File may already be gone
    }

    return NextResponse.json({ success: true, message: "Image deleted" });
  } catch (err) {
    console.error("Delete upload error:", err);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
