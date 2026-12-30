// Edit the words here; layout/behavior lives in the components.

export const PROFILE = {
  name: 'Krupa Shah',
  role: 'Full-Stack & AI Developer',
  tagline: "I build backends that stay correct under pressure and AI that knows when it's unsure.",
};

export const ABOUT = {
  text: [
    "I'm a third-year Computer Engineering student at Dwarkadas J. Sanghvi College of Engineering in Mumbai, with Honors in Data Science. Right now I'm a Technical Intern at Tech Mahindra.",
    "My work runs from order-matching engines and dealership websites to robot perception and memory for conversational agents. I also mentor 58 students in full-stack development at DJS Unicode, my college's web development club.",
  ],
  stats: [
    { value: 9.58, decimals: 2, label: 'CGPA out of 10' },
    { value: 58, label: 'Students mentored' },
    { value: 2, label: 'Hackathon finals' },
    { value: 4, label: 'Articles published' },
  ],
};

export const SKILLS = [
  { group: 'Languages', items: ['Java', 'JavaScript', 'TypeScript', 'Python', 'SQL', 'C++', 'C'] },
  { group: 'Backend & APIs', items: ['Node.js', 'Express.js', 'Fastify', 'FastAPI', 'REST APIs', 'WebSockets', 'Socket.io', 'Apache Kafka', 'Event-driven architecture', 'JWT auth'] },
  { group: 'Frontend', items: ['React.js', 'Next.js', 'HTML', 'CSS', 'Three.js', 'GSAP', 'Responsive design', 'Streamlit'] },
  { group: 'Databases', items: ['PostgreSQL', 'MongoDB', 'MySQL', 'Redis'] },
  { group: 'AI & ML', items: ['PyTorch', 'TensorFlow', 'Transformers', 'LangChain', 'LangGraph', 'Agentic AI', 'OpenCV', 'Computer vision', 'NLP', 'Federated learning'] },
  { group: 'Robotics', items: ['YOLO', 'RGB-D perception', 'TSDF reconstruction', 'Open3D', 'OpenVLA', 'Gazebo'] },
  { group: 'Tools', items: ['Git', 'GitHub', 'Docker', 'GitHub Actions', 'Postman', 'Figma', 'Technical SEO'] },
  { group: 'CS fundamentals', items: ['Data structures & algorithms', 'OOP', 'DBMS', 'Operating systems', 'Computer networks'] },
];

export const EXPERIENCE = [
  // {
  //   date: 'Dec 2026 – Present',
  //   title: 'Technical Intern',
  //   org: 'Tech Mahindra',
  //   points: [
  //     'Working on agentic AI projects and proofs of concept with Python, LangChain and LangGraph during an 8-week internship.',
  //     'Building project-specific skills through project meetings and shadowing senior engineers.',
  //   ],
  // },
  {
    date: 'Aug 2026 – Nov 2026',
    title: 'Full-Stack Developer',
    org: 'AMPL (Automotive Manufacturers Pvt. Ltd.)',
    points: [
      'Rebuilt the website of a 70+ year-old dealership group with 6 brands across 6 states, implementing 25+ designed screens. Selected through DJS Unicode.',
      'Engineered a Node.js, Express.js and MongoDB backend for enquiries, with a staff interface and lead routing by brand, state and city.',
      'Integrated the frontend and backend with the team, and presented progress to the Trustee.',
    ],
    links: [{ label: 'Company website', href: 'https://automotiveml.com/' }],
  },
  {
    date: 'Jun 2026 – Jul 2026',
    title: 'AI Intern',
    org: 'VJTI, Mumbai',
    points: [
      'Built a robotic perception pipeline for occlusion-aware manipulation using Python, YOLOv8, RGB-D, OpenCV and TSDF reconstruction.',
      'Implemented failure prediction and conformal prediction to flag uncertain grasps before the robot acts.',
    ],
    links: [
      { label: 'GitHub', href: 'https://github.com/DF-Vision/DF-Vision' },
      { label: 'Completion letter', href: 'https://drive.google.com/file/d/18OYzNjvZZlHMvjnm244Wtx8ddNMiaRm7/view?usp=sharing' },
    ],
  },
  {
    date: 'Jun 2026 – Present',
    title: 'Full-Stack Mentor',
    org: 'DJS Unicode, technical web development club',
    points: [
      'Mentoring 58 students in React, Node.js, Express.js, MongoDB, Git and full-stack workflows through technical sessions and project guidance.',
    ],
  },
];

