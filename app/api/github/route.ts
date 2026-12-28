import { NextResponse } from 'next/server';

const GITHUB_USER = 'sirshivansh';

interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  updated_at: string;
  pushed_at: string;
}

interface GitHubEvent {
  id: string;
  type: string;
  created_at: string;
  repo: { name: string };
  payload?: {
    ref?: string;
    ref_type?: string;
    action?: string;
    size?: number;
    commits?: { message: string }[];
  };
}

export interface GitHubPayload {
  profile: {
    login: string;
    publicRepos: number;
    followers: number;
    following: number;
    profileUrl: string;
  };
  totalStars: number;
  topLanguages: { name: string; count: number }[];
  repos: {
    id: number;
    name: string;
    description: string;
    url: string;
    homepage: string | null;
    language: string | null;
    stars: number;
    forks: number;
    updatedAt: string;
  }[];
  recentActivity: {
    id: string;
    type: string;
    repo: string;
    summary: string;
    createdAt: string;
    url: string;
  }[];
  fetchedAt: string;
}

function summarizeEvent(ev: GitHubEvent): string {
  const repoShort = ev.repo.name.replace(`${GITHUB_USER}/`, '');
  switch (ev.type) {
    case 'PushEvent': {
      const count = ev.payload?.size ?? ev.payload?.commits?.length ?? 1;
      const latestMsg = ev.payload?.commits?.[0]?.message?.split('\n')[0];
      if (latestMsg) return latestMsg.length > 72 ? `${latestMsg.slice(0, 69)}...` : latestMsg;
      return `Pushed ${count} commit${count === 1 ? '' : 's'} to ${repoShort}`;
    }
    case 'CreateEvent':
      return `Created ${ev.payload?.ref_type ?? 'repository'}${ev.payload?.ref ? ` (${ev.payload.ref})` : ''}`;
    case 'PullRequestEvent':
      return `${ev.payload?.action === 'opened' ? 'Opened' : 'Updated'} a pull request in ${repoShort}`;
    case 'IssuesEvent':
      return `${ev.payload?.action === 'opened' ? 'Opened' : 'Updated'} an issue in ${repoShort}`;
    case 'WatchEvent':
      return `Starred ${ev.repo.name}`;
    case 'ForkEvent':
      return `Forked ${ev.repo.name}`;
    default:
      return `Updated ${repoShort}`;
  }
}

export async function GET() {
  const headers: HeadersInit = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'personal-portfolio-shivansh',
  };

  try {
    const [profileRes, reposRes, eventsRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USER}`, {
        headers,
        next: { revalidate: 900 },
      }),
      fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=100`, {
        headers,
        next: { revalidate: 900 },
      }),
      fetch(`https://api.github.com/users/${GITHUB_USER}/events/public?per_page=15`, {
        headers,
        next: { revalidate: 900 },
      }),
    ]);

    if (!profileRes.ok || !reposRes.ok) {
      return NextResponse.json(
        { error: 'GitHub API is temporarily unavailable or rate-limited.' },
        { status: 503 }
      );
    }

    const profile = await profileRes.json();
    const rawRepos: GitHubRepo[] = await reposRes.json();
    const rawEvents: GitHubEvent[] = eventsRes.ok ? await eventsRes.json() : [];

    const ownRepos = rawRepos.filter((r) => !r.fork);
    const totalStars = ownRepos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);

    const langCounts = new Map<string, number>();
    for (const r of ownRepos) {
      if (r.language) {
        langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1);
      }
    }

    const topLanguages = Array.from(langCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const topRepos = [...ownRepos]
      .sort((a, b) => {
        if (b.stargazers_count !== a.stargazers_count) {
          return b.stargazers_count - a.stargazers_count;
        }
        return new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime();
      })
      .slice(0, 4)
      .map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description || 'Engineering repository on GitHub.',
        url: r.html_url,
        homepage: r.homepage || null,
        language: r.language,
        stars: r.stargazers_count,
        forks: r.forks_count,
        updatedAt: r.pushed_at || r.updated_at,
      }));

    const relevantTypes = new Set([
      'PushEvent',
      'CreateEvent',
      'PullRequestEvent',
      'IssuesEvent',
      'WatchEvent',
      'ForkEvent',
    ]);

    const recentActivity = rawEvents
      .filter((ev) => relevantTypes.has(ev.type))
      .slice(0, 5)
      .map((ev) => ({
        id: ev.id,
        type: ev.type,
        repo: ev.repo.name,
        summary: summarizeEvent(ev),
        createdAt: ev.created_at,
        url: `https://github.com/${ev.repo.name}`,
      }));

    const payload: GitHubPayload = {
      profile: {
        login: profile.login || GITHUB_USER,
        publicRepos: profile.public_repos ?? ownRepos.length,
        followers: profile.followers ?? 0,
        following: profile.following ?? 0,
        profileUrl: profile.html_url || `https://github.com/${GITHUB_USER}`,
      },
      totalStars,
      topLanguages,
      repos: topRepos,
      recentActivity,
      fetchedAt: new Date().toISOString(),
    };

    return NextResponse.json(payload, {
      headers: {
        'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to reach GitHub right now.' },
      { status: 503 }
    );
  }
}
