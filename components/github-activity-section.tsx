'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, GitCommit, Star, GitFork } from 'lucide-react';
import { GithubIcon } from '@/components/ui/icons';
import { SpotlightCard } from '@/components/spotlight-card';
import { LiveBadge } from '@/components/live-badge';
import { ScrollReveal3D } from '@/components/scroll-reveal-3d';
import { siteConfig } from '@/lib/data';
import type { GitHubPayload } from '@/app/api/github/route';

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export function GitHubActivitySection() {
  const [data, setData] = useState<GitHubPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/github')
      .then((res) => {
        if (!res.ok) throw new Error('Failed');
        return res.json() as Promise<GitHubPayload>;
      })
      .then((payload) => {
        if (active) {
          setData(payload);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setError(true);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="github"
      aria-label="Live GitHub activity and repositories"
      className="relative w-full py-14 sm:py-20 lg:py-28 bg-elevated/86 border-t border-line scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-9 sm:space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-[13px] font-medium text-accent inline-flex items-center gap-2">
              <LiveBadge tone="live" />
              <span>Open Source &amp; Live Proof</span>
            </p>
            <h2 className="font-semibold text-ink text-[clamp(2rem,3.6vw,3rem)] leading-[1.06] tracking-[-0.035em] text-balance">
              Live from GitHub.
            </h2>
            <p className="text-sm sm:text-[15px] text-ink-secondary leading-[1.6]">
              Real-time repositories, language footprint, and recent commits pulled directly from @{siteConfig.github.split('/').pop()}.
            </p>
          </div>

          <a
            href={siteConfig.github}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-press inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface border border-line hover:border-line-strong text-xs font-semibold text-ink whitespace-nowrap self-start sm:self-end"
          >
            <GithubIcon className="w-3.5 h-3.5" />
            <span>View Full Profile</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Sleek Shimmer Skeleton Loading State */}
        {loading && (
          <div className="space-y-10" aria-busy="true" aria-label="Loading live GitHub data">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-7 border-y border-line">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="space-y-2.5">
                  <div className="h-9 w-16 rounded-lg shimmer-skeleton border border-line" />
                  <div className="h-3 w-28 rounded shimmer-skeleton" />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="p-5 sm:p-6 rounded-2xl bg-surface border border-line space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="h-4 w-32 rounded shimmer-skeleton" />
                      <div className="h-3.5 w-3.5 rounded shimmer-skeleton" />
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 w-full rounded shimmer-skeleton" />
                      <div className="h-3 w-3/4 rounded shimmer-skeleton" />
                    </div>
                    <div className="pt-3 border-t border-line flex items-center justify-between">
                      <div className="h-3 w-20 rounded shimmer-skeleton" />
                      <div className="h-3 w-14 rounded shimmer-skeleton" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="lg:col-span-5 rounded-2xl bg-surface border border-line p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-3 w-36 rounded shimmer-skeleton" />
                  <div className="h-3 w-16 rounded shimmer-skeleton" />
                </div>
                <div className="divide-y divide-line">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div key={i} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                      <div className="w-3.5 h-3.5 rounded-full shimmer-skeleton mt-0.5 shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-5/6 rounded shimmer-skeleton" />
                        <div className="h-2.5 w-2/5 rounded shimmer-skeleton" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Rate-limit / Fallback State */}
        {!loading && (error || !data) && (
          <div className="p-8 rounded-2xl bg-surface border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-ink">
                Live GitHub feed is temporarily resting.
              </p>
              <p className="text-xs text-ink-secondary">
                Visit github.com/sirshivansh directly to browse all public repositories and commit history.
              </p>
            </div>
            <a
              href={siteConfig.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-btn-bg text-btn-text text-xs font-semibold whitespace-nowrap self-start"
            >
              <span>Open GitHub</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {/* Live Data State */}
        {!loading && data && (
          <div className="space-y-10">
            {/* Stat Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-7 border-y border-line">
              <div className="space-y-1">
                <div className="font-semibold text-3xl sm:text-4xl tracking-[-0.04em] text-ink tabular-nums">
                  {data.profile.publicRepos}
                </div>
                <div className="text-xs font-medium text-ink-muted">
                  Public Repositories
                </div>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-3xl sm:text-4xl tracking-[-0.04em] text-ink tabular-nums">
                  {data.totalStars}
                </div>
                <div className="text-xs font-medium text-ink-muted">
                  Total Stars
                </div>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-3xl sm:text-4xl tracking-[-0.04em] text-ink tabular-nums">
                  {data.profile.followers}
                </div>
                <div className="text-xs font-medium text-ink-muted">
                  Followers
                </div>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-lg sm:text-xl tracking-[-0.02em] text-ink leading-tight pt-1">
                  {data.topLanguages.slice(0, 3).map((l) => l.name).join(' · ') || 'Java · TS'}
                </div>
                <div className="text-xs font-medium text-ink-muted">
                  Top Languages
                </div>
              </div>
            </div>

            {/* Repos + Recent Activity Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {data.repos.map((repo, idx) => (
                  <ScrollReveal3D key={repo.id} delay={idx * 0.06} className="h-full">
                    <SpotlightCard className="h-full p-5 sm:p-6 rounded-2xl bg-surface border border-line hover:-translate-y-0.5">
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-col justify-between h-full gap-4 group"
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold text-ink group-hover:text-accent truncate">
                              {repo.name}
                            </h3>
                            <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-accent shrink-0" />
                          </div>
                          <p className="text-xs text-ink-secondary leading-relaxed line-clamp-2">
                            {repo.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-line text-[11px] font-mono text-ink-muted tabular-nums">
                          <span className="truncate">
                            {repo.language || 'Multi-stack'}
                          </span>
                          <span className="inline-flex items-center gap-3 shrink-0">
                            <span className="inline-flex items-center gap-1">
                              <Star className="w-3 h-3" />
                              {repo.stars}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <GitFork className="w-3 h-3" />
                              {repo.forks}
                            </span>
                          </span>
                        </div>
                      </a>
                    </SpotlightCard>
                  </ScrollReveal3D>
                ))}
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-surface border border-line p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-mono text-accent">
                    Recent Public Activity
                  </h3>
                  <span className="text-[11px] font-mono text-ink-muted">
                    Latest events
                  </span>
                </div>

                {data.recentActivity.length > 0 ? (
                  <ul className="divide-y divide-line">
                    {data.recentActivity.map((ev) => (
                      <li key={ev.id} className="py-3 first:pt-0 last:pb-0">
                        <a
                          href={ev.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-start gap-3"
                        >
                          <GitCommit className="w-3.5 h-3.5 text-accent shrink-0 mt-1" />
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="text-xs font-medium text-ink group-hover:text-accent leading-snug">
                              {ev.summary}
                            </p>
                            <p className="text-[11px] font-mono text-ink-muted truncate">
                              {ev.repo.replace('sirshivansh/', '')} · {relativeTime(ev.createdAt)}
                            </p>
                          </div>
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-ink-muted">
                    Recent repository events will appear here automatically.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
