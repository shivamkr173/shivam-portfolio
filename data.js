/**
 * Canonical default portfolio data for Shivam Kumar.
 * Aligned strictly with verified GitHub repositories, live deployments,
 * clean cropped screenshots, and read-only certificate links.
 */

window.PORTFOLIO_STORAGE_KEY = 'shivam_portfolio_cms_v6';

window.DEFAULT_PORTFOLIO_DATA = {
  settings: {
    theme: 'dark', // 'dark' | 'light'
    accent: 'copper', // 'copper' | 'sage' | 'cobalt' | 'crimson'
    cursorEffects: true,
    resumePdfUrl: './assets/Shivam_Kumar_Resume_2026.pdf',
    sectionVisibility: {
      projects: true,
      experience: true,
      education: true,
      dsa: true,
      skills: true,
      contact: true
    }
  },
  profile: {
    name: 'Shivam Kumar',
    monogram: 'SK.',
    roleHeadline: 'Software Engineer',
    roleItalic: 'building',
    roleSuffix: 'reliable full-stack & real-time apps.',
    shortRole: 'Final-Year B.Tech CSE Student · Full-Stack Developer',
    location: 'Ranchi, Jharkhand, India',
    availabilityLabel: 'Open to Software Developer Roles — 2027',
    phone: '+91-9142979861',
    phoneHref: 'tel:+919142979861',
    email: 'sk9934155716@gmail.com',
    emailHref: 'mailto:sk9934155716@gmail.com',
    summary:
      'Final-year B.Tech CSE student building and deploying full-stack, real-time, and data-driven applications with React.js, Node.js, Express, MongoDB Atlas, WebSockets, WebRTC, and Python. Solved 142+ DSA problems; seeking a Software Developer role.',
    heroImage: './assets/shivam_portrait.jpeg',
    heroImageMode: 'portrait', // 'portrait' | 'landscape'
    heroCaption: 'Shivam Kumar · B.Tech CSE (Final Year)',
    socials: {
      linkedin:
        'https://www.linkedin.com/in/shivam-kumar-8b2994220?utm_source=share_via&utm_content=profile&utm_medium=member_android',
      github: 'https://github.com/shivamkr173',
      code360: 'https://www.naukri.com/code360/profile/shivamkum'
    },
    stats: [
      { value: '142+', label: 'DSA Problems Solved' },
      { value: '14', label: 'Code360 Badges' },
      { value: '12', label: 'GitHub Repos' },
      { value: '2', label: 'Live Full-Stack Apps' }
    ]
  },
  projects: [
    {
      id: 'proj-krcc-chat',
      title: 'KRCC Chat',
      subtitle: 'Encrypted Real-Time Chat, Social & WebRTC Calling Platform',
      year: '2025 – 2027',
      category: 'Real-Time',
      featured: true,
      image: './assets/krcc_home_live.png',
      gallery: [
        {
          src: './assets/krcc_home_live.png',
          caption: 'Home Feed — Posts, Highlights, Filters & Command Palette (Ctrl/⌘+K)',
          fit: 'cover'
        },
        {
          src: './assets/krcc_admin_rooms_live.png',
          caption: 'KRCC Control Centre — Rooms, Announcement Channels, Reports, Branding & Audit Logs',
          fit: 'cover'
        },
        {
          src: './assets/krcc_2fa_live.png',
          caption: 'Security — Email 2FA OTP with 8 Hashed Recovery Backup Codes',
          fit: 'cover'
        },
        {
          src: './assets/krcc_signup_live.png',
          caption: 'Onboarding — Verified Gmail OTP Signup, Strong Password Rules & Google Sign-In',
          fit: 'cover'
        }
      ],
      summary:
        'Full-stack real-time messaging, social, and WebRTC calling PWA deployed on Render with MongoDB Atlas — featuring E2EE passphrase-locked private rooms, key-synced encrypted DMs, SHA-256 safety numbers, group calls with whiteboard & polls, scheduled call links, automated node:test suite, and GitHub Actions CI.',
      tech: ['React', 'Node.js', 'Express', 'MongoDB Atlas', 'WebSocket', 'WebRTC', 'Web Crypto', 'PWA'],
      github: 'https://github.com/shivamkr173/Real-Time-Chat',
      demo: 'https://prodigy-trackcode-4.onrender.com/',
      highlights: [
        'Engineered passphrase-locked E2EE private rooms (PBKDF2 + AES-256-GCM), client-side encrypted DMs with multi-device key-vault sync, and 60-digit SHA-256 safety number verification.',
        'Built WebRTC group voice/video calling with seamless voice-to-video upgrade, non-mutual friend invites (single top-right Add button), screen share, shared whiteboard, live polls, and scheduled join links with optional Razorpay checkout.',
        'Added Gmail OTP & 2FA recovery codes, strong password policy, disappearing messages, View Once media, KRCC Capsules, R2/S3 encrypted storage, Web Push, report/block moderation, and white-label branding.',
        'Hardened for Render 512 MB RAM (lean MongoDB projections, route-scoped body limits, TTL Map pruning, 384 MB V8 heap cap) with 17/17 automated tests, REST/WS API docs, and GitHub Actions CI.'
      ]
    },
    {
      id: 'proj-arcmarket',
      title: 'ArcMarket',
      subtitle: 'Role-Based Full-Stack E-Commerce Platform',
      year: '2026',
      category: 'Full-Stack',
      featured: true,
      image: './assets/arc_dashboard.png',
      gallery: [
        {
          src: './assets/arc_dashboard.png',
          caption: 'Customer Dashboard — Orders, Total Spent, Wishlist & Arc Points Rewards',
          fit: 'cover'
        },
        {
          src: './assets/arc_2fa_login_live.png',
          caption: 'Two-Factor Sign-In — 6-Digit Email 2FA OTP with Google & GitHub OAuth 2.0',
          fit: 'cover'
        },
        {
          src: './assets/arc_sessions.png',
          caption: 'Security Panel — Active Session Tracking & Login Activity Log',
          fit: 'cover'
        },
        {
          src: './assets/arc_login.png',
          caption: 'Storefront Authentication — Email, Google & GitHub OAuth Entry',
          fit: 'cover'
        }
      ],
      summary:
        'Full-stack luxury e-commerce web app deployed on Render with MongoDB Atlas, featuring separate Customer, Employee, and Admin role panels, Google & GitHub OAuth 2.0, real 2FA OTP verification, Razorpay webhooks, settlements ledger, CSV exports, and transactional order emails.',
      tech: ['Node.js', 'Express', 'MongoDB Atlas', 'OAuth 2.0', 'Razorpay', 'JavaScript'],
      github: 'https://github.com/shivamkr173/arcmarket',
      demo: 'https://arcmarket.onrender.com/',
      highlights: [
        'Architected separate Customer, Employee Operations, and Admin Control panels with server-verified product pricing, stock, and 6-stage order lifecycle management.',
        'Implemented Google & GitHub OAuth 2.0, real email OTP 2FA on enable & login, active session revocation, alerts inbox, and platform audit logs.',
        'Integrated Razorpay webhook verification, Admin Payments & Settlements Ledger, CSV exports, and multi-provider HTTPS transactional email relays (Brevo, Resend & Google Apps Script).'
      ]
    },
    {
      id: 'proj-eda-suite',
      title: 'Python & EDA Analysis Suite',
      subtitle: 'Exploratory Data Analysis & Statistical Case Studies (4 Repos)',
      year: '2026',
      category: 'Data Science',
      featured: false,
      image: './assets/eda_showcase.png',
      gallery: [
        {
          src: './assets/eda_showcase.png',
          caption: 'Four Jupyter Notebook EDA Studies — Play Store, Flight Prices, Red Wine & Titanic',
          fit: 'contain'
        }
      ],
      summary:
        'A collection of four exploratory data analysis repositories built with Python, Pandas, NumPy, Matplotlib, Seaborn, and SciPy — covering data cleaning, outlier detection, correlation heatmaps, probability distributions, and visual storytelling.',
      tech: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'SciPy', 'Jupyter'],
      github: 'https://github.com/shivamkr173/EDA-Google-Playstore',
      demo: '',
      highlights: [
        'Google Play Store & Flight Price EDA: cleaned real-world app and airline datasets to uncover rating, install, and pricing patterns.',
        'Red Wine Quality EDA: removed 240 duplicates (1,359 clean rows); confirmed alcohol positively correlates with quality while volatile acidity negatively impacts it.',
        'Titanic Statistics EDA: applied descriptive stats, skewness, Normal/Binomial distributions, and correlation analysis (class vs survival: −0.34).'
      ]
    }
  ],
  experience: [
    {
      id: 'exp-codezeal',
      role: 'Web Development Intern',
      organization: 'Codezeal Technology',
      period: 'May 2026 – July 2026',
      location: 'Remote',
      type: 'Internship',
      certificateUrl:
        'https://docs.google.com/document/d/14tadoSmvLefvBJjGj2EkGMdkpeDptp5OJz9y6Ill3lU/preview',
      tech: ['HTML', 'CSS', 'JavaScript', 'Node.js', 'Express', 'MongoDB'],
      highlights: [
        'Built and deployed ArcMarket (full-stack e-commerce) as internship work; later expanded it with Employee/Admin panels, OAuth 2.0, 2FA OTP, and Razorpay ledger.',
        'Developed responsive, cross-browser UI components from design mockups.'
      ]
    },
    {
      id: 'exp-prodigy',
      role: 'Web Development Intern',
      organization: 'Prodigy Info Tech',
      period: 'May 2025 – Jun 2025',
      location: 'Remote',
      type: 'Internship',
      certificateUrl:
        'https://drive.google.com/file/d/1bJhhiGKA6Q75FvhSoxSnvgDhM8I9Kiir/view?usp=sharing',
      tech: ['HTML', 'CSS', 'JavaScript', 'Node.js', 'WebSocket'],
      highlights: [
        'Built the initial KRCC Chat real-time messaging app as internship work; subsequently evolved it into a full encrypted chat, social, and WebRTC calling platform with CI and automated tests.',
        'Completed foundational web tasks including secure authentication (TrackCode 1), employee CRUD system (TrackCode 2), and e-commerce storefront (TrackCode 3).'
      ]
    },
    {
      id: 'exp-internshala',
      role: 'Web Development Training',
      organization: 'Internshala Trainings',
      period: 'Jun 2024 – Aug 2024',
      location: 'Online Certified Training',
      type: 'Training',
      certificateUrl:
        'https://drive.google.com/file/d/1RVax-C-kdXSbJSOJ-qcAxOBqaqJRzu_f/view?usp=sharing',
      tech: ['HTML', 'CSS', 'Bootstrap', 'PHP', 'JavaScript', 'React.js'],
      highlights: [
        'Completed intensive full-stack curriculum; graduated with a score of 88% in the comprehensive final assessment.'
      ]
    }
  ],
  education: [
    {
      id: 'edu-rtc',
      institution: 'RTC Institute of Technology, Ormanjhi',
      degree: 'Bachelor of Technology in Computer Science and Engineering – 7th Semester',
      period: 'Sep 2023 – June 2027',
      location: 'Ranchi, Jharkhand, India',
      coursework: [
        'Data Structures & Algorithms',
        'Object-Oriented Programming (OOP)',
        'Operating Systems',
        'DBMS',
        'Cloud Computing',
        'Software Engineering'
      ]
    }
  ],
  competitiveProgramming: {
    platform: 'Naukri Code360 (Coding Ninjas)',
    handle: 'shivamkumar',
    profileUrl: 'https://www.naukri.com/code360/profile/shivamkum',
    year: '2025',
    problemsSolved: '142+',
    complexityNote: 'Spanning Easy, Medium, and Hard complexities',
    specialistBadgesCount: 7,
    specialistBadges: [
      'Arrays',
      'Binary Search',
      'Hash Table',
      'Two Pointer',
      'Link List',
      '2D Matrices',
      'Sorting'
    ],
    achieverBadgesCount: 7,
    achieverSummary: 'Earned 7 Achiever Badges across consistent DSA problem-solving milestones on Code360.'
  },
  skills: [
    {
      id: 'sk-lang',
      category: 'Languages',
      items: ['C++', 'Java', 'JavaScript', 'Python', 'C', 'HTML', 'CSS', 'SQL']
    },
    {
      id: 'sk-fw',
      category: 'Frameworks & Real-Time',
      items: ['React.js', 'Node.js', 'Express.js', 'WebSocket (ws)', 'WebRTC', 'Web Crypto API', 'Bootstrap']
    },
    {
      id: 'sk-db',
      category: 'Databases, Cloud & Payments',
      items: ['MongoDB Atlas', 'Mongoose', 'MySQL', 'Cloudflare R2 / S3', 'Firebase Firestore', 'Razorpay']
    },
    {
      id: 'sk-data',
      category: 'Data Analysis',
      items: ['Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'SciPy', 'Jupyter Notebook']
    },
    {
      id: 'sk-tools',
      category: 'Tools, Testing & CI/CD',
      items: ['Git', 'GitHub', 'GitHub Actions', 'Render', 'node:test', 'ESLint', 'Postman', 'VS Code']
    },
    {
      id: 'sk-core',
      category: 'Core Concepts',
      items: ['Data Structures & Algorithms (DSA)', 'OOP', 'Operating Systems', 'DBMS', 'RBAC & 2FA Security']
    }
  ],
  messages: []
};
