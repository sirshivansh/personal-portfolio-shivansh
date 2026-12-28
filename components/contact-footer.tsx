'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { siteConfig } from '@/lib/data';

export function ContactFooter() {
  const [copied, setCopied] = useState(false);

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
      className="relative w-full pt-24 sm:pt-32 pb-12 bg-white dark:bg-black border-t border-black/[0.06] dark:border-white/[0.08] scroll-mt-14 lg:scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-20">
        {/* Open Full-Bleed Closing Split — Zero heavy card boxes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-7 space-y-7">
            <div className="flex items-center gap-4">
              <div className="relative w-14 h-14 rounded-full overflow-hidden bg-[#F5F5F7] dark:bg-[#141416] ring-1 ring-black/[0.08] dark:ring-white/[0.12] shrink-0">
                <img
                  src="/shivansh-photo.jpg"
                  alt={siteConfig.name}
                  className="w-full h-full object-cover object-top brightness-[1.03] contrast-[1.04]"
                />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                  {siteConfig.name}
                </p>
                <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
                  {siteConfig.location} · Open to SDE, Backend &amp; AI Roles
                </p>
              </div>
            </div>

            <h2 className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] text-[clamp(2.5rem,5.2vw,4.5rem)] leading-[1.02] tracking-[-0.045em] text-balance">
              Let&apos;s build together.
            </h2>

            <p className="text-[15px] sm:text-base text-[#6E6E73] dark:text-[#98989D] leading-[1.6] max-w-[50ch]">
              Available for Software Engineering, Backend, Full-Stack, and AI internships or graduate roles—and always happy to talk systems architecture.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={`mailto:${siteConfig.email}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1D1D1F] dark:bg-[#F5F5F7] hover:bg-black dark:hover:bg-white text-white dark:text-[#1D1D1F] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="w-4 h-4" />
                <span>Send an Email</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#F5F5F7] dark:bg-[#1C1C1E] hover:bg-[#E8E8ED] dark:hover:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-live="polite"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#1F8A3A] dark:text-[#30D158]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#6E6E73] dark:text-[#98989D]" />
                    <span>Copy Address</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Hairline Contact Directory */}
          <div className="lg:col-span-5 lg:pt-16">
            <div className="divide-y divide-black/[0.08] dark:divide-white/[0.1] border-y border-black/[0.08] dark:border-white/[0.1]">
              {links.map((item) => {
                const inner = (
                  <span className="flex items-center justify-between gap-4 py-5 group">
                    <span className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 min-w-0">
                      <span className="text-xs font-mono text-[#6E6E73] dark:text-[#98989D] w-20 shrink-0">
                        {item.label}
                      </span>
                      <span className="text-sm sm:text-[15px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] group-hover:text-[#0071E3] dark:group-hover:text-[#2997FF] transition-colors truncate">
                        {item.value}
                      </span>
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[#86868B] group-hover:text-[#0071E3] dark:group-hover:text-[#2997FF] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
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
        </div>

        {/* Minimalist Footer Bar */}
        <div className="pt-8 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#6E6E73] dark:text-[#98989D]">
          <span>{siteConfig.name}</span>
          <span>© {new Date().getFullYear()} · {siteConfig.location}</span>
        </div>
      </div>
    </footer>
  );
}
