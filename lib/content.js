// Everything the site says lives here. Edit this file to change the words.

export const me = {
  name: "Eklak Alam",
  first: "Eklak",
  last: "Alam",
  // Other ways people write the name, plus the handles used elsewhere
  aka: ["Eklakalam", "Eklak-Alam", "eklak__alam"],
  role: "Full-Stack Developer",
  city: "Patna",
  timeZone: "Asia/Kolkata",
  email: "eklakalam420@gmail.com",
  github: "https://github.com/Eklak-Alam",
  linkedin: "https://www.linkedin.com/in/eklak-alam/",
  x: "https://x.com/eklak__alam",
  photo: "/eklak-alam.jpg",
};

// Change this when you update the site. Search engines read it.
export const updated = "2026-12-26";

export const description =
  "Eklak Alam is a full-stack developer in Patna, India, building web apps with Next.js, Node.js, Spring Boot and AWS. See live projects and get in touch.";

// Little logos that sit inside the intro text
export const introStack = ["Next.js", "Node.js", "Spring Boot", "Docker"];

// Add `live` or `github` links to a project and buttons appear on its page.
export const projects = [
  {
    slug: "gaprio",
    title: "Gaprio",
    type: "Product",
    year: "",
    clip: true,
    line: "An AI that notices what changed at work and tells the right person.",
    story: [
      {
        title: "What it is",
        body: "Gaprio connects to the tools a team already uses, like Slack, Jira, GitHub and Gmail. When something changes in one of them, it works out who needs to know and what they should do next. A person approves before anything happens.",
      },
      {
        title: "Telling the story",
        body: "The idea is new to most people, so the page follows one release question as it moves from Engineering to Legal, on a laptop screen that fills in while you scroll.",
      },
      {
        title: "The living map",
        body: "Further down there is a map of people, decisions and tasks that you can drag around. It shows how everything in a company is linked.",
      },
    ],
    tags: ["Next.js", "React", "Scroll animation", "AI"],
    live: "https://www.gaprio.si/",
    github: "",
  },
  {
    slug: "greggantic",
    title: "Greggantic",
    type: "Product",
    year: "2026",
    clip: true,
    line: "Learn Gregg shorthand online, and practise for steno exams.",
    story: [
      {
        title: "The problem",
        body: "Shorthand students listen to a dictation, type it up and then need every word checked. By hand, that takes longer than the test did.",
      },
      {
        title: "What I built",
        body: "Courses, dictations, a shorthand dictionary and typing tests in one place, with separate dashboards for students and admins. The backend is Express 5. Recordings go through FFmpeg and are stored on Cloudflare R2.",
      },
      {
        title: "How marking works",
        body: "The typed text is compared with the original using edit distance. Students see their speed, their error rate and the exact words they missed as soon as they submit.",
      },
    ],
    tags: ["Next.js", "Node.js", "Express", "FFmpeg", "Cloudflare R2"],
    live: "https://www.greggantic.com/",
    github: "",
  },
  {
    slug: "saran-ventures",
    title: "Saran Ventures",
    type: "Website",
    year: "",
    clip: true,
    line: "A startup community for founders from Saran, Bihar.",
    story: [
      {
        title: "What it is",
        body: "Saran Ventures helps founders from Bihar find mentors, funding and each other. The site is where people meet it for the first time.",
      },
      {
        title: "What's on it",
        body: "The startups they back, the advisors and mentors, chapters in Delhi, Kolkata and Bangalore, past events, and a clear way to join.",
      },
      {
        title: "The look",
        body: "Big, confident headlines with one hand-drawn touch, and real photos of the people behind the startups.",
      },
    ],
    tags: ["Next.js", "React", "Responsive"],
    live: "https://www.saranventures.org/",
    github: "",
  },
  {
    slug: "diffusion-solar",
    title: "Diffusion Solar",
    type: "Website",
    year: "",
    clip: true,
    line: "The website of a solar company that builds plants across India.",
    story: [
      {
        title: "What it is",
        body: "Diffusion Solar designs and installs solar plants, from home rooftops to multi-megawatt factories. Their customers want to see proof before they call.",
      },
      {
        title: "What's on it",
        body: "Services, the brands of panels and inverters they use, finished projects with their size in megawatts, and what partners say. You can switch between industrial, commercial and residential right at the top.",
      },
      {
        title: "Getting the call",
        body: "A quote button stays in the header and WhatsApp stays in the corner, so nobody has to hunt for a way to get in touch.",
      },
    ],
    tags: ["Next.js", "React", "Responsive"],
    live: "https://www.diffusionsolar.com/",
    github: "",
  },
  {
    slug: "shanaya-training",
    title: "Shanaya Training",
    type: "Website",
    year: "",
    clip: true,
    line: "Online engineering courses, from PLC to 3D plant design.",
    story: [
      {
        title: "What it is",
        body: "Shanaya Training Institute teaches working engineers online: instrumentation, PLC programming and plant design software. The site is their course catalogue and front desk.",
      },
      {
        title: "What's on it",
        body: "Every course has its own page. Around that sit the four steps to join, a searchable FAQ and a contact form.",
      },
      {
        title: "Easy to reach",
        body: "Many students would rather message than fill in a form, so WhatsApp and the phone number are on every screen.",
      },
    ],
    tags: ["Next.js", "React", "Responsive"],
    live: "https://www.shanayatraining.com/",
    github: "",
  },
  {
    slug: "ultratick",
    title: "UltraTick",
    type: "Product",
    year: "2026",
    line: "A ticket booking system that never sells the same seat twice.",
    story: [
      {
        title: "The problem",
        body: "When a popular show opens, hundreds of people tap the same seat in the same second. Check the seat and save the booking as two separate steps, and two people end up with one chair.",
      },
      {
        title: "What I built",
        body: "Seats are locked in Redis with a small Lua script, so checking and locking happen in one go. Bookings run on Spring Boot, the rest on Node.js with Prisma, and both sit on MySQL. The services talk to each other over gRPC.",
      },
      {
        title: "When a payment fails",
        body: "Each step of a booking knows how to undo itself. If the payment falls through, a Kafka message goes out, the booking is rolled back and the seat goes back on sale.",
      },
    ],
    tags: ["Spring Boot", "Node.js", "Redis", "Kafka", "gRPC", "MySQL"],
    live: "",
    github: "",
  },
  {
    slug: "ai-workspace",
    title: "AI Workspace",
    type: "Product",
    year: "2026",
    line: "One place to ask questions about your own documents.",
    story: [
      {
        title: "The idea",
        body: "Most chat tools know a lot about the internet and nothing about your work. This one reads your files first, then answers from them.",
      },
      {
        title: "What I built",
        body: "A Next.js dashboard with chat agents behind it. The agents run in Python on FastAPI. They look up the right passages before they reply, so an answer comes with something to back it up.",
      },
      {
        title: "Getting it live",
        body: "A push to GitHub builds the containers and sends the backend to AWS. The front end goes to Vercel. Nobody has to log in to a server to ship a change.",
      },
    ],
    tags: ["Next.js", "FastAPI", "Python", "RAG", "AWS", "Docker"],
    live: "",
    github: "",
  },
  {
    slug: "gogaledu",
    title: "GogalEdu",
    type: "Product",
    year: "2025",
    line: "The learning platform I work on at GogalEdu Academy.",
    story: [
      {
        title: "What it is",
        body: "Students open it to follow their courses. Instructors open it to run them. I joined as an intern in November 2025 and work on it remotely.",
      },
      {
        title: "My part",
        body: "I build the screens in Next.js and Tailwind, and the API behind them in Node.js and Express, with MySQL on AWS RDS. People sign in with JWT, and what you see depends on your role.",
      },
      {
        title: "Keeping it running",
        body: "The backend services run in Docker, and Jenkins handles the deploys. When a change is ready, the pipeline builds it and puts it live.",
      },
    ],
    tags: ["Next.js", "Node.js", "MySQL", "AWS RDS", "Docker", "Jenkins"],
    live: "",
    github: "",
  },
];

