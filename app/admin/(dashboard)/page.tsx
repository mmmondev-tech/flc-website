import Link from "next/link";
import { getContent } from "@/lib/content-store";
import { AwardIcon, BookIcon, PhoneIcon, SparkleIcon, UsersIcon } from "@/components/icons";

export default async function AdminOverviewPage() {
  const { classes, site } = await getContent();
  const ongoing = classes.filter((c) => c.status === "ongoing").length;

  const cards = [
    {
      href: "/admin/home",
      icon: SparkleIcon,
      title: "Home & About",
      body: site.heroTitle,
      action: "Edit home page",
    },
    {
      href: "/admin/classes",
      icon: BookIcon,
      title: "Classes",
      body: `${classes.length} classes · ${ongoing} ongoing · ${classes.length - ongoing} upcoming`,
      action: "Manage classes",
    },
    {
      href: "/admin/teachers",
      icon: UsersIcon,
      title: "Teachers",
      body: `${site.teachers.length} teachers`,
      action: "Edit teachers",
    },
    {
      href: "/admin/gallery",
      icon: AwardIcon,
      title: "Gallery",
      body: `${site.gallery.length} photos`,
      action: "Edit gallery",
    },
    {
      href: "/admin/contact",
      icon: PhoneIcon,
      title: "Contact details",
      body: `${site.contact.phone} · ${site.contact.email}`,
      action: "Edit contact",
    },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-brand-900">Welcome back</h1>
      <p className="mt-1 text-slate-500">
        Changes you save here appear on the public website right away.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ href, icon: Icon, title, body, action }) => (
          <Link
            key={href}
            href={href}
            className="group rounded-3xl border border-sand bg-white p-6 shadow-sm transition hover:shadow-lg hover:shadow-brand-900/5"
          >
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-900 text-gold-400">
              <Icon className="h-6 w-6" />
            </span>
            <h2 className="mt-5 font-display text-xl font-semibold text-brand-900">{title}</h2>
            <p className="mt-1 truncate text-sm text-slate-600">{body}</p>
            <p className="mt-4 text-sm font-semibold text-brand-700 group-hover:text-brand-500">
              {action} →
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
