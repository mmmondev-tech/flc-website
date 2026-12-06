"use client";

import Image from "next/image";
import { createContext, useContext, useRef, useState, useTransition } from "react";
import { uploadImageAction } from "@/app/admin/actions";
import { inputClass } from "@/components/admin/ui";

type Library = { images: string[]; add: (src: string) => void };
const LibraryContext = createContext<Library>({ images: [], add: () => {} });

/** Shares the image list (and new uploads) between every picker in a form. */
export function ImageLibrary({
  images,
  children,
}: {
  images: string[];
  children: React.ReactNode;
}) {
  const [list, setList] = useState(images);
  const add = (src: string) =>
    setList((current) => (current.includes(src) ? current : [src, ...current]));
  return (
    <LibraryContext.Provider value={{ images: list, add }}>{children}</LibraryContext.Provider>
  );
}

const label = (src: string) =>
  src.startsWith("/uploads/") ? `Uploaded · ${src.slice(9)}` : src.replace("/images/", "");

export function ImagePicker({
  name,
  defaultValue,
  aspect = "aspect-[4/3]",
  compact = false,
}: {
  name: string;
  defaultValue?: string;
  aspect?: string;
  compact?: boolean;
}) {
  const library = useContext(LibraryContext);
  const [value, setValue] = useState(defaultValue ?? library.images[0] ?? "");
  const [error, setError] = useState("");
  const [uploading, startUpload] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);

  const options =
    value && !library.images.includes(value) ? [value, ...library.images] : library.images;

  function upload(file: File) {
    setError("");
    if (file.size > 5 * 1024 * 1024) {
      setError("Image is too large. Please use a file under 5 MB.");
      return;
    }
    const formData = new FormData();
    formData.append("file", file);
    startUpload(async () => {
      try {
        const result = await uploadImageAction(formData);
        if (result.url) {
          library.add(result.url);
          setValue(result.url);
        } else {
          setError(result.error ?? "Upload failed.");
        }
      } catch {
        setError("Upload failed. Please try again.");
      }
    });
  }

  return (
    <div className={compact ? "space-y-2" : "grid items-start gap-4 sm:grid-cols-[1fr_200px]"}>
      <div className="min-w-0">
        <select
          name={name}
          required
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className={inputClass}
        >
          {options.map((src) => (
            <option key={src} value={src}>
              {label(src)}
            </option>
          ))}
        </select>
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload(file);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInput.current?.click()}
          className="mt-2 rounded-full border border-brand-200 px-4 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50 disabled:opacity-60"
        >
          {uploading ? "Uploading…" : "Upload new photo"}
        </button>
        {error ? <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p> : null}
      </div>
      <div className={`relative ${aspect} overflow-hidden rounded-xl bg-brand-50 ring-1 ring-sand`}>
        {value ? (
          <Image src={value} alt="Preview" fill sizes="200px" className="object-cover object-top" />
        ) : null}
      </div>
    </div>
  );
}
