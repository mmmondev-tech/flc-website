import Link from "next/link";
import { notFound } from "next/navigation";
import { getClassBySlug } from "@/lib/content-store";
import { listSiteImages } from "@/lib/images";
import { ClassForm } from "@/components/admin/class-form";

export default async function EditClassPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [item, images] = await Promise.all([getClassBySlug(slug), listSiteImages()]);
  if (!item) notFound();

  return (
    <div>
      <Link href="/admin/classes" className="text-sm font-semibold text-brand-700 hover:text-brand-500">
        ← Back to classes
      </Link>
      <h1 className="mt-3 font-display text-3xl font-semibold text-brand-900">Edit class</h1>
      <p className="mt-1 text-slate-500">{item.title}</p>
      <ClassForm item={item} images={images} />
    </div>
  );
}
