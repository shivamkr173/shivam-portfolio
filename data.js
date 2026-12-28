/**
 * Canonical default portfolio data extracted verbatim from
 * Shivam_Kumar__Software_Engineer_2026_.pdf (including every PDF hyperlink),
 * updated with Shivam Kumar's real studio portrait and project screenshots.
 */

window.PORTFOLIO_STORAGE_KEY = 'shivam_portfolio_cms_v3';

window.DEFAULT_PORTFOLIO_DATA = {
  settings: {
    theme: 'dark', // 'dark' | 'light'
    accent: 'copper', // 'copper' | 'sage' | 'cobalt' | 'crimson'
    cursorEffects: true,
    adminLockEnabled: true,
    // Salted PBKDF2-SHA256 credential hashes (no plaintext username or password stored)
    adminAuth: {
      usernameHash: 'cca460cce5f0eddf690a48da6b207fce66dbb0535c4ad333a2115a7dbf1023b0',
      salt: 'd496b96a2146515eb504fb7d697f1520',
      iterations: 100000,
      passwordHash: '9ea5ce018b9888ba0aa6db7fdf0d2b0fe4d5d2b4bad4671628dcc6f46c56b1b0'
    },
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
    roleSuffix: 'reliable full-stack web apps.',
    shortRole: 'Final-Year B.Tech CSE Student · Full-Stack Developer',
    location: 'Ranchi, Jharkhand, India',
    availabilityLabel: 'Open to Software Developer Roles — 2027',
    phone: '+91-9142979861',
    phoneHref: 'tel:+919142979861',
    email: 'sk9934155716@gmail.com',
    emailHref: 'mailto:sk9934155716@gmail.com',
    summary:
      'Final-year B.Tech CSE student with hands-on experience building and deploying web applications using JavaScript, React.js, Node.js and MongoDB. Solved 142+ DSA problems; seeking a Software Developer role.',
    heroImage: './assets/shivam_portrait.jpeg',
    heroImageMode: 'portrait', // 'portrait' | 'landscape'
    heroCaption: 'Shivam Kumar · B.Tech CSE (7th Sem)',
    socials: {
      linkedin:
        'https://www.linkedin.com/in/shivam-kumar-8b2994220?utm_source=share_via&utm_content=profile&utm_medium=member_android',
      github: 'https://github.com/shivamkr173',
      code360: 'https://www.naukri.com/code360/profile/shivamkum'
    },
    stats: [
      { value: '142+', label: 'DSA Problems Solved' },
      { value: '14', label: 'Code360 Badges' },
      { value: '88%', label: 'Internshala Score' },
      { value: '3', label: 'Verified Certificates' }
    ]
  },
  projects: [
    {
      id: 'proj-arcmarket',
      title: 'ArcMarket',
      subtitle: 'Full-Stack E-Commerce Platform',
      year: '2026',
      category: 'Full-Stack',
      featured: true,
      image: './assets/arc_dashboard.png',
      gallery: [
        {
          src: './assets/arc_dashboard.png',
          caption: 'Account Dashboard — Orders, Total Spent, Wishlist & 625 Arc Points',
          fit: 'cover'
        },
        {
          src: './assets/arc_login.png',
          caption: 'Authentication Screen — Email, Google & GitHub OAuth Sign-In',
          fit: 'cover'
        },
        {
          src: './assets/arc_sessions.png',
          caption: 'Security Panel — Active Session Tracking & Login Activity Log',
          fit: 'cover'
        },
        {
          src: './assets/arc_checkout.png',
          caption: 'Checkout Flow — Bag Summary & Saved Delivery Address Selection',
          fit: 'cover'
        }
      ],
      summary:
        'A full-stack e-commerce platform deployed on Render with MongoDB Atlas, complete with active session tracking, wishlist, order management, and Arc Points rewards.',
      tech: ['Node.js', 'Express', 'MongoDB'],
      github: 'https://github.com/shivamkr173/arcmarket.git',
      demo: 'https://arcmarket.onrender.com/',
      highlights: [
        'Built and deployed a full-stack e-commerce application on Render using Node.js, Express and MongoDB Atlas.',
        'Implemented authentication and session management, including active session tracking.',
        'Developed wishlist, order management and Arc Points rewards features.'
      ]
    },
    {
      id: 'proj-krcc-chat',
      title: 'KRCC Chat',
      subtitle: 'Real-Time Chat & Calling App',
      year: '2025',
      category: 'Real-Time',
      featured: true,
      image: './assets/krcc_chat_room.png',
      gallery: [
        {
          src: './assets/krcc_chat_room.png',
          caption: 'Live WebSocket Room — Real-time Messaging & Online Presence',
          fit: 'cover'
        },
        {
          src: './assets/krcc_lobby.png',
          caption: 'Room Lobby — Zero-Signup Instant Join (#general, #dev-talk, #design)',
          fit: 'contain'
        },
        {
          src: './assets/krcc_video_call.png',
          caption: 'WebRTC Voice & Video Call — Live Timer, PiP Preview & Controls',
          fit: 'cover'
        },
        {
          src: './assets/krcc_mobile.png',
          caption: 'Responsive Mobile Layout — Verified down to 320px Viewport',
          fit: 'contain'
        }
      ],
      summary:
        'Real-time messaging, direct messages, friends system, and WebRTC voice/video calling powered by a React frontend and Node.js WebSocket backend on Vercel & Render.',
      tech: ['React', 'Node.js', 'WebSocket', 'WebRTC'],
      github: 'https://github.com/shivamkr173/Real-Time-Chat',
      demo: 'https://prodigy-track-code-4-nzxf.vercel.app/',
      highlights: [
        'Built a real-time chat app with a React frontend and a Node.js WebSocket backend, deployed on Vercel and Render.',
        'Implemented voice and video calls using WebRTC, along with direct messages and a friends system.'
      ]
    },
    {
      id: 'proj-auth-system',
      title: 'Secure User Authentication System',
      subtitle: 'Backend Authentication Framework',
      year: '2025',
      category: 'Backend',
      featured: false,
      image: './assets/project_session_guard.jpg',
      gallery: [
        {
          src: './assets/project_session_guard.jpg',
          caption: 'Layered Backend Authentication, Session State & Route Guards',
          fit: 'cover'
        }
      ],
      summary:
        'Security-first backend authentication framework featuring session-based state management, route guards, and strict input sanitization to prevent unauthorized access.',
      tech: ['JavaScript', 'Node.js'],
      github: 'https://github.com/shivamkr173/PRODIGY_TrackCode_1.git',
      demo: '',
      highlights: [
        'Built a backend authentication framework implementing session-based state management, route guards, and input sanitization to prevent unauthorized access.'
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
        'https://docs.google.com/document/d/14tadoSmvLefvBJjGj2EkGMdkpeDptp5OJz9y6Ill3lU/edit?usp=sharing',
      tech: ['HTML', 'CSS', 'JavaScript', 'Node.js', 'Express', 'MongoDB'],
      highlights: [
        'Built and deployed ArcMarket (e-commerce) as internship work.',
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
      tech: ['HTML', 'CSS', 'JavaScript'],
      highlights: [
        'Built and deployed KRCC Chat (real-time chat) as internship work.',
        'Implemented efficient DOM manipulation techniques to build functional, interactive UI features for internal landing pages.'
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
      category: 'Frameworks & Libraries',
      items: ['React.js', 'Node.js', 'Bootstrap', 'Express.js', 'WebSocket']
    },
    {
      id: 'sk-db',
      category: 'Databases & Cloud',
      items: ['MongoDB', 'MySQL']
    },
    {
      id: 'sk-tools',
      category: 'Tools & Platforms',
      items: ['Git', 'GitHub', 'VS Code', 'Postman']
    },
    {
      id: 'sk-core',
      category: 'Core Concepts',
      items: ['Data Structures & Algorithms (DSA)', 'OOP', 'Operating Systems', 'DBMS']
    }
  ],
  messages: [
    {
      id: 'msg-welcome',
      name: 'Portfolio System',
      email: 'sk9934155716@gmail.com',
      subject: 'Welcome to your Side Admin Panel',
      body: 'Every message submitted via the Contact form appears here in real time. You can edit any project, certificate link, skill, or profile detail side-by-side and export your updated data anytime.',
      createdAt: '2026-12-28T05:30:00.000Z',
      read: false
    }
  ]
};
