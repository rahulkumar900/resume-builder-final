'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  LogIn,
  LayoutDashboard,
  Menu,
  X,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileCheck,
  ExternalLink,
  Eye,
  Maximize2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { UserMenu } from '@/components/auth/UserMenu';

// =========================================================================
// DATA DEFINITIONS & CONSTANTS
// =========================================================================

interface HeroKeyword {
  name: string;
  boost: number;
}

const HERO_KEYWORDS: HeroKeyword[] = [
  { name: 'TypeScript', boost: 8 },
  { name: 'React 19', boost: 9 },
  { name: 'GraphQL', boost: 6 },
  { name: 'Tailwind CSS', boost: 5 },
  { name: 'Web Vitals', boost: 8 },
];

const FLOW_COLORS = ['#1d4ed8', '#0d9488', '#334155', '#d97706', '#dc2626'];

interface FlowState {
  c: number; // 0 = Create New, 1 = Upload
  r: string; // Target Job Title
  x: number; // 0 = Fresher, 1 = Experienced
  t: number; // Template category filter
  o: string; // Selected accent color
  f: number; // Typo fixed state (0 = typo, 1 = fixed)
  fx: number; // Resume check fix state (0 = 95, 1 = 97)
  d: number; // Download dropdown open (0 or 1)
  sh: number; // Share modal open (0 or 1)
  cp: number; // Link copied (0 or 1)
}

const DEFAULT_FLOW_STATE: FlowState = {
  c: 0,
  r: 'Full Stack Developer',
  x: 0,
  t: 0,
  o: '#1d4ed8',
  f: 0,
  fx: 0,
  d: 0,
  sh: 0,
  cp: 0,
};

export interface RealTemplateShowcase {
  id: string;
  name: string;
  badge: string;
  passRate: string;
  subtitle: string;
  layout: 'harv' | 'ledger' | 'dual' | 'tech' | 'fresher';
  description: string;
  bestFor: string;
  userCount: string;
  candidateName: string;
  candidateRole: string;
  candidateEmail: string;
  summary: string;
  experience: { role: string; company: string; bullets: string[] }[];
  education: string;
  skills: string;
}

const REAL_TEMPLATES: RealTemplateShowcase[] = [
  {
    id: 'harvard',
    name: 'Harvard Classic ATS',
    badge: '100% Single-Column ATS',
    passRate: '99.4% Pass Rate',
    subtitle: 'Official Harvard FAS Academic & Corporate Benchmark',
    layout: 'harv',
    description:
      'The single-column gold standard. No tables, sidebars, or floating textboxes to confuse enterprise parsers like Workday, Taleo, or Greenhouse.',
    bestFor: 'Software Engineers, Finance, Management Consultants, Executive roles',
    userCount: '19,400+ users',
    candidateName: 'Alex Morgan',
    candidateRole: 'Staff Software Engineer',
    candidateEmail: 'alex.morgan@example.com · github.com/alexm · San Francisco, CA',
    summary:
      'Staff Software Engineer with 7+ years of experience architecting high-throughput distributed systems and payment pipelines. Proven track record leading cross-functional guilds and driving Core Web Vitals to the top 1% across 12M monthly active users.',
    experience: [
      {
        role: 'Staff Software Engineer',
        company: 'Stripeflow Labs · 2021 – Present',
        bullets: [
          'Engineered global checkout UI handling 2.4M monthly transactions, reducing p99 latency by 38% and cart abandonment by 14%.',
          'Architected real-time WebSocket state reconciliation layer, eliminating stale pricing race conditions and saving $140K in annual dispute fees.',
          'Mentored 8 mid-level and senior engineers, championing TypeScript strict-mode adoption across 140+ internal microservices.',
        ],
      },
      {
        role: 'Senior Frontend Engineer',
        company: 'Apex Media Systems · 2018 – 2021',
        bullets: [
          'Led end-to-end rewrite of client analytics dashboard using Next.js and GraphQL, cutting initial page bundle size from 1.8 MB to 240 KB.',
          'Created automated visual regression test suite in Playwright, preventing 40+ production regressions over 2 years.',
        ],
      },
    ],
    education: 'B.S. in Computer Science · University of California, Berkeley · 2018 (3.9 GPA)',
    skills:
      'TypeScript, React 19, Next.js, Node.js, GraphQL, PostgreSQL, Redis, Docker, Kubernetes, AWS, Web Vitals',
  },
  {
    id: 'accentbar',
    name: 'Meridian Clean',
    badge: 'Modern ATS Favorite',
    passRate: '98.8% Pass Rate',
    subtitle: 'Refined Single-Column with Vertical Accent Line',
    layout: 'ledger',
    description:
      'Clean typographic hierarchy with an elegant left accent indicator. Gives recruiters immediate visual structure without failing automated ATS scanners.',
    bestFor: 'Full Stack Engineers, DevOps, Product Managers, Data Scientists',
    userCount: '17,800+ users',
    candidateName: 'Priya Sharma',
    candidateRole: 'Lead Full Stack Engineer',
    candidateEmail: 'priya.sharma@example.com · +1 (555) 382-9104 · Seattle, WA',
    summary:
      'Lead Full Stack Engineer specializing in cloud-native microservices, React, and Go. Delivered 99.99% uptime for multi-tenant SaaS platforms handling 50M+ API requests daily.',
    experience: [
      {
        role: 'Lead Full Stack Engineer',
        company: 'CloudScale Technologies · 2022 – Present',
        bullets: [
          'Architected distributed event-driven ingestion pipeline with Apache Kafka and Go, processing 50M+ events/day with under 15ms consumer lag.',
          'Spearheaded enterprise RBAC authentication system using OpenID Connect and Supabase, achieving zero compliance audit findings across 2 consecutive years.',
        ],
      },
      {
        role: 'Full Stack Engineer',
        company: 'Vanguard Digital Solutions · 2019 – 2022',
        bullets: [
          'Built internal developer portal using React and Tailwind CSS, reducing developer onboarding time from 3 weeks to 4 business days.',
        ],
      },
    ],
    education: 'M.S. in Software Engineering · University of Washington · 2019',
    skills: 'Go, Python, TypeScript, React, Kafka, Docker, Kubernetes, Terraform, AWS, PostgreSQL',
  },
  {
    id: 'silicon',
    name: 'Silicon Tech SDE',
    badge: 'FAANG & High-Growth Tech',
    passRate: '98.9% Pass Rate',
    subtitle: 'Dense Technical Architecture with Metric Emphasis',
    layout: 'tech',
    description:
      'Engineered specifically for technical screening at Google, Amazon, Microsoft, and Meta. Highlights technical stacks, open-source work, and business metrics.',
    bestFor: 'Systems Engineers, Backend Developers, Distributed Systems Leads',
    userCount: '21,200+ users',
    candidateName: 'David K. Chen',
    candidateRole: 'Senior Backend & Systems Engineer',
    candidateEmail: 'david.chen@example.com · linkedin.com/in/davidkchen · New York, NY',
    summary:
      'Systems engineer with deep expertise in distributed storage, low-latency databases, and Kubernetes infrastructure. Open-source contributor to CNCF projects.',
    experience: [
      {
        role: 'Senior Systems Engineer',
        company: 'Nexus Distributed Corp · 2021 – Present',
        bullets: [
          'Optimized distributed RocksDB caching tier, decreasing read amplification by 45% and saving $280K annually on cloud storage egress.',
          'Built custom Prometheus telemetry exporters for bare-metal Kubernetes clusters, achieving sub-second alerting on network partitions.',
        ],
      },
    ],
    education: 'B.S. in Computer Science & Applied Mathematics · Carnegie Mellon University',
    skills: 'Rust, C++, Go, Linux Internals, Distributed Systems, eBPF, Kubernetes, gRPC, PostgreSQL',
  },
  {
    id: 'naukri',
    name: 'Naukri Classic India',
    badge: 'Indian Portal Optimized',
    passRate: '98.5% Pass Rate',
    subtitle: 'Naukri & Foundit Portal Parsing Benchmark',
    layout: 'harv',
    description:
      'Formatted specifically for Indian recruitment portals and enterprise IT services (TCS, Infosys, Wipro, Cognizant, Accenture) with CGPA and notice period fields.',
    bestFor: 'Indian IT Professionals, Tech Consultants, Lateral Hires',
    userCount: '24,500+ users',
    candidateName: 'Rahul Verma',
    candidateRole: 'Senior Technical Specialist (Java / Cloud)',
    candidateEmail: 'rahul.verma@example.com · +91 98765 43210 · Bengaluru, India · Notice Period: 30 Days',
    summary:
      'Senior Technical Specialist with 6+ years designing scalable Java microservices and Spring Cloud architectures. Extensive experience in banking and fintech modernization.',
    experience: [
      {
        role: 'Senior Technical Specialist',
        company: 'Fintech Enterprise Solutions · Bengaluru · 2021 – Present',
        bullets: [
          'Led core banking API migration from monolithic architecture to Spring Boot microservices, improving throughput by 3.2x.',
          'Integrated UPI and IMPS payment gateway APIs processing 800,000+ daily domestic transactions with 99.98% success rate.',
        ],
      },
    ],
    education: 'B.Tech in Information Technology · Vellore Institute of Technology (VIT) · 8.9 CGPA',
    skills: 'Java 21, Spring Boot, Microservices, Oracle DB, Apache Kafka, AWS, Docker, JUnit, CI/CD',
  },
  {
    id: 'stamp',
    name: 'Campus Fresher & B.Tech',
    badge: 'Fresher & Campus Placements',
    passRate: '98.2% Pass Rate',
    subtitle: 'Education, Academic Projects & Certifications First',
    layout: 'fresher',
    description:
      'Puts college education, internships, academic projects, and programming coursework up front where campus recruiters look first.',
    bestFor: 'College Graduates, B.Tech/BCA/B.Sc Students, Freshers, Interns',
    userCount: '16,200+ users',
    candidateName: 'Ananya Deshmukh',
    candidateRole: 'Associate Software Engineer (Graduate)',
    candidateEmail: 'ananya.deshmukh@example.com · github.com/ananya-d · Pune, India',
    summary:
      'Recent Computer Science Engineering graduate with hands-on full-stack development experience, 2 production internships, and top-5 placement in Smart India Hackathon.',
    experience: [
      {
        role: 'Software Engineering Intern',
        company: 'Innovate Labs · Jan 2024 – Jun 2024',
        bullets: [
          'Developed responsive React component library for customer dashboard utilized by 15,000+ active beta users.',
          'Automated data validation pipelines using Python scripts, saving the QA team 8 manual test hours per sprint.',
        ],
      },
    ],
    education:
      'B.Tech in Computer Science · College of Engineering, Pune (COEP) · 2024 · 9.1 CGPA / First Class with Distinction',
    skills: 'Python, C++, Java, JavaScript, React, SQL, Git, Linux, Data Structures & Algorithms',
  },
  {
    id: 'boxed_engineer',
    name: 'Blueprint Technical',
    badge: 'Dual-Column Technical Grid',
    passRate: '97.6% Pass Rate',
    subtitle: 'Structured Grid Layout for Systems Architects',
    layout: 'dual',
    description:
      'Clean dual-column modular layout with dedicated sidebar for tech stack, credentials, and links. Retains clean semantic HTML reading order.',
    bestFor: 'Solutions Architects, Cloud Engineers, Data Engineers, Technical PMs',
    userCount: '14,200+ users',
    candidateName: 'Marcus Vance',
    candidateRole: 'Cloud Solutions Architect',
    candidateEmail: 'marcus.vance@example.com · Denver, CO · AWS Solutions Architect Pro',
    summary:
      'Cloud Solutions Architect designing resilient multi-region infrastructure on AWS and GCP. Reduced enterprise infrastructure spend by 32% across 18 enterprise clients.',
    experience: [
      {
        role: 'Principal Cloud Architect',
        company: 'Summit Cloud Partners · 2020 – Present',
        bullets: [
          'Designed automated zero-downtime disaster recovery strategy with cross-region Aurora active-active replication.',
          'Migrated 65 on-premise virtual machines to containerized EKS workloads, reducing operational compute costs by $420K/yr.',
        ],
      },
    ],
    education: 'B.S. in Electrical & Computer Engineering · University of Colorado Boulder',
    skills: 'AWS, GCP, Terraform, Kubernetes, Helm, Python, Go, Docker, FinOps, Prometheus',
  },
];

