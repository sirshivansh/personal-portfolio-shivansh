export type ProjectCategory =
  | 'All'
  | 'Live Demos'
  | 'AI & Systems'
  | 'Java Backend'
  | 'Full-Stack & Cloud'
  | 'Android';

export interface ArchitectureNode {
  label: string;
  sublabel: string;
  highlight?: boolean;
}

export interface ProjectCaseStudy {
  id: string;
  title: string;
  tagline: string;
  category: Exclude<ProjectCategory, 'All' | 'Live Demos'>;
  flagship?: boolean;
  role: string;
  year: string;
  summary: string;
  problem: string;
  solution: string;
  features: string[];
  highlights: { label: string; value: string }[];
  architectureFlow: ArchitectureNode[];
  engineeringDecisions: string[];
  stackGroups: { group: string; items: string[] }[];
  techPreview: string[];
  githubUrl: string;
  liveUrl?: string;
  previewImage?: string;
}

export const siteConfig = {
  name: 'Shivansh Mishra',
  shortName: 'Shivansh',
  role: "Java & Full-Stack Engineer · Computer Engineering (B.E. '27)",
  status: 'Open to SDE / Backend & AI Roles',
  location: 'Mumbai, India',
  pitch:
    'I engineer reliable backend systems, autonomous AI workflows, and production-grade web & mobile applications built on clean architecture.',
  email: 'shivanshmishraworks@gmail.com',
  github: 'https://github.com/sirshivansh',
  linkedin: 'https://www.linkedin.com/in/shivanshconnection',
  portfolioUrl: 'https://personal-portfolio-shivansh.vercel.app',
  resumePath: '/resume',
};

export const recruiterProfile = {
  headline: 'Open to SDE, Backend, Full-Stack & AI Internships / Graduate Roles',
  availability: 'Available for Internships & 2027 Grad Roles · Remote / Mumbai / Hybrid',
  summary:
    'Computer Engineering undergraduate (B.E. ’27, University of Mumbai) specializing in Java backend architecture, resilient full-stack systems, and guarded AI workflows. Shipped 6 live web deployments, placed Top 1.6% nationally in Google & Hack2skill PromptWars (#132 / 8,000+), and earned a State-Level Aavishkar Certificate of Merit for EEG-based Explainable AI research.',
  targetRoles: [
    'Software Development Engineer (SDE)',
    'Java / Backend Engineer',
    'Full-Stack Engineer',
    'AI Systems Engineer',
  ],
  coreLanguages: 'Java · TypeScript · JavaScript · Python · Kotlin · SQL',
};

// Curated highest-signal projects for /resume (ensures Java MVC/DAO, AI Systems, Live Demos, ML Research, Android & Hackathon Lead are all showcased)
export const resumeProjectIds: string[] = [
  'crowdsense-ai',
  'vote-route',
  'payrecover-ai',
  'smart-library-system',
  'neurolens',
  'fitpal',
  'secure-ai',
];

