"use client";

import { Send } from "lucide-react";
import { useActionState } from "react";
import { sendMessage, type ContactState } from "@/app/(site)/contact-action";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";

export function ContactForm({
  locale,
  labels,
  disabledNote,
}: {
  locale: Locale;
  labels: Dictionary["contact"];
  /** Bản xem trước: không cho gửi thật */
  disabledNote?: string;
}) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, { status: "idle" });

  if (state.status === "success") {
    return (
      <p role="status" className="card p-6 text-base text-success">
        {labels.success}
      </p>
    );
  }

  const message =
    state.status === "invalid"
      ? labels.invalid
      : state.status === "rate"
        ? labels.tooMany
        : state.status === "error"
          ? labels.error
          : null;

  return (
    <form action={disabledNote ? undefined : action} className="card space-y-4 p-6" noValidate>
      <input type="hidden" name="locale" value={locale} />
      {/* Honeypot chống spam: người thật không thấy, bot thường điền vào */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div>
        <label htmlFor="cf-name" className="mb-1.5 block text-sm font-medium">
          {labels.name}
        </label>
        <input id="cf-name" name="name" type="text" autoComplete="name" required maxLength={100} defaultValue={state.values?.name} className="input" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-email" className="mb-1.5 block text-sm font-medium">
            {labels.email}
          </label>
          <input id="cf-email" name="email" type="email" autoComplete="email" required maxLength={200} defaultValue={state.values?.email} className="input" />
        </div>
        <div>
          <label htmlFor="cf-phone" className="mb-1.5 block text-sm font-medium">
            {labels.phone}
          </label>
          <input id="cf-phone" name="phone" type="tel" autoComplete="tel" maxLength={30} defaultValue={state.values?.phone} className="input" />
        </div>
      </div>
      <div>
        <label htmlFor="cf-message" className="mb-1.5 block text-sm font-medium">
          {labels.message}
        </label>
        <textarea id="cf-message" name="message" rows={5} required minLength={10} maxLength={4000} defaultValue={state.values?.message} className="input resize-y" />
      </div>

      {message ? (
        <p role="alert" className="text-sm text-danger">
          {message}
        </p>
      ) : null}
      {disabledNote ? <p className="text-sm text-subtle">{disabledNote}</p> : null}

      <button type="submit" disabled={pending || Boolean(disabledNote)} className="btn btn-primary w-full sm:w-auto">
        <Send className="size-4" aria-hidden="true" />
        {pending ? labels.sending : labels.send}
      </button>
    </form>
  );
}
