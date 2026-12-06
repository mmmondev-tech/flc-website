"use client";

import Link from "next/link";
import { useState } from "react";
import { saveClassAction } from "@/app/admin/actions";
import type { SchoolClass } from "@/data/site-data";
import { ImageLibrary, ImagePicker } from "@/components/admin/image-picker";
import {
  Field,
  FormMessage,
  SubmitButton,
  inputClass,
  useFormAction,
} from "@/components/admin/ui";

type PaymentRow = SchoolClass["paymentOptions"][number] & { key: number };

let rowKey = 0;
const toRow = (p: SchoolClass["paymentOptions"][number]): PaymentRow => ({
  ...p,
  key: rowKey++,
});

export function ClassForm({
  item,
  images,
}: {
  item?: SchoolClass;
  images: string[];
}) {
  const { state, pending, onSubmit } = useFormAction(saveClassAction);
  const [payments, setPayments] = useState<PaymentRow[]>(() =>
    (
      item?.paymentOptions ?? [
        { provider: "", accountName: "FLC Education", accountNumber: "" },
      ]
    ).map(toRow),
  );

  return (
    <ImageLibrary images={images}>
      <form onSubmit={onSubmit} className="mt-8 space-y-6">
        <input type="hidden" name="originalSlug" value={item?.slug ?? ""} />

        <section className="space-y-5 rounded-3xl border border-sand bg-white p-6 shadow-sm md:p-8">
          <h2 className="font-display text-xl font-semibold text-brand-900">
            Basics
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Class title">
              <input
                name="title"
                required
                defaultValue={item?.title}
                className={inputClass}
              />
            </Field>
            <Field
              label="URL slug"
              hint="Used in the link: /classes/your-slug. Leave empty to create it from the title."
            >
              <input
                name="slug"
                defaultValue={item?.slug}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                placeholder="general-english-evening"
                className={inputClass}
              />
            </Field>
            <Field label="Status">
              <select
                name="status"
                defaultValue={item?.status ?? "upcoming"}
                className={inputClass}
              >
                <option value="ongoing">Ongoing</option>
                <option value="upcoming">Upcoming</option>
              </select>
            </Field>
            <Field label="Level">
              <input
                name="level"
                defaultValue={item?.level}
                placeholder="Intermediate"
                className={inputClass}
              />
            </Field>
          </div>
          <Field label="Description">
            <textarea
              name="description"
              rows={4}
              defaultValue={item?.description}
              className={inputClass}
            />
          </Field>
          <Field label="What students will learn" hint="One item per line.">
            <textarea
              name="outcomes"
              rows={4}
              defaultValue={item?.outcomes.join("\n")}
              className={inputClass}
            />
          </Field>
        </section>

        <section className="space-y-5 rounded-3xl border border-sand bg-white p-6 shadow-sm md:p-8">
          <h2 className="font-display text-xl font-semibold text-brand-900">
            Schedule & fee
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Schedule">
              <input
                name="schedule"
                required
                defaultValue={item?.schedule}
                placeholder="Monday, Wednesday, Friday • 6:30 PM - 8:00 PM"
                className={inputClass}
              />
            </Field>
            <Field label="Fee">
              <input
                name="fee"
                required
                defaultValue={item?.fee}
                placeholder="100,000 MMK"
                className={inputClass}
              />
            </Field>
            <Field label="Start date">
              <input
                name="startDate"
                defaultValue={item?.startDate}
                placeholder="Feb 15"
                className={inputClass}
              />
            </Field>
            <Field label="Duration">
              <input
                name="duration"
                defaultValue={item?.duration}
                placeholder="10 weeks"
                className={inputClass}
              />
            </Field>
          </div>
        </section>

        <section className="space-y-5 rounded-3xl border border-sand bg-white p-6 shadow-sm md:p-8">
          <h2 className="font-display text-xl font-semibold text-brand-900">
            Class photo
          </h2>
          <ImagePicker name="image" defaultValue={item?.image} />
        </section>

        <section className="space-y-5 rounded-3xl border border-sand bg-white p-6 shadow-sm md:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-brand-900">
              Payment options
            </h2>
            <button
              type="button"
              onClick={() =>
                setPayments((rows) => [
                  ...rows,
                  toRow({
                    provider: "",
                    accountName: "FLC Education",
                    accountNumber: "",
                  }),
                ])
              }
              className="rounded-full border border-brand-200 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
            >
              + Add payment
            </button>
          </div>
          {payments.length === 0 ? (
            <p className="text-sm text-slate-500">
              No payment options. Students will only see the class details.
            </p>
          ) : null}
          <div className="space-y-4">
            {payments.map((row) => (
              <div
                key={row.key}
                className="grid items-end gap-3 rounded-2xl bg-brand-50/60 p-4 md:grid-cols-[1fr_1fr_1fr_auto]"
              >
                <Field label="Provider">
                  <input
                    name="paymentProvider"
                    defaultValue={row.provider}
                    placeholder="KBZPay"
                    className={inputClass}
                  />
                </Field>
                <Field label="Account name">
                  <input
                    name="paymentAccountName"
                    defaultValue={row.accountName}
                    className={inputClass}
                  />
                </Field>
                <Field label="Account number">
                  <input
                    name="paymentAccountNumber"
                    defaultValue={row.accountNumber}
                    className={inputClass}
                  />
                </Field>
                <button
                  type="button"
                  onClick={() =>
                    setPayments((rows) => rows.filter((r) => r.key !== row.key))
                  }
                  className="rounded-full px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>

        <div className="sticky bottom-0 -mx-5 flex flex-wrap items-center justify-end gap-3 border-t border-sand bg-cream/95 px-5 py-4 backdrop-blur md:mx-0 md:rounded-2xl md:border">
          <div className="mr-auto min-w-0 flex-1">
            <FormMessage state={state} />
          </div>
          <Link
            href="/admin/classes"
            className="rounded-full px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-brand-700"
          >
            Cancel
          </Link>
          <SubmitButton pending={pending}>
            {item ? "Save changes" : "Create class"}
          </SubmitButton>
        </div>
      </form>
    </ImageLibrary>
  );
}
