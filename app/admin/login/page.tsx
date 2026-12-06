import Image from "next/image";
import { redirect } from "next/navigation";
import { isAdmin, isAdminConfigured } from "@/lib/auth";
import { LoginForm } from "@/components/admin/login-form";

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");
  const configured = isAdminConfigured();

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm rounded-3xl border border-sand bg-white p-8 shadow-xl shadow-brand-900/5">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/images/flc-logo.jpg"
            alt="FLC Education logo"
            width={64}
            height={64}
            className="rounded-full object-cover ring-2 ring-gold-200"
          />
          <h1 className="mt-4 font-display text-2xl font-semibold text-brand-900">
            Admin sign in
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage contact details and classes
          </p>
        </div>

        {configured ? (
          <LoginForm />
        ) : (
          <p className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-800 ring-1 ring-amber-200">
            The admin account is not set up yet. Add{" "}
            <code className="font-mono">ADMIN_USERNAME</code>,{" "}
            <code className="font-mono">ADMIN_PASSWORD</code> and{" "}
            <code className="font-mono">ADMIN_SESSION_SECRET</code> (32+
            characters) to <code className="font-mono">.env.local</code>, then
            restart the server.
          </p>
        )}
      </div>
    </main>
  );
}