export const experience = [
  {
    name: "Gaprio",
    mark: "Ga",
    color: "#e8650a",
    role: "CTO",
    when: "Now",
    body: "I look after the technical side of Gaprio, an AI that keeps teams up to date across the tools they use.",
  },
  {
    name: "GogalEdu Academy",
    mark: "GE",
    color: "#2f6b4f",
    role: "Full-Stack Intern",
    when: "2025 — Now",
    body: "I work on their learning platform: the student and instructor screens, the API behind them, and the Docker and Jenkins setup that ships it.",
  },
  {
    name: "Client work",
    mark: "8",
    color: "#c2571a",
    role: "Freelance",
    when: "8 projects",
    body: "Eight projects delivered so far, including Diffusion Solar, Saran Ventures and Shanaya Training.",
  },
  {
    name: "GSSoC",
    mark: "GS",
    color: "#3b4cca",
    role: "Contributor",
    when: "2026",
    body: "Picked for GirlScript Summer of Code, contributing to open source web projects.",
  },
];

export const services = [
  { title: "Web apps", body: "The whole thing, from the first screen to the live site" },
  { title: "APIs and backends", body: "Logins, roles, payments and the database underneath" },
  { title: "Front end from a design", body: "You send the Figma file, I build it to match on every screen size" },
  { title: "Cloud and deploys", body: "Docker, AWS and a pipeline, so shipping is one push" },
  { title: "AI features", body: "Chat and search that work with your own data" },
];

