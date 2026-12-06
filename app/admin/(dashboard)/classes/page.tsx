import Image from "next/image";
import Link from "next/link";
import { getClasses } from "@/lib/content-store";
import { StatusBadge } from "@/components/class-card";
import { DeleteClassButton } from "@/components/admin/delete-class-button";

export default async function AdminClassesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  const { saved, deleted } = await searchParams;
  const classes = await getClasses();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-brand-900">Classes</h1>
          <p className="mt-1 text-slate-500">
            Ongoing and upcoming classes shown on the website.
          </p>
        </div>
        <Link
          href="/admin/classes/new"
          className="rounded-full bg-gold-500 px-5 py-2.5 text-sm font-bold text-brand-950 shadow transition hover:bg-gold-400"
        >
          + Add class
        </Link>
      </div>

      {saved || deleted ? (
        <p
          role="status"
          className="mt-6 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200"
        >
          {saved ? "Class saved." : "Class deleted."}
        </p>
      ) : null}

      {classes.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-brand-200 bg-white px-6 py-14 text-center">
          <p className="font-semibold text-brand-900">No classes yet</p>
          <p className="mt-1 text-sm text-slate-500">Add your first class to show it on the website.</p>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {classes.map((item) => (
            <li
              key={item.slug}
              className="flex flex-col gap-4 rounded-2xl border border-sand bg-white p-4 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-xl bg-brand-50 sm:w-28">
                <Image src={item.image} alt="" fill sizes="112px" className="object-cover object-top" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={item.status} />
                  <span className="text-xs font-semibold text-slate-500">{item.level}</span>
                </div>
                <p className="mt-1.5 truncate font-semibold text-brand-900">{item.title}</p>
                <p className="truncate text-sm text-slate-500">
                  {item.schedule} · {item.fee}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={`/classes/${item.slug}`}
                  target="_blank"
                  className="rounded-full px-3 py-2 text-sm font-semibold text-slate-500 hover:text-brand-700"
                >
                  View
                </Link>
                <Link
                  href={`/admin/classes/${item.slug}`}
                  className="rounded-full border border-brand-200 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                >
                  Edit
                </Link>
                <DeleteClassButton slug={item.slug} title={item.title} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