export const EDUCATION = [
  {
    date: 'Aug 2024 – Jun 2028',
    title: 'B.Tech in Computer Engineering, Honors in Data Science',
    org: "SVKM's Dwarkadas J. Sanghvi College of Engineering, Mumbai",
    points: ['CGPA: 9.58/10'],
  },
  {
    date: 'Jun 2022 – May 2024',
    title: 'HSC (Class XII)',
    org: 'Pioneer College of Arts, Commerce and Science',
    points: ['HSC: 82.63%. MHT-CET: 98.63 percentile.'],
  },
];

// `featured` projects get a full-width story; the rest are flip cards.
export const PROJECTS = [
  {
    featured: true,
    name: 'MatchLedger',
    image: '/projects/matchledger.webp',
    kind: 'Event-sourced order matching and settlement engine',
    date: 'Sep 2026 – Oct 2026',
    metrics: [['1.67M', 'matches per second'], ['574', 'passing tests'], ['0', 'overspend in the final design']],
    points: [
      'Deterministic, replayable price-time-priority matching engine (GTC/IOC), validated against a reference matcher and 48 property tests. It handles 6.4M cancels per second.',
      'A reservation model and double-entry ledger that fixed an overspend bug in the naive version.',
      'Postgres event sourcing with crash recovery, a circuit breaker, 7-type reconciliation, a 48-operation API and a React UI.',
    ],
    tags: ['TypeScript', 'Node.js', 'Fastify', 'Kafka', 'PostgreSQL', 'Redis', 'React', 'Docker', 'GitHub Actions'],
    links: [
      { label: 'Live demo', href: 'https://matchledger-h1vb.vercel.app/' },
      { label: 'GitHub', href: 'https://github.com/krupa-shah23/MatchLedger' },
    ],
  },
  {
    featured: true,
    name: 'AAMCF',
    kind: 'Learned memory gate for long-term conversational agents',
    date: 'Jul 2026 – Present',
    metrics: [['0.852', 'macro-AUC, against a 0.829 baseline'], ['30', 'cross-validated runs']],
    points: [
      'A DistilBERT gate that decides which conversation turns are worth storing in an agent’s memory.',
      'Leakage-safe data pipeline with 512-token windows and a dedup guard, evaluated on LoCoMo and LongMemEval_S.',
      'Beat the LRE baseline on LoCoMo with gold labels (0.852 vs 0.829) and proxy labels (0.794 vs 0.769). On par on LongMemEval_S.',
    ],
    tags: ['Python', 'PyTorch', 'Transformers', 'pandas', 'scikit-learn'],
    links: [{ label: 'GitHub', href: 'https://github.com/krupa-shah23/synapse-rp-aamcf-memory' }],
  },
  {
    name: 'EduSign',
    image: '/projects/edusign.webp',
    kind: 'Two-way sign language translation',
    desc: 'A pose-only Transformer that recognises signs from MediaPipe landmarks instead of raw video, trained across ASLLRP and WLASL with a merged 2,222-token vocabulary.',
    tags: ['PyTorch', 'Transformers', 'MediaPipe', 'OpenCV', 'CTC'],
    links: [{ label: 'GitHub', href: 'https://github.com/Manasi-coding/asl_recognition' }],
  },
  {
    name: 'Culture Stack',
    image: '/projects/culture-stack.webp',
    kind: 'AI-powered team culture platform',
    desc: 'A psychological safety platform with multi-persona feedback, harsh-language detection, an AI podcast hub and real-time messaging.',
    tags: ['React', 'Node.js', 'MongoDB', 'Socket.io', 'Gemini API', 'AssemblyAI', 'HeyGen'],
    links: [{ label: 'GitHub', href: 'https://github.com/krupa-shah23/Culture_Stack' }],
  },
  {
    name: 'AIC-NMIMS',
    kind: 'Incubation centre web platform',
    desc: 'A full-stack platform for the SVKM NMIMS incubation centre, with authentication, admin dashboards, a CMS and MongoDB-backed REST APIs.',
    tags: ['React', 'Node.js', 'Express.js', 'MongoDB'],
  },
  {
    name: 'On-Campus',
    kind: 'Committee and student event management',
    desc: 'Led the frontend and its integration in a 5-member team: committee profiles, event history, and an interview module that tracks each applicant’s status.',
    tags: ['React.js', 'Node.js', 'MongoDB', 'JWT'],
    image: '/projects/on-campus.webp',
    links: [{ label: 'Live demo', href: 'https://on-campus-lac.vercel.app' }],
  },
];

