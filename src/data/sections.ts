export type SectionId = 'home' | 'skill' | 'projects' | 'experience' | 'contact'

export interface SectionConfig {
  id: SectionId
  label: string
  subtitle: string
  headline: string
  description: string
  image: string
  accent: string
  glow: string
  ambientBg: string
  particleType: 'petals' | 'fireflies' | 'pages' | 'cyber' | 'lanterns'
}

export const PROFILE = {
  monogram: 'RD',
  name: 'Roja Devi A C',
  role: 'Full Stack Developer',
  tagline: 'Developer • Creator • Problem Solver',
  location: 'Chennai, Tamil Nadu, India',
  availability: 'Open to Full-Stack Roles & Internships',
  email: 'rojadevi002@gmail.com',
  phone: '+91 63740 96426',
  linkedin: 'https://www.linkedin.com/in/rojadeviac',
  github: 'https://github.com/Rojadevi-ac',
  stats: [
    { value: '07+', label: 'Completed Projects', sub: 'MERN, Flask & Games' },
    { value: '01', label: 'Internship Term', sub: 'Full Stack Intern' },
    { value: '10+', label: 'Integrated Techs', sub: 'Languages, Libraries, DBs' },
  ],
}

export const PORTFOLIO_SECTIONS: SectionConfig[] = [
  {
    id: 'home',
    label: 'Home',
    subtitle: 'Full Stack Developer · Chennai, India',
    headline: 'Refining user experiences through modern architectures.',
    description:
      'MCA graduate and Full Stack Developer with hands-on experience in MERN Stack, Python Flask, MySQL, and MongoDB—building scalable web applications, RESTful APIs, secure JWT auth, and payment gateway integrations.',
    image: '/references/Background.jpg',
    accent: '#c084fc',
    glow: 'rgba(192, 132, 252, 0.45)',
    ambientBg: 'radial-gradient(circle at 50% 25%, #24104b 0%, #090514 78%)',
    particleType: 'petals',
  },
  {
    id: 'skill',
    label: 'Skill',
    subtitle: 'Technical Competencies',
    headline: 'Full-Stack Craft Across Frontend, APIs & Data',
    description:
      'From responsive React.js interfaces to Python Flask and Node.js REST APIs backed by MongoDB and MySQL.',
    image: '/references/Skills.jpg',
    accent: '#f48fb1',
    glow: 'rgba(244, 143, 177, 0.42)',
    ambientBg: 'radial-gradient(circle at 35% 25%, #231942 0%, #080914 75%)',
    particleType: 'fireflies',
  },
  {
    id: 'projects',
    label: 'Projects',
    subtitle: 'Featured Index',
    headline: 'MERN, Python & AI Applications Built for Real Use',
    description:
      'Click any project to inspect its architecture, tech stack, and live deployment.',
    image: '/references/Projects.jpg',
    accent: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.4)',
    ambientBg: 'radial-gradient(circle at 55% 30%, #3b2316 0%, #0c0806 75%)',
    particleType: 'pages',
  },
  {
    id: 'experience',
    label: 'Experience',
    subtitle: 'Experience · Education · Certifications',
    headline: 'Engineering Foundations & Hands-On Delivery',
    description:
      'Full Stack Developer internship experience paired with an MCA degree and intensive software engineering training.',
    image: '/references/Experience.jpg',
    accent: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.45)',
    ambientBg: 'radial-gradient(circle at 60% 30%, #0c2442 0%, #050a14 75%)',
    particleType: 'cyber',
  },
  {
    id: 'contact',
    label: 'Contact',
    subtitle: 'Full Circle · Connect',
    headline: 'Let Us Build Something Impactful Together',
    description:
      'Currently open to full-stack internships, entry-level developer roles, and contract opportunities.',
    image: '/references/Background.jpg',
    accent: '#c084fc',
    glow: 'rgba(192, 132, 252, 0.45)',
    ambientBg: 'radial-gradient(circle at 50% 35%, #24104b 0%, #090514 78%)',
    particleType: 'lanterns',
  },
]

export interface SkillItem {
  name: string
  level: number
}

