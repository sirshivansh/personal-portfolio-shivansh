import {
  liveDeploymentCount,
  projects,
  totalShowcaseCount,
  type ProjectCaseStudy,
  type ProjectCategory,
} from './projects';

export type { ProjectCaseStudy, ProjectCategory };
export {
  githubAllowlist,
  liveDeploymentCount,
  projects as caseStudies,
  secondaryProofLinks,
  tier1Projects,
  tier2Projects,
  totalShowcaseCount,
} from './projects';

export const siteConfig = {
  name: 'Shivansh Mishra',
  shortName: 'Shivansh',
  role: "Full-Stack, Backend & AI Systems Engineer · B.E. Computer Engineering ('27)",
  status: 'Open to SDE / Backend & AI Roles',
  location: 'Mumbai, India',
  pitch:
    'I design fault-tolerant backend APIs, deterministic AI workflows, and interactive web applications using TypeScript, Java, Python, and PostgreSQL.',
  email: 'shivanshmishraworks@gmail.com',
  github: 'https://github.com/sirshivansh',
  linkedin: 'https://www.linkedin.com/in/shivanshconnection',
  portfolioUrl: 'https://personal-portfolio-shivansh.vercel.app',
  resumePath: '/resume',
};

export const recruiterProfile = {
  headline: 'Open to SDE, Backend, Full-Stack & AI Internships / 2027 Grad Roles',
  availability: 'Mumbai · Remote · Hybrid',
  summary: `Computer Engineering undergraduate (B.E. ’27, University of Mumbai) building fault-tolerant backend APIs, deterministic AI workflows, and interactive web systems. Shipped ${liveDeploymentCount} live web deployments across ${totalShowcaseCount} curated engineering systems, placed Top 1.6% nationally in Google & Hack2skill PromptWars (#132 / 8,000+), and earned a State-Level Aavishkar Certificate of Merit for EEG-based Explainable AI research.`,
  targetRoles: ['SDE', 'Backend', 'Full-Stack', 'AI Systems'],
  coreLanguages: 'TypeScript · Java · Python · PostgreSQL · SQL',
};

export const resumeProjectIds: string[] = projects.map((p) => p.id);

