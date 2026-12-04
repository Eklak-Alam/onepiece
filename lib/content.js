// ─────────────────────────────────────────────────────────────
//  All portfolio copy lives here. Edit this file to make it yours.
//  Anything marked TODO is a placeholder or a draft for you to check.
// ─────────────────────────────────────────────────────────────

export const profile = {
  firstName: "Eklak",
  lastName: "Alam",
  role: "System Architect & Full-Stack Engineer",
  disciplines: ["Full Stack", "DevOps", "Cloud"],
  location: "India",
  intro:
    "End-to-end digital solutions — from pixel-perfect interfaces to scalable cloud infrastructure and CI/CD pipelines. Everything engineered in one place.",
  email: "hello@example.com", // TODO: your public email
  resume: "/resume.pdf", // TODO: add resume.pdf to /public
  meeting: "#", // TODO: your Calendly / Cal.com link for "Book a Meeting"
  available: true,
  socials: [
    { label: "LinkedIn", href: "https://linkedin.com/" }, // TODO
    { label: "GitHub", href: "https://github.com/" }, // TODO
    { label: "X (Twitter)", href: "https://x.com/" }, // TODO
  ],
};

// Brands you've built for or with (shown as wordmarks in the hero)
export const collaborations = [
  "Gaprio",
  "GogalEdu",
  "Adichr",
  "WeCare Diagnostics",
  "StackConnect",
  "Shanaya Training",
  "Greggantic",
  "Balaji Shikshan",
  "Diffusion Solar",
];

// Character art (transparent PNGs generated from your /public images)
export const crew = {
  luffy: "/crew/luffy.png",
  zoro: "/crew/zoro-swords.png",
  zoroChibi: "/crew/zoro-chibi.png",
  nami: "/crew/nami.png",
  sanji: "/crew/sanji.png",
  robin: "/crew/robin.png",
  chopper: "/crew/chopper.png",
  brook: "/crew/brook.png",
  franky: "/crew/franky.png",
  // newer art
  luffyCool: "/crew/luffy-cool.png",
  luffyPunch: "/crew/luffy-punch.png",
  luffyPeek: "/crew/luffy-peek.png",
  strawHat: "/crew/straw-hat.png",
  ship: "/crew/ship.png",
  zoroBust: "/crew/zoro-bust.png",
  namiSide: "/crew/nami-side.png",
  namiFace: "/crew/nami-face.png",
  usopp: "/crew/usopp.png",
  sanjiKick: "/crew/sanji-kick.png",
  sanjiPose: "/crew/sanji-pose.png",
  chopperBig: "/crew/chopper-big.png",
  robinFull: "/crew/robin-full.png",
  frankyPose: "/crew/franky-pose.png",
  brookFull: "/crew/brook-full.png",
};

export const crewNames = {
  [crew.luffy]: "Luffy",
  [crew.zoro]: "Zoro",
  [crew.zoroChibi]: "Zoro",
  [crew.nami]: "Nami",
  [crew.sanji]: "Sanji",
  [crew.robin]: "Robin",
  [crew.chopper]: "Chopper",
  [crew.brook]: "Brook",
  [crew.franky]: "Franky",
  [crew.luffyCool]: "Luffy",
  [crew.luffyPunch]: "Luffy",
  [crew.luffyPeek]: "Luffy",
  [crew.zoroBust]: "Zoro",
  [crew.namiSide]: "Nami",
  [crew.namiFace]: "Nami",
  [crew.usopp]: "Usopp",
  [crew.sanjiKick]: "Sanji",
  [crew.sanjiPose]: "Sanji",
  [crew.chopperBig]: "Chopper",
  [crew.robinFull]: "Robin",
  [crew.frankyPose]: "Franky",
  [crew.brookFull]: "Brook",
};

// Home page sections (used by the dock + scrollbar)
export const sections = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "skills", label: "Stack" },
  { id: "work", label: "Work" },
  { id: "arcade", label: "Arcade" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
];

export const philosophy = {
  eyebrow: "Engineering Philosophy",
  title: ["I don't just write code.", "I architect scalable ecosystems."],
  body: "From the database schema to the final pixel on the screen, every decision is made with scale, performance, and user experience in mind.",
  principles: [
    { title: "Scale by default", body: "Architected for the 10× day, not just launch day." },
    { title: "Performance is UX", body: "Fast is a feature users feel before they see." },
    { title: "Ship continuously", body: "Automated pipelines so ideas reach users in hours." },
  ],
};

