"use client";

import { useState } from "react";
import { ChatIcon, CheckIcon } from "@/components/icons";

const buttonClass =
  "flex w-full items-center justify-center gap-2 rounded-full bg-gold-500 px-4 py-3.5 text-sm font-bold text-brand-950 shadow-lg shadow-gold-500/20 transition hover:bg-gold-400";

/**
 * Enroll Now → opens a Messenger chat with the school, with a ready-made
 * message about this class that the student can paste. Messenger links can't
 * pre-fill text reliably, so we copy it to the clipboard instead.
 */
export function EnrollButton({
  messengerUrl,
  classTitle,
  startDate,
  schedule,
}: {
  messengerUrl: string;
  classTitle: string;
  startDate: string;
  schedule: string;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!messengerUrl) {
    return (
      <a href="#join" className={`mt-6 ${buttonClass}`}>
        Enroll Now
      </a>
    );
  }

  const message = `Hi FLC! I'm interested in the ${classTitle}${
    startDate ? ` (starts ${startDate})` : ""
  }${schedule ? `, ${schedule}` : ""}. I'd like to ask some questions and enroll.`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {
      setCopied(false); // clipboard blocked — the student can still copy by hand
    }
  }

  return (
    <div className="mt-6">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={buttonClass}
      >
        Enroll Now
      </button>

      {open ? (
        <div className="mt-4 rounded-2xl bg-brand-50/80 p-4 text-left ring-1 ring-brand-100">
          <p className="text-sm font-semibold text-brand-900">Chat with us on Messenger</p>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Ask us anything about the class — level, schedule or fees. When you&apos;re ready,
            we&apos;ll help you enroll right in the chat.
          </p>

          <label className="mt-3 block text-xs font-semibold text-slate-500" htmlFor="enroll-message">
            Your message
          </label>
          <textarea
            id="enroll-message"
            readOnly
            rows={4}
            value={message}
            onFocus={(e) => e.currentTarget.select()}
            className="mt-1 w-full resize-none rounded-xl border border-brand-100 bg-white p-3 text-sm leading-6 text-slate-700"
          />

          <a
            href={messengerUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={copy}
            className="mt-3 flex items-center justify-center gap-2 rounded-full bg-[#0866ff] px-4 py-3 text-sm font-bold text-white shadow transition hover:bg-[#0756d9]"
          >
            <ChatIcon className="h-4 w-4" />
            Copy message & open Messenger
          </a>
          {copied ? (
            <p role="status" className="mt-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckIcon className="h-3.5 w-3.5" />
              Copied! Paste it in the chat to start.
            </p>
          ) : (
            <button
              type="button"
              onClick={copy}
              className="mt-2 w-full text-center text-xs font-semibold text-brand-700 hover:text-brand-500"
            >
              Copy message only
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
