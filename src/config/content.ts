/**
 * Single source of truth for all copy and data.
 * All values are OWNER INPUT placeholders — edit here only; both the
 * journey scenes and the /quick page read from this file.
 */

export interface Profile {
  name: string;
  initials: string;
  role: string;
  city: string;
  tagline: string;
  bio: string;
  email: string;
  phone: string;
  socials: { label: string; url: string }[];
  resumeUrl: string;
  countriesVisited: number;
  yearsExperience: number;
}

export interface Skill {
  name: string;
  icon: string;
  description: string;
  years: number;
  projects: number;
  tools: string[];
}

export interface ExperienceItem {
  role: string;
  company: string;
  start: string;
  end: string;
  location?: string;
  bullets: string[];
  tech: string[];
}

export interface Project {
  id: string;
  title: string;
  summary: string;
  description: string;
  role: string;
  outcome: string;
  tech: string[];
  category: 'Data' | 'Web' | 'ML' | 'Other';
  links: { label: string; url: string }[];
  images?: string[];
}

export interface Memory {
  id: string;
  place: string;
  date: string;
  caption: string;
  story: string;
  photo: string;
}

export const profile: Profile = {
  name: 'Ayushi Singh',
  initials: 'AS',
  role: 'Computer Science Student & Developer',
  city: 'Etawah, Uttar Pradesh, India',
  tagline: 'Every project is a destination. Every story is a stop along the way.',
  bio: 'CS undergrad at GLA University building ML-powered apps and data tools — from conversational BI systems to pronunciation AI. 200+ LeetCode problems solved, HackerEarth Elite.',
  email: 'the.ayushi.singh7@gmail.com',
  phone: '+91 8650635083',
  socials: [
    { label: 'GitHub', url: 'https://github.com/theayushisingh7-commits' },
    { label: 'LinkedIn', url: 'https://linkedin.com/in/ayushi-singh77' },
    { label: 'Email', url: 'mailto:the.ayushi.singh7@gmail.com' },
  ],
  resumeUrl: '/resume/resume.pdf',
  countriesVisited: 8, // OWNER INPUT — real count from memories list
  yearsExperience: 0, // OWNER INPUT
};

export const skills: Skill[] = [
  {
    name: 'Programming',
    icon: 'code',
    description: 'Core languages and CS fundamentals — 200+ LeetCode problems solved.',
    years: 4,
    projects: 3,
    tools: ['C', 'C++', 'Java', 'Python', 'JavaScript', 'TypeScript'],
  },
  {
    name: 'Full-Stack Web',
    icon: 'globe',
    description: 'Building fast, accessible interfaces and the APIs behind them.',
    years: 3,
    projects: 3,
    tools: ['React', 'Node.js', 'Express', 'FastAPI', 'Tailwind', 'Bootstrap'],
  },
  {
    name: 'Machine Learning & AI',
    icon: 'brain',
    description: 'Models that turn data into decisions — from churn prediction to pronunciation scoring.',
    years: 2,
    projects: 2,
    tools: ['scikit-learn', 'XGBoost', 'NLU pipelines', 'NLP', 'Computer Vision'],
  },
  {
    name: 'Data & Analytics',
    icon: 'database',
    description: 'Analyzing messy real-world datasets into decisions that stick.',
    years: 1,
    projects: 2,
    tools: ['SQL', 'Pandas', 'Excel', 'MongoDB', 'Matplotlib'],
  },
  {
    name: 'Cloud & DevOps',
    icon: 'cloud',
    description: 'Deploying and operating workloads across clouds.',
    years: 1,
    projects: 1,
    tools: ['AWS', 'Azure', 'EC2', 'S3', 'Git', 'GitHub'],
  },
  {
    name: 'DSA & Problem Solving',
    icon: 'binary',
    description: 'Thinking in structures and algorithms — HackerEarth Elite, top HackerRank ratings.',
    years: 3,
    projects: 0,
    tools: ['LeetCode', 'HackerRank', 'HackerEarth', 'CodeHelp'],
  },
];