export const services = [
  {
    n: "01",
    layer: "The Interface",
    mate: crew.namiSide,
    role: "Navigator — charts every screen so users never get lost.",
    title: "Frontend Engineering",
    body: "Pixel-perfect, highly kinetic interfaces. Treating the DOM like a canvas to ensure every interaction feels instant and premium.",
    stack: ["React", "Next.js", "Tailwind CSS", "GSAP"],
  },
  {
    n: "02",
    layer: "The Engine",
    mate: crew.frankyPose,
    role: "Shipwright — builds the engine room that never stalls.",
    title: "System Architecture",
    body: "Resilient, high-throughput microservices. Building secure backend environments that scale without creating bottlenecks.",
    stack: ["Node.js", "Java", "Spring Boot", "PostgreSQL"],
  },
  {
    n: "03",
    layer: "The Infrastructure",
    mate: crew.zoroBust,
    role: "Swordsman — stands guard so the ship never goes down.",
    title: "DevOps & Cloud",
    body: "Automated pipelines and robust cloud architecture. Ensuring code ships rapidly and the ecosystem never goes offline.",
    stack: ["AWS", "Docker", "Kubernetes", "CI/CD"],
  },
  {
    n: "04",
    layer: "The Intelligence",
    mate: crew.robinFull,
    role: "Archaeologist — reads everything and remembers it all.",
    title: "AI & LLM Integration",
    body: "Intelligent agents and RAG architectures embedded directly into the product ecosystem, giving applications a real brain.",
    stack: ["Python", "FastAPI", "LangChain", "Vector DBs"],
  },
];

// The stack as a living system diagram: each node is a layer of a real product.
export const stack = {
  client: { label: "Client", note: "What users touch", tools: ["React", "Next.js", "TypeScript", "Tailwind", "GSAP"] },
  api: { label: "Services", note: "Business logic & APIs", tools: ["Node.js", "Java", "Spring Boot", "FastAPI", "Python"] },
  data: { label: "Data", note: "Where truth lives", tools: ["PostgreSQL", "MongoDB", "Redis", "Vector DBs"] },
  ai: { label: "Intelligence", note: "Agents & retrieval", tools: ["LangChain", "RAG", "OpenAI", "Embeddings"] },
  cloud: { label: "Cloud & DevOps", note: "Runs it all", tools: ["AWS", "Docker", "K8s", "CI/CD", "Nginx"] },
};

// The stack as islands on a sea chart. level: 1–5 (TODO: adjust to your honest self-rating)
// x/y are positions on the 1200×700 chart.
export const islands = [
  {
    id: "frontend",
    name: "Frontend Isle",
    note: "Where users land. Interfaces that feel instant.",
    x: 170, y: 470, rx: 120, ry: 62,
    tools: [["React", 5], ["Next.js", 5], ["TypeScript", 4], ["Tailwind CSS", 5], ["GSAP", 4]],
  },
  {
    id: "backend",
    name: "Backend Bay",
    note: "The engine room — APIs and services that never stall.",
    x: 440, y: 210, rx: 128, ry: 58,
    tools: [["Node.js", 5], ["Java", 4], ["Spring Boot", 4], ["FastAPI", 4], ["Python", 4]],
  },
  {
    id: "data",
    name: "Data Reef",
    note: "Where the truth is kept, safe and fast.",
    x: 690, y: 500, rx: 110, ry: 56,
    tools: [["PostgreSQL", 4], ["MongoDB", 4], ["Redis", 3], ["Vector DBs", 3]],
  },
  {
    id: "ai",
    name: "AI Atoll",
    note: "Agents and retrieval — giving apps a brain.",
    x: 920, y: 220, rx: 112, ry: 54,
    tools: [["LangChain", 4], ["RAG pipelines", 4], ["OpenAI APIs", 4], ["Embeddings", 3]],
  },
  {
    id: "cloud",
    name: "Cloud Summit",
    note: "The highest peak. Everything ships from here.",
    x: 1060, y: 520, rx: 100, ry: 66,
    tools: [["AWS", 4], ["Docker", 5], ["Kubernetes", 3], ["CI/CD", 4], ["Nginx", 3]],
  },
];

export const marquee = ["React", "Node.js", "Python", "Next.js", "Spring Boot", "AWS", "Docker", "LangChain", "K8S", "FastAPI", "TypeScript", "Tailwind"];

