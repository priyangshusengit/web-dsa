import { CheckCircle2, Clock, Mail, MessageSquare, Send, Sparkles } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  MagneticButton,
  RevealBlock,
  SpotlightCard,
} from '../components/motion/ObsidianPrimitives';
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
    `mt-1.5 w-full rounded-xl border bg-[#060706]/80 px-3.5 py-2.5 text-sm text-[#F5F7F5] outline-none transition placeholder:text-[#687068] focus:ring-2 ${
      errors[field]
        ? 'border-rose-400/50 focus:border-rose-400 focus:ring-rose-500/20'
        : 'border-white/[0.08] focus:border-[#D4FF2B]/55 focus:ring-[#D4FF2B]/20'
    }`;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#060706]/60 backdrop-blur-md">
        <div className="pointer-events-none absolute inset-0 bg-grid" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full bg-[#D4FF2B]/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 px-3 py-1.5 font-mono text-[11px] font-bold text-[#D4FF2B]">
            <MessageSquare size={13} aria-hidden="true" /> We read everything
          </span>
          <h1 className="display-heading mt-4 max-w-2xl text-3xl font-extrabold text-[#F5F7F5] sm:text-4xl">
            Questions, feedback, or a{' '}
            <span className="font-editorial-italic text-[1.1em]">language request?</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#9AA39A] sm:text-base">
            Tell us what you are learning, what was confusing, or which language you want next. It
            directly shapes what we build.
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
          <RevealBlock>
            <section className="obsidian-glass rounded-3xl p-6 shadow-2xl shadow-black/40 sm:p-8">
              {submitted && (
                <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#65A30D]/40 bg-[#1A3310]/45 p-4">
                  <CheckCircle2
                    size={20}
                    className="mt-0.5 shrink-0 text-[#D4FF2B]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#D4FF2B]">
                      Thanks, {values.name.trim()} — your message passed validation.
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#9AA39A]">
                      This prototype stores nothing yet. Connect a form service or backend before
                      launch to receive submissions by email.
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="text-xs font-bold text-[#F5F7F5]">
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
                      <p id="contact-name-error" className="mt-1 text-[11px] font-semibold text-rose-400">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="text-xs font-bold text-[#F5F7F5]">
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
                      <p id="contact-email-error" className="mt-1 text-[11px] font-semibold text-rose-400">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-topic" className="text-xs font-bold text-[#F5F7F5]">
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      value={values.topic}
                      onChange={(event) => update('topic', event.target.value)}
                      className={inputClass('topic')}
                    >
                      <option className="bg-[#101210]">General question</option>
                      <option className="bg-[#101210]">Request a language</option>
                      <option className="bg-[#101210]">Feedback on a lesson</option>
                      <option className="bg-[#101210]">Partnership or school use</option>
                      <option className="bg-[#101210]">Report a bug</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-language" className="text-xs font-bold text-[#F5F7F5]">
                      Language you use <span className="font-normal text-[#687068]">(optional)</span>
                    </label>
                    <select
                      id="contact-language"
                      value={values.language}
                      onChange={(event) => update('language', event.target.value)}
                      className={inputClass('language')}
                    >
                      <option value="" className="bg-[#101210]">Select a language</option>
                      {LANGUAGES.map((language) => (
                        <option key={language.id} value={language.name} className="bg-[#101210]">
                          {language.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="contact-message" className="text-xs font-bold text-[#F5F7F5]">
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
                    <p id="contact-message-error" className="mt-1 text-[11px] font-semibold text-rose-400">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-mono text-[10px] leading-relaxed text-[#687068]">
                    Prototype form — validation runs locally. Connect a backend or form service to
                    receive messages.
                  </p>
                  <MagneticButton
                    type="submit"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#D4FF2B] px-5 text-sm font-bold text-[#060706] shadow-[0_0_24px_rgba(212,255,43,0.22)] transition-colors hover:bg-[#E2FF66]"
                  >
                    <Send size={15} aria-hidden="true" /> Send message
                  </MagneticButton>
                </div>
              </form>
            </section>
          </RevealBlock>

          <aside className="space-y-4">
            <RevealBlock delay={60}>
              <SpotlightCard className="rounded-2xl p-5">
                <span className="grid h-9 w-9 place-items-center rounded-lg border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 text-[#D4FF2B]">
                  <Mail size={17} aria-hidden="true" />
                </span>
                <h2 className="mt-3 text-sm font-bold text-[#F5F7F5]">Email us</h2>
                <a
                  href="mailto:hello@codelearn.dev"
                  className="mt-1 block font-mono text-sm font-semibold text-[#D4FF2B] hover:text-[#E2FF66]"
                >
                  hello@codelearn.dev
                </a>
                <p className="mt-2 text-xs leading-relaxed text-[#9AA39A]">
                  Replace this address with your own business email before launch.
                </p>
              </SpotlightCard>
            </RevealBlock>

            <RevealBlock delay={100}>
              <SpotlightCard className="rounded-2xl p-5">
                <span className="grid h-9 w-9 place-items-center rounded-lg border border-[#65A30D]/40 bg-[#1A3310]/60 text-[#D4FF2B]">
                  <Clock size={17} aria-hidden="true" />
                </span>
                <h2 className="mt-3 text-sm font-bold text-[#F5F7F5]">Response time</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#9AA39A]">
                  We aim to reply within two business days. Language requests are reviewed weekly.
                </p>
              </SpotlightCard>
            </RevealBlock>

            <RevealBlock delay={140}>
              <SpotlightCard className="rounded-2xl border-[#D4FF2B]/25 bg-[#D4FF2B]/[0.06] p-5">
                <span className="grid h-9 w-9 place-items-center rounded-lg border border-[#D4FF2B]/30 bg-[#D4FF2B]/15 text-[#D4FF2B]">
                  <Sparkles size={17} aria-hidden="true" />
                </span>
                <h2 className="mt-3 text-sm font-bold text-[#F5F7F5]">
                  Requesting a language?
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#9AA39A]">
                  Include the algorithm you want it for and your experience level. It helps us
                  prioritise the right lesson.
                </p>
              </SpotlightCard>
            </RevealBlock>
          </aside>
        </div>
      </div>
    </div>
  );
}
