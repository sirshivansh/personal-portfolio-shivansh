export type ProjectCategory =
  | 'All'
  | 'Live Demos'
  | 'AI & Systems'
  | 'Full-Stack & Cloud'
  | 'Research & Security';

export interface ArchitectureNode {
  label: string;
  sublabel: string;
  highlight?: boolean;
}

export interface StructuredBullet {
  label: 'Architecture' | 'Guardrail' | 'Outcome';
  text: string;
}

export interface ProjectCaseStudy {
  id: string;
  title: string;
  tagline: string;
  tier: 1 | 2;
  category: Exclude<ProjectCategory, 'All' | 'Live Demos'>;
  flagship?: boolean;
  badge?: string;
  role: string;
  year: string;
  summary: string;
  problem: string;
  solution: string;
  structuredBullets: [StructuredBullet, StructuredBullet, StructuredBullet];
  features: string[];
  highlights: { label: string; value: string }[];
  architectureFlow: ArchitectureNode[];
  engineeringDecisions: string[];
  stackGroups: { group: string; items: string[] }[];
  techPreview: string[];
  githubUrl: string;
  liveUrl?: string;
  previewImage: string;
}

/**
 * Single Source of Truth for all showcased engineering projects.
 * Every counter (live deployments, filter counts, resume counts) derives from this array.
 */
