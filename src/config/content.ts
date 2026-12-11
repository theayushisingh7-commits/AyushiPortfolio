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
  name: 'Ayushi',
  initials: 'AS',
  role: 'Software Developer',
  city: 'Ghaziabad, India',
  tagline: 'Every project is a destination. Every story is a stop along the way.',
  bio: 'I build data pipelines, web experiences and small tools that make messy problems a little clearer. I like trains, terraced fields, old books and code that reads like prose.',
  email: 'ayushi@example.com', // OWNER INPUT
  socials: [
    { label: 'GitHub', url: 'https://github.com/' }, // OWNER INPUT
    { label: 'LinkedIn', url: 'https://linkedin.com/' }, // OWNER INPUT
    { label: 'Email', url: 'mailto:ayushi@example.com' },
  ],
  resumeUrl: '/resume/resume.pdf',
  countriesVisited: 0, // OWNER INPUT
  yearsExperience: 0, // OWNER INPUT
};

export const skills: Skill[] = [
  {
    name: 'Data Engineering',
    icon: 'database',
    description: 'Building reliable pipelines that move data from source to insight.',
    years: 0,
    projects: 0,
    tools: ['Spark', 'Airflow', 'Kafka', 'dbt'],
  },
  {
    name: 'DSA',
    icon: 'binary',
    description: 'Thinking in structures and algorithms to keep code fast and honest.',
    years: 0,
    projects: 0,
    tools: ['C++', 'Python', 'LeetCode'],
  },
  {
    name: 'SQL',
    icon: 'table',
    description: 'Querying, modeling and tuning data at any scale.',
    years: 0,
    projects: 0,
    tools: ['PostgreSQL', 'BigQuery', 'Snowflake'],
  },
  {
    name: 'Cloud and AWS',
    icon: 'cloud',
    description: 'Deploying and operating workloads on the cloud, mostly AWS.',
    years: 0,
    projects: 0,
    tools: ['EC2', 'S3', 'Lambda', 'RDS', 'Terraform'],
  },
  {
    name: 'Web Development',
    icon: 'code',
    description: 'Crafting fast, accessible interfaces people enjoy using.',
    years: 0,
    projects: 0,
    tools: ['React', 'TypeScript', 'Node.js', 'Tailwind'],
  },
  {
    name: 'Machine Learning',
    icon: 'brain',
    description: 'Turning data into models that solve real problems.',
    years: 0,
    projects: 0,
    tools: ['Python', 'scikit-learn', 'PyTorch'],
  },
];

export const experience: ExperienceItem[] = [
  {
    role: 'Software Developer',
    company: 'Placeholder Corp',
    start: '2023',
    end: 'Present',
    bullets: [
      'Shipped data pipelines serving analytics for the core product.',
      'Reduced report generation time by automating nightly jobs.',
      'Mentored two junior engineers on code review and testing.',
    ],
    tech: ['Python', 'SQL', 'AWS'],
  },
  {
    role: 'Data Analyst Intern',
    company: 'Placeholder Labs',
    start: '2022',
    end: '2023',
    bullets: [
      'Built dashboards that replaced weekly manual reporting.',
      'Cleaned and modeled messy event data for the data team.',
      'Documented queries and pipelines for handoff.',
    ],
    tech: ['SQL', 'Tableau', 'Python'],
  },
  {
    role: 'Freelance Web Developer',
    company: 'Independent',
    start: '2021',
    end: '2022',
    bullets: [
      'Delivered small business sites and internal tools.',
      'Learned to scope, estimate and ship on a deadline.',
      'Started this portfolio — a love letter to the road.',
    ],
    tech: ['React', 'Node.js', 'PostgreSQL'],
  },
];

export const projects: Project[] = [
  {
    id: 'pipeline-ops',
    title: 'Pipeline Ops',
    summary: 'An orchestration dashboard for batch data jobs.',
    description:
      'A small internal tool that visualizes Airflow DAG runs, surfaces failures fast, and lets operators retry jobs without SSH.',
    role: 'Solo developer',
    outcome: 'Cut mean time to detect failed jobs from hours to minutes.',
    tech: ['React', 'Python', 'Airflow', 'PostgreSQL'],
    category: 'Data',
    links: [
      { label: 'GitHub', url: 'https://github.com/' },
      { label: 'Live demo', url: '#' },
    ],
  },
  {
    id: 'fare-split',
    title: 'Fare Split',
    summary: 'Split group travel costs fairly, offline-first.',
    description:
      'A progressive web app for splitting travel expenses among friends. Works offline, syncs when back online, exports to CSV.',
    role: 'Solo developer',
    outcome: 'Used on three group trips; 40+ installs.',
    tech: ['TypeScript', 'React', 'IndexedDB'],
    category: 'Web',
    links: [{ label: 'GitHub', url: 'https://github.com/' }],
  },
  {
    id: 'delay-predictor',
    title: 'Delay Predictor',
    summary: 'Predict train arrival delays from historical patterns.',
    description:
      'A regression model trained on years of timetable and delay data, wrapped in a tiny API that returns a delay probability.',
    role: 'ML engineer',
    outcome: 'Reached 78% accuracy on held-out months.',
    tech: ['Python', 'scikit-learn', 'FastAPI'],
    category: 'ML',
    links: [{ label: 'GitHub', url: 'https://github.com/' }],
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
  lovesValue: 'travel, coding, books, sunsets, collecting postcards', // OWNER INPUT
  currentlyValue: 'shipping small tools and riding slow trains', // OWNER INPUT
};

export const homeCopy = {
  welcome: 'WELCOME ABOARD',
  name: 'Ayushi',
  subtitle: 'Software Developer, explorer of ideas and places',
  tagline: 'Every project is a destination. Every story is a stop along the way.',
  scrollHint: 'Scroll to start the journey',
  beginLabel: 'Begin the journey',
  quickLabel: 'Quick view',
};

export const navCopy = {
  resumeLabel: 'Resume',
  soundOn: 'Sound on',
  soundOff: 'Sound off',
};
