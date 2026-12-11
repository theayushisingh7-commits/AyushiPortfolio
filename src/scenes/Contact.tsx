import { useState, type FormEvent } from 'react';
import { useSceneTimeline } from '@/hooks/useSceneTimeline';
import { SceneShell } from './SceneShell';
import { profile } from '@/config/content';
import { audio } from '@/audio/AudioManager';
import { Github, Linkedin, Mail, Download } from 'lucide-react';

const SCENE_INDEX = 6;
const FORM_KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;

const SOCIAL_ICONS: Record<string, typeof Github> = {
  GitHub: Github,
  LinkedIn: Linkedin,
  Email: Mail,
};

export function Contact() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const innerRef = useSceneTimeline(SCENE_INDEX, (tl, root) => {
    const q = (s: string) => root.querySelector(s) as HTMLElement;
    tl.fromTo(
      q('[data-el="heading"]'),
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.16, ease: 'power3.out' },
      0.05,
    )
      .fromTo(
        q('[data-el="form"]'),
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.14, ease: 'power2.out' },
        0.16,
      )
      .fromTo(
        q('[data-el="stamps"] > *'),
        { opacity: 0, scale: 0.7 },
        { opacity: 1, scale: 1, duration: 0.1, stagger: 0.07, ease: 'back.out(1.4)' },
        0.3,
      )
      .fromTo(
        q('[data-el="end"]'),
        { opacity: 0 },
        { opacity: 1, duration: 0.12 },
        0.7,
      );
  });

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();

    const errs: Record<string, string> = {};
    if (!name) errs.name = 'Please tell me your name.';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errs.email = 'A valid email helps me reply.';
    if (message.length < 10) errs.message = 'A sentence or two, please.';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    if (!FORM_KEY) {
      setStatus('error');
      setErrors({ form: 'Form is not configured yet (missing VITE_WEB3FORMS_KEY).' });
      return;
    }

    setStatus('sending');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: FORM_KEY,
          name,
          email,
          message,
          subject: `Postcard from ${name}`,
        }),
      });
      const json = (await res.json()) as { success?: boolean };
      if (!res.ok || !json.success) throw new Error('send failed');
      setStatus('sent');
      form.reset();
      audio.playFx('ui-tick');
    } catch {
      setStatus('error'); // input is preserved — form not reset
    }
  };

  return (
    <SceneShell index={SCENE_INDEX}>
      <div ref={innerRef} className="absolute inset-0">
        <div className="absolute left-[6%] top-[12%] w-[36%]">
          <h2
            data-el="heading"
            className="font-display text-3d-light text-[clamp(2.2rem,5vw,4rem)] leading-[1.05]"
            style={{ letterSpacing: '-0.01em' }}
          >
            Let&rsquo;s plan the next journey together
          </h2>

          <form data-el="form" onSubmit={submit} className="mt-[calc(var(--u)*2)] space-y-3" noValidate>
            <Field label="Name" error={errors.name}>
              <input name="name" type="text" autoComplete="name" className={inputCls} />
            </Field>
            <Field label="Email" error={errors.email}>
              <input name="email" type="email" autoComplete="email" className={inputCls} />
            </Field>
            <Field label="Message" error={errors.message}>
              <textarea name="message" rows={4} className={inputCls} />
            </Field>
            {errors.form && <p className="text-sm" style={{ color: '#ff9d9d' }}>{errors.form}</p>}
            {status === 'sent' && (
              <p className="text-sm" style={{ color: 'var(--c-accent)' }}>
                Postcard sent. Thank you — I&rsquo;ll write back soon.
              </p>
            )}
            <div className="flex items-center gap-4 pt-1">
              <button
                type="submit"
                disabled={status === 'sending'}
                className="rounded-full px-6 py-2.5 text-sm font-medium transition-transform hover:scale-[1.03] disabled:opacity-60"
                style={{ background: 'var(--c-accent)', color: '#1a120c' }}
              >
                {status === 'sending' ? 'Sending…' : 'Send a postcard'}
              </button>
              <a
                href={profile.resumeUrl}
                download
                className="flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm transition-colors hover:bg-white/10"
                style={{ borderColor: 'rgba(255,255,255,0.35)' }}
              >
                <Download size={15} /> Resume
              </a>
            </div>
          </form>
        </div>

        {/* passport stamps */}
        <div data-el="stamps" className="absolute bottom-[10%] right-[6%] flex gap-4">
          {profile.socials.map((s) => {
            const Icon = SOCIAL_ICONS[s.label] ?? Mail;
            return (
              <a
                key={s.label}
                href={s.url}
                target={s.url.startsWith('mailto') ? undefined : '_blank'}
                rel="noreferrer"
                aria-label={s.label}
                className="flex h-14 w-14 items-center justify-center rounded-full border-2 transition-transform hover:scale-110"
                style={{
                  borderColor: 'var(--c-accent)',
                  color: 'var(--c-accent)',
                  background: 'rgba(0,0,0,0.25)',
                  boxShadow: '0 0 0 3px rgba(0,0,0,0.15), inset 0 0 12px rgba(0,0,0,0.3)',
                }}
              >
                <Icon size={20} />
              </a>
            );
          })}
        </div>

        {/* end card */}
        <div
          data-el="end"
          className="absolute bottom-[6%] left-1/2 -translate-x-1/2 text-center"
        >
          <p className="font-display text-2xl opacity-90">Thanks for riding.</p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="mt-2 rounded-full border px-6 py-2 text-sm transition-colors hover:bg-white/10"
            style={{ borderColor: 'rgba(255,255,255,0.35)' }}
          >
            Ride again
          </button>
        </div>
      </div>
    </SceneShell>
  );
}

const inputCls =
  'w-full rounded-xl border border-white/20 bg-black/30 px-4 py-2.5 text-sm text-white placeholder-white/40 outline-none backdrop-blur-sm focus:border-white/50';

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.28em] opacity-70">
        {label}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs" style={{ color: '#ff9d9d' }}>{error}</span>}
    </label>
  );
}
