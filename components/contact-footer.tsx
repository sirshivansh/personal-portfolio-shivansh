'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Check, Mail, Send } from 'lucide-react';
import { siteConfig } from '@/lib/data';
import { CopyButton } from '@/components/copy-button';
import { CustomSelect } from '@/components/custom-select';
import { GlassTooltip } from '@/components/glass-tooltip';
import { LiveMumbaiClock } from '@/components/live-mumbai-clock';
import { SfxToggle } from '@/components/micro-sfx-provider';

const TOPICS = [
  'SDE Internship',
  'Backend / Java Role',
  'Full-Stack & AI Role',
  'Project Collaboration',
] as const;

export function ContactFooter() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submittedData, setSubmittedData] = useState<{
    name: string;
    topic: string;
    mailtoUrl: string;
  } | null>(null);
  const [currentYear, setCurrentYear] = useState<number>(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, topic, message }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setFormError(data.error || 'Please check your details and try again.');
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        return;
      }

      setSubmittedData({
        name: data.name,
        topic: data.topic,
        mailtoUrl: data.mailtoUrl,
      });
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setFormError('Network error while preparing your message. Please email directly.');
    } finally {
      setSubmitting(false);
    }
  };

  const links = [
    {
      label: 'Email',
      value: siteConfig.email,
      href: `mailto:${siteConfig.email}`,
      external: false,
      tooltip: 'Open default mail app',
    },
    {
      label: 'GitHub',
      value: 'github.com/sirshivansh',
      href: siteConfig.github,
      external: true,
      tooltip: 'Browse repositories & commits',
    },
    {
      label: 'LinkedIn',
      value: 'linkedin.com/in/shivanshconnection',
      href: siteConfig.linkedin,
      external: true,
      tooltip: 'Connect on LinkedIn',
    },
    {
      label: 'Resume',
      value: 'View & Print PDF',
      href: siteConfig.resumePath,
      external: false,
      isInternal: true,
      tooltip: 'ATS-friendly printable resume',
    },
  ];

  return (
    <footer
      id="contact"
      className="relative w-full pt-24 sm:pt-32 pb-12 bg-surface border-t border-line scroll-mt-20 overflow-hidden"
    >
      {/* Subtle warm opposite-accent horizon glow rising from footer base */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[420px] opacity-80"
        style={{
          background:
            'radial-gradient(ellipse 65% 75% at 50% 105%, var(--accent-soft) 0%, transparent 72%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 space-y-20">
        {/* Bold Editorial Finale Statement */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-line">
          <div className="space-y-3 max-w-3xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
              Available · 2027 Cohort &amp; Internships
            </p>
            <h2 className="font-display font-semibold text-ink text-[clamp(2.8rem,7vw,5.75rem)] leading-[0.95] tracking-[-0.045em] text-balance">
              Let&apos;s build something{' '}
              <span className="accent-gradient-text">that lasts.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0 pb-1">
            <a
              href={`mailto:${siteConfig.email}`}
              className="cta-sheen btn-press group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-btn-bg text-btn-text hover:opacity-95 text-xs sm:text-sm font-semibold whitespace-nowrap active:scale-[0.98]"
            >
              <Mail className="relative z-10 w-4 h-4 transition-transform duration-200 group-hover:scale-105" />
              <span className="relative z-10">Direct Email</span>
            </a>

            <CopyButton value={siteConfig.email} label="Copy Address" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Intro + Hairline Directory */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="relative w-14 h-14 rounded-full overflow-hidden bg-elevated ring-1 ring-line-strong shrink-0">
                  <img
                    src="/shivansh-photo.jpg"
                    alt={siteConfig.name}
                    className="w-full h-full object-cover object-top brightness-[1.02] contrast-[1.03] dark:brightness-[0.95] dark:contrast-[1.04]"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {siteConfig.name}
                  </p>
                  <p className="text-xs text-ink-secondary">
                    {siteConfig.location} · Open to SDE, Backend &amp; AI Roles
                  </p>
                </div>
              </div>

              <p className="text-[15px] text-ink-secondary leading-[1.65] max-w-[46ch]">
                Available for Software Engineering, Backend, Full-Stack, and AI internships or graduate roles. Send a message right here or reach out directly through any channel below.
              </p>
            </div>

            <div className="divide-y divide-line border-y border-line">
              {links.map((item) => {
                const inner = (
                  <span className="flex items-center justify-between gap-4 py-4 group">
                    <span className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 min-w-0">
                      <span className="text-xs font-mono text-ink-muted w-20 shrink-0">
                        {item.label}
                      </span>
                      <span className="text-sm font-medium text-ink group-hover:text-accent truncate transition-colors">
                        {item.value}
                      </span>
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-ink-muted group-hover:text-accent transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                  </span>
                );

                return (
                  <div key={item.label} className="w-full">
                    <GlassTooltip content={item.tooltip} side="top" className="w-full">
                      {item.isInternal ? (
                        <Link href={item.href} className="block w-full">
                          {inner}
                        </Link>
                      ) : (
                        <a
                          href={item.href}
                          target={item.external ? '_blank' : undefined}
                          rel={item.external ? 'noopener noreferrer' : undefined}
                          className="block w-full"
                        >
                          {inner}
                        </a>
                      )}
                    </GlassTooltip>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Working On-Page Recruiter Contact Form */}
          <div className="lg:col-span-6 rounded-3xl bg-elevated border border-line p-7 sm:p-9">
            <AnimatePresence mode="wait">
              {submittedData ? (
                <motion.div
                  key="contact-success"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-5 py-6"
                >
                  <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-live/12 border border-live/30 text-live">
                    <Check className="w-5 h-5" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold text-2xl text-ink tracking-[-0.025em]">
                      Message ready, {submittedData.name}.
                    </h3>
                    <p className="text-sm text-ink-secondary leading-relaxed">
                      Your inquiry regarding{' '}
                      <span className="font-medium text-ink">{submittedData.topic}</span>{' '}
                      passed validation. Click below to open it pre-addressed in your email client so it lands straight in Shivansh&apos;s inbox.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href={submittedData.mailtoUrl}
                      className="cta-sheen btn-press group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-btn-bg text-btn-text text-xs font-semibold hover:opacity-95 whitespace-nowrap active:scale-[0.98]"
                    >
                      <Send className="relative z-10 w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      <span className="relative z-10">Send via Email App</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedData(null)}
                      className="btn-press inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface border border-line text-ink text-xs font-medium hover:border-line-strong cursor-pointer whitespace-nowrap"
                    >
                      <span>Write Another</span>
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="contact-form"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-5"
                >
                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold text-ink tracking-[-0.02em]">
                      Send a message
                    </h3>
                    <p className="text-xs text-ink-muted">
                      Recruiters, hiring managers, and collaborators welcome.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Floating-Label Name Field */}
                    <div className="space-y-1.5">
                      <div className="relative">
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder=" "
                          className="peer input-focus-glow w-full px-3.5 pt-5 pb-2 rounded-xl bg-surface border border-line text-sm text-ink placeholder-transparent"
                        />
                        <label
                          htmlFor="contact-name"
                          className="pointer-events-none absolute left-3.5 top-3.5 text-sm text-ink-muted origin-left transition-all duration-150 ease-out peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-focus:top-1.5 peer-focus:text-[10.5px] peer-focus:font-medium peer-focus:text-accent peer-[:not(:placeholder-shown)]:top-1.5 peer-[:not(:placeholder-shown)]:text-[10.5px] peer-[:not(:placeholder-shown)]:font-medium peer-[:not(:placeholder-shown)]:text-ink-secondary"
                        >
                          Name
                        </label>
                      </div>
                      {fieldErrors.name && (
                        <p className="text-[11px] text-red-500">{fieldErrors.name}</p>
                      )}
                    </div>

                    {/* Floating-Label Email Field */}
                    <div className="space-y-1.5">
                      <div className="relative">
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder=" "
                          className="peer input-focus-glow w-full px-3.5 pt-5 pb-2 rounded-xl bg-surface border border-line text-sm text-ink placeholder-transparent"
                        />
                        <label
                          htmlFor="contact-email"
                          className="pointer-events-none absolute left-3.5 top-3.5 text-sm text-ink-muted origin-left transition-all duration-150 ease-out peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-focus:top-1.5 peer-focus:text-[10.5px] peer-focus:font-medium peer-focus:text-accent peer-[:not(:placeholder-shown)]:top-1.5 peer-[:not(:placeholder-shown)]:text-[10.5px] peer-[:not(:placeholder-shown)]:font-medium peer-[:not(:placeholder-shown)]:text-ink-secondary"
                        >
                          Email
                        </label>
                      </div>
                      {fieldErrors.email && (
                        <p className="text-[11px] text-red-500">{fieldErrors.email}</p>
                      )}
                    </div>
                  </div>

                  {/* Accessible Custom Dark/Light Dropdown */}
                  <CustomSelect
                    id="contact-topic"
                    label="Opportunity Type"
                    value={topic}
                    options={TOPICS}
                    onChange={setTopic}
                  />

                  {/* Floating-Label Message Field */}
                  <div className="space-y-1.5">
                    <div className="relative">
                      <textarea
                        id="contact-message"
                        required
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder=" "
                        className="peer input-focus-glow w-full px-3.5 pt-6 pb-2.5 rounded-xl bg-surface border border-line text-sm text-ink placeholder-transparent resize-y"
                      />
                      <label
                        htmlFor="contact-message"
                        className="pointer-events-none absolute left-3.5 top-3.5 text-sm text-ink-muted origin-left transition-all duration-150 ease-out peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-focus:top-1.5 peer-focus:text-[10.5px] peer-focus:font-medium peer-focus:text-accent peer-[:not(:placeholder-shown)]:top-1.5 peer-[:not(:placeholder-shown)]:text-[10.5px] peer-[:not(:placeholder-shown)]:font-medium peer-[:not(:placeholder-shown)]:text-ink-secondary"
                      >
                        Share role details, timeline, or project context
                      </label>
                    </div>
                    {fieldErrors.message && (
                      <p className="text-[11px] text-red-500">{fieldErrors.message}</p>
                    )}
                  </div>

                  {formError && (
                    <p className="text-xs text-red-500" role="alert">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="cta-sheen btn-press group w-full inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-full bg-btn-bg text-btn-text hover:opacity-95 disabled:opacity-75 text-sm font-semibold cursor-pointer active:scale-[0.98]"
                  >
                    {submitting ? (
                      <span className="relative z-10 inline-flex items-center gap-2.5">
                        <span className="dot-pulse inline-flex items-center gap-1" aria-hidden="true">
                          <span />
                          <span />
                          <span />
                        </span>
                        <span>Preparing Message</span>
                      </span>
                    ) : (
                      <>
                        <Send className="relative z-10 w-4 h-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        <span className="relative z-10">Send Message</span>
                      </>
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="pt-8 border-t border-line flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-ink-muted">
          <div className="flex flex-wrap items-center gap-3">
            <span>{siteConfig.name}</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('portfolio:toggle-palette'))}
              className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-muted hover:text-accent cursor-pointer"
            >
              <span>Press</span>
              <kbd className="px-1.5 py-0.5 rounded bg-elevated border border-line text-[10px] text-ink">⌘K</kbd>
              <span>to jump anywhere</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <SfxToggle compact className="lg:hidden" />
            <span>© {currentYear} · {siteConfig.location}</span>
            <span aria-hidden="true">·</span>
            <LiveMumbaiClock />
          </div>
        </div>

        {/* Oversized Editorial Floor Wordmark */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none -mb-8 sm:-mb-12 pt-4 text-center overflow-hidden"
        >
          <span className="block font-bold uppercase tracking-[-0.06em] leading-[0.82] text-[clamp(4rem,16vw,14rem)] text-ink/[0.045] dark:text-ink/[0.055]">
            SHIVANSH
          </span>
        </div>
      </div>
    </footer>
  );
}
