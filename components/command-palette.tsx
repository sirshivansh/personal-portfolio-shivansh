'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Compass,
  Copy,
  FileText,
  FolderGit2,
  Mail,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/ui/icons';
import { LiveBadge } from '@/components/live-badge';
import { useSmoothScroll } from '@/components/smooth-scroll-provider';
import { useMicroSfx } from '@/components/micro-sfx-provider';
import { caseStudies, siteConfig } from '@/lib/data';

interface CommandItem {
  id: string;
  group: 'Quick Actions' | 'Projects' | 'Navigate';
  label: string;
  subtitle: string;
  keywords: string;
  live?: boolean;
  icon: React.ReactNode;
  run: () => void;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedFlash, setCopiedFlash] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();
  const { scrollTo } = useSmoothScroll();
  const { playTick } = useMicroSfx();

  const closePalette = useCallback(() => {
    setOpen(false);
    setQuery('');
    setActiveIndex(0);
  }, []);

  const toggleTheme = useCallback(() => {
    const isDark = document.documentElement.classList.contains('dark');
    const next = !isDark;
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('portfolio-theme', next ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
    closePalette();
  }, [closePalette]);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = siteConfig.email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }
    setCopiedFlash(true);
    window.setTimeout(() => {
      setCopiedFlash(false);
      closePalette();
    }, 650);
  }, [closePalette]);

  const openProject = useCallback(
    (projectId: string) => {
      closePalette();
      const target = document.getElementById('projects');
      if (target) {
        scrollTo(target, { offset: -72, duration: 0.85 });
      }
      window.setTimeout(() => {
        window.dispatchEvent(
          new CustomEvent('portfolio:open-project', { detail: projectId })
        );
      }, 220);
    },
    [closePalette, scrollTo]
  );

  const jumpTo = useCallback(
    (selector: string) => {
      closePalette();
      const target =
        selector === '#about' && window.innerWidth < 1024
          ? document.getElementById('about-mobile')
          : document.querySelector<HTMLElement>(selector);
      if (target) {
        scrollTo(target, { offset: selector === '#home' ? 0 : -72, duration: 0.95 });
      }
    },
    [closePalette, scrollTo]
  );

  const items = useMemo<CommandItem[]>(() => {
    const quick: CommandItem[] = [
      {
        id: 'action-copy-email',
        group: 'Quick Actions',
        label: copiedFlash ? 'Email copied to clipboard!' : 'Copy Email Address',
        subtitle: siteConfig.email,
        keywords: 'email mail contact copy recruiter hire',
        icon: copiedFlash ? (
          <Check className="w-4 h-4 text-live" />
        ) : (
          <Copy className="w-4 h-4 text-accent" />
        ),
        run: copyEmail,
      },
      {
        id: 'action-resume',
        group: 'Quick Actions',
        label: 'Open Printable Resume (PDF)',
        subtitle: 'ATS-friendly single-column resume',
        keywords: 'resume cv pdf print download',
        icon: <FileText className="w-4 h-4 text-ink-secondary" />,
        run: () => {
          closePalette();
          router.push(siteConfig.resumePath);
        },
      },
      {
        id: 'action-theme',
        group: 'Quick Actions',
        label: 'Toggle Dark / Light Theme',
        subtitle: 'Switch editorial color scheme',
        keywords: 'theme dark light mode appearance switch',
        icon: (
          <span className="inline-flex items-center">
            <Moon className="w-4 h-4 hidden dark:block text-accent" />
            <Sun className="w-4 h-4 dark:hidden text-accent" />
          </span>
        ),
        run: toggleTheme,
      },
      {
        id: 'action-github',
        group: 'Quick Actions',
        label: 'Open GitHub Profile',
        subtitle: 'github.com/sirshivansh',
        keywords: 'github code repos open source',
        icon: <GithubIcon className="w-4 h-4 text-ink-secondary" />,
        run: () => {
          closePalette();
          window.open(siteConfig.github, '_blank', 'noopener,noreferrer');
        },
      },
      {
        id: 'action-linkedin',
        group: 'Quick Actions',
        label: 'Open LinkedIn Profile',
        subtitle: 'linkedin.com/in/shivanshconnection',
        keywords: 'linkedin profile network connect',
        icon: <LinkedinIcon className="w-4 h-4 text-ink-secondary" />,
        run: () => {
          closePalette();
          window.open(siteConfig.linkedin, '_blank', 'noopener,noreferrer');
        },
      },
      {
        id: 'action-mailto',
        group: 'Quick Actions',
        label: 'Send Direct Email',
        subtitle: 'Open default mail client',
        keywords: 'compose write email message',
        icon: <Mail className="w-4 h-4 text-ink-secondary" />,
        run: () => {
          closePalette();
          window.location.href = `mailto:${siteConfig.email}`;
        },
      },
    ];

    const nav: CommandItem[] = [
      { id: 'nav-home', group: 'Navigate', label: 'Hero & Portrait', subtitle: 'Back to top', keywords: 'top home hero portrait', icon: <Compass className="w-4 h-4 text-ink-muted" />, run: () => jumpTo('#home') },
      { id: 'nav-projects', group: 'Navigate', label: 'Selected Projects', subtitle: 'Flagships & interactive 3D deck', keywords: 'projects work demos case studies', icon: <Compass className="w-4 h-4 text-ink-muted" />, run: () => jumpTo('#projects') },
      { id: 'nav-skills', group: 'Navigate', label: 'Skills & Toolkit', subtitle: 'Languages, backend, AI & cloud', keywords: 'skills stack java react python', icon: <Compass className="w-4 h-4 text-ink-muted" />, run: () => jumpTo('#skills') },
      { id: 'nav-experience', group: 'Navigate', label: 'Recognition & Education', subtitle: 'Awards, hackathons & B.E. ’27', keywords: 'experience awards education aavishkar promptwars', icon: <Compass className="w-4 h-4 text-ink-muted" />, run: () => jumpTo('#experience') },
      { id: 'nav-github', group: 'Navigate', label: 'Live from GitHub', subtitle: 'Repos, stars & recent commits', keywords: 'github stats activity commits', icon: <Compass className="w-4 h-4 text-ink-muted" />, run: () => jumpTo('#github') },
      { id: 'nav-contact', group: 'Navigate', label: 'Contact & Form', subtitle: 'Message Shivansh directly', keywords: 'contact hire form message', icon: <Compass className="w-4 h-4 text-ink-muted" />, run: () => jumpTo('#contact') },
    ];

    const projects: CommandItem[] = caseStudies.map((p) => ({
      id: `proj-${p.id}`,
      group: 'Projects',
      label: p.title,
      subtitle: `${p.category} · ${p.tagline}`,
      keywords: `${p.title} ${p.tagline} ${p.category} ${p.techPreview.join(' ')} ${p.liveUrl ? 'live demo' : ''}`,
      live: Boolean(p.liveUrl),
      icon: <FolderGit2 className="w-4 h-4 text-ink-muted" />,
      run: () => openProject(p.id),
    }));

    return [...quick, ...projects, ...nav];
  }, [copiedFlash, copyEmail, closePalette, router, toggleTheme, jumpTo, openProject]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [items, query]);

  // Global keyboard shortcuts: Cmd/Ctrl+K or '/' (when not typing in an input)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
        return;
      }

      if (!open && !isTyping && e.key === '/') {
        e.preventDefault();
        setOpen(true);
        return;
      }

      if (open && e.key === 'Escape') {
        e.preventDefault();
        closePalette();
      }
    };

    const onCustomToggle = () => setOpen((prev) => !prev);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('portfolio:toggle-palette', onCustomToggle);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('portfolio:toggle-palette', onCustomToggle);
    };
  }, [open, closePalette]);

  // Focus input cleanly and play subtle opt-in tick when palette opens
  useEffect(() => {
    if (!open) return;
    setActiveIndex(0);
    playTick();
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open, playTick]);

  // Clamp active index when search results shrink
  useEffect(() => {
    setActiveIndex((prev) =>
      filtered.length === 0 ? 0 : Math.min(prev, filtered.length - 1)
    );
  }, [filtered.length]);

  // Keep active row visible inside scrollable results container
  useEffect(() => {
    if (!open || !listRef.current) return;
    const row = listRef.current.querySelector<HTMLButtonElement>(
      `[data-cmd-idx="${activeIndex}"]`
    );
    row?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      filtered[activeIndex]?.run();
    }
  };

  // Group filtered items preserving display order
  const groups: Array<{ name: CommandItem['group']; rows: Array<{ item: CommandItem; flatIdx: number }> }> = [];
  const seen = new Map<CommandItem['group'], Array<{ item: CommandItem; flatIdx: number }>>();
  filtered.forEach((item, flatIdx) => {
    let bucket = seen.get(item.group);
    if (!bucket) {
      bucket = [];
      seen.set(item.group, bucket);
      groups.push({ name: item.group, rows: bucket });
    }
    bucket.push({ item, flatIdx });
  });

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] sm:pt-[15vh] px-4 no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Quick command palette"
        >
          {/* Scrim backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={closePalette}
            className="absolute inset-0 backdrop-blur-sm"
            style={{ backgroundColor: 'var(--backdrop-scrim)' }}
          />

          {/* Glass Command Window */}
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.7 }}
            className="relative z-10 w-full max-w-xl rounded-2xl bg-surface/95 backdrop-blur-2xl border border-line-strong shadow-2xl overflow-hidden"
          >
            {/* Search input row */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-line">
              <Search className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Search projects, jump to a section, or run an action..."
                aria-label="Command search"
                className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={closePalette}
                aria-label="Close command palette"
                className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-elevated border border-line text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Scrollable results list (data-lenis-prevent stops Lenis from fighting inner scroll) */}
            <div
              ref={listRef}
              data-lenis-prevent
              className="max-h-[54vh] overflow-y-auto p-2 space-y-3"
            >
              {groups.length === 0 ? (
                <div className="py-10 text-center text-sm text-ink-muted">
                  No matches for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                groups.map((group) => (
                  <div key={group.name} className="space-y-1">
                    <div className="px-2.5 pt-1 pb-0.5 text-[10.5px] font-mono font-semibold uppercase tracking-[0.06em] text-ink-muted">
                      {group.name}
                    </div>
                    {group.rows.map(({ item, flatIdx }) => {
                      const active = flatIdx === activeIndex;
                      return (
                        <button
                          key={item.id}
                          data-cmd-idx={flatIdx}
                          type="button"
                          onMouseEnter={() => setActiveIndex(flatIdx)}
                          onClick={item.run}
                          className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left cursor-pointer transition-colors ${
                            active
                              ? 'bg-accent-soft text-ink'
                              : 'text-ink-secondary hover:bg-elevated'
                          }`}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <span className="shrink-0">{item.icon}</span>
                            <span className="min-w-0">
                              <span className="flex items-center gap-2">
                                <span
                                  className={`text-sm font-medium truncate ${
                                    active ? 'text-ink font-semibold' : 'text-ink'
                                  }`}
                                >
                                  {item.label}
                                </span>
                                {item.live && <LiveBadge tone="live" />}
                              </span>
                              <span className="block text-[11.5px] text-ink-muted truncate">
                                {item.subtitle}
                              </span>
                            </span>
                          </span>
                          <ArrowRight
                            className={`w-3.5 h-3.5 shrink-0 transition-all ${
                              active
                                ? 'text-accent opacity-100 translate-x-0'
                                : 'opacity-0 -translate-x-1'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Subtle footer keyboard hints */}
            <div className="px-4 py-2.5 border-t border-line bg-elevated/60 flex items-center justify-between text-[11px] font-mono text-ink-muted">
              <div className="flex items-center gap-3">
                <span>
                  <kbd className="px-1.5 py-0.5 rounded bg-surface border border-line text-[10px] text-ink">↑↓</kbd>{' '}
                  navigate
                </span>
                <span>
                  <kbd className="px-1.5 py-0.5 rounded bg-surface border border-line text-[10px] text-ink">↵</kbd>{' '}
                  select
                </span>
                <span>
                  <kbd className="px-1.5 py-0.5 rounded bg-surface border border-line text-[10px] text-ink">esc</kbd>{' '}
                  close
                </span>
              </div>
              <span className="hidden sm:inline text-accent">Shivansh Mishra</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
