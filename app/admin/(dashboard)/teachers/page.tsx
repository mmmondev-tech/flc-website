import { getSiteContent } from "@/lib/content-store";
import { listSiteImages } from "@/lib/images";
import { TeachersForm } from "@/components/admin/teachers-form";

export default async function AdminTeachersPage() {
  const [content, images] = await Promise.all([getSiteContent(), listSiteImages()]);

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-brand-900">Teachers</h1>
      <p className="mt-1 text-slate-500">Shown on the Teachers page, in this order.</p>
      <TeachersForm teachers={content.teachers} images={images} />
    </div>
  );
}
