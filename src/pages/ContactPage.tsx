import { AlertCircle, Check, CheckCircle2, Copy, Loader2, Mail, Send } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  MagneticButton,
  RevealBlock,
  SpotlightCard,
} from '../components/motion/ObsidianPrimitives';
import { LANGUAGES } from '../data/languages';
import { apiUrl } from '../features/compiler/api';

const CONTACT_EMAIL = 'senupriyangshu@gmail.com';
const CONTACT_COOLDOWN_MS = 30_000;
const LAST_CONTACT_STORAGE_KEY = 'codelearn-contact-sent-at';

interface FormState {
  name: string;
  email: string;
  topic: string;
  language: string;
  message: string;
  website: string; // honeypot
}

const EMPTY_FORM: FormState = {
  name: '',
  email: '',
  topic: 'General question',
  language: '',
  message: '',
  website: '',
};

type FormErrors = Partial<Record<'name' | 'email' | 'message' | 'rateLimit', string>>;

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

function buildMailtoHref(values: FormState): string {
  const subject = encodeURIComponent(`New message from CodeLearn Contact Form`);
  const body = encodeURIComponent(
    [
      `Name: ${values.name.trim()}`,
      `Email: ${values.email.trim()}`,
      `Topic: ${values.topic}`,
      `Language: ${values.language || '(not specified)'}`,
      '',
      values.message.trim(),
    ].join('\n'),
  );
  return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
}