export const stack = [
  { name: "Next.js", use: "Front end" },
  { name: "React", use: "Front end" },
  { name: "TypeScript", use: "Language" },
  { name: "JavaScript", use: "Language" },
  { name: "Java", use: "Language" },
  { name: "Python", use: "Language" },
  { name: "Tailwind CSS", use: "Styling" },
  { name: "Framer Motion", use: "Animation" },
  { name: "GSAP", use: "Animation" },
  { name: "Node.js", use: "APIs" },
  { name: "Express", use: "APIs" },
  { name: "Spring Boot", use: "Services" },
  { name: "FastAPI", use: "AI services" },
  { name: "Kafka", use: "Events" },
  { name: "MySQL", use: "Database" },
  { name: "Redis", use: "Caching and locks" },
  { name: "Prisma", use: "Database access" },
  { name: "AWS", use: "Cloud" },
  { name: "Cloudflare", use: "DNS and storage" },
  { name: "Vercel", use: "Hosting" },
  { name: "Docker", use: "Containers" },
  { name: "Kubernetes", use: "Orchestration" },
  { name: "Jenkins", use: "Deploys" },
  { name: "GitHub Actions", use: "Deploys" },
  { name: "Linux", use: "Servers" },
  { name: "Postman", use: "API testing" },
  { name: "Claude", use: "AI coding" },
  { name: "Codex", use: "AI coding" },
];

export const education = [
  { name: "BCA, Maulana Mazharul Haque University", use: "2024 — 2027" },
  { name: "Winner, B-Plan (Fish Tank)", use: "MNNIT Allahabad" },
  { name: "3rd place, Startup Bihar Vision 2.0", use: "IIT Patna" },
];

export const about = [
  {
    title: "What I do",
    body: "I'm Eklak Alam, a full-stack developer in Patna, Bihar. I build web apps from the first screen to the server, mostly with Next.js, Node.js and Spring Boot, and I put them live with Docker and AWS.",
  },
  {
    title: "Where I work",
    body: "I'm the CTO of Gaprio, an AI that keeps teams up to date across the tools they use. I also work on the learning platform at GogalEdu Academy, where I started as a full-stack intern in November 2025.",
  },
  {
    title: "What I've built",
    body: "Greggantic, where people learn shorthand and practise for steno exams. UltraTick, a ticket booking system. And websites for Diffusion Solar, Saran Ventures and Shanaya Training.",
  },
  {
    title: "Studies and awards",
    body: "I'm doing a BCA at Maulana Mazharul Haque University, from 2024 to 2027. I won the B-Plan (Fish Tank) contest at MNNIT Allahabad and came third in Startup Bihar Vision 2.0 at IIT Patna. In 2026 I was picked for GirlScript Summer of Code.",
  },
  {
    title: "Finding me online",
    body: "I'm Eklak-Alam on GitHub, eklak-alam on LinkedIn and eklak__alam on X. If you see my name written as one word, eklakalam, that's me too.",
  },
];

export const faq = [
  {
    q: "Who is Eklak Alam?",
    a: "I'm a full-stack developer in Patna, India, and the CTO of Gaprio. I build web apps with Next.js, Node.js and Spring Boot, and I've delivered eight projects for clients.",
  },
  {
    q: "How do we get started?",
    a: "Send me a few lines about what you want to build and where it stands today. We talk it through on a call, then I write back with what I'd do, how long it should take and what it costs.",
  },
  {
    q: "Can you work on something that already exists?",
    a: "Yes. I read the code first and tell you what I find. If something can stay as it is, I leave it alone.",
  },
  {
    q: "Do you do the front end or the back end?",
    a: "Both, plus the server. If you already have a team, I can take one part and fit in with how you work.",
  },
  {
    q: "How long does a project take?",
    a: "It depends on the size, so I won't guess here. You get a date before we start, and if it's going to move you hear it from me early.",
  },
  {
    q: "What do I have at the end?",
    a: "The code in your own repository, the site running on your own accounts, and notes on how to run it. You don't need me to keep it alive.",
  },
];
