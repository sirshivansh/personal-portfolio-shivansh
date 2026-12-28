'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Menu, X } from 'lucide-react';
import { navLinks, siteConfig } from '@/lib/data';
import { ThemeToggle } from '@/components/theme-toggle';

export function SiteNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>('about');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const updateActive = () => {
      const marker = window.scrollY + window.innerHeight * 0.35;
      const order: { id: string; el: HTMLElement | null }[] = [
        {
          id: 'about',
          el:
            window.innerWidth >= 1024
              ? document.getElementById('about')
              : document.getElementById('about-mobile'),
        },
        { id: 'projects', el: document.getElementById('projects') },
        { id: 'skills', el: document.getElementById('skills') },
        { id: 'experience', el: document.getElementById('experience') },
        { id: 'contact', el: document.getElementById('contact') },
      ];

      let current = '';
      for (const item of order) {
        if (!item.el) continue;
        const top = item.el.getBoundingClientRect().top + window.scrollY;
        if (top <= marker) {
          current = item.id;
        }
      }

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 80
      ) {
        current = 'contact';
      }

      setActiveId(current);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  const closeMenu = () => setMobileOpen(false);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-black/[0.08] dark:border-white/[0.12]'
          : 'bg-white/65 dark:bg-black/60 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 h-14 lg:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Minimalist Wordmark */}
        <a
          href="#home"
          className="text-[15px] font-semibold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7] hover:opacity-70 transition-opacity whitespace-nowrap shrink-0"
        >
          {siteConfig.name}
        </a>

        {/* Zone 2: Apple-Clean Centered Text Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {navLinks.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`relative py-1 text-xs font-medium tracking-[-0.01em] transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#1D1D1F] dark:text-white'
                    : 'text-[#6E6E73] dark:text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="apple-nav-underline"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full bg-[#1D1D1F] dark:bg-white"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Theme Toggle + Apple Pill Resume Button */}
        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggle />

          <Link
            href={siteConfig.resumePath}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#1D1D1F] dark:bg-[#F5F5F7] hover:bg-black dark:hover:bg-white text-white dark:text-[#1D1D1F] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Resume</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-black/10 dark:border-white/15 bg-black/[0.03] dark:bg-white/[0.06] text-[#1D1D1F] dark:text-white shrink-0 cursor-pointer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden border-b border-black/[0.08] dark:border-white/[0.12] bg-white/95 dark:bg-black/95 backdrop-blur-2xl"
          >
            <nav
              aria-label="Mobile navigation"
              className="max-w-7xl mx-auto px-5 py-4 flex flex-col gap-1"
            >
              {navLinks.map((item) => {
                const isActive = activeId === item.id;
                const href = item.id === 'about' ? '#about-mobile' : item.href;
                return (
                  <a
                    key={item.id}
                    href={href}
                    onClick={closeMenu}
                    className={`px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-[#0071E3] dark:text-[#2997FF] bg-[#F5F5F7] dark:bg-[#111113]'
                        : 'text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-[#F5F5F7] dark:hover:bg-[#111113]'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}

              <div className="pt-3 mt-2 border-t border-black/[0.08] dark:border-white/[0.12]">
                <Link
                  href={siteConfig.resumePath}
                  onClick={closeMenu}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#1D1D1F] dark:bg-[#F5F5F7] text-white dark:text-[#1D1D1F] text-sm font-medium"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Resume</span>
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