export const navLinks = [
  { id: 'about', label: 'About', href: '#about' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

// Dynamically derived — zero hardcoded mismatches!
export const heroProof = [
  { label: 'Live Deployments', value: `${liveDeploymentCount} Live` },
  { label: 'Featured Systems', value: `${totalShowcaseCount} Built` },
  { label: 'Aavishkar State', value: 'Merit Award' },
  { label: 'PromptWars Rank', value: 'Top 1.6%' },
];

export const aboutContent = {
  kicker: 'Engineering Focus',
  heading: 'Engineering Focus',
  paragraphs: [
    'I am pursuing a Bachelor of Engineering in Computer Engineering at Saraswati College of Engineering (University of Mumbai, 2023–2027), building dependable software from normalized relational schemas, query indexing, and transactional integrity up to resilient web interfaces.',
    'My work spans backend API architecture, deterministic LLM guardrails with safe fallovers, cloud-native serverless services, and interactive 2D/3D web systems.',
  ],
  pillars: [
    {
      id: 'backend',
      title: 'Backend & Persistence',
      detail: 'Java, Node.js, Fastify, Express, FastAPI, normalized PostgreSQL & MySQL schemas, Redis queues, and idempotent APIs.',
    },
    {
      id: 'ai-reliability',
      title: 'AI & Reliability',
      detail: 'Deterministic LLM guardrails, offline rule-engine failovers, Python CNN/spaCy pipelines, and real-time forecasting.',
    },
    {
      id: 'frontend-cloud',
      title: 'Frontend & Cloud',
      detail: 'TypeScript, React, Next.js, Three.js / R3F digital twins, AWS serverless services, Docker, Supabase, and Firebase.',
    },
  ],
};

export const projectCategories: ProjectCategory[] = [
  'All',
  'Live Demos',
  'Full-Stack & Cloud',
  'AI & Systems',
  'Research & Security',
];

export interface SkillProofItem {
  name: string;
  projectLabel?: string;
  projectId?: string;
  externalUrl?: string;
}

export interface SkillDomain {
  id: string;
  title: string;
  description: string;
  items: SkillProofItem[];
}

// 2x2 Scannable Engineering Matrix with visible inline proof links (no hover wall, no table-stakes filler)
export const skillDomains: SkillDomain[] = [
  {
    id: 'backend',
    title: 'Backend & Persistence',
    description: 'APIs, queues, normalized schemas, and replay-safe data layers.',
    items: [
      { name: 'Java', projectLabel: 'Smart Library', externalUrl: 'https://github.com/sirshivansh/smart_library_system' },
      { name: 'Node.js', projectLabel: 'SecureAI', projectId: 'secure-ai' },
      { name: 'Fastify', projectLabel: 'PayRecover AI', projectId: 'payrecover-ai' },
      { name: 'Express', projectLabel: 'CrowdSense AI', projectId: 'crowdsense-ai' },
      { name: 'FastAPI' },
      { name: 'PostgreSQL', projectLabel: 'PayRecover AI', projectId: 'payrecover-ai' },
      { name: 'MySQL', projectLabel: 'Smart Library', externalUrl: 'https://github.com/sirshivansh/smart_library_system' },
      { name: 'Redis', projectLabel: 'PayRecover AI', projectId: 'payrecover-ai' },
      { name: 'MongoDB', projectLabel: 'SecureAI', projectId: 'secure-ai' },
    ],
  },
  {
    id: 'frontend',
    title: 'Frontend & Mobile',
    description: 'Type-safe interfaces, interactive 3D scenes, and native Android apps.',
    items: [
      { name: 'TypeScript', projectLabel: 'PayRecover AI', projectId: 'payrecover-ai' },
      { name: 'React', projectLabel: 'VoteRoute', projectId: 'vote-route' },
      { name: 'Next.js', projectLabel: 'GitaMala', projectId: 'gitamala' },
      { name: 'TanStack', projectLabel: 'VoteRoute', projectId: 'vote-route' },
      { name: 'Tailwind CSS', projectLabel: 'GitaMala', projectId: 'gitamala' },
      { name: 'Three.js / R3F', projectLabel: 'CrowdSense AI', projectId: 'crowdsense-ai' },
      { name: 'Kotlin & Jetpack Compose', projectLabel: 'FitPal', externalUrl: 'https://github.com/sirshivansh/FitPal' },
    ],
  },
  {
    id: 'ai',
    title: 'AI & Reliability',
    description: 'Guarded model orchestration, deterministic failovers, and signal ML.',
    items: [
      { name: 'Gemini API', projectLabel: 'VoteRoute', projectId: 'vote-route' },
      { name: 'LLM Guardrails', projectLabel: 'PayRecover AI', projectId: 'payrecover-ai' },
      { name: 'Deterministic Failovers', projectLabel: 'VoteRoute', projectId: 'vote-route' },
      { name: 'Python (CNNs / spaCy)', projectLabel: 'NeuroLens', projectId: 'neurolens' },
      { name: 'Chart.js', projectLabel: 'CrowdSense AI', projectId: 'crowdsense-ai' },
    ],
  },
  {
    id: 'cloud',
    title: 'Cloud & Infrastructure',
    description: 'Containerized deployments, serverless compute, and managed persistence.',
    items: [
      { name: 'AWS (Lambda, API Gateway, DynamoDB, Bedrock, Amplify)' },
      { name: 'Docker', projectLabel: 'PayRecover AI', projectId: 'payrecover-ai' },
      { name: 'Supabase', projectLabel: 'GitaMala', projectId: 'gitamala' },
      { name: 'Firebase', projectLabel: 'CrowdSense AI', projectId: 'crowdsense-ai' },
      { name: 'Linux' },
    ],
  },
];

// Compact alias consumed by /resume
export const skillCategories = skillDomains.map((d) => ({
  id: d.id,
  title: d.title,
  description: d.description,
  skills: d.items.map((item) => ({ name: item.name, context: item.projectLabel ?? '' })),
}));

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
      'Architected Node.js orchestration, MongoDB incident persistence, and Python/spaCy integration for SecureAI during a 24-hour national grand finale sprint.',
  },
];

export const educationAndLeadership = {
  degree: 'B.E. in Computer Engineering',
  college: 'Saraswati College of Engineering, University of Mumbai',
  period: '2023 – 2027',
  focus:
    'Coursework spanning Data Structures & Algorithms, Object-Oriented Programming, Database Management Systems, Operating Systems, and System Design.',
  roles: [
    'Class Representative (CR)',
    'Event Organizer, The Orator Society',
    'NSS Volunteer',
    'Former Campus Ambassador (SoarX & LetsUpgrade)',
  ],
};

export interface AdditionalRepo {
  name: string;
  detail: string;
  url: string;
}

export const moreRepositories: AdditionalRepo[] = [
  {
    name: 'Smart Library System',
    detail: 'Java MVC/DAO · MySQL',
    url: 'https://github.com/sirshivansh/smart_library_system',
  },
  {
    name: 'FitPal',
    detail: 'Kotlin · Jetpack Compose',
    url: 'https://github.com/sirshivansh/FitPal',
  },
  {
    name: 'AuraHealth AI',
    detail: 'Full-Stack Web · Render',
    url: 'https://github.com/sirshivansh/AuraHealth-AI',
  },
];
