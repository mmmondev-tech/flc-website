import type { Metadata } from "next";

// Admin pages depend on the session cookie and live data — never prerender.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin | FLC Education",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-cream">{children}</div>;
}
