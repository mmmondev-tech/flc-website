"use client";

import { saveGalleryAction } from "@/app/admin/actions";
import type { GalleryPhoto } from "@/data/site-content";
import { ImageLibrary, ImagePicker } from "@/components/admin/image-picker";
import {
  Field,
  RowControls,
  SaveBar,
  inputClass,
  useFormAction,
  useRows,
} from "@/components/admin/ui";

export function GalleryForm({
  gallery,
  images,
}: {
  gallery: GalleryPhoto[];
  images: string[];
}) {
  const { state, pending, onSubmit } = useFormAction(saveGalleryAction);
  const { rows, add, remove, move } = useRows(gallery);

  return (
    <ImageLibrary images={images}>
      <form onSubmit={onSubmit} className="mt-8 space-y-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map(({ key, value: photo }, index) => (
            <section key={key} className="space-y-3 rounded-3xl border border-sand bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-gold-600">
                  Photo {index + 1}
                  {index < 8 ? " · home" : ""}
                </span>
                <RowControls
                  index={index}
                  count={rows.length}
                  onMove={(by) => move(key, by)}
                  onRemove={() => remove(key)}
                />
              </div>
              <ImagePicker name="photoSrc" defaultValue={photo.src} compact />
              <Field label="Caption">
                <input name="photoCaption" defaultValue={photo.caption} className={inputClass} />
              </Field>
              <Field label="Description" hint="For screen readers — what's in the photo.">
                <input name="photoAlt" defaultValue={photo.alt} className={inputClass} />
              </Field>
            </section>
          ))}

          <button
            type="button"
            onClick={() => add({ src: images[0] ?? "", alt: "", caption: "" })}
            className="min-h-48 rounded-3xl border-2 border-dashed border-brand-200 text-sm font-semibold text-brand-700 hover:bg-white"
          >
            + Add photo
          </button>
        </div>

        <SaveBar state={state} pending={pending}>
          Save gallery
        </SaveBar>
      </form>
    </ImageLibrary>
  );
}
