"use client";

import { saveTeachersAction } from "@/app/admin/actions";
import type { EditableTeacher } from "@/data/site-content";
import { ImageLibrary, ImagePicker } from "@/components/admin/image-picker";
import {
  Field,
  RowControls,
  SaveBar,
  cardClass,
  inputClass,
  useFormAction,
  useRows,
} from "@/components/admin/ui";

export function TeachersForm({
  teachers,
  images,
}: {
  teachers: EditableTeacher[];
  images: string[];
}) {
  const { state, pending, onSubmit } = useFormAction(saveTeachersAction);
  const { rows, add, remove, move } = useRows(teachers);

  return (
    <ImageLibrary images={images}>
      <form onSubmit={onSubmit} className="mt-8 space-y-6">
        {rows.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-brand-200 bg-white px-6 py-10 text-center text-sm text-slate-500">
            No teachers. Add one below.
          </p>
        ) : null}

        {rows.map(({ key, value: teacher }, index) => (
          <section key={key} className={cardClass}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-brand-900">
                Teacher {index + 1}
              </h2>
              <RowControls
                index={index}
                count={rows.length}
                onMove={(by) => move(key, by)}
                onRemove={() => remove(key)}
              />
            </div>
            <div className="grid gap-6 md:grid-cols-[1fr_220px]">
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Name">
                    <input name="teacherName" required defaultValue={teacher.name} className={inputClass} />
                  </Field>
                  <Field label="Role">
                    <input name="teacherRole" defaultValue={teacher.role} className={inputClass} />
                  </Field>
                </div>
                <Field label="Short bio">
                  <textarea name="teacherBio" rows={4} defaultValue={teacher.bio} className={inputClass} />
                </Field>
              </div>
              <div>
                <p className="text-sm font-semibold text-brand-900">Photo</p>
                <div className="mt-1.5">
                  <ImagePicker
                    name="teacherImage"
                    defaultValue={teacher.image}
                    aspect="aspect-[4/5]"
                    compact
                  />
                </div>
              </div>
            </div>
          </section>
        ))}

        <button
          type="button"
          onClick={() =>
            add({ name: "", role: "", bio: "", image: "/images/default-profile.svg" })
          }
          className="w-full rounded-3xl border-2 border-dashed border-brand-200 py-4 text-sm font-semibold text-brand-700 hover:bg-white"
        >
          + Add teacher
        </button>

        <SaveBar state={state} pending={pending}>
          Save teachers
        </SaveBar>
      </form>
    </ImageLibrary>
  );
}
