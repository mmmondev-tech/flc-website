import { getContact } from "@/lib/content-store";
import { ContactForm } from "@/components/admin/contact-form";

export default async function AdminContactPage() {
  const contact = await getContact();

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl font-semibold text-brand-900">
        Contact details
      </h1>
      <p className="mt-1 text-slate-500">
        Shown on the Contact page, the footer, the home page and each class page.
      </p>
      <ContactForm contact={contact} />
    </div>
  );
}