// TODO: adjust years and wording to your real story
export const journey = [
  { year: "2019", art: crew.chopperBig, title: "Hello, localhost", body: "First lines of HTML and CSS. A blank page became a habit.", place: "Curiosity", learned: ["HTML", "CSS", "JavaScript"] },
  { year: "2021", art: crew.usopp, title: "Going full stack", body: "React on the front, Node on the back — shipping complete apps end to end.", place: "Craft", learned: ["React", "Node.js", "MongoDB"] },
  { year: "2022", art: crew.namiFace, title: "Real clients, real stakes", body: "Built platforms for education, healthcare and training businesses across India.", place: "Clients", learned: ["Next.js", "PostgreSQL", "UX"] },
  { year: "2023", art: crew.frankyPose, title: "Systems over screens", body: "Microservices with Spring Boot, queues, caching — designing for scale first.", place: "Architecture", learned: ["Java", "Spring Boot", "Redis"] },
  { year: "2024", art: crew.sanjiPose, title: "Deploying to the world", body: "Docker, Kubernetes and AWS pipelines — code that ships itself and stays online.", place: "Cloud", learned: ["AWS", "Docker", "K8s", "CI/CD"] },
  { year: "Now", art: crew.luffyCool, title: "Giving apps a brain", body: "Agents and RAG pipelines inside products — like Gaprio, an AI operating system for teams.", place: "Intelligence", learned: ["LangChain", "FastAPI", "Vector DBs"] },
];

// TODO: the stories below are drafts written from the project titles — replace with the real details.
export const projects = [
  {
    slug: "gaprio",
    title: "Gaprio",
    category: "SaaS / AI Automation",
    tagline: "Enterprise AI Operating System",
    summary: "An AI operating system that connects a company's tools and lets agents run the busywork.",
    role: "Architecture & Full-Stack",
    stack: ["Next.js", "Node.js", "FastAPI", "LangChain", "PostgreSQL", "AWS"],
    color: "#5b4cf0",
    links: { live: "#", source: "#" }, // TODO
    story: {
      challenge: "Teams juggle a dozen tools and repeat the same work across them. Off-the-shelf AI chat couldn't act inside their systems or respect their permissions.",
      idea: "Build an operating layer: connectors to each tool, a shared knowledge base, and agents that plan, act and ask for approval — all multi-tenant and secure.",
      process: [
        { title: "Architecture", body: "Event-driven services, tenant isolation and a permission model designed first." },
        { title: "Intelligence", body: "RAG over company knowledge with LangChain and a vector store." },
        { title: "Interface", body: "A fast Next.js workspace where every agent action is visible and reversible." },
        { title: "Infrastructure", body: "Containerised services on AWS with CI/CD and observability." },
      ],
      features: ["Tool connectors", "Agent workflows with approvals", "Company knowledge search", "Multi-tenant security"],
      highlights: ["Multi-tenant by design", "Human-in-the-loop agents", "Deployed with CI/CD"],
      learning: "AI is only useful when it is trusted — visibility and approvals mattered as much as the model.",
    },
  },
  {
    slug: "greggantic",
    title: "Greggantic",
    category: "EdTech / Dictation",
    tagline: "Shorthand Mastery Platform",
    summary: "A practice platform for shorthand learners with timed dictation and instant accuracy checks.",
    role: "Full-Stack Engineering",
    stack: ["React", "Node.js", "MongoDB", "Web Audio", "AWS"],
    color: "#1b1b1a",
    links: { live: "#", source: "#" }, // TODO
    story: {
      challenge: "Shorthand students practised with scattered audio files and checked their transcripts by hand — slow, inconsistent and hard to track.",
      idea: "One platform for graded dictation: audio at controlled speeds, typed transcription, and automatic comparison that highlights every mistake.",
      process: [
        { title: "Research", body: "Sat with teachers to understand speed levels and marking rules." },
        { title: "Engine", body: "A text-diff engine tuned for shorthand transcription accuracy." },
        { title: "Audio", body: "Smooth playback with speed control and progress tracking." },
        { title: "Launch", body: "Scaled media delivery and dashboards for teachers." },
      ],
      features: ["Speed-graded dictation", "Automatic accuracy scoring", "Mistake highlighting", "Progress dashboards"],
      highlights: ["Automated marking", "Speed-based practice", "Teacher dashboards"],
      learning: "Feedback loops are the product — the faster learners see mistakes, the faster they improve.",
    },
  },
  {
    slug: "gogaledu",
    title: "GogalEdu",
    category: "EdTech / Video Streaming",
    tagline: "Secure LMS Platform",
    summary: "A learning management system with protected video streaming, courses and student progress.",
    role: "Full-Stack & DevOps",
    stack: ["Next.js", "Node.js", "PostgreSQL", "HLS", "Docker", "AWS"],
    color: "#5b4cf0",
    links: { live: "#", source: "#" }, // TODO
    story: {
      challenge: "Course videos were being downloaded and shared freely, and the old site struggled when many students watched at once.",
      idea: "A secure streaming pipeline with signed, expiring URLs and adaptive video — wrapped in an LMS students actually enjoy using.",
      process: [
        { title: "Pipeline", body: "Transcoding to adaptive HLS with signed URLs and expiry." },
        { title: "Platform", body: "Courses, enrolments, quizzes and progress in one system." },
        { title: "Security", body: "Device limits, watermarking and access rules." },
        { title: "Scale", body: "Containerised services behind a CDN for peak hours." },
      ],
      features: ["Protected video streaming", "Adaptive quality", "Course & quiz builder", "Student progress"],
      highlights: ["Signed, expiring streams", "CDN-backed delivery", "Containerised deploys"],
      learning: "Security works best when it's invisible to honest users.",
    },
  },
  {
    slug: "balaji-training-portal",
    title: "Balaji Training Portal",
    category: "GovTech / Management",
    tagline: "Government Certified Vocational Training System",
    summary: "A management system for a government-certified training institute — admissions to certificates.",
    role: "System Design & Full-Stack",
    stack: ["Java", "Spring Boot", "PostgreSQL", "React", "Docker"],
    color: "#1b1b1a",
    links: { live: "#", source: "#" }, // TODO
    story: {
      challenge: "Admissions, attendance, assessments and certificates lived in registers and spreadsheets, making audits slow and error-prone.",
      idea: "One auditable system for the full training lifecycle, with role-based access for staff, trainers and administrators.",
      process: [
        { title: "Domain", body: "Mapped every step from enrolment to certification." },
        { title: "Backend", body: "Spring Boot services with strict validation and audit logs." },
        { title: "Interface", body: "Simple React screens built for non-technical staff." },
        { title: "Rollout", body: "Dockerised deployment, data migration and training." },
      ],
      features: ["Admissions & batches", "Attendance & assessments", "Certificate generation", "Audit-ready reports"],
      highlights: ["Role-based access", "Full audit trail", "Paperless workflow"],
      learning: "For government systems, clarity and traceability beat clever features.",
    },
  },
];

