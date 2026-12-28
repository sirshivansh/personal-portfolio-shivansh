'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Loader2, Mail, Send } from 'lucide-react';
import { siteConfig } from '@/lib/data';

const TOPICS = [
  'SDE Internship',
  'Backend / Java Role',
  'Full-Stack & AI Role',
  'Project Collaboration',
] as const;

export function ContactFooter() {
  const [copied, setCopied] = useState(false);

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

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = siteConfig.email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2400);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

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
    },
    {
      label: 'GitHub',
      value: 'github.com/sirshivansh',
      href: siteConfig.github,
      external: true,
    },
    {
      label: 'LinkedIn',
      value: 'linkedin.com/in',
      href: siteConfig.linkedin,
      external: true,
    },
    {
      label: 'Resume',
      value: 'View & Print PDF',
      href: siteConfig.resumePath,
      external: false,
      isInternal: true,
    },
  ];

  return (
    <footer
      id="contact"
      className="relative w-full pt-24 sm:pt-32 pb-12 bg-surface border-t border-line scroll-mt-14 lg:scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Intro + Hairline Directory */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-6">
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

              <h2 className="font-semibold text-ink text-[clamp(2.4rem,4.8vw,4rem)] leading-[1.02] tracking-[-0.045em] text-balance">
                Let&apos;s build together.
              </h2>

              <p className="text-[15px] text-ink-secondary leading-[1.6] max-w-[46ch]">
                Available for Software Engineering, Backend, Full-Stack, and AI internships or graduate roles. Send a message right here or reach out directly.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-btn-bg text-btn-text hover:opacity-90 text-xs font-semibold whitespace-nowrap"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Direct Email</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="btn-press inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-elevated border border-line hover:border-line-strong text-ink text-xs font-medium whitespace-nowrap cursor-pointer"
                  aria-live="polite"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-live" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-ink-muted" />
                      <span>Copy Address</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="divide-y divide-line border-y border-line">
              {links.map((item) => {
                const inner = (
                  <span className="flex items-center justify-between gap-4 py-4 group">
                    <span className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 min-w-0">
                      <span className="text-xs font-mono text-ink-muted w-20 shrink-0">
                        {item.label}
                      </span>
                      <span className="text-sm font-medium text-ink group-hover:text-accent truncate">
                        {item.value}
                      </span>
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-ink-muted group-hover:text-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                  </span>
                );

                if (item.isInternal) {
                  return (
                    <Link key={item.label} href={item.href} className="block">
                      {inner}
                    </Link>
                  );
                }

                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    className="block"
                  >
                    {inner}
                  </a>
                );
              })}
            </div>
          </div>

          {/* Right Column: Working On-Page Recruiter Contact Form */}
          <div className="lg:col-span-6 rounded-3xl bg-elevated border border-line p-7 sm:p-9">
            {submittedData ? (
              <div className="space-y-5 py-6">
                <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-accent-soft text-live">
                  <Check className="w-5 h-5" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-semibold text-2xl text-ink tracking-[-0.025em]">
                    Message ready, {submittedData.name}.
                  </h3>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    Your inquiry regarding <span className="font-medium text-ink">{submittedData.topic}</span> passed validation. Click below to open it pre-addressed in your email client so it lands straight in Shivansh&apos;s inbox.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={submittedData.mailtoUrl}
                    className="btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-btn-bg text-btn-text text-xs font-semibold hover:opacity-90 whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send via Email App</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedData(null)}
                    className="btn-press inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface border border-line text-ink text-xs font-medium hover:border-line-strong cursor-pointer whitespace-nowrap"
                  >
                    <span>Write Another</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold text-ink tracking-[-0.02em]">
                    Send a message
                  </h3>
                  <p className="text-xs text-ink-muted">
                    Recruiters, hiring managers, and collaborators welcome.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="text-xs font-medium text-ink-secondary">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-line text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent"
                    />
                    {fieldErrors.name && (
                      <p className="text-[11px] text-red-500">{fieldErrors.name}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-email" className="text-xs font-medium text-ink-secondary">
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-line text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent"
                    />
                    {fieldErrors.email && (
                      <p className="text-[11px] text-red-500">{fieldErrors.email}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-topic" className="text-xs font-medium text-ink-secondary">
                    Opportunity Type
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-line text-sm text-ink focus:outline-none focus:border-accent cursor-pointer"
                  >
                    {TOPICS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-message" className="text-xs font-medium text-ink-secondary">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share role details, timeline, or project context..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-line text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent resize-y"
                  />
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
                  className="btn-press w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-btn-bg text-btn-text hover:opacity-90 disabled:opacity-60 text-sm font-semibold cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Preparing Message...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="pt-8 border-t border-line flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-ink-muted">
          <span>{siteConfig.name}</span>
          <span>© {new Date().getFullYear()} · {siteConfig.location}</span>
        </div>
      </div>

      {/* Theme-matched Copy Email Toast */}
      <AnimatePresence>
        {copied && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-btn-bg text-btn-text border border-line-strong shadow-lg text-xs font-semibold whitespace-nowrap"
          >
            <Check className="w-3.5 h-3.5 text-live" />
            <span>Email copied to clipboard</span>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  );
}