const TEMPLATE_COLORS = ['#15803d', '#1d4ed8', '#dc2626', '#d97706', '#1e293b'];

const ATS_PILLARS = [
  {
    title: 'Structure',
    checks: [
      'Standard section names',
      'Single reading order',
      'No nested tables',
      'No text boxes',
      'Consistent date format',
      'Contact info in the body',
    ],
  },
  {
    title: 'Fonts and text',
    checks: [
      'Text layer present',
      'Standard embedded fonts',
      'No text as images',
      'Size 10 pt or larger',
      'No symbol substitutions',
      'Links keep their text',
    ],
  },
  {
    title: 'Content',
    checks: [
      'Action verbs lead bullets',
      'Metrics in most bullets',
      'No first-person pronouns',
      'Bullets under two lines',
      'No repeated phrases',
      'Spelling and grammar',
    ],
  },
  {
    title: 'Parser traps',
    checks: [
      'No icons as labels',
      'No skill rating bars',
      'No interleaving columns',
      'Key data not in headers',
      'Clean page breaks',
      'File under 2 MB',
    ],
  },
  {
    title: 'Keywords',
    checks: [
      'Job title appears',
      'Required skills covered',
      'Tools spelled out',
      'Acronyms and full names',
      'Keywords in context',
      'Skills match recent roles',
    ],
  },
];

const STEP_PREVIEW_TEMPLATES = [
  { id: 'harvard', name: 'Harvard Classic', img: '/templates/harvard.webp' },
  { id: 'accentbar', name: 'Meridian Clean', img: '/templates/accentbar.webp' },
  { id: 'silicon', name: 'Silicon Tech', img: '/templates/silicon.webp' },
];

export interface TemplateCardItem {
  id: string;
  name: string;
  subtitle: string;
  category: ('ats' | 'tech' | 'freshers' | 'executive' | 'modern')[];
  passRate: string;
  tag: string;
  image: string;
  description: string;
  bestFor: string;
}

export const TEMPLATE_CATEGORIES = [
  { id: 'all', label: 'All Templates (12)' },
  { id: 'ats', label: 'ATS-Optimized' },
  { id: 'tech', label: 'Tech & Engineering' },
  { id: 'freshers', label: 'Freshers & Campus' },
  { id: 'executive', label: 'Executive & Senior' },
  { id: 'modern', label: 'Modern & Dual-Column' },
];