export function ContactPage() {
  const [values, setValues] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const lastSentAtRef = useRef<number>(0);

  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const update = (field: keyof FormState, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (field === 'name' || field === 'email' || field === 'message') {
      if (errors[field] || errors.rateLimit) {
        setErrors((current) => ({ ...current, [field]: undefined, rateLimit: undefined }));
      }
    }
    if (status === 'success' || status === 'error') {
      setStatus('idle');
      setErrorMessage('');
    }
  };

  const sendMessage = async () => {
    if (status === 'sending') return;

    // Silent honeypot spam trap
    if (values.website.trim().length > 0) {
      return;
    }

    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus('idle');
      return;
    }

    const storedTs = Number(window.localStorage?.getItem(LAST_CONTACT_STORAGE_KEY) || '0');
    const lastTs = Math.max(lastSentAtRef.current, Number.isFinite(storedTs) ? storedTs : 0);
    const elapsed = Date.now() - lastTs;
    if (lastTs > 0 && elapsed < CONTACT_COOLDOWN_MS) {
      const waitSec = Math.max(1, Math.ceil((CONTACT_COOLDOWN_MS - elapsed) / 1000));
      setErrors({ rateLimit: `Please wait ${waitSec}s before sending another message.` });
      return;
    }

    setErrors({});
    setStatus('sending');
    setErrorMessage('');

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      topic: values.topic,
      language: values.language,
      message: values.message.trim(),
      website: values.website,
    };

    const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    const formspreeEndpoint = metaEnv?.VITE_FORMSPREE_ENDPOINT?.trim();
    const web3formsKey = metaEnv?.VITE_WEB3FORMS_ACCESS_KEY?.trim();

    try {
      let response: Response;
      if (formspreeEndpoint) {
        response = await fetch(formspreeEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: payload.name,
            email: payload.email,
            topic: payload.topic,
            language: payload.language,
            message: payload.message,
            _replyto: payload.email,
            _subject: 'New message from CodeLearn Contact Form',
          }),
        });
      } else if (web3formsKey) {
        response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: web3formsKey,
            to: CONTACT_EMAIL,
            subject: 'New message from CodeLearn Contact Form',
            from_name: payload.name,
            replyto: payload.email,
            email: payload.email,
            message: `Topic: ${payload.topic}\nLanguage: ${payload.language || '(not specified)'}\n\n${payload.message}`,
          }),
        });
      } else {
        response = await fetch(apiUrl('/api/contact'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(
          body?.error?.message ||
            body?.message ||
            `Could not send your message. Please email ${CONTACT_EMAIL} directly.`,
        );
      }

      const now = Date.now();
      lastSentAtRef.current = now;
      try {
        window.localStorage?.setItem(LAST_CONTACT_STORAGE_KEY, String(now));
      } catch {
        // Ignore storage restrictions.
      }

      setStatus('success');
      setValues(EMPTY_FORM);
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error && error.message
          ? error.message
          : `Could not send your message. Please email ${CONTACT_EMAIL} directly.`,
      );
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage();
  };

  const handleCopyEmail = async () => {
    let didCopy = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
        didCopy = true;
      }
    } catch {
      didCopy = false;
    }

    if (!didCopy) {
      const textarea = document.createElement('textarea');
      textarea.value = CONTACT_EMAIL;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        didCopy = document.execCommand('copy');
      } catch {
        didCopy = false;
      }
      document.body.removeChild(textarea);
    }

    if (didCopy) {
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const inputClass = (hasError: boolean) =>
    `mt-1.5 w-full rounded-xl border bg-[#060706]/80 px-3.5 py-2.5 text-sm text-[#F5F7F5] outline-none transition placeholder:text-[#687068] focus:ring-2 ${
      hasError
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
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4FF2B]">
            We read everything
          </p>
          <h1 className="display-heading mt-3 max-w-2xl text-3xl font-extrabold text-[#F5F7F5] sm:text-4xl">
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
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-10">
          <RevealBlock>
            <section className="obsidian-glass rounded-3xl p-6 shadow-2xl shadow-black/40 sm:p-8">
              <div aria-live="polite">
                {status === 'success' && (
                  <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-400/10 p-4">
                    <CheckCircle2
                      size={20}
                      className="mt-0.5 shrink-0 text-emerald-300"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-bold text-emerald-300">
                        Thanks! Your message has been sent.
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#9AA39A]">
                        Your note was delivered to {CONTACT_EMAIL}.
                      </p>
                    </div>
                  </div>
                )}

                {status === 'error' && (
                  <div
                    role="alert"
                    className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-400/30 bg-rose-400/10 p-4 text-xs text-rose-200"
                  >
                    <AlertCircle size={18} className="mt-0.5 shrink-0 text-rose-300" aria-hidden="true" />
                    <div className="space-y-1.5">
                      <p className="font-bold text-rose-200">{errorMessage}</p>
                      <a
                        href={buildMailtoHref(values)}
                        className="inline-flex items-center gap-1 font-mono font-semibold text-[#D4FF2B] hover:text-[#E2FF66]"
                      >
                        Open pre-filled email to {CONTACT_EMAIL}
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmit} noValidate>
                {/* Hidden honeypot */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.website}
                    onChange={(event) => update('website', event.target.value)}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="text-xs font-bold text-[#F5F7F5]">
                      Your name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={values.name}
                      onChange={(event) => update('name', event.target.value)}
                      placeholder="Ada Lovelace"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      className={inputClass(Boolean(errors.name))}
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        className="mt-1 text-[11px] font-semibold text-rose-400"
                      >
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
                      required
                      value={values.email}
                      onChange={(event) => update('email', event.target.value)}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      className={inputClass(Boolean(errors.email))}
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        className="mt-1 text-[11px] font-semibold text-rose-400"
                      >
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
                      className={inputClass(false)}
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
                      className={inputClass(false)}
                    >
                      <option value="" className="bg-[#101210]">
                        Select a language
                      </option>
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
                    required
                    value={values.message}
                    onChange={(event) => update('message', event.target.value)}
                    placeholder="What are you trying to learn? Which part felt unclear?"
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    className={`${inputClass(Boolean(errors.message))} resize-y`}
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      className="mt-1 text-[11px] font-semibold text-rose-400"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                {errors.rateLimit && (
                  <p
                    role="alert"
                    className="mt-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-[11px] font-semibold text-amber-200"
                  >
                    {errors.rateLimit}
                  </p>
                )}

                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-mono text-[10px] leading-relaxed text-[#687068]">
                    Messages are sent directly to {CONTACT_EMAIL}.
                  </p>
                  <MagneticButton
                    type="submit"
                    disabled={status === 'sending'}
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#D4FF2B] px-5 text-sm font-bold text-[#060706] shadow-[0_0_24px_rgba(212,255,43,0.22)] transition-colors hover:bg-[#E2FF66] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {status === 'sending' ? (
                      <>
                        <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                        Sending…
                      </>
                    ) : (
                      <>
                        <Send size={15} aria-hidden="true" />
                        Send message
                      </>
                    )}
                  </MagneticButton>
                </div>
              </form>
            </section>
          </RevealBlock>

          <aside className="space-y-4">
            <RevealBlock delay={60}>
              <SpotlightCard className="rounded-2xl p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[#D4FF2B]/30 bg-[#D4FF2B]/10 text-[#D4FF2B]">
                    <Mail size={17} aria-hidden="true" />
                  </span>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#687068]">
                    EMAIL
                  </p>
                </div>

                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="min-w-0 flex-1 select-all break-all font-mono text-[12.5px] font-semibold text-[#D4FF2B] transition-colors hover:text-[#E2FF66] sm:text-[13px]"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopyEmail()}
                    aria-label="Copy email address"
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 font-mono text-[11px] font-semibold text-[#F5F7F5] transition hover:border-[#D4FF2B]/35 hover:text-[#D4FF2B]"
                  >
                    {copied ? (
                      <>
                        <Check size={12} className="text-[#D4FF2B]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <span className="sr-only" aria-live="polite">
                  {copied ? 'Email copied to clipboard' : ''}
                </span>
              </SpotlightCard>
            </RevealBlock>
          </aside>
        </div>
      </div>
    </div>
  );
}