export interface SkillCategory {
  id: string
  label: string
  items: SkillItem[]
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'frontend',
    label: 'Frontend',
    items: [
      { name: 'HTML5', level: 92 },
      { name: 'CSS3', level: 88 },
      { name: 'JavaScript', level: 85 },
      { name: 'React.js', level: 80 },
    ],
  },
  {
    id: 'backend',
    label: 'Backend',
    items: [
      { name: 'Python', level: 82 },
      { name: 'Express.js', level: 80 },
      { name: 'Node.js', level: 78 },
      { name: 'Flask', level: 75 },
    ],
  },
  {
    id: 'database',
    label: 'Databases',
    items: [
      { name: 'MongoDB', level: 82 },
      { name: 'MySQL', level: 78 },
    ],
  },
  {
    id: 'tools',
    label: 'Dev Tools',
    items: [
      { name: 'VS Code', level: 90 },
      { name: 'Git & GitHub', level: 85 },
      { name: 'Postman', level: 80 },
    ],
  },
  {
    id: 'concepts',
    label: 'Concepts',
    items: [
      { name: 'Responsive Web Design', level: 90 },
      { name: 'REST APIs & Integration', level: 88 },
      { name: 'Authentication & JWT', level: 80 },
      { name: 'SDLC Methodologies', level: 75 },
    ],
  },
]

export type ProjectCategory = 'Featured' | 'Python & AI' | 'MERN Stack' | 'Apps & Games'

export interface ProjectItem {
  title: string
  category: Exclude<ProjectCategory, 'Featured'>
  description: string
  highlights: string[]
  stack: string[]
  liveUrl?: string
  sourceUrl: string
}

export const PROJECTS_LIST: ProjectItem[] = [
  {
    title: 'Task Manager App (TeamFlow)',
    category: 'MERN Stack',
    description:
      'Production-quality Project Management & Team Collaboration SaaS built with the MERN stack, featuring multi-tenant RBAC, drag-and-drop Kanban boards with Socket.IO real-time sync, agile sprint management, live time tracking, and operational analytics.',
    highlights: [
      '4-tier backend-enforced RBAC across Organizations, Workspaces, Teams, and Sprints',
      'Optimistic drag-and-drop Kanban board (@dnd-kit) synced via Socket.IO rooms',
      'Agile sprint burndown, Ctrl+K command palette, live stopwatch, and Excel (.xlsx) exports',
    ],
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.IO', 'Tailwind CSS'],
    liveUrl: 'https://task-manager-three-smoky-50.vercel.app/login',
    sourceUrl: 'https://github.com/Rojadevi-ac/Task_Manager',
  },
  {
    title: 'CRM Platform System',
    category: 'Python & AI',
    description:
      'Comprehensive Python Fullstack Customer Relationship Management web app featuring secure user authentication, lead and client tracking, pipeline management, and responsive analytics dashboards.',
    highlights: [
      'Secure session/JWT authentication and role-scoped client access',
      'End-to-end lead pipeline tracking with status transitions and follow-up logs',
      'Interactive analytics dashboard backed by Python Flask REST APIs and MySQL',
    ],
    stack: ['Python', 'Flask', 'React', 'MySQL', 'Tailwind CSS'],
    liveUrl: 'https://crm-ruby-ten-98.vercel.app/login',
    sourceUrl: 'https://github.com/Rojadevi-ac',
  },
  {
    title: 'Inventory Management System',
    category: 'Python & AI',
    description:
      'Full-featured Python Fullstack Inventory Management System supporting real-time stock level tracking, item categorization, supplier management, automated reorder notifications, and inventory analytics.',
    highlights: [
      'Real-time stock level monitoring with automated low-stock reorder alerts',
      'Structured supplier directory and multi-category SKU catalog',
      'Relational MySQL schema with Flask API endpoints and React dashboard',
    ],
    stack: ['Python', 'Flask', 'React', 'MySQL', 'Tailwind CSS'],
    liveUrl: 'https://inventory-management-system-theta-flame.vercel.app/login',
    sourceUrl: 'https://github.com/Rojadevi-ac',
  },
  {
    title: 'AI Resume Analyzer',
    category: 'Python & AI',
    description:
      'AI-powered Resume Analyzer using Python and NLP techniques for ATS score prediction and skill extraction, with resume parsing, keyword matching, job description comparison, and PDF text extraction.',
    highlights: [
      'Automated PDF text extraction and NLP-based skill & keyword matching',
      'ATS compatibility score prediction against target job descriptions',
      'Clean Flask web interface with MySQL persistence',
    ],
    stack: ['Python', 'Flask', 'NLP', 'MySQL', 'JavaScript'],
    liveUrl: 'https://ai-resume-analyzer-y7i0.onrender.com/',
    sourceUrl: 'https://github.com/Rojadevi-ac',
  },
  {
    title: 'Imagify (Text-to-Image)',
    category: 'MERN Stack',
    description:
      'MERN Stack application integrating AI image generation APIs with secure Razorpay payment gateway supporting subscription and pay-per-use models.',
    highlights: [
      'Text-to-image generation pipeline integrated with external AI APIs',
      'Razorpay payment gateway with credit-based and subscription billing',
      'Responsive React UI backed by Express.js and MongoDB',
    ],
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Razorpay'],
    liveUrl: 'https://imagify-sandy-one.vercel.app/',
    sourceUrl: 'https://github.com/Rojadevi-ac',
  },
  {
    title: 'Flappy Bird Game',
    category: 'Apps & Games',
    description:
      'HTML5 Canvas 2D arcade game with smooth physics calculations, responsive scaling, collision detection, and keyboard, mouse, and mobile touch controls.',
    highlights: [
      '60fps HTML5 Canvas game loop with gravity and pipe collision physics',
      'Cross-platform input supporting keyboard, mouse, and mobile touch',
    ],
    stack: ['HTML5 Canvas', 'JavaScript', 'CSS3'],
    liveUrl: 'https://flappy-bird-rd.netlify.app/',
    sourceUrl: 'https://github.com/Rojadevi-ac',
  },
  {
    title: 'Tic-Tac-Toe Game',
    category: 'Apps & Games',
    description:
      'Interactive web-based Tic-Tac-Toe game featuring real-time game state tracking, built-in timer functionality, dark/light theme switching, and seamless restart.',
    highlights: [
      'Real-time win/draw detection with built-in match timer',
      'Dynamic dark/light theme toggle and instant board reset',
    ],
    stack: ['HTML5', 'CSS3', 'JavaScript'],
    liveUrl: 'https://tic-tac-toe-roj.netlify.app/',
    sourceUrl: 'https://github.com/Rojadevi-ac',
  },
  {
    title: 'Personal Portfolio',
    category: 'Apps & Games',
    description:
      'Responsive portfolio website showcasing projects, experience, technical skills, and certifications using clean web standards and optimized layouts.',
    highlights: [
      'Clean responsive layout built with semantic HTML5, CSS3, and JavaScript',
      'Structured sections for projects, skills, certifications, and contact',
    ],
    stack: ['HTML5', 'CSS3', 'JavaScript'],
    sourceUrl: 'https://github.com/Rojadevi-ac',
  },
]