export const experience: ExperienceItem[] = [
  {
    role: 'Data Analyst Intern',
    company: 'Polycab India Limited',
    start: 'May 2026',
    end: 'Jul 2026',
    location: 'Noida, India',
    bullets: [
      'Analyzed a 150,000-record B2B CRM sales-pipeline dataset across 25 branches, building branch-wise MTD/YTD conversion tracking and flagging 7,000+ aged opportunities stuck at invoicing.',
      'Conducted product-category win/loss and sales-rep performance analysis to guide product, pricing, and coaching decisions.',
      'Built a weighted ranking model and interactive dashboards; developed a Logistic Regression classifier (76.6% accuracy) on a healthcare prediction task.',
      'Extended the internship into a full-stack AI-powered Sales Intelligence system (FastAPI, React, Three.js) with natural-language BI querying.',
    ],
    tech: ['Python', 'Pandas', 'scikit-learn', 'FastAPI', 'React', 'Excel'],
  },
  {
    role: 'Campus Ambassador',
    company: 'Entrepreneurship Development Cell, IIT Delhi',
    start: '2024',
    end: 'Present',
    location: 'Remote',
    bullets: [
      'Represent E-Cell, IIT Delhi — spreading startup culture and entrepreneurial events on campus.',
      'Organized and promoted workshops, pitch events, and founder interactions.',
    ],
    tech: ['Community', 'Events', 'Public Speaking'],
  },
  {
    role: 'B.Tech Computer Science',
    company: 'GLA University',
    start: '2023',
    end: '2027',
    location: 'Mathura, India',
    bullets: [
      'Pursuing B.Tech in Computer Science.',
      'HackerEarth Elite Badge, top HackerRank ratings, 200+ LeetCode problems solved.',
      'Certifications: Data Analyst (Polycab), Full Stack with Generative AI (W3), DSA (CodeHelp), Linux for AI Engineers (Udemy).',
    ],
    tech: ['DSA', 'ML', 'Full-Stack'],
  },
];

export const projects: Project[] = [
  {
    id: 'sales-intelligence',
    title: 'AI Sales Intelligence & Conversational BI',
    summary: 'Ask questions in plain English, get live 3D analytics answers.',
    description:
      'End-to-end conversational BI system over a 150K-row B2B CRM dataset. Converts natural-language questions into exact answers with live Three.js visualizations, session memory for follow-ups, and a deterministic 6-module analytics engine instead of hallucinated numbers.',
    role: 'Solo developer',
    outcome: 'Natural-language querying over real CRM data with auditable, accurate insights.',
    tech: ['Python', 'FastAPI', 'SQLite', 'React', 'Three.js'],
    category: 'ML',
    links: [{ label: 'GitHub', url: 'https://github.com/theayushisingh7-commits' }],
  },
  {
    id: 'pronounce-ai',
    title: 'Pronounce.AI',
    summary: 'Real-time AI feedback on how accurately you pronounce words.',
    description:
      'AI pronunciation evaluation system that analyzes user speech and gives real-time accuracy feedback. Audio preprocessing for noisy real-world input, phoneme- and text-level similarity comparison to pinpoint specific errors.',
    role: 'Solo developer',
    outcome: 'MVP designed for real-world usability and scalability.',
    tech: ['Python', 'TypeScript', 'JavaScript', 'HTML', 'CSS'],
    category: 'ML',
    links: [{ label: 'GitHub', url: 'https://github.com/theayushisingh7-commits' }],
  },
  {
    id: 'churn-predictor',
    title: 'Customer Churn Prediction',
    summary: 'XGBoost model deployed as a real-time prediction API.',
    description:
      'End-to-end churn prediction pipeline — preprocessing, feature engineering, model comparison — selecting XGBoost on Accuracy, F1, and ROC-AUC. Deployed as a FastAPI REST API with a /predict endpoint wired to a React front end.',
    role: 'Solo developer',
    outcome: 'Trained model serving real-time churn predictions and probability scores.',
    tech: ['Python', 'XGBoost', 'FastAPI', 'React'],
    category: 'Data',
    links: [{ label: 'GitHub', url: 'https://github.com/theayushisingh7-commits' }],
  },
];