export const projects: ProjectCaseStudy[] = [
  // ── TIER 1: 3 Flagship Systems ─────────────────────────────────
  {
    id: 'crowdsense-ai',
    title: 'CrowdSense AI',
    tagline: '2D/3D stadium crowd intelligence digital twin',
    tier: 1,
    flagship: true,
    category: 'Full-Stack & Cloud',
    role: 'Full-Stack & 3D Developer',
    year: '2026',
    summary:
      'Interactive stadium digital twin pairing a 2D SVG map with a lazy-loaded Three.js / React Three Fiber 3D scene, manual Start/Pause/Reset simulation controls, Weighted Rate of Change (WRC) 3-step forecasting, and non-negative Dijkstra evacuation routing.',
    problem:
      'During peak stadium ingress and egress, operators need to spot emerging zone bottlenecks before congestion stalls and compute safe evacuation routes around blocked facilities without UI freezes or mathematically invalid shortest paths.',
    solution:
      'Built a decoupled 2D/3D digital twin driven by an explicit Demo Simulator, damped Weighted Rate of Change (WRC) forecasting with uncertainty bands, strictly non-negative Dijkstra routing, an emergency-aware assistant, and an Express 5 server proxy for optional Vertex AI inference.',
    structuredBullets: [
      {
        label: 'Architecture',
        text: 'Decoupled 2D SVG + lazy-loaded 3D R3F digital twin (4 scroll layers) wired to a Weighted Rate of Change (WRC) 3-step forecaster and Express 5 Vertex AI proxy.',
      },
      {
        label: 'Guardrail',
        text: 'Replaced negative emergency edge bonuses with non-negative non-exit zone surcharges and explicit RangeError validation so Dijkstra preserves optimal evacuation paths.',
      },
      {
        label: 'Outcome',
        // /* TODO: verify real metric: avg 3D FPS & route calc p95 ms */
        text: '82 passing Vitest tests, GitHub Actions CI, ~41 kB initial main chunk with lazy 3D loading, and live Render deployment.',
      },
    ],
    features: [
      'Interactive 2D SVG map + lazy-loaded 3D R3F stadium twin with WebGL fallback',
      'Non-negative Dijkstra emergency routing with blocked-zone bypass and findNearestExit()',
      'Damped multi-step Weighted Rate of Change (WRC) forecasting with MAD uncertainty bounds',
      'Hardened Express 5 proxy (/api/predict, /healthz), scoped rate limiting, and Firestore rules',
    ],
    highlights: [
      { label: 'Deployment', value: 'Live on Render' },
      { label: 'Routing', value: 'Non-Negative Dijkstra' },
      { label: 'Verification', value: '82 Tests + CI' },
    ],
    architectureFlow: [
      { label: 'Demo Simulator', sublabel: 'Manual Start/Pause/Reset' },
      { label: 'WRC Forecaster', sublabel: '3-Step Damped + Bounds', highlight: true },
      { label: 'Dijkstra Router', sublabel: 'Non-Negative Evac Paths', highlight: true },
      { label: 'Express 5 Proxy', sublabel: 'Vertex AI / Healthz' },
      { label: '2D/3D Twin UI', sublabel: 'SVG · Three.js · Chart.js' },
    ],
    engineeringDecisions: [
      'Chose non-negative Dijkstra with non-exit zone surcharges instead of negative exit bonuses (which violate Dijkstra invariants and produce suboptimal paths during emergencies).',
      'Decoupled scroll/camera state (scrollRigStore) from crowd telemetry (crowdStore) so layer transitions never reset alerts, active routes, or selected zones.',
      'Gated browser Firestore writes behind VITE_ENABLE_FIREBASE_WRITES with 30s write throttling and 60s per-zone alert cooldowns to avoid unbounded write costs.',
    ],
    stackGroups: [
      { group: 'Frontend & 3D', items: ['TypeScript', 'React', 'Three.js', 'R3F', 'Zustand', 'Chart.js'] },
      { group: 'Backend & Infra', items: ['Vite 6', 'Express 5', 'Firebase', 'Docker', 'Render'] },
    ],
    techPreview: ['TypeScript', 'Three.js / R3F', 'Express 5', 'Chart.js'],
    githubUrl: 'https://github.com/sirshivansh/crowdsense-ai',
    liveUrl: 'https://crowdsense-ai-e3jr.onrender.com/',
    previewImage: '/images/projects/crowdsense-ai.jpg',
  },
  {
    id: 'payrecover-ai',
    title: 'PayRecover AI',
    tagline: 'Autonomous payment recovery engine with deterministic guardrails',
    tier: 1,
    flagship: true,
    category: 'AI & Systems',
    role: 'System Architect & Full-Stack Developer',
    year: '2026',
    summary:
      'Distributed payment-recovery backend combining NVIDIA Nemotron LLM failure classification with a strict deterministic policy engine, PostgreSQL idempotency tracking, and Redis retry queues.',
    problem:
      'Recurring revenue leaks when failed-payment retries follow rigid timers, while unguarded LLM prompts risk duplicate charges, retry-cap violations, or non-compliant outreach.',
    solution:
      'Separated probabilistic reasoning from side effects: Nemotron classifies failure context and proposes recovery strategies, while a deterministic policy engine validates cooldowns, caps, and idempotency keys before enqueuing Redis retries.',
    structuredBullets: [
      {
        label: 'Architecture',
        text: 'Fastify webhook API decoupled from async Redis retry workers, PostgreSQL audit/idempotency storage, and an NVIDIA Nemotron analysis layer.',
      },
      {
        label: 'Guardrail',
        text: 'Post-LLM deterministic policy validator enforces retry caps and cooldown windows; PostgreSQL idempotency keys block duplicate charges on webhook replays.',
      },
      {
        label: 'Outcome',
        // /* TODO: verify real metric: webhook p95 latency & simulated recovery rate % */
        text: 'Containerized TypeScript monorepo shipping API, worker, and React dashboard together.',
      },
    ],
    features: [
      'Deterministic policy engine gating every retry interval and channel after LLM output',
      'PostgreSQL idempotency keys and immutable audit logs for replay-safe webhooks',
      'Async Redis retry queues decoupling webhook ingestion from execution workers',
      'Dockerized TypeScript monorepo with Fastify API and React operations view',
    ],
    highlights: [
      { label: 'Safety Layer', value: 'Policy Engine Guard' },
      { label: 'Persistence', value: 'Postgres + Redis' },
      { label: 'Packaging', value: 'Docker TS Monorepo' },
    ],
    architectureFlow: [
      { label: 'Webhook Event', sublabel: 'Failed Payment Payload' },
      { label: 'Fastify API', sublabel: 'Validation & Idempotency', highlight: true },
      { label: 'Policy + Nemotron', sublabel: 'Guardrails & LLM Analysis', highlight: true },
      { label: 'Redis & Postgres', sublabel: 'Retry Queue & Audit Log' },
      { label: 'Recovery Action', sublabel: 'Approved Retry / Notice' },
    ],
    engineeringDecisions: [
      'Placed deterministic policy validation strictly downstream of LLM inference so model hallucinations can never bypass retry caps or compliance rules.',
      'Persisted idempotency keys in PostgreSQL before acknowledging retries so replayed upstream webhooks never double-charge.',
      'Used Redis queues to keep webhook ingestion fast while isolating retry backoff and failure handling inside worker processes.',
    ],
    stackGroups: [
      { group: 'Backend & Runtime', items: ['TypeScript', 'Fastify', 'Node.js', 'PostgreSQL'] },
      { group: 'Queue & AI', items: ['Redis', 'NVIDIA Nemotron AI', 'Policy Engine', 'Docker', 'React'] },
    ],
    techPreview: ['TypeScript', 'Fastify', 'PostgreSQL', 'Redis'],
    githubUrl: 'https://github.com/sirshivansh/payrecover-ai',
    previewImage: '/images/projects/payrecover-ai.jpg',
  },
  {
    id: 'vote-route',
    title: 'VoteRoute',
    tagline: 'Civic navigation with deterministic offline rule-engine failover',
    tier: 1,
    flagship: true,
    category: 'Full-Stack & Cloud',
    role: 'Full-Stack Developer',
    year: '2026',
    summary:
      'AI-driven civic election dashboard transforming Election Commission of India (ECI) workflows into personalized 8-step voter roadmaps with Gemini 2.0 Flash and automatic failover to an offline 6-rule decision engine.',
    problem:
      'Voters navigating complex registration and polling requirements drop off when mobile connectivity degrades, API rate limits trigger, or pure LLM chat loses procedural reliability.',
    solution:
      'Built a hybrid decision engine: Gemini 2.0 Flash handles multi-turn contextual queries inside a Web Worker, while a circuit-breaker automatically swaps to a local deterministic 6-rule engine during timeouts, HTTP 429s, or offline conditions.',
    structuredBullets: [
      {
        label: 'Architecture',
        text: 'React 19 + TanStack Start/Query frontend running a hybrid Gemini 2.0 Flash + local 6-rule engine inside Web Workers with 4-language i18n and Firebase telemetry.',
      },
      {
        label: 'Guardrail',
        text: 'Automatic circuit-breaker trips on API timeout, quota/429 error, or offline state—failing over seamlessly to deterministic civic rules with zero dead-end screens.',
      },
      {
        label: 'Outcome',
        // /* TODO: verify real metric: failover switch latency ms & bundle size */
        text: '54+ Vitest unit tests across 10 suites, strict TypeScript (0 any), live on Render.',
      },
    ],
    features: [
      'Multi-turn conversational memory (last 4 turns) with Gemini 2.0 Flash',
      'Circuit-breaker failover to an offline deterministic 6-rule decision engine',
      'Web Worker execution keeping UI thread responsive with confidence visualization',
      'English, Hindi, Marathi & Bengali localization (i18next) with Firebase Auth/Firestore',
    ],
    highlights: [
      { label: 'Deployment', value: 'Live on Render' },
      { label: 'Resilience', value: '6-Rule Offline Failover' },
      { label: 'Verification', value: '54+ Vitest Tests' },
    ],
    architectureFlow: [
      { label: 'Voter Profile', sublabel: 'React + TanStack UI' },
      { label: 'Web Worker', sublabel: 'Non-Blocking AI Thread' },
      { label: 'Gemini 2.0 Flash', sublabel: 'Primary Cloud Path', highlight: true },
      { label: 'Circuit Breaker', sublabel: '6-Rule Offline Failover', highlight: true },
      { label: 'Firebase Suite', sublabel: 'Auth & Audit Logs' },
    ],
    engineeringDecisions: [
      'Triggered deterministic failover strictly on timeout, network loss, or upstream quota errors so voters always receive actionable ECI checklist steps.',
      'Bounded conversation history to the last 4 turns to preserve contextual follow-ups without inflating prompt tokens or latency.',
      'Moved rule evaluation and AI dispatch into Web Workers to keep main-thread interactions smooth on low-end mobile devices.',
    ],
    stackGroups: [
      { group: 'Frontend', items: ['TypeScript', 'React', 'TanStack Start', 'Tailwind CSS', 'i18next'] },
      { group: 'AI & Infra', items: ['Gemini API', 'Web Workers', 'Firebase', 'Vitest', 'Docker'] },
    ],
    techPreview: ['TypeScript', 'React', 'TanStack', 'Gemini API'],
    githubUrl: 'https://github.com/sirshivansh/vote-route',
    liveUrl: 'https://vote-route.onrender.com/',
    previewImage: '/images/projects/vote-route.jpg',
  },

  // ── TIER 2: 3-Card Secondary Grid ──────────────────────────────
  {
    id: 'neurolens',
    title: 'NeuroLens',
    tagline: 'EEG-based ADHD detection CNN with Explainable AI',
    tier: 2,
    badge: 'Aavishkar Merit',
    category: 'Research & Security',
    role: 'Research Lead & ML Developer',
    year: '2025–2026',
    summary:
      'State-Level Aavishkar Certificate of Merit research pipeline classifying multi-channel EEG brainwave signals with CNNs and Explainable AI saliency attribution.',
    problem:
      'Black-box deep learning classifiers fail to show clinicians which EEG channels or frequency bands drove an ADHD screening prediction.',
    solution:
      'Paired band-pass EEG filtering and a compact multi-channel CNN with XAI saliency maps exposing interpretable signal attribution.',
    structuredBullets: [
      {
        label: 'Architecture',
        text: 'Python preprocessing pipeline (band-pass filtering + segmentation) feeding a compact multi-channel CNN classifier and XAI attribution stage.',
      },
      {
        label: 'Guardrail',
        text: 'Subject-level cross-validation splits prevent train/test data leakage across overlapping EEG windows.',
      },
      {
        label: 'Outcome',
        // /* TODO: verify real metric: dataset subject count & CV F1/AUC */
        text: 'Awarded State-Level Certificate of Merit at Aavishkar Research Convention.',
      },
    ],
    features: [
      'Band-pass EEG signal filtering and window segmentation pipeline',
      'Compact multi-channel CNN designed to minimize overfitting',
      'Explainable AI saliency attribution highlighting influential bands/channels',
      'State-Level Certificate of Merit at Aavishkar Research Convention',
    ],
    highlights: [
      { label: 'Award', value: 'Aavishkar State Merit' },
      { label: 'Model', value: 'Multi-Channel CNN' },
      { label: 'Safety', value: 'XAI Saliency Maps' },
    ],
    architectureFlow: [
      { label: 'Raw EEG', sublabel: 'Multi-Channel Signals' },
      { label: 'Filtering', sublabel: 'Band-Pass & Windowing' },
      { label: 'CNN Model', sublabel: 'Feature Extraction', highlight: true },
      { label: 'XAI Maps', sublabel: 'Channel Attribution', highlight: true },
      { label: 'Report View', sublabel: 'Interpretable Output' },
    ],
    engineeringDecisions: [
      'Selected a compact CNN architecture over deep backbones to avoid overfitting on small clinical EEG cohorts.',
      'Enforced subject-level cross-validation splits so correlated signal windows never leaked between train and evaluation sets.',
    ],
    stackGroups: [
      { group: 'ML & Signal', items: ['Python', 'CNNs', 'Explainable AI', 'EEG Preprocessing'] },
    ],
    techPreview: ['Python', 'CNNs', 'Explainable AI', 'EEG'],
    githubUrl: 'https://github.com/sirshivansh/ADHD-detection',
    previewImage: '/images/projects/neurolens.jpg',
  },
  {
    id: 'secure-ai',
    title: 'SecureAI',
    tagline: 'SOC log correlation co-pilot built in 24 hours',
    tier: 2,
    badge: 'HackUp Finalist',
    category: 'Research & Security',
    role: 'Backend & API Integration Lead',
    year: '2026',
    summary:
      'HackUp 2026 Grand Finale SOC co-pilot parsing unstructured security logs with Python/spaCy NLP, correlating indicators in MongoDB, and serving triaged alerts via Node.js.',
    problem:
      'Security analysts waste critical response time extracting indicators of compromise (IOCs) from noisy, inconsistent log formats.',
    solution:
      'Split NLP entity extraction (Python/spaCy) from API orchestration (Node.js) and stored variable-schema alert payloads in MongoDB for rapid analyst triage.',
    structuredBullets: [
      {
        label: 'Architecture',
        text: 'Python/spaCy NLP extraction service orchestrated behind a Node.js REST API with MongoDB incident storage and a React triage dashboard.',
      },
      {
        label: 'Guardrail',
        text: 'Upfront typed JSON contracts isolated ML and frontend streams so parallel hackathon iteration avoided schema breakage.',
      },
      {
        label: 'Outcome',
        // /* TODO: verify real metric: log parsing throughput & entity recall */
        text: 'Delivered end-to-end at the 24-hour HackUp 2026 Grand Finale (Team Brain Byte).',
      },
    ],
    features: [
      'spaCy NLP pipeline extracting IOCs and entities from unstructured logs',
      'Node.js API orchestration connecting ML parsing to analyst triage UI',
      'MongoDB document schema supporting variable-shape alert payloads',
      'Built end-to-end during the 24-hour HackUp 2026 Grand Finale',
    ],
    highlights: [
      { label: 'Event', value: 'HackUp 2026 Finale' },
      { label: 'Role', value: 'Backend & API Lead' },
      { label: 'Stack', value: 'Node · Mongo · spaCy' },
    ],
    architectureFlow: [
      { label: 'Raw Logs', sublabel: 'Unstructured Events' },
      { label: 'spaCy NLP', sublabel: 'IOC & Entity Extraction', highlight: true },
      { label: 'Node.js API', sublabel: 'Orchestration Layer', highlight: true },
      { label: 'MongoDB', sublabel: 'Incident Persistence' },
      { label: 'Triage UI', sublabel: 'Analyst Severity View' },
    ],
    engineeringDecisions: [
      'Separated Python NLP parsing from Node.js API orchestration so backend and frontend tracks shipped concurrently under a 24-hour deadline.',
      'Used MongoDB for heterogeneous raw log documents while keeping normalized severity fields indexed for fast filtering.',
    ],
    stackGroups: [
      { group: 'Backend & NLP', items: ['Node.js', 'MongoDB', 'Python', 'spaCy', 'React'] },
    ],
    techPreview: ['Node.js', 'MongoDB', 'Python / spaCy'],
    githubUrl: 'https://github.com/sirshivansh/brain-byte',
    previewImage: '/images/projects/secure-ai.jpg',
  },
  {
    id: 'gitamala',
    title: 'GitaMala',
    tagline: 'Offline-first japa mala studio & study tracker',
    tier: 2,
    badge: 'Live App',
    category: 'Full-Stack & Cloud',
    role: 'Creator & Full-Stack Developer',
    year: '2026',
    summary:
      'Next.js & TypeScript devotional studio featuring a tactile 108-bead japa mala counter, 18-chapter Bhagavad-gita tracker (700 verses), Canvas PNG card export, and optional Supabase sync.',
    problem:
      'Most meditation and study apps force account creation, display inflated fake counters, and break when offline.',
    solution:
      'Built an offline-first experience using localStorage persistence, synthesized Web Audio temple bells, 4-format Canvas PNG card exports, and optional Supabase RLS sync.',
    structuredBullets: [
      {
        label: 'Architecture',
        text: 'Next.js 15 + React 19 offline-first client with localStorage persistence, HTML5 Canvas card exporter, and optional Supabase auth/presence sync.',
      },
      {
        label: 'Guardrail',
        text: 'Strict Supabase RLS policies protect optional synced data; zero copyrighted text or audio bundled (links open Vedabase directly).',
      },
      {
        label: 'Outcome',
        // /* TODO: verify real metric: Lighthouse perf score */
        text: 'Live on Vercel covering all 18 chapters & 700 verses with 9:16/3:4/4:5/1:1 PNG export.',
      },
    ],
    features: [
      'Tactile Tulsi mala counter (108/54/27/custom beads, auto-pace, Web Audio bell, haptics)',
      '18-chapter Bhagavad-gita tracker covering all 700 verses with notes & bookmarks',
      'Client-side Canvas PNG daily sadhana card export (9:16, 3:4, 4:5, 1:1)',
      'Offline-first localStorage state with optional Supabase RLS cloud sync',
    ],
    highlights: [
      { label: 'Deployment', value: 'Live on Vercel' },
      { label: 'Scope', value: '18 Chapters · 700 Verses' },
      { label: 'Storage', value: 'Offline + Supabase RLS' },
    ],
    architectureFlow: [
      { label: 'Mala / Study UI', sublabel: 'Next.js 15 + React 19' },
      { label: 'Local Store', sublabel: 'Zero-Account Persistence', highlight: true },
      { label: 'Canvas Export', sublabel: '4-Format PNG Cards' },
      { label: 'Supabase Sync', sublabel: 'Optional RLS & Rooms', highlight: true },
      { label: 'Vercel Edge', sublabel: 'Live Deployment' },
    ],
    engineeringDecisions: [
      'Made core daily japa and verse tracking 100% offline-first so users never hit sign-up walls or lose counts on flaky mobile connections.',
      'Generated shareable daily summary cards client-side on HTML5 Canvas to eliminate server rendering cost.',
    ],
    stackGroups: [
      { group: 'Frontend & Cloud', items: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase'] },
    ],
    techPreview: ['Next.js', 'TypeScript', 'Supabase', 'Canvas'],
    githubUrl: 'https://github.com/sirshivansh/GitaMala',
    liveUrl: 'https://gitamala.vercel.app',
    previewImage: '/images/projects/gitamala.jpg',
  },
];

// Dynamically derived single-source-of-truth counters (never hardcoded!)
export const tier1Projects = projects.filter((p) => p.tier === 1);
export const tier2Projects = projects.filter((p) => p.tier === 2);
export const liveDeploymentCount = projects.filter((p) => Boolean(p.liveUrl)).length;
export const totalShowcaseCount = projects.length;

// Curated GitHub allowlist + clean grammar-checked fallback descriptions
export const githubAllowlist: Record<string, { description: string }> = {
  'crowdsense-ai': {
    description:
      '2D/3D stadium crowd intelligence digital twin with WRC forecasting, non-negative Dijkstra emergency routing, and Express 5 Vertex AI proxy.',
  },
  'payrecover-ai': {
    description:
      'Autonomous failed-payment recovery engine combining Fastify, PostgreSQL idempotency, Redis retry queues, and deterministic LLM guardrails.',
  },
  'vote-route': {
    description:
      'Civic election dashboard in React and TanStack Start with Gemini 2.0 Flash, Web Workers, and automatic 6-rule offline failover.',
  },
  'brain-byte': {
    description:
      'SOC log correlation co-pilot built for HackUp 2026 using Node.js orchestration, MongoDB, and Python/spaCy NLP extraction.',
  },
};

// Backwards-compatible alias for reference lookups (e.g. Skills proof badges pointing to Smart Library)
export const secondaryProofLinks = {
  smartLibrary: 'https://github.com/sirshivansh/smart_library_system',
  fitpal: 'https://github.com/sirshivansh/FitPal',
  auraHealth: 'https://github.com/sirshivansh/AuraHealth-AI',
} as const;
