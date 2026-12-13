import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  profile,
  skills,
  experience,
  projects,
  memories,
  aboutCopy,
  homeCopy,
} from '@/config/content';
import { SCENES } from '@/config/scenes.config';
import { Github, Linkedin, Mail, Download } from 'lucide-react';

const SOCIAL_ICONS: Record<string, typeof Github> = {
  GitHub: Github,
  LinkedIn: Linkedin,
  Email: Mail,
};

/**
 * /quick — fast, semantic, accessible portfolio. Same content source as the
 * journey. Poster images as static backgrounds; light CSS fades only.
 */
export function Quick() {
  // Smooth-scroll effect for navbar tab clicks on this route only:
  // anchor jumps become animated glides. Scoped to <html> while /quick is
  // mounted and restored on unmount, so the Journey's Lenis scrolling
  // (which forces scroll-behavior:auto) is never affected.
  useEffect(() => {
    const el = document.documentElement;
    const prev = el.style.scrollBehavior;
    el.style.scrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
    return () => {
      el.style.scrollBehavior = prev;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0d12] text-white">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2 focus:text-black"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-white/10 bg-black/60 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <span className="font-display text-xl">{profile.name}</span>
          <nav className="hidden gap-5 text-sm sm:flex" aria-label="Sections">
            {SCENES.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="opacity-80 hover:opacity-100">
                {s.navLabel}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <a
              href={profile.resumeUrl}
              download
              className="hidden items-center gap-1.5 rounded-full border border-white/25 px-4 py-1.5 text-sm sm:flex"
            >
              <Download size={14} /> Resume
            </a>
            <Link
              to="/"
              className="hidden rounded-full bg-white/10 px-4 py-1.5 text-sm lg:block"
            >
              Take the journey instead
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        {/* Home */}
        <section
          id="home"
          className="relative flex min-h-[calc(100vh-4rem)] scroll-mt-[65px] items-center bg-cover bg-center"
          style={{ backgroundImage: 'url(/media/posters/home.webp)' }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/20" />
          <div className="relative mx-auto w-full max-w-5xl px-6 py-24">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-200">
              {homeCopy.welcome}
            </p>
            <h1 className="font-display text-3d-light mt-4 text-6xl leading-none md:text-8xl">{profile.name}</h1>
            <p className="mt-4 max-w-xl text-lg opacity-90">{profile.role} · {profile.city}</p>
            <p className="mt-2 max-w-xl opacity-75">{homeCopy.tagline}</p>
            <Link
              to="/"
              className="mt-8 inline-block rounded-full bg-amber-500 px-7 py-3 font-medium text-black"
            >
              Board the train
            </Link>
          </div>
        </section>

        {/* About */}
        <Section id="about" poster="about" heading={aboutCopy.heading} sub={aboutCopy.subtitle}>
          <p className="max-w-2xl leading-relaxed opacity-90">{profile.bio}</p>
          <dl className="mt-8 grid gap-4 sm:grid-cols-3">
            <Fact k="Based in" v={profile.city} />
            <Fact k={aboutCopy.loves} v={aboutCopy.lovesValue} />
            <Fact k={aboutCopy.currently} v={aboutCopy.currentlyValue} />
          </dl>
        </Section>

        {/* Skills */}
        <Section id="skills" poster="skills" heading="Skills" sub="The things I picked up along the way">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((s) => (
              <li
                key={s.name}
                className="rounded-2xl border border-white/12 bg-white/5 p-5 backdrop-blur-sm"
              >
                <h3 className="font-display text-xl">{s.name}</h3>
                <p className="mt-2 text-sm opacity-80">{s.description}</p>
                <p className="mt-3 font-mono text-xs uppercase tracking-wider opacity-60">
                  {s.tools.join(' · ')}
                </p>
              </li>
            ))}
          </ul>
        </Section>

        {/* Experience */}
        <Section id="experience" poster="experience" heading="Experience">
          <ol className="space-y-8">
            {experience.map((e) => (
              <li key={e.company + e.start} className="border-l-2 border-white/20 pl-6">
                <div className="flex flex-wrap items-baseline gap-x-4">
                  <h3 className="font-display text-2xl">{e.role}</h3>
                  <span className="text-sm opacity-70">
                    {e.company} · {e.start} — {e.end}
                  </span>
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-5 opacity-85">
                  {e.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <p className="mt-2 font-mono text-xs uppercase tracking-wider opacity-60">
                  {e.tech.join(' · ')}
                </p>
              </li>
            ))}
          </ol>
        </Section>

        {/* Projects */}
        <Section id="projects" poster="projects" heading="Projects">
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <li
                key={p.id}
                className="flex flex-col rounded-2xl border border-white/12 bg-white/5 p-6 backdrop-blur-sm"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] opacity-60">
                  {p.category}
                </p>
                <h3 className="font-display mt-1 text-2xl">{p.title}</h3>
                <p className="mt-2 flex-1 text-sm opacity-85">{p.description}</p>
                <p className="mt-3 text-sm font-medium" style={{ color: '#F2A541' }}>
                  {p.outcome}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {p.tech.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-white/20 px-2.5 py-0.5 text-[11px]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex gap-3">
                  {p.links.map((l) => (
                    <a
                      key={l.label}
                      href={l.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm underline underline-offset-4 opacity-80 hover:opacity-100"
                    >
                      {l.label}
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </Section>

        {/* Memories */}
        <Section id="memories" poster="memories" heading="Memories" sub="Places that stayed with me">
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {memories.map((m) => (
              <li key={m.id} className="rounded-xl bg-white/5 p-3">
                <img
                  src={m.photo}
                  alt={m.place}
                  className="aspect-[3/2] w-full rounded-lg object-cover"
                  loading="lazy"
                />
                <h3 className="mt-2 font-display text-lg">{m.place}</h3>
                <p className="font-mono text-[10px] uppercase tracking-widest opacity-60">
                  {m.date}
                </p>
                <p className="mt-1 text-sm opacity-80">{m.caption}</p>
              </li>
            ))}
          </ul>
        </Section>

        {/* Contact */}
        <section
          id="contact"
          className="relative flex min-h-[calc(100vh-4rem)] scroll-mt-[65px] items-center bg-cover bg-center"
          style={{ backgroundImage: 'url(/media/posters/contact.webp)' }}
        >
          <div className="absolute inset-0 bg-black/70" />
          <div className="relative mx-auto w-full max-w-3xl px-6 py-24 text-center">
            <h2 className="font-display text-3d-light text-4xl md:text-5xl">
              Let&rsquo;s plan the next journey together
            </h2>
            <p className="mt-3 opacity-80">{profile.email}</p>
            <div className="mt-8 flex justify-center gap-4">
              {profile.socials.map((s) => {
                const Icon = SOCIAL_ICONS[s.label] ?? Mail;
                return (
                  <a
                    key={s.label}
                    href={s.url}
                    target={s.url.startsWith('mailto') ? undefined : '_blank'}
                    rel="noreferrer"
                    aria-label={s.label}
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 transition-transform hover:scale-110"
                  >
                    <Icon size={20} />
                  </a>
                );
              })}
            </div>
            <a
              href={profile.resumeUrl}
              download
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 font-medium text-black"
            >
              <Download size={16} /> Download resume
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-8 text-center text-xs opacity-60">
        © {new Date().getFullYear()} {profile.name} · Built as a train journey ·{' '}
        <Link to="/" className="underline underline-offset-2">
          Take the journey
        </Link>
      </footer>
    </div>
  );
}

function Section({
  id,
  poster,
  heading,
  sub,
  children,
}: {
  id: string;
  poster: string;
  heading: string;
  sub?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="relative flex min-h-[calc(100vh-4rem)] scroll-mt-[65px] items-center bg-cover bg-center"
      style={{ backgroundImage: `url(/media/posters/${poster}.webp)` }}
    >
      <div className="absolute inset-0 bg-black/72" />
      <div className="relative mx-auto w-full max-w-5xl px-6 py-24">
        <h2 className="font-display text-3d-light text-4xl md:text-5xl">{heading}</h2>
        {sub && <p className="mt-2 text-lg opacity-75">{sub}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-xl border border-white/12 bg-white/5 p-4">
      <dt className="font-mono text-[10px] uppercase tracking-[0.25em] opacity-60">{k}</dt>
      <dd className="mt-1 text-sm">{v}</dd>
    </div>
  );
}