export const navLinks = [
  { id: 'about', label: 'About', href: '#about' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export const heroProof = [
  { label: 'Live Deployments', value: '6 Apps' },
  { label: 'Aavishkar State', value: 'Merit Award' },
  { label: 'PromptWars Rank', value: 'Top 1.6%' },
  { label: 'Based In', value: 'Mumbai, India' },
];

export const aboutContent = {
  kicker: 'About & Engineering DNA',
  heading: 'Systems Thinking Meets Real-World Execution',
  paragraphs: [
    'I am pursuing a Bachelor of Engineering in Computer Engineering at Saraswati College of Engineering (University of Mumbai, 2023–2027), building dependable software from database internals up to polished interfaces.',
    'My work spans Java backend architecture, autonomous AI workflows, cloud-native AWS serverless systems, and native Android development with Kotlin and Jetpack Compose—focused on clarity, resilience, and measurable impact.',
  ],
  pillars: [
    {
      id: 'backend',
      title: 'Backend & Systems',
      detail: 'Java 11+, Fastify, Node.js, MVC/DAO design patterns, normalized MySQL & PostgreSQL schemas, and Redis queues.',
    },
    {
      id: 'ai-cloud',
      title: 'AI & Cloud Native',
      detail: 'Deterministic LLM guardrails, Gemini & NVIDIA Nemotron pipelines, AWS Lambda, API Gateway, DynamoDB, and Docker.',
    },
    {
      id: 'fullstack-mobile',
      title: 'Full-Stack & Android',
      detail: 'React, Next.js, TypeScript, real-time Firestore dashboards, and native Kotlin apps with Jetpack Compose.',
    },
  ],
};

export const projectCategories: ProjectCategory[] = [
  'All',
  'Live Demos',
  'AI & Systems',
  'Java Backend',
  'Full-Stack & Cloud',
  'Android',
];

// LIVE DEMO projects are intentionally ordered FIRST so recruiters can immediately try running apps.
export const caseStudies: ProjectCaseStudy[] = [
  {
    id: 'crowdsense-ai',
    title: 'CrowdSense AI',
    tagline: '2D/3D stadium crowd intelligence digital twin',
    category: 'Full-Stack & Cloud',
    flagship: true,
    role: 'Full-Stack & 3D Developer',
    year: '2026',
    summary:
      'Stadium digital twin combining an interactive SVG map and lazy-loaded Three.js/R3F 3D scene with manual simulation controls, multi-step WRC congestion forecasting, and non-negative Dijkstra emergency routing.',
    problem:
      'During peak stadium ingress and egress, operators struggle to interpret raw zone counts fast enough to spot bottlenecks or reroute crowds safely.',
    solution:
      'Built a decoupled 2D/3D digital twin with Start/Pause/Reset simulation controls, damped WRC 3-step forecasting with uncertainty bands, strictly non-negative Dijkstra evacuation routing, and a separate Operations Console.',
    features: [
      'Interactive 2D SVG map + lazy-loaded 3D R3F stadium twin with 4 scroll layers',
      'Non-negative Dijkstra emergency routing with blocked-zone bypass & nearest exit search',
      'Damped multi-step WRC crowd forecasting with uncertainty bands in Chart.js',
      'Server-side Express 5 Vertex AI proxy, hardened Firestore rules, 82 Vitest tests & CI',
    ],
    highlights: [
      { label: 'Deployment', value: 'Live on Render' },
      { label: 'Visualization', value: '2D SVG + 3D R3F Twin' },
      { label: 'Quality', value: '82 Tests + CI' },
    ],
    architectureFlow: [
      { label: 'Demo Simulator', sublabel: 'Manual Start/Pause/Reset' },
      { label: 'WRC Predictor', sublabel: '3-Step Forecast & Bounds', highlight: true },
      { label: 'Dijkstra Router', sublabel: 'Non-Negative Evac Paths', highlight: true },
      { label: 'Express 5 Proxy', sublabel: 'Vertex AI / Healthz' },
      { label: '2D/3D Twin UI', sublabel: 'SVG · Three.js · Chart.js' },
    ],
    engineeringDecisions: [
      'Decoupled the 3D scroll/camera rig store (scrollRigStore) from crowd state (crowdStore) so camera transitions never reset alerts, routes, or selected zones.',
      'Replaced negative emergency edge bonuses with non-negative non-exit zone surcharges and explicit RangeError validation to preserve Dijkstra optimality.',
      'Lazy-loaded the Three.js / React Three Fiber bundle so the main entry stays compact (~41 kB) with an automatic WebGL fallback to the 2D SVG twin.',
    ],
    stackGroups: [
      { group: 'Frontend & 3D', items: ['TypeScript', 'React', 'Three.js', 'R3F', 'Zustand', 'Chart.js'] },
      { group: 'Backend & Infra', items: ['Vite 6', 'Express 5', 'Firebase', 'Docker', 'Render'] },
    ],
    techPreview: ['TypeScript', 'Three.js', 'R3F', 'Chart.js'],
    githubUrl: 'https://github.com/sirshivansh/crowdsense-ai',
    liveUrl: 'https://crowdsense-ai-e3jr.onrender.com/',
    previewImage: '/images/projects/crowdsense-ai.jpg',
  },
  {
    id: 'gitamala',
    title: 'GitaMala',
    tagline: 'Offline-first japa mala studio & Bhagavad-gita study tracker',
    category: 'Full-Stack & Cloud',
    flagship: true,
    role: 'Creator & Full-Stack Developer',
    year: '2026',
    summary:
      'Live Next.js & TypeScript devotional studio featuring a tactile 108-bead japa mala counter, 18-chapter Bhagavad-gita tracker (all 700 verses), shareable daily sadhana cards, and optional Supabase cloud sync.',
    problem:
      'Existing meditation and scripture apps often require sign-ups, clutter the screen with ads or fake counters, and lose progress when offline.',
    solution:
      'Built an offline-first sanctuary using localStorage persistence with optional Supabase sync, synthesized Web Audio temple bells, dual Sanskrit scripts, and high-resolution Canvas PNG daily progress card exports.',
    features: [
      'Tactile Tulsi mala studio (108/54/27/custom beads, auto-pace, Web Audio bell, haptics)',
      '18-chapter Bhagavad-gita tracker covering all 700 verses with bookmarks & private notes',
      'Multi-format (9:16, 3:4, 4:5, 1:1) Canvas PNG daily sadhana card export',
      'Offline-first localStorage state with optional Supabase auth, rooms & leaderboards',
    ],
    highlights: [
      { label: 'Deployment', value: 'Live on Vercel' },
      { label: 'Architecture', value: 'Offline-First + Supabase' },
      { label: 'Coverage', value: '18 Chapters · 700 Verses' },
    ],
    architectureFlow: [
      { label: 'Mala / Study UI', sublabel: 'Next.js 15 + React 19' },
      { label: 'Local Store', sublabel: 'Offline-First Persistence', highlight: true },
      { label: 'Canvas Exporter', sublabel: '4-Format PNG Cards' },
      { label: 'Supabase Sync', sublabel: 'Optional RLS & Presence', highlight: true },
      { label: 'Vercel Edge', sublabel: 'Live Production Hosting' },
    ],
    engineeringDecisions: [
      'Designed zero-account offline-first persistence so daily japa and verse tracking work instantaneously without requiring cloud login.',
      'Generated daily sadhana share cards directly on HTML5 Canvas to avoid server rendering costs while supporting both Sandhya Dark and Parchment Light themes.',
      'Built optional Supabase integration with strict RLS policies and pluggable HTTPS audio streams without bundling copyrighted texts or audio.',
    ],
    stackGroups: [
      { group: 'Frontend', items: ['Next.js 15', 'React 19', 'TypeScript', 'Tailwind CSS', 'Framer Motion'] },
      { group: 'Data & Hosting', items: ['localStorage', 'Supabase (RLS)', 'Web Audio API', 'Vercel'] },
    ],
    techPreview: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase'],
    githubUrl: 'https://github.com/sirshivansh/GitaMala',
    liveUrl: 'https://gitamala.vercel.app',
    previewImage: '/images/projects/gitamala.jpg',
  },
  {
    id: 'vote-route',
    title: 'VoteRoute',
    tagline: 'Civic & election navigation with offline rule-engine failover',
    category: 'Full-Stack & Cloud',
    flagship: true,
    role: 'Full-Stack Developer',
    year: '2026',
    summary:
      'Live civic navigation dashboard offering multi-turn conversational AI guidance backed by an automatic offline deterministic rule-engine failover when APIs or networks drop.',
    problem:
      'Voters often face confusing constituency rules and polling procedures, yet pure AI assistants become unusable when mobile networks degrade or API rate limits trigger.',
    solution:
      'Engineered a conversational guidance flow powered by Gemini API with multi-turn session memory, paired seamlessly with a local deterministic rule engine that takes over instantaneously during outages.',
    features: [
      'Multi-turn conversational AI memory for follow-up civic questions',
      'Automatic circuit-breaker failover to an offline rule engine',
      'Fast server-state caching and route views using TanStack',
      'Persistent civic checklists and session history via Firebase',
    ],
    highlights: [
      { label: 'Deployment', value: 'Live on Render' },
      { label: 'Resilience', value: 'Offline Rule Failover' },
      { label: 'Experience', value: 'Multi-Turn Memory' },
    ],
    architectureFlow: [
      { label: 'Voter Query', sublabel: 'React + TanStack UI' },
      { label: 'Context Manager', sublabel: 'Multi-Turn Memory' },
      { label: 'Gemini API', sublabel: 'Primary AI Path', highlight: true },
      { label: 'Rule Failover', sublabel: 'Offline Decision Tree', highlight: true },
      { label: 'Firebase Store', sublabel: 'Civic Data & History' },
    ],
    engineeringDecisions: [
      'Designed an automatic circuit-breaker fallback to a deterministic civic rule engine whenever the Gemini API times out or throws quota errors.',
      'Managed server state and asynchronous cache synchronization with TanStack Query for snappy route and checklist navigation.',
      'Preserved concise multi-turn memory windows to keep follow-up civic questions coherent without ballooning token payloads.',
    ],
    stackGroups: [
      { group: 'Frontend', items: ['React', 'TanStack', 'TypeScript'] },
      { group: 'AI & Backend', items: ['Gemini API', 'Offline Rule Engine', 'Firebase'] },
    ],
    techPreview: ['React', 'TanStack', 'Firebase', 'Gemini API'],
    githubUrl: 'https://github.com/sirshivansh/vote-route',
    liveUrl: 'https://vote-route.onrender.com/',
    previewImage: '/images/projects/vote-route.jpg',
  },
  {
    id: 'aurahealth-ai',
    title: 'AuraHealth AI',
    tagline: 'Deployed AI health assistant & structured wellness platform',
    category: 'Full-Stack & Cloud',
    role: 'Full-Stack Developer',
    year: '2026',
    summary:
      'Live web application transforming everyday health and wellness questions into calm, clearly structured AI-assisted guidance hosted on Render.',
    problem:
      'Users searching for everyday health guidance encounter cluttered forums and fragmented information without a calm, organized interface.',
    solution:
      'Shipped a focused, responsive full-stack web experience that turns user queries into clear, structured wellness guidance hosted live on Render.',
    features: [
      'Structured AI wellness summaries instead of dense text walls',
      'Input validation layer for clean query handling',
      'Responsive mobile-first layout tuned for quick reading',
      'Production deployment running live on Render Cloud',
    ],
    highlights: [
      { label: 'Deployment', value: 'Live on Render' },
      { label: 'Focus', value: 'Structured Wellness UX' },
      { label: 'Accessibility', value: 'Mobile-First Web App' },
    ],
    architectureFlow: [
      { label: 'User Input', sublabel: 'Wellness Query Form' },
      { label: 'Web API Layer', sublabel: 'Input Validation', highlight: true },
      { label: 'AI Guidance Engine', sublabel: 'Structured Output', highlight: true },
      { label: 'Clean UI View', sublabel: 'Scannable Summary' },
    ],
    engineeringDecisions: [
      'Structured AI outputs into clearly delineated guidance sections to improve scannability over raw chat bubbles.',
      'Optimized bundle size and responsive breakpoints for smooth mobile use on slower connections.',
    ],
    stackGroups: [
      { group: 'Stack & Hosting', items: ['Full-Stack Web', 'REST API', 'AI Integration', 'Render'] },
    ],
    techPreview: ['Full-Stack', 'AI Workflow', 'REST API', 'Render'],
    githubUrl: 'https://github.com/sirshivansh/AuraHealth-AI',
    liveUrl: 'https://aurahealth-ai-jr6w.onrender.com/',
    previewImage: '/images/projects/aurahealth-ai.jpg',
  },
  {
    id: 'footprint-lens',
    title: 'Footprint Lens',
    tagline: 'Digital & carbon footprint visual analytics dashboard',
    category: 'Full-Stack & Cloud',
    role: 'Creator & Full-Stack Developer',
    year: '2026',
    summary:
      'Live sustainability analytics dashboard hosted on Vercel that turns abstract carbon and usage inputs into instant, intuitive visual comparisons.',
    problem:
      'Abstract carbon and digital usage numbers rarely motivate action unless translated into clear, comparable visual breakdowns.',
    solution:
      'Created a fast, client-first web application hosted on Vercel that calculates normalized footprint estimates instantaneously and presents actionable reduction comparisons.',
    features: [
      'Instant client-side footprint calculations with zero server lag',
      'Clear visual breakdowns comparing everyday activity impact',
      'Actionable reduction suggestions tailored to user inputs',
      'Edge-hosted production deployment on Vercel',
    ],
    highlights: [
      { label: 'Deployment', value: 'Live on Vercel' },
      { label: 'Speed', value: 'Instant Client Math' },
      { label: 'Focus', value: 'Visual Clarity' },
    ],
    architectureFlow: [
      { label: 'User Inputs', sublabel: 'Activity Parameters' },
      { label: 'Estimation Engine', sublabel: 'Impact Normalization', highlight: true },
      { label: 'Dashboard View', sublabel: 'Charts & Comparisons' },
      { label: 'Vercel Edge', sublabel: 'Global Delivery', highlight: true },
    ],
    engineeringDecisions: [
      'Kept estimation math lightweight and deterministic on the client for instant recalculations without network lag.',
      'Focused layout hierarchy on immediate comparison views rather than sprawling multi-page forms.',
    ],
    stackGroups: [
      { group: 'Frontend & Hosting', items: ['React', 'TypeScript', 'Tailwind CSS', 'Vercel'] },
    ],
    techPreview: ['React', 'TypeScript', 'Tailwind CSS', 'Vercel'],
    githubUrl: 'https://github.com/sirshivansh/footprint-lens',
    liveUrl: 'https://footprint-lens.vercel.app',
    previewImage: '/images/projects/footprint-lens.jpg',
  },
  {
    id: 'pomodoro-focus',
    title: 'Pomodoro Focus',
    tagline: 'Minimal deep-work timer & session productivity app',
    category: 'Full-Stack & Cloud',
    role: 'Creator & Frontend Developer',
    year: '2025',
    summary:
      'Live distraction-free Pomodoro focus timer built for deep engineering study blocks, structured break intervals, and reliable live hosting on Render.',
    problem:
      'Many productivity timers overwhelm users with ads, paywalls, and noisy dashboards that defeat the goal of quiet focus.',
    solution:
      'Shipped a crisp, lightweight Pomodoro web utility focused strictly on clean timing controls, predictable session transitions, and calm typography.',
    features: [
      'Clean focus / short-break / long-break interval presets',
      'Distraction-free single-view interface for deep work blocks',
      'Responsive layout usable on desktop sidebars or mobile phones',
      'Live public deployment hosted on Render',
    ],
    highlights: [
      { label: 'Deployment', value: 'Live on Render' },
      { label: 'Design', value: 'Zero-Distraction UI' },
      { label: 'Platform', value: 'Desktop & Mobile Web' },
    ],
    architectureFlow: [
      { label: 'Session Controls', sublabel: 'Start / Pause / Reset' },
      { label: 'Timer Engine', sublabel: 'Accurate Interval State', highlight: true },
      { label: 'Break Cycling', sublabel: 'Focus & Rest Transitions' },
      { label: 'Render Hosting', sublabel: 'Live Web Delivery' },
    ],
    engineeringDecisions: [
      'Prioritized zero visual clutter so the timer can sit beside an IDE during coding sprints without pulling attention.',
      'Structured session state transitions cleanly to keep pause, resume, and reset behavior deterministic.',
    ],
    stackGroups: [
      { group: 'Web Stack', items: ['JavaScript', 'HTML5', 'CSS3', 'Render'] },
    ],
    techPreview: ['JavaScript', 'HTML5 / CSS3', 'Render'],
    githubUrl: 'https://github.com/sirshivansh/pomodoro-focus',
    liveUrl: 'https://pomodoro-focus.onrender.com',
    previewImage: '/images/projects/pomodoro-focus.jpg',
  },
  {
    id: 'payrecover-ai',
    title: 'PayRecover AI',
    tagline: 'Autonomous revenue recovery engine for failed payments',
    category: 'AI & Systems',
    role: 'System Architect & Full-Stack Developer',
    year: '2026',
    summary:
      'Combines NVIDIA Nemotron LLM intelligence with a deterministic policy engine to classify, schedule, and recover failed payment transactions safely.',
    problem:
      'Recurring revenue leaks silently when card retries rely on rigid schedules or unguarded LLM prompts that risk violating compliance, retry caps, or customer communication rules.',
    solution:
      'Separated probabilistic reasoning from execution: NVIDIA Nemotron analyzes failure context and drafts recovery strategies, while a strict deterministic policy engine approves every retry interval and channel before queuing execution.',
    features: [
      'Deterministic policy guardrail blocking unsafe or duplicate retries',
      'NVIDIA Nemotron failure classification and recovery strategy generation',
      'PostgreSQL idempotency tracking & full audit trail logging',
      'Async Redis retry queues inside a Dockerized TypeScript monorepo',
    ],
    highlights: [
      { label: 'Safety Layer', value: 'Deterministic Policy Guard' },
      { label: 'Architecture', value: 'Async Redis Queue + API' },
      { label: 'Packaging', value: 'Dockerized TS Monorepo' },
    ],
    architectureFlow: [
      { label: 'Webhook Event', sublabel: 'Failed Payment Payload' },
      { label: 'Fastify API', sublabel: 'Validation & Idempotency', highlight: true },
      { label: 'Policy + Nemotron', sublabel: 'Guardrails & LLM Analysis', highlight: true },
      { label: 'Redis & Postgres', sublabel: 'Retry Queue & Audit Log' },
      { label: 'Recovery Action', sublabel: 'Smart Retry / Outreach' },
    ],
    engineeringDecisions: [
      'Enforced deterministic policy validation after LLM inference so retry frequency, cooldown windows, and message constraints can never be bypassed by hallucinations.',
      'Persisted idempotency keys in PostgreSQL to eliminate duplicate charge attempts when upstream payment webhooks replay.',
      'Decoupled webhook ingestion from recovery execution using Redis queues for low-latency API acknowledgments and resilient retries.',
      'Packaged API, worker, and React dashboard in a single Dockerized TypeScript workspace for reproducible local and cloud deployment.',
    ],
    stackGroups: [
      { group: 'Backend & Runtime', items: ['TypeScript', 'Fastify', 'Node.js', 'REST APIs'] },
      { group: 'Data & Queue', items: ['PostgreSQL', 'Redis', 'Idempotent Workers'] },
      { group: 'AI & Frontend', items: ['NVIDIA Nemotron AI', 'React', 'Docker'] },
    ],
    techPreview: ['TypeScript', 'Fastify', 'PostgreSQL', 'Redis'],
    githubUrl: 'https://github.com/sirshivansh/payrecover-ai',
  },
  {
    id: 'neurolens',
    title: 'NeuroLens — AI ADHD Detection',
    tagline: 'EEG-based deep learning research with Explainable AI',
    category: 'AI & Systems',
    role: 'Research Lead & ML Developer',
    year: '2025–2026',
    summary:
      'State-Level Aavishkar Certificate of Merit research project analyzing EEG brainwave signals using Convolutional Neural Networks (CNNs) and Explainable AI for transparent clinical screening insights.',
    problem:
      'Conventional ADHD screening relies heavily on subjective questionnaires, while black-box deep learning classifiers fail to give clinicians interpretable reasoning behind a prediction.',
    solution:
      'Designed an end-to-end EEG signal preprocessing and CNN classification pipeline paired with Explainable AI visual attribution so predictions highlight the exact frequency bands and channels driving each result.',
    features: [
      'Band-pass EEG signal filtering and window segmentation pipeline',
      'Compact multi-channel CNN classifier reducing overfitting risk',
      'Explainable AI (XAI) saliency maps exposing decision drivers',
      'Awarded State-Level Certificate of Merit at Aavishkar',
    ],
    highlights: [
      { label: 'Recognition', value: 'Aavishkar State Merit' },
      { label: 'Model Family', value: 'CNN on EEG Signals' },
      { label: 'Interpretability', value: 'Explainable AI (XAI)' },
    ],
    architectureFlow: [
      { label: 'Raw EEG Data', sublabel: 'Multi-Channel Signals' },
      { label: 'Preprocessing', sublabel: 'Filtering & Segmentation' },
      { label: 'CNN Classifier', sublabel: 'Feature Extraction', highlight: true },
      { label: 'XAI Attribution', sublabel: 'Band & Channel Saliency', highlight: true },
      { label: 'Clinical View', sublabel: 'Interpretable Report' },
    ],
    engineeringDecisions: [
      'Applied band-pass filtering and artifact cleanup before windowing EEG signals to isolate neurologically relevant rhythms and reduce sensor noise.',
      'Chose a compact CNN architecture tailored to multi-channel time-series tensors rather than overly deep backbones to minimize overfitting on clinical datasets.',
      'Integrated Explainable AI saliency mapping so reviewers can audit which brain regions and signal segments influenced classification outcomes.',
      'Structured evaluation with cross-validation splits to prevent subject-level data leakage between training and test folds.',
    ],
    stackGroups: [
      { group: 'ML & Signal Processing', items: ['Python', 'CNNs', 'Deep Learning', 'EEG Filtering'] },
      { group: 'Explainability', items: ['Explainable AI (XAI)', 'Saliency Maps', 'Feature Analysis'] },
    ],
    techPreview: ['Python', 'CNN / Deep Learning', 'Explainable AI', 'EEG'],
    githubUrl: 'https://github.com/sirshivansh',
  },
  {
    id: 'smart-library-system',
    title: 'Smart Library System',
    tagline: 'Enterprise Java backend with strict MVC & DAO architecture',
    category: 'Java Backend',
    role: 'Backend Developer',
    year: '2025',
    summary:
      'Structured Java 11 management platform featuring clean MVC separation, DAO persistence, MySQL JDBC integration, SHA-256 password hashing, JUnit tests, and dynamic fine computation.',
    problem:
      'Academic library management tools frequently mix SQL queries directly inside UI code, creating brittle workflows, plaintext credential risks, and error-prone overdue fine math.',
    solution:
      'Built a layered Java application strictly isolating controllers, domain models, and JDBC Data Access Objects, backed by normalized MySQL tables, SHA-256 hashing, and unit-tested fine calculators.',
    features: [
      'Strict MVC + DAO separation keeping SQL out of business logic',
      'SHA-256 credential hashing with PreparedStatement SQL safety',
      'Dynamic overdue fine calculation verified with JUnit suites',
      'Normalized MySQL schema with foreign-key loan consistency',
    ],
    highlights: [
      { label: 'Pattern', value: 'Strict MVC + DAO' },
      { label: 'Security', value: 'SHA-256 & Prepared SQL' },
      { label: 'Quality', value: 'JUnit Automated Tests' },
    ],
    architectureFlow: [
      { label: 'User Request', sublabel: 'Librarian / Member Action' },
      { label: 'Controller Layer', sublabel: 'Validation & Routing', highlight: true },
      { label: 'Service Logic', sublabel: 'Fine Math & SHA-256' },
      { label: 'DAO Layer', sublabel: 'JDBC Prepared Statements', highlight: true },
      { label: 'MySQL DB', sublabel: 'Normalized Schema' },
    ],
    engineeringDecisions: [
      'Used strict PreparedStatement parameterization across every DAO method to prevent SQL injection attacks and guarantee predictable query plans.',
      'Hashed account passwords with SHA-256 prior to persistence so raw credentials never touch MySQL storage.',
      'Isolated overdue fine calculation into pure, deterministic Java service methods verified by JUnit test suites.',
      'Normalized book inventory, loans, and member tables with foreign key constraints to keep loan histories transactionally consistent.',
    ],
    stackGroups: [
      { group: 'Core Backend', items: ['Java 11', 'MVC Architecture', 'DAO Pattern', 'JDBC'] },
      { group: 'Database & Security', items: ['MySQL', 'SHA-256 Hashing', 'Prepared Statements'] },
      { group: 'Verification', items: ['JUnit', 'OOP Design'] },
    ],
    techPreview: ['Java 11', 'MySQL', 'JDBC', 'MVC & DAO'],
    githubUrl: 'https://github.com/sirshivansh/smart_library_system',
  },
  {
    id: 'secure-ai',
    title: 'SecureAI',
    tagline: 'AI-driven Security Operations Center (SOC) co-pilot',
    category: 'AI & Systems',
    role: 'Backend & API Integration Lead (Team Brain Byte)',
    year: '2026',
    summary:
      'Built during the 24-hour HackUp 2026 Grand Finale to parse security alerts with SpaCy NLP, enrich threat context, and assist analysts through a unified triage dashboard.',
    problem:
      'SOC analysts suffer from alert fatigue sorting through unstructured security logs and correlating indicators across disparate tools under severe time pressure.',
    solution:
      'Led backend and API integration connecting a Python/SpaCy NLP extraction service with Node.js orchestration and MongoDB persistence to surface triaged severity summaries in real time.',
    features: [
      'SpaCy NLP pipeline extracting IOCs and entities from raw logs',
      'Node.js API orchestration connecting Python ML and React UI',
      'Flexible MongoDB document store for variable-schema incidents',
      'Delivered end-to-end in a 24-hour national grand finale sprint',
    ],
    highlights: [
      { label: 'Event', value: 'HackUp 2026 Finalist' },
      { label: 'Role', value: 'Backend & API Lead' },
      { label: 'Sprint', value: '24-Hour Build' },
    ],
    architectureFlow: [
      { label: 'Raw Alert Logs', sublabel: 'Unstructured Events' },
      { label: 'SpaCy NLP Service', sublabel: 'Entity & IOC Extraction', highlight: true },
      { label: 'Node.js API', sublabel: 'Orchestration & Auth', highlight: true },
      { label: 'MongoDB', sublabel: 'Incident & Context Store' },
      { label: 'React SOC UI', sublabel: 'Analyst Triage View' },
    ],
    engineeringDecisions: [
      'Split NLP parsing (Python + SpaCy) from API orchestration (Node.js) so both frontend and backend teammates could iterate in parallel during the 24-hour finale.',
      'Chose MongoDB flexible documents to store variable-schema log payloads alongside normalized severity metadata.',
      'Defined clean JSON contracts upfront to eliminate integration friction between the Python pipeline and React dashboard.',
    ],
    stackGroups: [
      { group: 'Backend & Data', items: ['Node.js', 'REST APIs', 'MongoDB'] },
      { group: 'NLP & Frontend', items: ['Python', 'SpaCy', 'React'] },
    ],
    techPreview: ['Node.js', 'MongoDB', 'Python', 'SpaCy'],
    githubUrl: 'https://github.com/sirshivansh/brain-byte',
  },
  {
    id: 'fitpal',
    title: 'FitPal',
    tagline: 'Native Android nutrition & AI macro-tracking app',
    category: 'Android',
    role: 'Android Developer',
    year: '2026',
    summary:
      'Native Kotlin & Jetpack Compose nutrition tracker featuring Mifflin-St Jeor TDEE calculations, barcode scanning, shareable macro cards, and Gemini AI meal logging.',
    problem:
      'Manual calorie logging creates friction because users must search databases item-by-item for every homemade meal before seeing daily macro progress.',
    solution:
      'Built a fast Jetpack Compose mobile experience supporting instant barcode lookup, natural-language Gemini AI meal parsing, precise Mifflin-St Jeor calorie targets, and shareable summary cards.',
    features: [
      'Natural-language meal logging parsed via Google Gemini API',
      'On-device Mifflin-St Jeor TDEE & daily macro target engine',
      'Fast barcode scanning for packaged food nutrition lookup',
      'Shareable daily macro progress summary cards in Compose',
    ],
    highlights: [
      { label: 'Platform', value: 'Native Kotlin / Compose' },
      { label: 'Calculation', value: 'Mifflin-St Jeor TDEE' },
      { label: 'AI Logging', value: 'Gemini Meal Parser' },
    ],
    architectureFlow: [
      { label: 'Meal Input', sublabel: 'Text / Barcode Scan' },
      { label: 'Compose UI State', sublabel: 'Reactive ViewModel' },
      { label: 'Gemini Parser', sublabel: 'Macro Estimation', highlight: true },
      { label: 'TDEE Calculator', sublabel: 'Daily Target Engine', highlight: true },
      { label: 'Summary Card', sublabel: 'Shareable Progress Export' },
    ],
    engineeringDecisions: [
      'Modeled macro calculations using the validated Mifflin-St Jeor equation directly on-device so daily targets work instantaneously offline.',
      'Built declarative Material 3 UI components in Jetpack Compose for smooth state updates and easy export of shareable daily cards.',
      'Structured natural-language Gemini responses into strict macro fields to keep daily totals accurate and editable.',
    ],
    stackGroups: [
      { group: 'Android', items: ['Kotlin', 'Jetpack Compose', 'Material 3'] },
      { group: 'Features & AI', items: ['Gemini API', 'Barcode Scanning', 'Mifflin-St Jeor Engine'] },
    ],
    techPreview: ['Kotlin', 'Jetpack Compose', 'Android', 'Gemini API'],
    githubUrl: 'https://github.com/sirshivansh/FitPal',
  },
  {
    id: 'cloud-fun-fact-creator',
    title: 'Cloud Fun Fact Creator',
    tagline: 'Event-driven serverless web application on AWS',
    category: 'Full-Stack & Cloud',
    role: 'Cloud Developer',
    year: '2025',
    summary:
      'End-to-end serverless AWS web app connecting Amplify hosting, API Gateway routing, AWS Lambda compute, and DynamoDB NoSQL persistence.',
    problem:
      'Small, spiky web utilities waste compute and operational effort when provisioned on always-on virtual servers.',
    solution:
      'Architected a zero-idle-cost serverless stack using AWS Lambda behind API Gateway with DynamoDB storage and automated frontend deployment through AWS Amplify.',
    features: [
      'Zero-idle serverless compute powered by AWS Lambda',
      'Managed HTTPS routing and CORS via Amazon API Gateway',
      'Low-latency NoSQL fact persistence in Amazon DynamoDB',
      'Automated continuous hosting through AWS Amplify',
    ],
    highlights: [
      { label: 'Compute', value: 'AWS Lambda (Serverless)' },
      { label: 'Storage', value: 'Amazon DynamoDB' },
      { label: 'Hosting', value: 'AWS Amplify CI/CD' },
    ],
    architectureFlow: [
      { label: 'AWS Amplify', sublabel: 'Static Web Frontend' },
      { label: 'API Gateway', sublabel: 'HTTPS Endpoint Routing', highlight: true },
      { label: 'AWS Lambda', sublabel: 'Serverless Handler', highlight: true },
      { label: 'DynamoDB', sublabel: 'Low-Latency NoSQL' },
    ],
    engineeringDecisions: [
      'Eliminated server maintenance and idle billing by running request handlers inside stateless AWS Lambda functions.',
      'Paired API Gateway CORS policies with DynamoDB access patterns for fast read/write operations.',
    ],
    stackGroups: [
      { group: 'AWS Cloud', items: ['AWS Lambda', 'API Gateway', 'DynamoDB', 'AWS Amplify'] },
    ],
    techPreview: ['AWS Lambda', 'API Gateway', 'DynamoDB', 'Amplify'],
    githubUrl: 'https://github.com/sirshivansh',
  },
  {
    id: 'exam-ace',
    title: 'ExamAce',
    tagline: 'Full-stack AI exam preparation monorepo',
    category: 'AI & Systems',
    role: 'Full-Stack Developer',
    year: '2026',
    summary:
      'Structured full-stack AI monorepo helping engineering students organize syllabus concepts, practice targeted questions, and streamline revision workflows.',
    problem:
      'Students waste valuable revision time switching between scattered PDFs, notes, and generic chat interfaces without structured topic tracking.',
    solution:
      'Organized frontend and AI-assisted study APIs inside a clean monorepo architecture built for modular scaling and focused exam revision.',
    features: [
      'Modular full-stack monorepo separating UI, APIs, and shared logic',
      'Focused study workflow structured around exam syllabus topics',
      'AI-assisted question practice and concise revision summaries',
      'Clean repository layout ready for iterative feature expansion',
    ],
    highlights: [
      { label: 'Architecture', value: 'Full-Stack Monorepo' },
      { label: 'Domain', value: 'EdTech & AI Workflows' },
      { label: 'Source', value: 'Open on GitHub' },
    ],
    architectureFlow: [
      { label: 'Student Topic', sublabel: 'Syllabus Selection' },
      { label: 'Web Client', sublabel: 'Focused Revision UI', highlight: true },
      { label: 'AI Study API', sublabel: 'Question & Summary Flow', highlight: true },
      { label: 'Progress View', sublabel: 'Targeted Practice' },
    ],
    engineeringDecisions: [
      'Chose a monorepo layout to keep frontend views, backend endpoints, and shared TypeScript contracts in sync during rapid iteration.',
      'Scoped study workflows tightly around exam readiness rather than bloated general-purpose note features.',
    ],
    stackGroups: [
      { group: 'Stack', items: ['Full-Stack Monorepo', 'AI Workflows', 'TypeScript'] },
    ],
    techPreview: ['Monorepo', 'Full-Stack', 'AI Workflows', 'TypeScript'],
    githubUrl: 'https://github.com/sirshivansh/ExamAce',
  },
];

export const skillCategories = [
  {
    id: 'languages',
    title: 'Core Languages & Fundamentals',
    description: 'Strong computer science foundations for maintainable, performant software.',
    skills: [
      { name: 'Java', context: 'Primary language for MVC/DAO backend systems & OOP architecture.' },
      { name: 'TypeScript', context: 'End-to-end type safety across Fastify APIs & React frontends.' },
      { name: 'JavaScript', context: 'Async event loops, DOM performance, and modern ES tooling.' },
      { name: 'Python', context: 'CNN deep learning pipelines (NeuroLens) and SpaCy NLP services.' },
      { name: 'Kotlin', context: 'Native Android app development in FitPal & Twogether.' },
      { name: 'SQL', context: 'Normalized schemas, joins, indexing, and transactional integrity.' },
      { name: 'OOP', context: 'Encapsulation, polymorphism, SOLID principles, and clean contracts.' },
      { name: 'Data Structures & Algorithms', context: 'Problem solving, pathfinding, and complexity analysis.' },
      { name: 'System Design', context: 'Idempotency, queues, failovers, and decoupled services.' },
    ],
  },
  {
    id: 'backend',
    title: 'Backend & Databases',
    description: 'APIs, persistence layers, and resilient request orchestration.',
    skills: [
      { name: 'Node.js', context: 'High-concurrency APIs powering CrowdSense AI & SecureAI.' },
      { name: 'Fastify', context: 'Low-overhead TypeScript backend inside PayRecover AI.' },
      { name: 'Express', context: 'REST APIs and real-time webhook endpoints.' },
      { name: 'FastAPI', context: 'Python microservice APIs for ML/NLP inference.' },
      { name: 'REST APIs', context: 'Predictable resource contracts, validation, and status codes.' },
      { name: 'JDBC', context: 'Parameterized MySQL access with PreparedStatement security.' },
      { name: 'MVC / DAO', context: 'Strict separation of controller, logic, and persistence layers.' },
      { name: 'MySQL', context: 'Relational database powering Smart Library System.' },
      { name: 'PostgreSQL', context: 'Audit logs and idempotent state in PayRecover AI.' },
      { name: 'MongoDB', context: 'Flexible threat & incident storage in SecureAI.' },
      { name: 'Redis', context: 'Async retry queues and fast state lookups.' },
      { name: 'Firebase Firestore', context: 'Real-time digital twin sync in CrowdSense AI & VoteRoute.' },
    ],
  },
  {
    id: 'frontend',
    title: 'Frontend & Mobile',
    description: 'Responsive web interfaces and native Android experiences.',
    skills: [
      { name: 'React', context: 'Component architecture, hooks, and interactive dashboards.' },
      { name: 'Next.js', context: 'App Router, metadata optimization, and production builds.' },
      { name: 'Tailwind CSS', context: 'Responsive design systems and Swiss editorial spacing.' },
      { name: 'TanStack', context: 'Query caching and state syncing in VoteRoute.' },
      { name: 'Jetpack Compose', context: 'Declarative Material 3 Android UI in FitPal.' },
      { name: 'Chart.js', context: 'Predictive surge visualizations in CrowdSense AI.' },
      { name: 'HTML5 / CSS3', context: 'Semantic markup, accessibility, and fluid grids.' },
    ],
  },
  {
    id: 'cloud',
    title: 'Cloud, AI & DevOps',
    description: 'Serverless infrastructure, LLM integration, and developer tooling.',
    skills: [
      { name: 'AWS Lambda', context: 'Event-driven serverless compute.' },
      { name: 'API Gateway', context: 'Managed HTTPS endpoint routing.' },
      { name: 'DynamoDB', context: 'Low-latency serverless NoSQL persistence.' },
      { name: 'Amplify', context: 'CI/CD hosting for serverless web apps.' },
      { name: 'Bedrock', context: 'Managed foundation model exploration on AWS.' },
      { name: 'Docker', context: 'Reproducible containerized deployments.' },
      { name: 'Google Gemini API', context: 'AI meal parsing in FitPal & memory chat in VoteRoute.' },
      { name: 'Git & GitHub', context: 'Branching, PR workflows, and CI automation.' },
      { name: 'Postman', context: 'API contract debugging and automated requests.' },
      { name: 'Linux / WSL2', context: 'Daily shell workflows, builds, and server tooling.' },
    ],
  },
];

export const recognitionItems = [
  {
    id: 'aavishkar',
    period: 'State Level',
    metric: 'Merit',
    title: 'Aavishkar Research Convention',
    subtitle: 'Certificate of Merit · NeuroLens',
    description:
      'Awarded State-Level Certificate of Merit for presenting NeuroLens, an EEG-based AI ADHD detection pipeline integrating CNNs and Explainable AI for clinical transparency.',
  },
  {
    id: 'promptwars',
    period: 'Top 1.6%',
    metric: '#132 / 8,000+',
    title: 'PromptWars — Hack2skill & Google',
    subtitle: '86.11% Score · National Challenge',
    description:
      'Placed #132 nationwide out of over 8,000 developers in prompt engineering, structured reasoning, and applied AI problem-solving challenges.',
  },
  {
    id: 'hackup-2026',
    period: 'Grand Finale',
    metric: '24-Hr Build',
    title: 'HackUp 2026 — Team Brain Byte',
    subtitle: 'Backend & API Integration Lead',
    description:
      'Architected Node.js orchestration, MongoDB incident persistence, and Python/SpaCy integration for SecureAI during a 24-hour national grand finale sprint.',
  },
];

export const educationAndLeadership = {
  degree: 'B.E. in Computer Engineering',
  college: 'Saraswati College of Engineering, University of Mumbai',
  period: '2023 – 2027',
  focus:
    'Core coursework spanning Data Structures & Algorithms, Object-Oriented Programming, Database Management Systems, Operating Systems, and System Design.',
  roles: [
    'Class Representative (CR)',
    'Event Organizer, The Orator Society',
    'NSS Volunteer',
    'Former Campus Ambassador (SoarX & LetsUpgrade)',
  ],
};

export const moreRepositories = [
  { name: 'TwogetherApp', detail: 'Kotlin & Compose Android app', url: 'https://github.com/sirshivansh/TwogetherApp' },
  { name: 'moocfiJava', detail: 'Java programming coursework', url: 'https://github.com/sirshivansh/moocfiJava' },
  { name: 'sirshivansh', detail: 'Automated GitHub profile README', url: 'https://github.com/sirshivansh/sirshivansh' },
];
