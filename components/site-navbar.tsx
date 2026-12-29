'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Download, Menu, Search, X } from 'lucide-react';
import { navLinks, siteConfig } from '@/lib/data';
import { ThemeToggle } from '@/components/theme-toggle';
import { SfxToggle } from '@/components/micro-sfx-provider';

export function SiteNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>('about');
  const [mobileOpen, setMobileOpen] = useState(false);

  // Smooth scroll-linked reading progress hairline along navbar bottom border
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 34,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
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
      className={`fixed top-0 left-0 right-0 z-50 border-b transition-all duration-200 ${
        scrolled
          ? 'glass-nav-scrolled border-line-strong'
          : 'glass-nav border-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 h-14 lg:h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Wordmark */}
        <a
          href="#home"
          className="text-[15px] font-semibold tracking-[-0.02em] text-ink hover:opacity-75 whitespace-nowrap shrink-0"
        >
          {siteConfig.name}
        </a>

        {/* Zone 2: Centered Navigation Links inside subtle frosted capsule */}
        <nav
          aria-label="Primary navigation"
          className={`hidden lg:flex items-center gap-1 rounded-full px-1.5 py-1 transition-all duration-200 ${
            scrolled
              ? 'bg-elevated/90 border border-line-strong shadow-xs'
              : 'bg-transparent border border-transparent'
          }`}
        >
          {navLinks.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium tracking-[-0.01em] whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-ink font-semibold'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="apple-nav-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 rounded-full bg-surface border border-line shadow-xs z-0"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Quick Cmd+K Trigger + Theme Toggle + Primary Resume Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('portfolio:toggle-palette'))}
            aria-label="Open command palette (Ctrl+K or Cmd+K)"
            title="Quick search (⌘K)"
            className="btn-press hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-elevated border border-line hover:border-line-strong text-ink-muted hover:text-ink text-[11px] font-mono whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Search className="w-3 h-3" aria-hidden="true" />
            <span>⌘K</span>
          </button>

          <SfxToggle compact className="hidden lg:inline-flex" />

          <ThemeToggle />

          <Link
            href={siteConfig.resumePath}
            className="cta-sheen btn-press group hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-btn-bg text-btn-text hover:opacity-95 text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Download
              className="relative z-10 w-3.5 h-3.5 shrink-0 transition-transform duration-200 ease-out group-hover:translate-y-0.5"
              aria-hidden="true"
            />
            <span className="relative z-10">Resume</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="btn-press lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-line bg-elevated text-ink shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-accent"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Scroll-linked razor-thin 2px --accent reading progress bar */}
      <div
        className="pointer-events-none absolute bottom-0 inset-x-0 h-[2px] bg-transparent overflow-hidden"
        aria-hidden="true"
      >
        <motion.div
          style={{ scaleX: smoothProgress }}
          className="h-full w-full origin-left bg-accent will-change-transform"
        />
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden border-b border-line bg-surface/95 backdrop-blur-2xl"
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
                    className={`px-3 py-2.5 rounded-xl text-sm font-medium ${
                      isActive
                        ? 'text-accent bg-accent-soft'
                        : 'text-ink hover:bg-elevated'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}

              <div className="pt-3 mt-2 border-t border-line">
                <Link
                  href={siteConfig.resumePath}
                  onClick={closeMenu}
                  className="btn-press w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-btn-bg text-btn-text text-sm font-medium"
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
