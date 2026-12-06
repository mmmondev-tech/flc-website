"use client";

import { startTransition, useActionState, useRef, useState, type FormEvent } from "react";
import type { FormState } from "@/app/admin/actions";

/** A list of editable rows with stable keys, for add / remove / reorder. */
export function useRows<T>(initial: T[]) {
  const nextKey = useRef(initial.length);
  const [rows, setRows] = useState(() => initial.map((value, key) => ({ key, value })));
  return {
    rows,
    add: (value: T) => setRows((r) => [...r, { key: nextKey.current++, value }]),
    remove: (key: number) => setRows((r) => r.filter((row) => row.key !== key)),
    move: (key: number, by: -1 | 1) =>
      setRows((r) => {
        const i = r.findIndex((row) => row.key === key);
        const j = i + by;
        if (i < 0 || j < 0 || j >= r.length) return r;
        const copy = [...r];
        [copy[i], copy[j]] = [copy[j], copy[i]];
        return copy;
      }),
  };
}

export function RowControls({
  index,
  count,
  onMove,
  onRemove,
}: {
  index: number;
  count: number;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
}) {
  const btn =
    "rounded-full px-3 py-1.5 text-xs font-semibold transition disabled:opacity-30";
  return (
    <div className="flex items-center gap-1">
      <button type="button" aria-label="Move up" disabled={index === 0} onClick={() => onMove(-1)} className={`${btn} text-slate-600 hover:bg-white`}>
        ↑
      </button>
      <button type="button" aria-label="Move down" disabled={index === count - 1} onClick={() => onMove(1)} className={`${btn} text-slate-600 hover:bg-white`}>
        ↓
      </button>
      <button type="button" onClick={onRemove} className={`${btn} text-red-600 hover:bg-red-50`}>
        Remove
      </button>
    </div>
  );
}

export function SaveBar({
  state,
  pending,
  children,
}: {
  state: FormState;
  pending: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="sticky bottom-0 -mx-5 flex flex-wrap items-center justify-end gap-3 border-t border-sand bg-cream/95 px-5 py-4 backdrop-blur md:mx-0 md:rounded-2xl md:border">
      <div className="mr-auto min-w-0 flex-1">
        <FormMessage state={state} />
      </div>
      <SubmitButton pending={pending}>{children}</SubmitButton>
    </div>
  );
}

export const cardClass =
  "space-y-5 rounded-3xl border border-sand bg-white p-6 shadow-sm md:p-8";

export const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

/**
 * Like useActionState, but submits via onSubmit so React does not reset the
 * form afterwards — the admin's input is kept when validation fails.
 */
export function useFormAction(
  action: (prev: FormState, formData: FormData) => Promise<FormState>,
) {
  const [state, dispatch, pending] = useActionState(action, {});
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => dispatch(formData));
  };
  return { state, pending, onSubmit };
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-brand-900">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-slate-500">{hint}</span> : null}
    </label>
  );
}

export function SubmitButton({
  children,
  pending,
  pendingText = "Saving…",
  className = "",
}: {
  children: React.ReactNode;
  pending: boolean;
  pendingText?: string;
  className?: string;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex items-center justify-center rounded-full bg-brand-900 px-6 py-2.5 text-sm font-bold text-white shadow transition hover:bg-brand-800 disabled:cursor-wait disabled:opacity-60 ${className}`}
    >
      {pending ? pendingText : children}
    </button>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  if (state.error) {
    return (
      <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">
        {state.error}
      </p>
    );
  }
  if (state.success) {
    return (
      <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200">
        {state.success}
      </p>
    );
  }
  return null;
}
