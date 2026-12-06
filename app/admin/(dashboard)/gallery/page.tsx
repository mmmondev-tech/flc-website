import { getSiteContent } from "@/lib/content-store";
import { listSiteImages } from "@/lib/images";
import { GalleryForm } from "@/components/admin/gallery-form";

export default async function AdminGalleryPage() {
  const [content, images] = await Promise.all([getSiteContent(), listSiteImages()]);

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-brand-900">Gallery</h1>
      <p className="mt-1 text-slate-500">
        All photos appear on the About page; the first 8 also appear on the home page.
      </p>
      <GalleryForm gallery={content.gallery} images={images} />
    </div>
  );
}