export const games = [
  {
    slug: "island-dash",
    title: "Island Dash",
    genre: "Endless Runner",
    blurb: "Pick your hero, sprint across the beach and leap over barrels and crabs.",
    controls: "Space / ↑ / Tap to jump · double jump allowed",
    image: crew.luffy,
    difficulty: "Medium",
  },
  {
    slug: "treasure-catch",
    title: "Treasure Catch",
    genre: "Arcade",
    blurb: "Gold rains from the sky! Catch coins and gems, dodge the bombs.",
    controls: "Mouse / Touch / ← → to move",
    image: crew.nami,
    difficulty: "Easy",
  },
  {
    slug: "cannon-breaker",
    title: "Cannon Breaker",
    genre: "Brick Breaker",
    blurb: "Bounce the cannonball, smash crates and grab power-ups across levels.",
    controls: "Mouse / Touch / ← → · Space to launch",
    image: crew.brook,
    difficulty: "Medium",
  },
  {
    slug: "sea-serpent",
    title: "Sea Serpent",
    genre: "Snake",
    blurb: "Guide the serpent through the sea, eat fish and grow without biting your tail.",
    controls: "Arrows / WASD / Swipe",
    image: crew.zoroChibi,
    difficulty: "Medium",
  },
  {
    slug: "crew-memory",
    title: "Crew Memory",
    genre: "Memory Match",
    blurb: "Flip the cards and match the whole crew in as few moves as possible.",
    controls: "Click / Tap cards",
    image: crew.chopper,
    difficulty: "Easy",
  },
  {
    slug: "captains-xo",
    title: "Captain's X & O",
    genre: "Strategy",
    blurb: "Outsmart the captain AI at tic-tac-toe. Can you beat it on Hard?",
    controls: "Click / Tap a cell",
    image: crew.sanji,
    difficulty: "Easy → Hard",
  },
];
