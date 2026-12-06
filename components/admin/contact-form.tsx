"use client";

import { saveContactAction } from "@/app/admin/actions";
import type { EditableContact } from "@/data/site-content";
import {
  Field,
  FormMessage,
  SubmitButton,
  inputClass,
  useFormAction,
} from "@/components/admin/ui";

export function ContactForm({ contact }: { contact: EditableContact }) {
  const { state, pending, onSubmit } = useFormAction(saveContactAction);

  return (
    <form
      onSubmit={onSubmit}
      className="mt-8 space-y-5 rounded-3xl border border-sand bg-white p-6 shadow-sm md:p-8"
    >
      <FormMessage state={state} />
      <Field label="Address">
        <textarea
          name="address"
          rows={2}
          required
          defaultValue={contact.address}
          className={inputClass}
        />
      </Field>
      <Field label="Phone numbers" hint="Separate several numbers with commas.">
        <input name="phone" required defaultValue={contact.phone} className={inputClass} />
      </Field>
      <Field label="Email">
        <input
          name="email"
          type="email"
          required
          defaultValue={contact.email}
          className={inputClass}
        />
      </Field>
      <Field
        label="Facebook Messenger link"
        hint="Paste your Facebook page link (e.g. https://www.facebook.com/yourpage). The Enroll Now button on every class opens a Messenger chat with this page."
      >
        <input
          name="messengerUrl"
          defaultValue={contact.messengerUrl}
          placeholder="https://www.facebook.com/yourpage"
          className={inputClass}
        />
      </Field>
      <Field label="Telegram">
        <input name="telegram" defaultValue={contact.telegram} className={inputClass} />
      </Field>
      <div className="flex justify-end border-t border-slate-100 pt-5">
        <SubmitButton pending={pending}>Save contact</SubmitButton>
      </div>
    </form>
  );
}
