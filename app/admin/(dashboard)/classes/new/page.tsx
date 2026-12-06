import Link from "next/link";
import { listSiteImages } from "@/lib/images";
import { ClassForm } from "@/components/admin/class-form";

export default async function NewClassPage() {
  const images = await listSiteImages();

  return (
    <div>
      <Link href="/admin/classes" className="text-sm font-semibold text-brand-700 hover:text-brand-500">
        ← Back to classes
      </Link>
      <h1 className="mt-3 font-display text-3xl font-semibold text-brand-900">Add class</h1>
      <ClassForm images={images} />
    </div>
  );
}
