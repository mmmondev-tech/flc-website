import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/admin-nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-brand-900/10 bg-brand-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3 md:px-6">
          <Link href="/admin" className="flex items-center gap-3">
            <Image
              src="/images/flc-logo.jpg"
              alt=""
              width={36}
              height={36}
              className="rounded-full object-cover ring-2 ring-gold-400/60"
            />
            <span className="font-display text-lg font-semibold">
              FLC <span className="text-gold-400">Admin</span>
            </span>
          </Link>
          <div className="flex items-center gap-2 text-sm">
            <Link
              href="/"
              target="_blank"
              className="rounded-full px-4 py-2 font-semibold text-slate-300 hover:text-white"
            >
              View site ↗
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-full border border-white/20 px-4 py-2 font-semibold hover:bg-white/10"
              >
                Log out
              </button>
            </form>
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-5 md:px-6">
          <AdminNav />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10 md:px-6">{children}</main>
    </div>
  );
}
