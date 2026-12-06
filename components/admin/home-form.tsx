"use client";

import { saveHomeAction } from "@/app/admin/actions";
import type { SiteContent } from "@/data/site-content";
import { ImageLibrary, ImagePicker } from "@/components/admin/image-picker";
import { Field, SaveBar, cardClass, inputClass, useFormAction } from "@/components/admin/ui";

const heroSlots = ["Large photo (top left)", "Top right", "Bottom right", "Wide photo (bottom left)"];

export function HomeForm({ content, images }: { content: SiteContent; images: string[] }) {
  const { state, pending, onSubmit } = useFormAction(saveHomeAction);

  return (
    <ImageLibrary images={images}>
      <form onSubmit={onSubmit} className="mt-8 space-y-6">
        <section className={cardClass}>
          <h2 className="font-display text-xl font-semibold text-brand-900">Home page hero</h2>
          <Field label="Hero title">
            <input name="heroTitle" required defaultValue={content.heroTitle} className={inputClass} />
          </Field>
          <Field
            label="Gold highlight"
            hint="Words from the title to show in gold italic, e.g. “building English”. Leave empty for none."
          >
            <input name="heroHighlight" defaultValue={content.heroHighlight} className={inputClass} />
          </Field>
          <Field label="Hero subtitle">
            <textarea name="heroSubtitle" rows={3} defaultValue={content.heroSubtitle} className={inputClass} />
          </Field>
        </section>

        <section className={cardClass}>
          <div>
            <h2 className="font-display text-xl font-semibold text-brand-900">Hero photos</h2>
            <p className="mt-1 text-sm text-slate-500">The four photos in the collage next to the title.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {heroSlots.map((slot, i) => (
              <div key={slot}>
                <p className="text-sm font-semibold text-brand-900">{slot}</p>
                <div className="mt-1.5">
                  <ImagePicker name="heroImage" defaultValue={content.heroImages[i]} compact />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={cardClass}>
          <h2 className="font-display text-xl font-semibold text-brand-900">About the school</h2>
          <p className="-mt-3 text-sm text-slate-500">
            Shown on the About page. The first paragraph and the mission list also appear on the home page.
          </p>
          <Field label="About title">
            <input name="aboutTitle" defaultValue={content.aboutTitle} className={inputClass} />
          </Field>
          <Field label="First paragraph">
            <textarea name="aboutParagraphOne" rows={4} defaultValue={content.aboutParagraphOne} className={inputClass} />
          </Field>
          <Field label="Second paragraph">
            <textarea name="aboutParagraphTwo" rows={4} defaultValue={content.aboutParagraphTwo} className={inputClass} />
          </Field>
          <Field label="Vision">
            <textarea name="visionText" rows={2} defaultValue={content.visionText} className={inputClass} />
          </Field>
          <Field label="Mission" hint="One item per line.">
            <textarea
              name="missionItems"
              rows={4}
              defaultValue={content.missionItems.join("\n")}
              className={inputClass}
            />
          </Field>
        </section>

        <SaveBar state={state} pending={pending}>
          Save Home & About
        </SaveBar>
      </form>
    </ImageLibrary>
  );
}