export const EXPERIENCE_TABS = {
  experience: [
    {
      title: 'Full Stack Developer Intern',
      org: 'Besant Technologies',
      period: '6 Months · Internship',
      points: [
        'Developed responsive, secure web applications.',
        'Built, tested, and optimized REST APIs using Node.js, Express.js, and MongoDB.',
        'Integrated React-based frontends with secure backend APIs and deployment workflows.',
      ],
    },
  ],
  education: [
    {
      title: 'Master of Computer Applications (MCA)',
      org: 'Asan Memorial College of Arts and Science',
      period: '2023 – 2025',
      points: [
        'Advanced studies in software development, algorithms, and cloud databases.',
        'Built full-stack projects using modern web frameworks and system architectures.',
      ],
    },
    {
      title: 'Bachelor of Computer Applications (BCA)',
      org: 'New Prince Shri Bhavani Arts and Science College',
      period: '2019 – 2022',
      points: [
        'Core studies in programming, database structures, and web design.',
        'Completed database design modules using MySQL and technical seminars.',
      ],
    },
  ],
  certifications: [
    {
      title: 'Technical Development Training',
      org: 'Cambtech Training and Placement',
      period: 'Completed',
      points: [
        'Intensive training in software engineering architectures, algorithms, and data structures.',
      ],
    },
    {
      title: 'Web Development Essentials',
      org: 'Cambtech Training and Placement',
      period: 'Completed',
      points: [
        'Hands-on training in HTML5, CSS3, ES6 JavaScript, and responsive layouts.',
      ],
    },
  ],
}
