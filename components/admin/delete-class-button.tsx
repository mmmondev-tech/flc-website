"use client";

import { deleteClassAction } from "@/app/admin/actions";

export function DeleteClassButton({ slug, title }: { slug: string; title: string }) {
  return (
    <form
      action={deleteClassAction}
      onSubmit={(event) => {
        if (!confirm(`Delete "${title}"? This cannot be undone.`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="slug" value={slug} />
      <button
        type="submit"
        className="rounded-full px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
      >
        Delete
      </button>
    </form>
  );
}