export const memories: Memory[] = [
  {
    id: 'kyoto',
    place: 'Kyoto, Japan',
    date: 'Spring 2024',
    caption: 'Temples before the crowds.',
    story: 'Woke at 5am to walk the Philosopher’s Path in the mist. The city was a different place — all soft light and temple bells.',
    photo: '/media/photos/memories/kyoto.webp',
  },
  {
    id: 'lisbon',
    place: 'Lisbon, Portugal',
    date: 'Autumn 2023',
    caption: 'Trams, tiles and custard tarts.',
    story: 'Got gloriously lost in Alfama, then found a miradouro that made the whole climb worth it.',
    photo: '/media/photos/memories/lisbon.webp',
  },
  {
    id: 'patagonia',
    place: 'Patagonia, Chile',
    date: 'Summer 2023',
    caption: 'Wind that rearranges your plans.',
    story: 'The Torres del Paine trek taught me that weather is the real itinerary.',
    photo: '/media/photos/memories/patagonia.webp',
  },
  {
    id: 'iceland',
    place: 'Iceland',
    date: 'Winter 2022',
    caption: 'Aurora and ice caves.',
    story: 'Drove the Ring Road under northern lights. The black sand beaches hum with an otherworldly energy.',
    photo: '/media/photos/memories/iceland.webp',
  },
  {
    id: 'moab',
    place: 'Moab, Utah',
    date: 'Spring 2022',
    caption: 'Red rock country.',
    story: 'Arches at sunset, then a night of stars that made the city feel very far away.',
    photo: '/media/photos/memories/moab.webp',
  },
  {
    id: 'banff',
    place: 'Banff, Canada',
    date: 'Summer 2021',
    caption: 'Turquoise lakes and pines.',
    story: 'Lake Louise at 6am — glassy water, a lone canoe, and absolutely no one else.',
    photo: '/media/photos/memories/banff.webp',
  },
  {
    id: 'queenstown',
    place: 'Queenstown, NZ',
    date: 'Winter 2021',
    caption: 'Snow on the Remarkables.',
    story: 'Ski mornings, lake swims and the best flat whites of my life.',
    photo: '/media/photos/memories/queenstown.webp',
  },
  {
    id: 'marrakech',
    place: 'Marrakech, Morocco',
    date: 'Autumn 2019',
    caption: 'The medina at dusk.',
    story: 'Nine days of souks, mint tea and getting happily lost. My first solo trip abroad.',
    photo: '/media/photos/memories/marrakech.webp',
  },
];

export const aboutCopy = {
  heading: 'About Me',
  subtitle: 'A quiet stop to say hello',
  basedIn: 'BASED IN',
  loves: 'LOVES',
  currently: 'CURRENTLY',
  lovesValue: 'late-night debugging, train windows, chai, mountain views', // OWNER INPUT
  currentlyValue: 'building AI-powered tools and riding slow trains', // OWNER INPUT
};

export const homeCopy = {
  welcome: 'Station 01 — Departure · Welcome aboard',
  name: 'Ayushi Singh',
  subtitle: 'CS student, builder of AI-powered tools and data stories',
  tagline: 'Every project is a destination. Every story is a stop along the way.',
  story:
    'The train does not ask where you are going — it asks who you are becoming. I am Ayushi: a developer, a storyteller, a serial platform-hopper. What follows is seven stops of the journey so far — the wild rides, the quiet platforms, the near-misses and the small miracles. All aboard.',
  scrollHint: 'Scroll to start the journey',
  beginLabel: 'Begin the journey',
  quickLabel: 'Quick view',
};

export const navCopy = {
  resumeLabel: 'Resume',
  soundOn: 'Sound on',
  soundOff: 'Sound off',
};
