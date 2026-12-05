import { CheckCircle2, Clock, Mail, MessageSquare, Send, Sparkles } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { LANGUAGES } from '../data/languages';

interface FormState {
  name: string;
  email: string;
  topic: string;
  language: string;
  message: string;
}

const EMPTY_FORM: FormState = {
  name: '',
  email: '',
  topic: 'General question',
  language: '',
  message: '',
};

type FormErrors = Partial<Record<keyof FormState, string>>;

function validate(values: FormState): FormErrors {
  const errors: FormErrors = {};
  if (!values.name.trim()) errors.name = 'Please tell us your name.';
  if (!values.email.trim()) {
    errors.email = 'Please add an email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'That email address does not look right.';
  }
  if (!values.message.trim()) {
    errors.message = 'Please write a short message.';
  } else if (values.message.trim().length < 10) {
    errors.message = 'A little more detail helps us answer well (at least 10 characters).';
  }
  return errors;
}

export function ContactPage() {
  const [values, setValues] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const update = (field: keyof FormState, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitted(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setSubmitted(false);
      return;
    }
    setSubmitted(true);
  };

  const inputClass = (field: keyof FormState) =>
    `mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:ring-4 dark:bg-white/5 dark:text-slate-100 dark:placeholder:text-slate-500 ${
      errors[field]
        ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10 dark:border-rose-400/40'
        : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-500/10 dark:border-white/10 dark:focus:border-indigo-400/60'
    }`;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-slate-200 bg-white/60 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="pointer-events-none absolute inset-0 bg-grid" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full bg-indigo-400/15 blur-3xl dark:bg-indigo-600/10"
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/80 px-3 py-1.5 text-[11px] font-bold text-indigo-700 shadow-sm dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-300">
            <MessageSquare size={13} aria-hidden="true" /> We read everything
          </span>
          <h1 className="mt-4 max-w-2xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Questions, feedback, or a language request?
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base dark:text-slate-400">
            Tell us what you are learning, what was confusing, or which language you want next. It
            directly shapes what we build.
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.03] sm:p-8">
            {submitted && (
              <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-400/20 dark:bg-emerald-400/10">
                <CheckCircle2
                  size={20}
                  className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-300"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-bold text-emerald-800 dark:text-emerald-200">
                    Thanks, {values.name.trim()} — your message passed validation.
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-700/80 dark:text-emerald-200/80">
                    This prototype stores nothing yet. Connect a form service or backend before
                    launch to receive submissions by email.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={values.name}
                    onChange={(event) => update('name', event.target.value)}
                    placeholder="Ada Lovelace"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    className={inputClass('name')}
                  />
                  {errors.name && (
                    <p id="contact-name-error" className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Email address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={values.email}
                    onChange={(event) => update('email', event.target.value)}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    className={inputClass('email')}
                  />
                  {errors.email && (
                    <p id="contact-email-error" className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-topic" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={values.topic}
                    onChange={(event) => update('topic', event.target.value)}
                    className={inputClass('topic')}
                  >
                    <option>General question</option>
                    <option>Request a language</option>
                    <option>Feedback on a lesson</option>
                    <option>Partnership or school use</option>
                    <option>Report a bug</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-language" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Language you use <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <select
                    id="contact-language"
                    value={values.language}
                    onChange={(event) => update('language', event.target.value)}
                    className={inputClass('language')}
                  >
                    <option value="">Select a language</option>
                    {LANGUAGES.map((language) => (
                      <option key={language.id} value={language.name}>
                        {language.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="contact-message" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={6}
                  value={values.message}
                  onChange={(event) => update('message', event.target.value)}
                  placeholder="What are you trying to learn? Which part felt unclear?"
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className={`${inputClass('message')} resize-y`}
                />
                {errors.message && (
                  <p id="contact-message-error" className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[10px] leading-relaxed text-slate-400 dark:text-slate-500">
                  Prototype form — validation runs locally. Connect a backend or form service to
                  receive messages.
                </p>
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition hover:from-indigo-500 hover:to-violet-500"
                >
                  <Send size={15} aria-hidden="true" /> Send message
                </button>
              </div>
            </form>
          </section>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-300">
                <Mail size={17} aria-hidden="true" />
              </span>
              <h2 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">Email us</h2>
              <a
                href="mailto:hello@codelearn.dev"
                className="mt-1 block text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-300"
              >
                hello@codelearn.dev
              </a>
              <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Replace this address with your own business email before launch.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-300">
                <Clock size={17} aria-hidden="true" />
              </span>
              <h2 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">Response time</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                We aim to reply within two business days. Language requests are reviewed weekly.
              </p>
            </div>

            <div className="rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-indigo-50 to-violet-50 p-5 dark:border-indigo-400/20 dark:from-indigo-500/10 dark:to-violet-500/10">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/80 text-indigo-600 dark:bg-white/10 dark:text-indigo-300">
                <Sparkles size={17} aria-hidden="true" />
              </span>
              <h2 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                Requesting a language?
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Include the algorithm you want it for and your experience level. It helps us
                prioritise the right lesson.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