export const TEMPLATE_CATALOG: TemplateCardItem[] = [
  {
    id: 'harvard',
    name: 'Harvard Classic ATS',
    subtitle: 'Single-Column Gold Standard',
    category: ['ats', 'executive', 'tech'],
    passRate: '99.4%',
    tag: 'Ivy League Standard',
    image: '/templates/harvard.webp',
    description:
      'The single-column gold standard. Universally parsed by Workday, Taleo, and Greenhouse with zero layout traps.',
    bestFor: 'Software Engineers, Finance, Management Consultants, Senior Leaders',
  },
  {
    id: 'silicon',
    name: 'Silicon Tech SDE',
    subtitle: 'High-Density Technical Architecture',
    category: ['tech', 'ats'],
    passRate: '98.9%',
    tag: 'FAANG Benchmark',
    image: '/templates/silicon.webp',
    description:
      'Engineered for Google, Amazon, Microsoft, and Meta applicants. Emphasizes tech stacks, production scale, and quantified metrics.',
    bestFor: 'Backend Engineers, Full Stack, DevOps, Distributed Systems Leads',
  },
  {
    id: 'accentbar',
    name: 'Meridian Clean',
    subtitle: 'Refined Modern Accent Line',
    category: ['ats', 'modern', 'tech'],
    passRate: '98.8%',
    tag: 'Recruiter Favorite',
    image: '/templates/accentbar.webp',
    description:
      'Vertical color accent indicator with elegant Fraunces typography. Delivers instant visual hierarchy while passing ATS parsers.',
    bestFor: 'Product Managers, Data Scientists, Software Developers, Designers',
  },
  {
    id: 'naukri',
    name: 'Naukri Classic India',
    subtitle: 'Indian IT & Placement Optimized',
    category: ['ats', 'tech', 'freshers'],
    passRate: '98.5%',
    tag: 'Naukri Ready',
    image: '/templates/naukri.webp',
    description:
      'Formatted specifically for Naukri.com, Foundit, and IT service giants (TCS, Infosys, Wipro, Cognizant) with notice period & score fields.',
    bestFor: 'Indian IT Professionals, Lateral Hires, Tech Specialists',
  },
  {
    id: 'stamp',
    name: 'Campus Fresher & B.Tech',
    subtitle: 'Placement & Graduate Format',
    category: ['freshers', 'ats', 'tech'],
    passRate: '98.2%',
    tag: 'College Placement',
    image: '/templates/stamp.webp',
    description:
      'Structured to highlight university education, CGPA/marks, academic capstone projects, and programming coursework first.',
    bestFor: 'College Freshers, B.Tech/BCA Students, Interns, Career Starters',
  },
  {
    id: 'executive_finance',
    name: 'Executive Finance',
    subtitle: 'Corporate & Strategic Leadership',
    category: ['executive', 'ats'],
    passRate: '98.6%',
    tag: 'C-Suite & Banking',
    image: '/templates/executive_finance.webp',
    description:
      'Authoritative serif typography and structured summary fields for high-visibility corporate finance and executive management roles.',
    bestFor: 'Investment Bankers, Finance Directors, Operations VPs, Consultants',
  },
  {
    id: 'boxed_engineer',
    name: 'Blueprint Technical',
    subtitle: 'Technical Dual-Column Grid',
    category: ['modern', 'tech'],
    passRate: '97.6%',
    tag: 'System Architect',
    image: '/templates/boxed_engineer.webp',
    description:
      'Clean architectural grid with dedicated modules for technical skills, certifications, and project repositories.',
    bestFor: 'Solutions Architects, Cloud Engineers, SREs, Systems Specialists',
  },
  {
    id: 'cascade',
    name: 'Modern Cascade',
    subtitle: 'Minimalist Double-Column',
    category: ['modern', 'executive'],
    passRate: '98.0%',
    tag: 'Double Column',
    image: '/templates/cascade.webp',
    description:
      'Sleek two-column layout with left sidebar for skills and contact info. Highly scannable for human recruiters reading on screens.',
    bestFor: 'Designers, Product Managers, Marketing Leads, Tech Leads',
  },
  {
    id: 'fresher',
    name: 'Entry-Level Clean',
    subtitle: 'Minimalist Fresher Format',
    category: ['freshers', 'ats'],
    passRate: '98.4%',
    tag: 'Zero Experience',
    image: '/templates/fresher.webp',
    description:
      'Clean, distraction-free layout for candidates entering the job market with coursework, volunteering, and project highlights.',
    bestFor: 'Entry-Level Roles, Fresh Graduates, Career Switchers',
  },
  {
    id: 'chastain',
    name: 'Chastain Classic',
    subtitle: 'Editorial Typography & Polish',
    category: ['executive', 'modern'],
    passRate: '98.1%',
    tag: 'Executive Polish',
    image: '/templates/chastain.webp',
    description:
      'A distinguished executive layout with classic serif headlines, refined spacing, and balanced two-column presentation.',
    bestFor: 'Senior Directors, Department Heads, Strategy Leads',
  },
  {
    id: 'sarkari',
    name: 'Sarkari & Gov Format',
    subtitle: 'Public Sector & PSU Format',
    category: ['ats', 'freshers'],
    passRate: '98.7%',
    tag: 'PSU & Gov Exam',
    image: '/templates/sarkari.webp',
    description:
      'Traditional tabular academic format built to conform to Indian government, PSU, banking, and academic requirements.',
    bestFor: 'Govt Job Applicants, PSU Engineers, Bank PO Aspirants',
  },
  {
    id: 'neobrutalist',
    name: 'Brutal Tech Grid',
    subtitle: 'High-Contrast Neo-Brutalist',
    category: ['modern', 'tech'],
    passRate: '97.2%',
    tag: 'Startup Favorite',
    image: '/templates/neobrutalist.webp',
    description:
      'Bold, high-contrast typography with stencil accents and structured borders. Built for creative developers and startup founders.',
    bestFor: 'Frontend Developers, Creative Technologists, Indie Hackers',
  },
];