export const ACHIEVEMENTS = [
  { title: 'Top 3 finalist, Enigma Hackathon', desc: 'Environment domain. SIES College of Engineering, Panvel, Sep 2026.' },
  { title: 'Top 5 finalist, Dhrishti Hackathon', desc: 'By Dex IT Global, Aug 2026.' },
];

// Card art lives in public/cards. Add `href` to show a "View certificate" link.
export const CERTIFICATES = [
  {
    title: 'Introduction to Large Language Models',
    desc: 'NPTEL, IIT Madras. Elite certification in a course of 5,064 candidates, Jan – Apr 2026.',
    image: '/cards/cert-llm.webp',
    foil: 'cosmos',
    href: 'https://drive.google.com/file/d/19VSMKAlHl78TuBFyljw1blKwb4RWNRzr/view?usp=sharing',
  },
  {
    title: 'Full-Stack Web Development Internship Program',
    desc: 'Edureka. Best Performer and Edureka Super Intern, Jun – Oct 2025.',
    image: '/cards/cert-fullstack.webp',
    foil: 'shards',
    href: 'https://drive.google.com/drive/folders/1Kx8IyhM5pmiDJbM21sR8Boc8UMOpxreF',
  },
  {
    title: 'Mastering Neural Networks and Model Regularization',
    desc: 'Johns Hopkins University on Coursera, Sep 2026.',
    image: '/cards/cert-neural.webp',
    foil: 'swirl',
    href: 'https://drive.google.com/file/d/1vn4rTHhDLnPLbUUXHR9Rh6beQ3t1WylK/view?usp=sharing',
  },
];

export const ARTICLES = [
  {
    title: 'Inside the Basket: How Data Learns Associations',
    short: 'Associations',
    diagram: 'associations',
    desc: 'Association rule mining, explained with real-world applications.',
    href: 'https://medium.com/@krupaashah2006/inside-the-basket-how-data-learns-associations-c26928e209b7',
  },
  {
    title: 'From Transactions to Trends: The Apriori Algorithm',
    short: 'Apriori',
    diagram: 'apriori',
    desc: 'How Apriori works, with a Python implementation.',
    href: 'https://medium.com/@krupaashah2006/from-transactions-to-trends-the-apriori-algorithm-36075a3e6488',
  },
  {
    title: 'Mining Smarter: Understanding the ECLAT Algorithm',
    short: 'ECLAT',
    diagram: 'eclat',
    desc: 'Finding frequent itemsets with vertical tidsets.',
    href: 'https://medium.com/@krupaashah2006/mining-smarter-understanding-the-eclat-algorithm-338166d37c74',
  },
  {
    title: 'Optimizing Pattern Discovery: The FP-Growth Approach',
    short: 'FP-Growth',
    diagram: 'fpgrowth',
    desc: 'Scalable pattern mining with FP-trees.',
    href: 'https://medium.com/@krupaashah2006/optimizing-pattern-discovery-the-fp-growth-approach-92396964dc33',
  },
];

export const CONTACT = {
  email: 'krupashahwork@gmail.com',
  // To update it, replace the PDF of this name in the public folder.
  resume: '/Krupa_Shah_Resume.pdf',
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/krupa-shah-885a75279/' },
    { label: 'GitHub', href: 'https://github.com/krupa-shah23' },
    { label: 'Kaggle', href: 'https://www.kaggle.com/krupashah2307' },
    { label: 'Medium', href: 'https://medium.com/@krupaashah2006' },
  ],
};
