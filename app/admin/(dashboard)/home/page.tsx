import { getSiteContent } from "@/lib/content-store";
import { listSiteImages } from "@/lib/images";
import { HomeForm } from "@/components/admin/home-form";

export default async function AdminHomePage() {
  const [content, images] = await Promise.all([getSiteContent(), listSiteImages()]);

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-brand-900">Home & About</h1>
      <p className="mt-1 text-slate-500">The home page hero, photos and school introduction.</p>
      <HomeForm content={content} images={images} />
    </div>
  );
}