export function TechStudioLanding() {
  const { user, openAuthModal } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // -------------------------------------------------------------------------
  // 1. SCROLL PROGRESS BAR
  // -------------------------------------------------------------------------
  const [scrollPercent, setScrollPercent] = useState<number>(0);

  useEffect(() => {
    let ticking = false;
    const updateProgress = () => {
      ticking = false;
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPercent(totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateProgress);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  // -------------------------------------------------------------------------
  // 2. HERO APP WINDOW INTERACTIVE STATE
  // -------------------------------------------------------------------------
  const [addedHeroKeywords, setAddedHeroKeywords] = useState<{ [key: number]: boolean }>({});

  const heroScore = useMemo(() => {
    let score = 62;
    HERO_KEYWORDS.forEach((kw, i) => {
      if (addedHeroKeywords[i]) {
        score += kw.boost;
      }
    });
    return score;
  }, [addedHeroKeywords]);

  const missingHeroKeywordsCount = useMemo(() => {
    let count = 0;
    HERO_KEYWORDS.forEach((_, i) => {
      if (!addedHeroKeywords[i]) count++;
    });
    return count;
  }, [addedHeroKeywords]);

  const heroScoreLabel = useMemo(() => {
    if (heroScore >= 90) return 'Strong match';
    if (heroScore >= 75) return 'Getting close';
    return 'Needs keywords';
  }, [heroScore]);

  const handleToggleHeroKeyword = (index: number) => {
    setAddedHeroKeywords((prev) => ({ ...prev, [index]: true }));
  };

  // -------------------------------------------------------------------------
  // 3. FLOW (8 STEPS) INTERACTIVE STATE
  // -------------------------------------------------------------------------
  const [flowState, setFlowState] = useState<FlowState>(DEFAULT_FLOW_STATE);

  const updateFlowKey = (key: keyof FlowState, val: string | number) => {
    setFlowState((prev) => ({ ...prev, [key]: val }));
  };

  // -------------------------------------------------------------------------
  // 4. TEMPLATES INTERACTIVE STATE
  // -------------------------------------------------------------------------
  const [selectedTemplateIndex, setSelectedTemplateIndex] = useState<number>(0);
  const [selectedColor, setSelectedColor] = useState<string>(TEMPLATE_COLORS[0]);
  const activeTemplate = REAL_TEMPLATES[selectedTemplateIndex] || REAL_TEMPLATES[0];

  // Gallery category filter & modal state
  const [galleryFilter, setGalleryFilter] = useState<string>('all');
  const [modalTemplate, setModalTemplate] = useState<TemplateCardItem | null>(null);

  const filteredCatalog = useMemo(() => {
    if (galleryFilter === 'all') return TEMPLATE_CATALOG;
    return TEMPLATE_CATALOG.filter((t) => t.category.includes(galleryFilter as any));
  }, [galleryFilter]);

  // -------------------------------------------------------------------------
  // 5. GUIDED CURSOR ANIMATION SYSTEM
  // -------------------------------------------------------------------------
  const heroWinRef = useRef<HTMLDivElement>(null);
  const stepPanelRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    interface ScriptStep {
      selector: string;
      label: string;
      delay?: number;
    }

    const scripts: ScriptStep[][] = [
      [
        { selector: "[data-k='c'][data-v='1']", label: 'Prefer to paste an old resume? Choose Upload', delay: 1300 },
        { selector: "[data-k='c'][data-v='0']", label: 'Or start fresh with Create New Resume', delay: 1500 },
      ],
      [
        { selector: "[data-k='r'][data-v='Frontend Developer']", label: 'Tap a popular role', delay: 1300 },
        { selector: "[data-k='r'][data-v='Product Manager']", label: 'Or pick another to retarget', delay: 1500 },
      ],
      [
        { selector: "[data-k='x'][data-v='1']", label: '3+ years? Choose Experienced', delay: 1300 },
        { selector: "[data-k='x'][data-v='0']", label: 'New to the field? Choose Fresher', delay: 1500 },
      ],
      [
        { selector: "[data-k='t'][data-v='2']", label: 'Filter the templates', delay: 1200 },
        { selector: "[data-k='o'][data-v='#0d9488']", label: 'Pick an accent color', delay: 1500 },
      ],
      [{ selector: "[data-k='f']", label: 'Click a suggestion to fix the typo', delay: 1500 }],
      [{ selector: "[data-k='fx']", label: 'Press Fix to resolve an issue', delay: 1500 }],
      [],
      [
        { selector: "[data-k='d']", label: 'Open the download menu', delay: 1500 },
        { selector: "[data-k='sh'][data-v='1']", label: 'Or share a public link', delay: 1500 },
        { selector: "[data-k='cp']", label: 'Copy the link', delay: 1500 },
      ],
    ];

    const hostTokens = new WeakMap<HTMLElement, number>();

    const stopGuide = (host: HTMLElement) => {
      const cur = (hostTokens.get(host) || 0) + 1;
      hostTokens.set(host, cur);
      const cursor = host.querySelector<HTMLElement>('.gc');
      if (cursor) cursor.style.opacity = '0';
    };

    const runGuide = (host: HTMLElement, script: ScriptStep[]) => {
      const nextId = (hostTokens.get(host) || 0) + 1;
      hostTokens.set(host, nextId);

      let cursor = host.querySelector<HTMLElement>('.gc');
      if (!cursor) {
        cursor = document.createElement('div');
        cursor.className = 'gc';
        cursor.innerHTML =
          '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M5 3l14 8-6 2-3 6z" fill="#111" stroke="#fff" stroke-width="1.5"/></svg><span></span>';
        host.appendChild(cursor);
      }

      let stepIndex = 0;
      const nextStep = () => {
        if (hostTokens.get(host) !== nextId) return;
        if (stepIndex >= script.length) {
          if (cursor) cursor.style.opacity = '0';
          return;
        }

        const step = script[stepIndex++];
        const target = host.querySelector<HTMLElement>(step.selector);
        if (!target) {
          nextStep();
          return;
        }

        const hostRect = host.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();

        if (cursor) {
          cursor.style.opacity = '1';
          const labelSpan = cursor.querySelector('span');
          if (labelSpan) labelSpan.textContent = step.label;
          cursor.style.transform = `translate(${
            targetRect.left - hostRect.left + targetRect.width / 2
          }px, ${targetRect.top - hostRect.top + targetRect.height / 2}px)`;
        }

        setTimeout(() => {
          if (hostTokens.get(host) !== nextId) return;
          if (cursor) cursor.classList.add('ck');
          target.click();

          setTimeout(() => {
            if (cursor) cursor.classList.remove('ck');
            setTimeout(nextStep, step.delay || 1300);
          }, 220);
        }, 950);
      };

      nextStep();
    };

    const observedElements: HTMLElement[] = [];
    if (heroWinRef.current) observedElements.push(heroWinRef.current);
    stepPanelRefs.current.forEach((el) => {
      if (el) observedElements.push(el);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          const isIntersecting = entry.isIntersecting;

          if (isIntersecting && !el.dataset.animated) {
            el.dataset.animated = '1';
            const stepIndexStr = el.dataset.stepIndex;

            if (stepIndexStr !== undefined) {
              const i = parseInt(stepIndexStr, 10);
              if (i === 6) {
                el.classList.remove('play');
                void el.offsetWidth;
                el.classList.add('play');
              }
              runGuide(el, scripts[i]);
            } else {
              // Hero demo
              runGuide(el, [
                { selector: ".chip[data-i='0']", label: 'Click a missing keyword', delay: 1100 },
                { selector: ".chip[data-i='1']", label: 'Add more to raise the match', delay: 1100 },
                { selector: ".chip[data-i='2']", label: 'Watch the score climb', delay: 1600 },
              ]);
            }
          } else if (!isIntersecting) {
            el.dataset.animated = '';
            stopGuide(el);
          }
        });
      },
      { threshold: 0.45 }
    );

    observedElements.forEach((el) => {
      observer.observe(el);
      el.addEventListener('pointerdown', () => stopGuide(el));
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div className="landing-page" id="top">
      {/* Top 3px Scroll Progress Bar */}
      <div id="pg" style={{ width: `${scrollPercent}%` }} />

      {/* =======================================================================
          HEADER & NAVIGATION (WITH FULL AUTH INTEGRATION)
          ======================================================================= */}
      <header>
        <div className="w">
          <nav aria-label="Main">
            <Link className="logo" href="/">
              <i>R</i>ResumeBabu
            </Link>

            {/* Desktop Navigation Links */}
            <a className="l" href="#flow">
              How it works
            </a>
            <Link className="l" href="/templates">
              Templates
            </Link>
            <Link className="l" href="/ats-checker">
              ATS checker
            </Link>
            <Link className="l" href="/examples">
              Examples
            </Link>
            <Link className="l" href="/blog">
              Guides
            </Link>
            <a className="l" href="#faq">
              FAQ
            </a>

            {/* Auth Actions in Nav */}
            <div className="nav-right">
              {!user ? (
                <button
                  type="button"
                  onClick={() => openAuthModal('signin')}
                  className="nav-auth-btn"
                  title="Sign in to your account"
                >
                  <LogIn className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Sign In</span>
                </button>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Link href="/dashboard" className="nav-auth-btn" title="Open user dashboard">
                    <LayoutDashboard className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="hidden sm:inline">Dashboard</span>
                  </Link>
                  <UserMenu />
                </div>
              )}

              <Link className="btn p" href="/create">
                Build my resume
              </Link>

              {/* Mobile Hamburger Toggle */}
              <button
                type="button"
                className="mob-toggle"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle navigation"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </nav>
        </div>

        {/* Mobile Dropdown Drawer */}
        <div className={`mob-menu ${mobileMenuOpen ? 'open' : ''}`}>
          <a href="#flow" onClick={() => setMobileMenuOpen(false)}>
            How it works
          </a>
          <Link href="/templates" onClick={() => setMobileMenuOpen(false)}>
            Browse Templates (34+)
          </Link>
          <Link href="/ats-checker" onClick={() => setMobileMenuOpen(false)}>
            Free ATS Checker
          </Link>
          <Link href="/examples" onClick={() => setMobileMenuOpen(false)}>
            Resume Examples
          </Link>
          <Link href="/blog" onClick={() => setMobileMenuOpen(false)}>
            Career & Resume Guides
          </Link>
          <a href="#faq" onClick={() => setMobileMenuOpen(false)}>
            Frequently Asked Questions
          </a>

          <div className="mob-actions">
            {!user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal('signin');
                }}
                className="nav-auth-btn"
                style={{ justifyContent: 'center' }}
              >
                <LogIn className="w-4 h-4 text-emerald-600" />
                <span>Sign In to Account</span>
              </button>
            ) : (
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="nav-auth-btn"
                style={{ justifyContent: 'center' }}
              >
                <LayoutDashboard className="w-4 h-4 text-emerald-600" />
                <span>Open Dashboard</span>
              </Link>
            )}

            <Link
              className="btn p"
              href="/create"
              onClick={() => setMobileMenuOpen(false)}
              style={{ justifyContent: 'center' }}
            >
              Build My Resume Free
            </Link>
          </div>
        </div>
      </header>

      {/* =======================================================================
          MAIN CONTENT
          ======================================================================= */}
      <main>
        {/* HERO SECTION */}
        <section className="hero">
          <div className="w hg">
            <div>
              <span className="badge">Free forever. No sign-up to start.</span>
              <h1>Build a resume that passes the ATS and impresses people.</h1>
              <p className="sub">
                Import your old resume, match it to a job description, pick a clean template, and download a PDF
                with selectable text. No watermark, no paywall.
              </p>
              <div className="row">
                <Link className="btn p" href="/create">
                  Build my resume free
                </Link>
                <Link className="btn s" href="/ats-checker">
                  Check my ATS score
                </Link>
              </div>
              <div className="pts">
                <span>50,000+ resumes created</span>
                <span>34+ ATS templates</span>
                <span>No watermark</span>
              </div>
            </div>

            {/* LIVE INTERACTIVE APP WINDOW */}
            <div className="win" ref={heroWinRef} aria-live="polite">
              <div className="bar">
                <b></b>
                <b></b>
                <b></b>
                <span>resumebabu.com/create</span>
                <Link
                  href="/create"
                  style={{
                    marginLeft: 'auto',
                    fontSize: '.75rem',
                    color: 'var(--g)',
                    fontWeight: 600,
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <span>Open Editor</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
              <div className="wb">
                <div className="side">
                  <div className="sc">
                    <div
                      className="ring"
                      id="ring"
                      style={{ '--v': heroScore } as React.CSSProperties}
                    >
                      <i>{heroScore}</i>
                    </div>
                    <div>
                      <b style={{ fontSize: '.9rem' }}>{heroScoreLabel}</b>
                      <div style={{ color: 'var(--mute)', fontSize: '.78rem' }}>Match for Stripe</div>
                    </div>
                  </div>
                  <div className="lab">Add missing keywords</div>
                  <div className="chips">
                    {HERO_KEYWORDS.map((kw, idx) => {
                      const isAdded = !!addedHeroKeywords[idx];
                      if (isAdded) {
                        return (
                          <div key={kw.name} className="chip on">
                            {kw.name}
                            <small>Added</small>
                          </div>
                        );
                      }
                      return (
                        <button
                          key={kw.name}
                          type="button"
                          className="chip"
                          data-i={idx}
                          onClick={() => handleToggleHeroKeyword(idx)}
                        >
                          {kw.name}
                          <small>+{kw.boost}%</small>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="view">
                  <div className="paper">
                    <h4>Alex Morgan</h4>
                    <div style={{ color: '#555' }}>Staff Software Engineer · San Francisco, CA</div>
                    <div className="r">SKILLS</div>
                    <div>
                      {HERO_KEYWORDS.filter((_, i) => addedHeroKeywords[i]).map((kw, i, arr) => (
                        <React.Fragment key={kw.name}>
                          <mark>{kw.name}</mark>
                          {i < arr.length - 1 ? ', ' : ''}
                        </React.Fragment>
                      ))}
                      {missingHeroKeywordsCount > 0 ? (
                        <>
                          {Object.values(addedHeroKeywords).some(Boolean) ? ', ' : ''}
                          <span className="ph">{missingHeroKeywordsCount} missing</span>
                        </>
                      ) : (
                        ', Git, Jest, Docker'
                      )}
                    </div>
                    <div className="r">EXPERIENCE</div>
                    <b>Staff Software Engineer</b>, Stripeflow Labs
                    <ul>
                      <li>Rebuilt checkout UI for 2.4M monthly users, cutting load time by 38%.</li>
                      <li>Mentored 8 engineers and automated deploys, saving 22 hours a week.</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =======================================================================
            HOW IT WORKS (8 STEPS)
            ======================================================================= */}
        <section id="flow" className="alt">
          <div className="w">
            <div className="hd">
              <h2>How it works, in eight steps</h2>
              <p className="sub">Your content carries through every step.</p>
            </div>
            <div id="steps">
              {/* STEP 1 */}
              <div className="stp">
                <div
                  className="pn"
                  data-step-index={0}
                  ref={(el) => {
                    stepPanelRefs.current[0] = el;
                  }}
                >
                  <div>
                    <h3>
                      <span className="num">1</span>Choose how to start
                    </h3>
                    <p>
                      Create a new resume with AI suggestions and instant ATS scoring, or bring an existing one by
                      pasting its text or uploading your document.
                    </p>
                    <ul>
                      <li>Create New Resume: tailored to your target role with on-demand AI help</li>
                      <li>Upload Existing Resume: extract experience, education, and skills instantly</li>
                      <li>Pre-fill with AI suggestions to skip the blank page</li>
                    </ul>
                  </div>
                  <div className="vis">
                    <button
                      type="button"
                      className={`opt ${flowState.c === 0 ? 'on' : ''}`}
                      data-k="c"
                      data-v="0"
                      onClick={() => updateFlowKey('c', 0)}
                    >
                      <span className="ic">✦</span>
                      <span>
                        <b>
                          Create New Resume<span className="tag">Recommended</span>
                        </b>
                        <span className="d">
                          Start fresh, tailored to your target role, with on-demand AI help and instant ATS scoring.
                        </span>
                      </span>
                      <span className="rd">{flowState.c === 0 ? '✓' : ''}</span>
                    </button>
                    <button
                      type="button"
                      className={`opt ${flowState.c === 1 ? 'on' : ''}`}
                      data-k="c"
                      data-v="1"
                      onClick={() => updateFlowKey('c', 1)}
                    >
                      <span className="ic">📄</span>
                      <span>
                        <b>Upload Existing Resume</b>
                        <span className="d">
                          Paste your old resume text or upload PDF/DOCX to build your resume instantly.
                        </span>
                      </span>
                      <span className="rd">{flowState.c === 1 ? '✓' : ''}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* STEP 2 */}
              <div className="stp">
                <div
                  className="pn rev"
                  data-step-index={1}
                  ref={(el) => {
                    stepPanelRefs.current[1] = el;
                  }}
                >
                  <div>
                    <h3>
                      <span className="num">2</span>Set your target role
                    </h3>
                    <p>
                      Enter the job you are applying for. It tailors your suggested skills and summary and
                      recommends the best templates. You can also paste a job description for live match scoring.
                    </p>
                    <ul>
                      <li>Popular roles in one tap, or type your own custom title</li>
                      <li>Optional job description for live match scoring and recommended skills</li>
                      <li>Pre-engineered bullet frameworks for tech, business, and campus roles</li>
                    </ul>
                  </div>
                  <div className="vis">
                    <div className="lab">Target job title</div>
                    <div className="inp">{flowState.r}</div>
                    <div className="wrap">
                      {[
                        'Frontend Developer',
                        'Full Stack Engineer',
                        'Product Manager',
                        'Data Scientist',
                        'UI/UX Designer',
                        'DevOps Engineer',
                      ].map((role) => (
                        <button
                          key={role}
                          type="button"
                          className={`pill ${role === flowState.r ? 'on' : ''}`}
                          data-k="r"
                          data-v={role}
                          onClick={() => updateFlowKey('r', role)}
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                    <div className="sg">
                      <b>Tailor for a specific job posting?</b>
                      <span className="tag">Optional</span>
                      <div style={{ color: 'var(--mute)', marginTop: '2px' }}>
                        Paste the job description for live match scoring and recommended skills.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* STEP 3 */}
              <div className="stp">
                <div
                  className="pn"
                  data-step-index={2}
                  ref={(el) => {
                    stepPanelRefs.current[2] = el;
                  }}
                >
                  <div>
                    <h3>
                      <span className="num">3</span>Pick your experience level
                    </h3>
                    <p>
                      Tell us if you are starting out or experienced. It decides how your sections are ordered.
                      Freshers lead with projects and education; experienced candidates lead with measurable impact.
                    </p>
                    <ul>
                      <li>Fresher / Entry-Level: 0 to 2 years (education & projects first)</li>
                      <li>Experienced Professional: 3+ years (quantified impact & leadership)</li>
                      <li>Section order automatically adjusts to match hiring manager expectations</li>
                    </ul>
                  </div>
                  <div className="vis">
                    <button
                      type="button"
                      className={`opt ${flowState.x === 0 ? 'on' : ''}`}
                      data-k="x"
                      data-v="0"
                      onClick={() => updateFlowKey('x', 0)}
                    >
                      <span className="ic">✦</span>
                      <span>
                        <b>Fresher / Entry-Level</b>
                        <span className="d">
                          0 to 2 years. Fresh graduate, campus placement, or building your first track record.
                        </span>
                      </span>
                      <span className="rd">{flowState.x === 0 ? '✓' : ''}</span>
                    </button>
                    <button
                      type="button"
                      className={`opt ${flowState.x === 1 ? 'on' : ''}`}
                      data-k="x"
                      data-v="1"
                      onClick={() => updateFlowKey('x', 1)}
                    >
                      <span className="ic">📈</span>
                      <span>
                        <b>Experienced Professional</b>
                        <span className="d">3+ years. Complex projects with measurable business impact.</span>
                      </span>
                      <span className="rd">{flowState.x === 1 ? '✓' : ''}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* STEP 4 */}
              <div className="stp">
                <div
                  className="pn rev"
                  data-step-index={3}
                  ref={(el) => {
                    stepPanelRefs.current[3] = el;
                  }}
                >
                  <div>
                    <h3>
                      <span className="num">4</span>Choose your template
                    </h3>
                    <p>
                      See templates recommended for your role, then filter by Recommended, All Templates,
                      ATS-Friendly or Creative. Pick an accent color and export as PDF or DOCX.
                    </p>
                    <ul>
                      <li>Harvard Classic, Meridian Clean, Silicon Tech, and Naukri Indian format</li>
                      <li>Five recruiter-tested accent colors on every template</li>
                      <li>1200 DPI vector PDF and Word (.docx) downloads</li>
                    </ul>
                  </div>
                  <div className="vis">
                    <div className="wrap">
                      {['Recommended', 'All Templates', 'ATS-Friendly', 'Freshers'].map((cat, idx) => (
                        <button
                          key={cat}
                          type="button"
                          className={`pill ${idx === flowState.t ? 'on' : ''}`}
                          data-k="t"
                          data-v={idx}
                          onClick={() => updateFlowKey('t', idx)}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' }}>
                      {STEP_PREVIEW_TEMPLATES.map((tpl, i) => (
                        <div
                          key={tpl.id}
                          className={`step-tpl-thumb ${i === flowState.t ? 'active' : ''}`}
                          onClick={() => updateFlowKey('t', i)}
                        >
                          <Image
                            src={tpl.img}
                            alt={tpl.name}
                            width={180}
                            height={240}
                            style={{ width: '100%', height: 'auto', display: 'block' }}
                          />
                          <span>{tpl.name}</span>
                        </div>
                      ))}
                    </div>
                    <div className="wrap">
                      {FLOW_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          className="dot"
                          aria-label={`Color ${color}`}
                          data-k="o"
                          data-v={color}
                          style={{
                            background: color,
                            ...(color === flowState.o
                              ? { boxShadow: `0 0 0 2px var(--bg), 0 0 0 4px ${color}` }
                              : {}),
                          }}
                          onClick={() => updateFlowKey('o', color)}
                        />
                      ))}
                      <span style={{ marginLeft: 'auto', fontSize: '.72rem', color: 'var(--mute)' }}>
                        PDF &amp; DOCX
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* STEP 5 */}
              <div className="stp">
                <div
                  className="pn"
                  data-step-index={4}
                  ref={(el) => {
                    stepPanelRefs.current[4] = el;
                  }}
                >
                  <div>
                    <h3>
                      <span className="num">5</span>Write with AI help
                    </h3>
                    <p>
                      Fill in each section in a rich text editor with formatting tools. Spelling and grammar
                      issues are underlined, and a click shows suggestions you can apply. Word and character
                      counts update as you type.
                    </p>
                    <ul>
                      <li>Action verbs and X-Y-Z achievement formulas</li>
                      <li>Click an underlined word to see one-click fixes</li>
                      <li>Live word and character counts tailored to single-page fitting</li>
                    </ul>
                  </div>
                  <div className="vis">
                    <div className="card" style={{ fontSize: '.85rem', lineHeight: '1.7' }}>
                      Led a team of 6 engineers and{' '}
                      {flowState.f ? (
                        'delivered'
                      ) : (
                        <span className="red">delievered</span>
                      )}{' '}
                      the project two weeks early, cutting support tickets by 30%.
                    </div>
                    {flowState.f ? (
                      <div className="sg good">✓ Fixed. No issues found.</div>
                    ) : (
                      <div className="sg">
                        <span className="rec" style={{ background: '#fee2e2', color: '#b91c1c' }}>
                          TYPO / GRAMMAR
                        </span>{' '}
                        delievered
                        <div style={{ margin: '6px 0' }}>Spelling error. Did you mean:</div>
                        <div className="wrap">
                          <button
                            type="button"
                            className="pill"
                            data-k="f"
                            data-v="1"
                            onClick={() => updateFlowKey('f', 1)}
                          >
                            delivered
                          </button>
                          <button
                            type="button"
                            className="pill"
                            data-k="f"
                            data-v="1"
                            onClick={() => updateFlowKey('f', 1)}
                          >
                            delivering
                          </button>
                        </div>
                      </div>
                    )}
                    <div style={{ fontSize: '.72rem', color: 'var(--mute)' }}>18 words · X-Y-Z Formula Match</div>
                  </div>
                </div>
              </div>

              {/* STEP 6 */}
              <div className="stp">
                <div
                  className="pn rev"
                  data-step-index={5}
                  ref={(el) => {
                    stepPanelRefs.current[5] = el;
                  }}
                >
                  <div>
                    <h3>
                      <span className="num">6</span>Review your Resume Check
                    </h3>
                    <p>
                      Get a score out of 100 with a grade, plus a list of issues marked Critical or Recommended.
                      Each one has a tip and a Fix button, and Job Match compares your resume with the target role.
                    </p>
                    <ul>
                      <li>Issues sorted into Critical and Recommended</li>
                      <li>Actionable pro tips on how recruiters read each section</li>
                      <li>One-click Fix jumps you to the exact line to resolve</li>
                    </ul>
                  </div>
                  <div className="vis">
                    <div className="pt">
                      <b style={{ fontSize: '.95rem' }}>Resume Check</b>
                      <span className="tag">
                        {flowState.fx ? 97 : 95}/100 · Grade A+
                      </span>
                    </div>
                    <div className="wrap">
                      <span className="pill on">Issues ({flowState.fx ? 1 : 2})</span>
                      <span className="pill">Job Match</span>
                      <span className="pill">Categories</span>
                    </div>
                    {!flowState.fx && (
                      <div className="card">
                        <div className="pt">
                          <span>
                            <span className="rec">RECOMMENDED</span> Summary
                          </span>
                          <button
                            type="button"
                            className="pill"
                            data-k="fx"
                            data-v="1"
                            onClick={() => updateFlowKey('fx', 1)}
                          >
                            Fix
                          </button>
                        </div>
                        <b style={{ fontSize: '.85rem' }}>Align Summary with Target Job Title</b>
                        <div className="tip">Open your summary with your target job title.</div>
                      </div>
                    )}
                    <div className="card">
                      <div className="pt">
                        <span>
                          <span className="rec">RECOMMENDED</span> Formatting
                        </span>
                      </div>
                      <b style={{ fontSize: '.85rem' }}>Two-Column Layout in Use</b>
                      <div className="tip">Single-column templates parse most reliably in older ATS.</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* STEP 7 */}
              <div className="stp">
                <div
                  className="pn"
                  data-step-index={6}
                  ref={(el) => {
                    stepPanelRefs.current[6] = el;
                  }}
                >
                  <div>
                    <h3>
                      <span className="num">7</span>See your score by category
                    </h3>
                    <p>
                      Open Categories to see where every point comes from, from contact details to ATS readability.
                      Copy your resume as plain ATS text whenever you need it.
                    </p>
                    <ul>
                      <li>Six scored categories with transparent point attribution</li>
                      <li>Plain-language notes on what each ATS check validates</li>
                      <li>Copy ATS Text for clean online application pasting</li>
                    </ul>
                  </div>
                  <div className="vis">
                    {[
                      ['Contact & Online Presence', 15, 15],
                      ['Executive Summary', 13, 15],
                      ['Work Experience & Impact', 24, 25],
                      ['Skills & Keywords', 20, 20],
                      ['Education & Credentials', 15, 15],
                      ['ATS Readability & Layout', 8, 10],
                    ].map(([label, earned, max]) => (
                      <div key={label as string} className="card">
                        <div className="pt">
                          <span>{label}</span>
                          <span>
                            {earned} / {max}
                          </span>
                        </div>
                        <div className="bar2" style={{ marginTop: '6px' }}>
                          <i
                            style={{
                              width: `${((earned as number) / (max as number)) * 100}%`,
                            }}
                          ></i>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* STEP 8 */}
              <div className="stp">
                <div
                  className="pn rev"
                  data-step-index={7}
                  ref={(el) => {
                    stepPanelRefs.current[7] = el;
                  }}
                >
                  <div>
                    <h3>
                      <span className="num">8</span>Download or share
                    </h3>
                    <p>
                      Export your finished resume as a 1200 DPI vector PDF or Word file, print it instantly, or
                      share a public link. Zero paywalls, zero watermarks.
                    </p>
                    <ul>
                      <li>Download PDF, Download Word (.docx), or Instant Print</li>
                      <li>Shareable public link that anyone can view and print without an account</li>
                      <li>Encrypted cloud backup with instant re-download anytime</li>
                    </ul>
                  </div>
                  <div className="vis">
                    {flowState.sh ? (
                      <>
                        <div className="pt">
                          <b style={{ fontSize: '.95rem' }}>Share & Export Resume</b>
                        </div>
                        <div className="wrap">
                          <span className="pill on">Public Link</span>
                          <span className="pill">Mobile QR Code</span>
                          <span className="pill">Backup & Export</span>
                        </div>
                        <div className="lab">Live view & print link</div>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <div
                            className="inp"
                            style={{
                              flex: 1,
                              minWidth: 0,
                              font: '500 .72rem monospace',
                              overflow: 'hidden',
                              whiteSpace: 'nowrap',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            https://resumebabu.com/print/resume-experienced-1794464165706
                          </div>
                          <button
                            type="button"
                            className={`pill ${flowState.cp ? 'on' : ''}`}
                            data-k="cp"
                            data-v="1"
                            onClick={() => {
                              updateFlowKey('cp', 1);
                              if (navigator.clipboard) {
                                navigator.clipboard
                                  .writeText('https://resumebabu.com/print/resume-experienced-1794464165706')
                                  .catch(() => {});
                              }
                            }}
                          >
                            {flowState.cp ? 'Copied' : 'Copy Link'}
                          </button>
                        </div>
                        <div style={{ fontSize: '.75rem', color: 'var(--mute)' }}>
                          Anyone with this link can view and print this resume without needing an account.
                        </div>
                        <div className="wrap">
                          <span className="pill">Open Public View</span>
                          <span className="pill">Send via Email</span>
                        </div>
                        <button
                          type="button"
                          className="btn p"
                          data-k="sh"
                          data-v="0"
                          style={{ justifyContent: 'center' }}
                          onClick={() => updateFlowKey('sh', 0)}
                        >
                          Done
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="pt" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="pill"
                            data-k="sh"
                            data-v="1"
                            onClick={() => updateFlowKey('sh', 1)}
                          >
                            Share
                          </button>
                          <span className="tag" style={{ margin: 0 }}>
                            Download PDF
                          </span>
                          <button
                            type="button"
                            className={`pill ${flowState.d ? 'on' : ''}`}
                            aria-label="Download options"
                            data-k="d"
                            data-v={flowState.d ? 0 : 1}
                            onClick={() => updateFlowKey('d', flowState.d ? 0 : 1)}
                          >
                            ▾
                          </button>
                        </div>
                        {flowState.d ? (
                          <div className="sg">
                            <div style={{ padding: '5px 0' }}>Download PDF (1200 DPI Vector)</div>
                            <div style={{ padding: '5px 0' }}>Download Word (.docx)</div>
                            <div style={{ padding: '5px 0' }}>
                              Print / Instant PDF <span className="tag">Fast</span>
                            </div>
                          </div>
                        ) : (
                          <div className="card" style={{ textAlign: 'center', color: 'var(--mute)' }}>
                            Your finished resume
                            <br />
                            A4 or Letter · Zero Watermarks · Free Forever
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =======================================================================
            TEMPLATES SECTION (WITH REAL TEMPLATES & DATA)
            ======================================================================= */}
        <section id="templates">
          <div className="w tp">
            <div>
              <h2>Change the template, keep your content</h2>
              <p className="sub">
                Thirty-four recruiter-verified templates share one content model. Layout, color and spacing
                change dynamically while your text stays put.
              </p>

              {/* Template Picker Pills */}
              <div className="seg" role="group" aria-label="Template">
                {REAL_TEMPLATES.map((tpl, i) => (
                  <button
                    key={tpl.name}
                    type="button"
                    aria-pressed={i === selectedTemplateIndex}
                    onClick={() => setSelectedTemplateIndex(i)}
                  >
                    {tpl.name}
                  </button>
                ))}
              </div>

              {/* Active Template Real Metadata */}
              <div className="t-meta">
                <span className="t-badge">{activeTemplate.badge}</span>
                <span className="t-pass">{activeTemplate.passRate}</span>
                <span style={{ fontSize: '.75rem', color: 'var(--mute)' }}>
                  Used by {activeTemplate.userCount}
                </span>
              </div>
              <p style={{ fontSize: '.9rem', color: 'var(--mute)', marginBottom: '16px' }}>
                {activeTemplate.description}
              </p>

              <div className="lab">Accent color</div>
              <div className="sw" role="group" aria-label="Accent color">
                {TEMPLATE_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Accent ${c}`}
                    aria-pressed={c === selectedColor}
                    style={{ background: c }}
                    onClick={() => setSelectedColor(c)}
                  />
                ))}
              </div>

              <ul className="ck">
                <li>Single, dual and sidebar layouts for every role and seniority</li>
                <li>Best for: {activeTemplate.bestFor}</li>
                <li>Live dynamic A4 page fitting with zero text clipping</li>
              </ul>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px', flexWrap: 'wrap' }}>
                <Link
                  className="btn p"
                  href={`/create?template=${activeTemplate.id}&color=${encodeURIComponent(selectedColor)}`}
                >
                  Use this template
                </Link>
                <Link className="btn s" href="/templates">
                  Browse all 34+ templates
                </Link>
              </div>
            </div>

            {/* REAL INTERACTIVE A4 TEMPLATE PREVIEW */}
            <div className="view" style={{ borderRadius: '16px', padding: '24px', display: 'flex', justifyContent: 'center' }}>
              <div
                className="real-tpl-frame"
                onClick={() => {
                  const match = TEMPLATE_CATALOG.find((t) => t.id === activeTemplate.id);
                  if (match) setModalTemplate(match);
                }}
                title="Click to view full template preview"
                style={{ cursor: 'pointer' }}
              >
                <span className="real-tpl-badge">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{activeTemplate.passRate}</span>
                </span>
                <Image
                  src={`/templates/${activeTemplate.id}.webp`}
                  alt={`${activeTemplate.name} Real ATS Resume Template Preview`}
                  width={794}
                  height={1123}
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                  priority
                />
              </div>
            </div>
          </div>

          {/* CURATED GRID OF REAL TEMPLATES WITH CATEGORY FILTERS */}
          <div style={{ marginTop: '64px' }}>
            <div className="hd" style={{ marginBottom: '24px' }}>
              <h2>Explore popular real ATS templates</h2>
              <p className="sub">
                Every template is engineered with semantic HTML, embedded vector fonts, and tested across Workday, Taleo, Greenhouse, and Lever.
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="tpl-filters" role="tablist" aria-label="Template Categories">
              {TEMPLATE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setGalleryFilter(cat.id)}
                  className={`tpl-filter-btn ${galleryFilter === cat.id ? 'active' : ''}`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Template Grid */}
            <div className="tpl-grid">
              {filteredCatalog.map((tpl) => (
                <div key={tpl.id} className="tpl-card">
                  <div
                    className="tpl-card-img"
                    onClick={() => setModalTemplate(tpl)}
                    style={{ cursor: 'pointer' }}
                    title={`Click to preview ${tpl.name}`}
                  >
                    <Image
                      src={tpl.image}
                      alt={`${tpl.name} Resume Template`}
                      width={400}
                      height={540}
                      loading="lazy"
                    />
                    <span className="tpl-card-tag">{tpl.tag}</span>
                  </div>
                  <div className="tpl-card-info">
                    <div className="tpl-card-top">
                      <h4>{tpl.name}</h4>
                      <span>{tpl.passRate}</span>
                    </div>
                    <div className="tpl-card-sub">{tpl.subtitle}</div>
                    <div className="tpl-card-actions">
                      <button
                        type="button"
                        onClick={() => setModalTemplate(tpl)}
                        className="tpl-card-btn-sec"
                        aria-label={`Quick preview ${tpl.name}`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>
                      <Link
                        href={`/create?template=${tpl.id}`}
                        className="tpl-card-btn"
                        aria-label={`Use ${tpl.name} template`}
                      >
                        <span>Use</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: '36px' }}>
              <Link className="btn s" href="/templates">
                Browse all 34+ templates catalog →
              </Link>
            </div>
          </div>
        </section>

        {/* =======================================================================
            ATS CHECKER SECTION
            ======================================================================= */}
        <section id="ats" className="alt">
          <div className="w">
            <div className="hd">
              <h2>A 30-point ATS audit before you export</h2>
              <p className="sub">
                Five groups of six checks look for what makes parsers drop or scramble a resume. Every warning
                tells you what to change.
              </p>
            </div>
            <div className="g3">
              {ATS_PILLARS.map((pillar) => (
                <div key={pillar.title} className="c">
                  <h3>{pillar.title}</h3>
                  <ul>
                    {pillar.checks.map((chk) => (
                      <li key={chk}>{chk}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '16px',
                marginTop: '32px',
              }}
            >
              <p className="sub" style={{ fontSize: '.85rem', margin: 0 }}>
                Checks are modeled on common enterprise ATS behavior (Workday, Taleo, Greenhouse, Lever).
              </p>
              <Link className="btn p" href="/ats-checker">
                Run free 30-point ATS scan
              </Link>
            </div>
          </div>
        </section>

        {/* =======================================================================
            ROLE EXAMPLES SECTION (WITH VERIFIED ROUTES)
            ======================================================================= */}
        <section id="examples">
          <div className="w">
            <div className="hd">
              <h2>Start from a resume for your role</h2>
              <p className="sub">
                Each example opens in the editor with quantified bullets and the keywords that role needs. Swap
                in your own numbers.
              </p>
            </div>
            <div className="g3">
              <div className="c">
                <h3>Software engineer</h3>
                <p>Latency, throughput, and delivery results with React 19, TypeScript, Go, and AWS keywords.</p>
                <Link href="/examples/software-engineer-resume">Use this example →</Link>
              </div>
              <div className="c">
                <h3>Data analyst</h3>
                <p>SQL, Python, and dashboard bullets that show the exact business decision your analysis changed.</p>
                <Link href="/examples/data-analyst-resume">Use this example →</Link>
              </div>
              <div className="c">
                <h3>B.Tech fresher</h3>
                <p>Academic projects, technical coursework, and 8.8+ CGPA up front, laid out for campus placements.</p>
                <Link href="/examples/btech-fresher-resume">Use this example →</Link>
              </div>
              <div className="c">
                <h3>Naukri IT format</h3>
                <p>A recruiter-tested single-column layout built for Indian job portals with notice period fields.</p>
                <Link href="/examples/naukri-resume-format">Use this example →</Link>
              </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: '32px' }}>
              <Link className="btn s" href="/examples">
                Explore all 16 role examples →
              </Link>
            </div>
          </div>
        </section>

        {/* =======================================================================
            FAQ SECTION
            ======================================================================= */}
        <section id="faq">
          <div className="w faq">
            <div className="hd" style={{ textAlign: 'center' }}>
              <h2>Frequently asked questions</h2>
            </div>
            <details>
              <summary>Is it really free, with no watermark?</summary>
              <p>
                Yes. Building, the ATS audit, and PDF export are 100% free. The generated PDF carries zero watermarks,
                zero advertising, and no hidden subscriptions.
              </p>
            </details>
            <details>
              <summary>How does the ATS audit work?</summary>
              <p>
                It reads your resume the way a parser does and runs 30 checks across structure, fonts, content,
                parser traps and keywords. Each warning points directly to the line and shows the fix.
              </p>
            </details>
            <details>
              <summary>What is the X-Y-Z formula?</summary>
              <p>
                Accomplished X, as measured by Y, by doing Z. “Cut p99 latency by 42% by caching hot API routes”
                says much more to recruiters than “worked on backend performance.”
              </p>
            </details>
            <details>
              <summary>Do you store or sell my data?</summary>
              <p>
                Drafts save in your browser local storage by default. If you create an account, they sync encrypted
                with Supabase row-level security. Your resume is never sold, and you can delete it anytime.
              </p>
            </details>
            <details>
              <summary>Can I make a version for each job?</summary>
              <p>
                Yes. Paste a new job description, add the missing keywords, and clone or save it as a separate
                version in your dashboard.
              </p>
            </details>
            <details>
              <summary>Can I import a Word file?</summary>
              <p>
                You can import PDF, DOCX or TXT files up to 10 MB. Review the extracted fields in the editor
                before continuing.
              </p>
            </details>
          </div>
        </section>

        {/* =======================================================================
            END CTA BANNER
            ======================================================================= */}
        <div className="w" style={{ paddingBottom: '80px' }}>
          <div className="end">
            <h2>Your resume, ready in about five minutes</h2>
            <p>Start with an import or a blank page.</p>
            <Link className="btn" href="/create">
              Build my resume free
            </Link>
          </div>
        </div>
      </main>

      {/* =======================================================================
          FOOTER (PROPER INTERNAL LINKS)
          ======================================================================= */}
      <footer>
        <div className="w">
          <div className="fg">
            <div>
              <Link className="logo" href="/" style={{ marginBottom: '10px' }}>
                <i>R</i>ResumeBabu
              </Link>
              <p style={{ color: 'var(--mute)', maxWidth: '240px' }}>
                The free ATS resume builder. No paywalls.
              </p>
            </div>
            <div>
              <h3>Build</h3>
              <Link href="/create">Resume builder</Link>
              <Link href="/templates">Templates</Link>
              <Link href="/resume-builder-for-freshers">For freshers</Link>
              <Link href="/btech-resume-builder">B.Tech format</Link>
            </div>
            <div>
              <h3>Check</h3>
              <Link href="/ats-checker">ATS checker</Link>
              <Link href="/ai-resume-builder">AI rewriter</Link>
              <Link href="/alternatives">Comparisons</Link>
            </div>
            <div>
              <h3>Learn</h3>
              <Link href="/examples">Examples</Link>
              <Link href="/blog">Guides</Link>
              <Link href="/about">About</Link>
            </div>
            <div>
              <h3>Legal</h3>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
              <a href="mailto:support@resumebabu.com">Contact</a>
            </div>
          </div>
          <p style={{ marginTop: '32px', color: 'var(--mute)', fontSize: '.82rem' }}>
            © 2026 ResumeBabu
          </p>
        </div>
      </footer>

      {/* QUICK PREVIEW MODAL */}
      {modalTemplate && (
        <div
          className="tpl-modal-backdrop"
          onClick={() => setModalTemplate(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="tpl-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="tpl-modal-close"
              onClick={() => setModalTemplate(null)}
              aria-label="Close preview"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="tpl-modal-grid">
              <div className="tpl-modal-visual">
                <Image
                  src={modalTemplate.image}
                  alt={`${modalTemplate.name} High Resolution Preview`}
                  width={794}
                  height={1123}
                  style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '8px' }}
                />
              </div>

              <div className="tpl-modal-details">
                <div className="tpl-modal-header">
                  <span className="badge">{modalTemplate.tag}</span>
                  <div className="tpl-modal-rate">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>{modalTemplate.passRate} ATS Pass Rate</span>
                  </div>
                </div>

                <h3 className="tpl-modal-title">{modalTemplate.name}</h3>
                <p className="tpl-modal-sub">{modalTemplate.subtitle}</p>

                <p className="tpl-modal-desc">{modalTemplate.description}</p>

                <div className="tpl-modal-meta">
                  <strong>Best for:</strong> {modalTemplate.bestFor}
                </div>

                <div className="tpl-modal-badges">
                  <span className="pts"><span>Semantic single or dual-column DOM structure</span></span>
                  <span className="pts"><span>Selectable text with zero canvas or rasterized fonts</span></span>
                  <span className="pts"><span>Standard standard headings recognized by Taleo, Workday &amp; Greenhouse</span></span>
                  <span className="pts"><span>100% free vector PDF export with zero watermarks</span></span>
                </div>

                <div className="tpl-modal-cta">
                  <Link
                    href={`/create?template=${modalTemplate.id}`}
                    className="btn p"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    <span>Customize This Template Free</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
