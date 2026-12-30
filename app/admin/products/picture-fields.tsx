"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { productPictures } from "@/lib/product-pictures";
import { askAdmin } from "../admin-fetch";

/** The longest side in the shop is about 800 px, so twice that is sharp on every screen. */
const LONGEST_SIDE = 1600;

/** Photos from a phone are 5 MB and more. This makes them about 300 kB and turns them the right way up. */
async function makeSmall(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file).catch(() => null);
  if (!picture) throw new Error("This file is not a picture the shop can show. Use a JPG, PNG or WebP file.");
  const scale = Math.min(1, LONGEST_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const paper = canvas.getContext("2d")!;
  const write = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.86));
  paper.drawImage(picture, 0, 0, canvas.width, canvas.height);
  const webp = await write("image/webp");
  if (webp?.type === "image/webp") return webp;
  // Safari cannot write WebP. A JPG has no see-through parts, so they get a white ground.
  paper.fillStyle = "#fff";
  paper.fillRect(0, 0, canvas.width, canvas.height);
  paper.drawImage(picture, 0, 0, canvas.width, canvas.height);
  const jpg = await write("image/jpeg");
  if (!jpg) throw new Error("The picture could not be read. Please try another one.");
  return jpg;
}

export function PictureFields({ slug, pictures, onChange, onBusy }: { slug: string; pictures: string[]; onChange: (pictures: string[]) => void; onBusy: (busy: boolean) => void }) {
  const [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const drawings = pictures.length === 0 ? productPictures(slug, []) : [];

  const add = async (files: File[]) => {
    if (files.length === 0) return;
    setLoading(true);
    onBusy(true);
    const added: string[] = [];
    try {
      for (const file of files) {
        const body = new FormData();
        const small = await makeSmall(file);
        body.append("file", new File([small], "picture", { type: small.type }));
        added.push((await askAdmin<{ url: string }>("/api/upload", { method: "POST", body })).url);
      }
    } catch (error) {
      toast.error((error as Error).message);
    }
    if (added.length > 0) onChange([...pictures, ...added]);
    setLoading(false);
    onBusy(false);
  };

  return (
    <div>
      <ul className="flex flex-wrap gap-3">
        {pictures.map((picture, index) => (
          <li key={picture} className="relative size-28 overflow-hidden rounded-lg border border-border bg-muted">
            <Image src={picture} alt={`Picture ${index + 1}`} fill sizes="112px" className="object-cover" />
            <button type="button" disabled={loading} aria-label={`Remove picture ${index + 1}`} onClick={() => onChange(pictures.filter((each) => each !== picture))} className="absolute right-0 top-0 grid size-11 place-items-center rounded-bl-lg bg-walnut/85 text-white outline-none hover:bg-walnut focus-visible:ring-3 focus-visible:ring-ring/50 disabled:hidden"><X className="size-5" /></button>
            {index > 0 && !loading && <button type="button" onClick={() => onChange([picture, ...pictures.filter((each) => each !== picture)])} className="absolute inset-x-0 bottom-0 h-8 bg-walnut/85 text-xs font-semibold text-white outline-none hover:bg-walnut focus-visible:ring-3 focus-visible:ring-ring/50">Put first</button>}
          </li>
        ))}
        {drawings.map((picture) => (
          <li key={picture} className="relative size-28 overflow-hidden rounded-lg border border-border bg-muted"><Image src={picture} alt="" fill sizes="112px" className="object-cover" /></li>
        ))}
      </ul>
      {drawings.length > 0 && <p className="mt-2 text-sm text-muted-foreground">These are our own drawings. They leave when you add a photo of your pack.</p>}
      <Button type="button" variant="quiet" size="touch" className="mt-3" disabled={loading} onClick={() => input.current?.click()}><ImagePlus /> {loading ? "Loading…" : "Add a photo"}</Button>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden aria-label="Photos of the product" onChange={(event) => { add([...(event.target.files ?? [])]); event.target.value = ""; }} />
    </div>
  );
}
