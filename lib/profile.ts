export const profile = {
  name: "Venkata Dharaneswara Reddy Palle",
  shortName: "Venkat",
  initials: "VDR",
  role: "Software & Machine Learning Engineer",
  tagline: "ML Engineer · Builder · Problem Solver",
  education:
    "B.Tech AI & Data Science at Amrita Vishwa Vidyapeetham, Bengaluru",
  batch: "2023-27",
  cgpa: "8.31",
  email: "dharaneswar339@gmail.com",
  phone: "+91-8247461148",
  location: "Bengaluru, India",
  coordinates: { lat: "12.9716° N", lng: "77.5946° E" },
  githubUrl: "https://github.com/Dharaneswara-Reddy",
  githubHandle: "github.com/Dharaneswara-Reddy",
  linkedinUrl: "https://www.linkedin.com/in/palle-venkata-reddy-470a382ab/",
  linkedinHandle: "linkedin.com/in/palle-venkata-reddy",
  resumePath: "/resume-2.pdf",
  availability: "Open to internships & collaborations",
  availabilityNote: "Available for 2026 internship opportunities",
};

/**
 * The six chapters double as page anchors and as destinations on the 3D
 * camera path. `code` is the HUD label shown while travelling between them.
 */
export const chapters = [
  { id: "home", index: "01", label: "Home", code: "LAUNCH PAD" },
  { id: "about", index: "02", label: "About", code: "HOME WORLD" },
  { id: "skills", index: "03", label: "Skills", code: "STAR SYSTEM" },
  { id: "projects", index: "04", label: "Projects", code: "GALAXY CLUSTER" },
  { id: "experience", index: "05", label: "Experience", code: "ORBITAL STATION" },
  { id: "contact", index: "06", label: "Contact", code: "EVENT HORIZON" },
] as const;

export type ChapterId = (typeof chapters)[number]["id"];

export const navLinks = chapters
  .filter((chapter) => chapter.id !== "home")
  .map((chapter) => ({ label: chapter.label, href: `#${chapter.id}` }));

export const heroStats = [
  { value: profile.cgpa, label: "CGPA", detail: "B.Tech AI & DS" },
  { value: "6", label: "Projects", detail: "Shipped systems" },
  { value: "1112", label: "Codeforces", detail: "100+ on LeetCode" },
];

export const aboutParagraphs = [
  "I am a B.Tech student in Artificial Intelligence & Data Science at Amrita Vishwa Vidyapeetham, Bengaluru, with a CGPA of 8.31.",
  "I am currently a Software Development Co-Op Intern at AlgoUniversity, backed by Y Combinator, building CodeArena — an online judge platform — from the ground up across backend and frontend in Go, React and MongoDB, under strict test-driven development.",
  "I build systems that hold up in production: sandboxed code-execution engines, multi-agent RAG pipelines, and drift-aware ML services. I also published a hybrid optimisation algorithm on IEEE Xplore.",
];

export const aboutFacts = [
  { label: "Degree", value: "B.Tech AI & DS", detail: "Amrita Vishwa Vidyapeetham" },
  { label: "CGPA", value: profile.cgpa, detail: "Batch of 2023-27" },
  { label: "Location", value: "Bengaluru", detail: "India" },
  { label: "Focus", value: "Backend · ML · Cloud", detail: "Go · Python · AWS" },
];

/**
 * Each skill group becomes a planet orbiting the central star in chapter 03.
 * `orbit` is the radius in world units, `hue` drives the procedural surface
 * shader, and `speed` the angular velocity.
 */
export const skillGroups = [
  {
    id: "languages",
    label: "Languages & Fundamentals",
    summary: "The base layer everything else is written in.",
    skills: [
      "Python",
      "Java",
      "Go",
      "Object-Oriented Programming",
      "Data Structures & Algorithms",
    ],
    orbit: 26,
    radius: 3.0,
    hue: 0.58,
    speed: 0.22,
    inclination: 0.05,
  },
  {
    id: "web",
    label: "Web Development",
    summary: "Interfaces and the APIs that feed them.",
    skills: ["React", "REST APIs", "FastAPI", "Flask"],
    orbit: 36,
    radius: 4.2,
    hue: 0.62,
    speed: 0.16,
    inclination: -0.12,
  },
  {
    id: "databases",
    label: "Databases",
    summary: "Modelling data so it stays fast and correct.",
    skills: ["SQL", "MongoDB (NoSQL)", "Database Design"],
    orbit: 47,
    radius: 3.9,
    hue: 0.72,
    speed: 0.12,
    inclination: 0.16,
  },
  {
    id: "delivery",
    label: "Version Control & CI/CD",
    summary: "Getting work reviewed, tested and shipped repeatedly.",
    skills: [
      "Git",
      "GitHub Actions",
      "Docker",
      "Agile/Scrum",
      "Test-Driven Development (TDD)",
    ],
    orbit: 59,
    radius: 4.6,
    hue: 0.53,
    speed: 0.09,
    inclination: -0.08,
  },
  {
    id: "cloud",
    label: "Cloud & Systems",
    summary: "Where the services actually run, defined as code.",
    skills: [
      "AWS (ECS Fargate, RDS, S3, CloudFront)",
      "RabbitMQ",
      "Terraform",
      "Microsoft Azure",
    ],
    orbit: 70,
    radius: 3.4,
    hue: 0.5,
    speed: 0.07,
    inclination: 0.2,
  },
  {
    id: "ml",
    label: "Machine Learning & AI",
    summary: "Modelling, retrieval and agents on top of large models.",
    skills: [
      "PyTorch",
      "Scikit-Learn",
      "Pandas",
      "NumPy",
      "LLMs",
      "RAG",
      "LangChain/LangGraph",
    ],
    orbit: 81,
    radius: 2.9,
    hue: 0.78,
    speed: 0.055,
    inclination: -0.18,
  },
];

export type SkillGroup = (typeof skillGroups)[number];

/**
 * Each project becomes a planet orbiting the galaxy core in chapter 04.
 */
export const projects = [
  {
    id: "codearena",
    number: "01",
    title: "CodeArena — Online Judge Platform",
    badges: ["Go", "React", "Docker"],
    status: "In Progress",
    period: "Mar 2026 - Present",
    statusTone: "amber" as const,
    tagline:
      "Sandboxed competitive-programming judge built under strict test-driven development.",
    points: [
      "Built a sandboxed code-execution engine in Go (Gin, React, MongoDB, Docker) under strict TDD, decoupling verdict logic (Accepted, WA, TLE, MLE, OLE, Runtime/Compile Error) from Docker via interface-driven design across 5 languages in network-isolated, resource-capped containers.",
      "Designed and built the React frontend's UI/UX — problem browsing, code editor, and submission-history views — focused on clarity and responsiveness for a competitive-programming workflow.",
      "Architected asynchronous judging (API to RabbitMQ to worker pool to Docker) with at-least-once delivery, dead-lettering, and idempotent writes that prevent double-judging on redelivery.",
      "Validated with 442 Go tests plus Docker containment and broker-recovery suites; migrated to ARM64 Graviton on AWS, served over HTTPS.",
    ],
    metrics: [
      { value: "442", label: "Go tests" },
      { value: "5", label: "Languages judged" },
      { value: "ARM64", label: "AWS Graviton" },
    ],
    tech: ["Go", "Gin", "React", "MongoDB", "Docker", "RabbitMQ", "AWS"],
    links: [
      { label: "Live Site", href: "https://codearena-live.duckdns.org" },
    ],
    orbit: 42,
    radius: 4.4,
    hue: 0.55,
    speed: 0.088,
    inclination: 0.1,
    phase: 0.2,
  },
  {
    id: "aiops",
    number: "02",
    title: "AI Ops Copilot — Multi-Agent RAG",
    badges: ["LangGraph", "RAG", "AWS"],
    status: "Completed",
    period: "Aug 2026",
    statusTone: "green" as const,
    tagline:
      "Multi-agent retrieval system over operational logs and knowledge, with safety guardrails.",
    points: [
      "Built a multi-agent RAG system (LangGraph supervisor to knowledge agent, log analyst, SQL tool) over 220 docs and 18,000 log lines.",
      "Tuned hybrid dense + BM25 retrieval with cross-encoder re-ranking and multi-hop to recall@k 0.979 and MRR 0.851 on a 95-case golden set.",
      "Added deterministic guardrails — citations, claim verification, PII and prompt-injection checks — with confidence-gated human escalation.",
      "Validated with 233 tests and a CI gate that fails the build on retrieval or safety regression; OpenTelemetry cost/latency tracing per query.",
      "Deployed on AWS via Terraform (ECS Fargate, RDS, S3, CloudFront) as reproducible infrastructure-as-code.",
    ],
    metrics: [
      { value: "0.979", label: "recall@k" },
      { value: "0.851", label: "MRR" },
      { value: "233", label: "Tests" },
    ],
    tech: ["Python", "LangGraph", "LLMs", "Terraform", "AWS", "OpenTelemetry"],
    links: [
      { label: "Live Demo", href: "https://d269rj5uf8ejau.cloudfront.net" },
    ],
    orbit: 56,
    radius: 4.6,
    hue: 0.72,
    speed: 0.07,
    inclination: -0.14,
    phase: 1.9,
  },
  {
    id: "churn",
    number: "03",
    title: "Customer Churn Prediction",
    badges: ["MLOps", "FastAPI", "Docker"],
    status: "In Progress",
    period: "Jan 2025 - Present",
    statusTone: "amber" as const,
    tagline:
      "Drift-aware ML lifecycle with automated retraining and live model-health monitoring.",
    points: [
      "Engineered features and ran temporal validation on large-scale behavioral data, benchmarked multiple Scikit-Learn models, and deployed the selected model as a live FastAPI REST API with Docker.",
      "Built a drift-detection and automated-retraining pipeline instrumented with Prometheus/Grafana for real-time model-health monitoring.",
      "Added Matplotlib/Seaborn analysis for deeper investigation of feature and prediction drift.",
    ],
    metrics: [
      { value: "Drift", label: "Auto-retraining" },
      { value: "Live", label: "FastAPI service" },
    ],
    tech: [
      "Python",
      "FastAPI",
      "Docker",
      "Scikit-Learn",
      "Prometheus",
      "Grafana",
    ],
    links: [
      {
        label: "View Code",
        href: "https://github.com/Dharaneswara-Reddy/Churn_ML_System",
      },
    ],
    orbit: 72,
    radius: 4.0,
    hue: 0.09,
    speed: 0.056,
    inclination: 0.19,
    phase: 3.6,
  },
  {
    id: "recipe",
    number: "04",
    title: "Multi-Lingual Recipe Generation",
    badges: ["RAG", "LLM", "Vector DB"],
    status: "Completed",
    period: "Oct 2025 - Nov 2025",
    statusTone: "green" as const,
    tagline:
      "Retrieval-Augmented Generation system for multilingual recipe creation.",
    points: [
      "Embedded a 2.3GB Recipe NLG dataset and indexed vectors in a vector database.",
      "Optimized preprocessing and embedding workflows for a 35% latency reduction.",
      "Built a multilingual LLM pipeline covering 7+ Indian languages.",
      "Automated translation flow with improved output consistency.",
    ],
    metrics: [
      { value: "2.3GB", label: "Dataset embedded" },
      { value: "-35%", label: "Latency" },
      { value: "7+", label: "Languages" },
    ],
    tech: ["Python", "RAG", "Vector DB", "LLM APIs", "Embeddings", "Multilingual NLP"],
    links: [
      {
        label: "View Code",
        href: "https://github.com/Dharaneswara-Reddy/Multilingual_Recipe_Genarator",
      },
    ],
    orbit: 88,
    radius: 3.8,
    hue: 0.45,
    speed: 0.044,
    inclination: -0.07,
    phase: 5.1,
  },
  {
    id: "student",
    number: "05",
    title: "Student Performance Prediction System",
    badges: ["ML", "Pipeline", "Deployment"],
    status: "Completed",
    period: "Apr 2025 - May 2025",
    statusTone: "green" as const,
    tagline:
      "Full ML lifecycle from ingestion and preprocessing to training and deployment.",
    points: [
      "Automated pipelines for feature engineering, model training, evaluation, and batch prediction.",
      "Built regression and classification models with 20-25% prediction stability improvement.",
      "Designed the project as a reproducible, industry-style ML pipeline.",
    ],
    metrics: [
      { value: "20-25%", label: "Stability gain" },
      { value: "E2E", label: "Pipeline" },
    ],
    tech: ["Python", "Scikit-Learn", "Pandas", "Flask", "Streamlit", "Batch Prediction"],
    links: [
      {
        label: "View Code",
        href: "https://github.com/Dharaneswara-Reddy/End-to-End-Student-Data-Analysis-Project",
      },
    ],
    orbit: 104,
    radius: 3.6,
    hue: 0.3,
    speed: 0.034,
    inclination: 0.13,
    phase: 2.7,
  },
  {
    id: "datalake",
    number: "06",
    title: "Scalable E-Commerce Azure Data Lake",
    badges: ["Azure", "ETL", "Data Lake"],
    status: "Completed",
    period: "Completed",
    statusTone: "blue" as const,
    tagline:
      "Cloud data architecture for the Olist e-commerce dataset with automated ETL orchestration.",
    points: [
      "Designed a data lake architecture with Azure Data Factory, ADLS Gen2, and Azure Synapse.",
      "Automated ingestion and transformation workflows to reduce manual ETL effort by 50%.",
      "Modeled analytics-ready layers for reporting and downstream machine learning use cases.",
    ],
    metrics: [
      { value: "-50%", label: "Manual ETL" },
      { value: "3", label: "Azure services" },
    ],
    tech: ["Azure Data Factory", "ADLS Gen2", "Azure Synapse", "ETL", "Data Lake"],
    links: [
      {
        label: "View Code",
        href: "https://github.com/Dharaneswara-Reddy/Design-and-Deployment-of-Big-Data-Analytics-Pipeline-on-Azure",
      },
    ],
    orbit: 120,
    radius: 4.2,
    hue: 0.86,
    speed: 0.028,
    inclination: -0.16,
    phase: 4.4,
  },
];

export type Project = (typeof projects)[number];

/**
 * Station modules for chapter 05. Each entry is one docking ring on the
 * orbital station and one node on the trajectory timeline.
 */
export const stationModules = [
  {
    id: "algouniversity",
    kind: "Experience",
    year: "2026 - Present",
    title: "AlgoUniversity",
    subtitle: "Software Development Co-Op Intern",
    place: "Backed by Y Combinator · Remote",
    points: [
      "Joined as Co-Op Intern to build CodeArena, an online judge platform for competitive programming, from the ground up across backend and frontend.",
      "Engineered the platform's authentication and core infrastructure using the GERM stack (Go/Gin, React, MongoDB Atlas), applying rigorous TDD to every module.",
      "Authored functional specifications and design documents, and recorded architecture decisions in a public build-in-public series.",
      "Shipped the auth module and core infrastructure to production quality, laying the foundation for real-time coding battles, contest management and Kubernetes-based scaling.",
    ],
  },
  {
    id: "hcpsa",
    kind: "Publication",
    year: "2026",
    title: "HCPSA: Hybrid Chaotic Pattern Search",
    subtitle: "Water Potability Prediction · IEEE Xplore",
    place: "Hybrid Optimization Algorithm",
    points: [
      "Designed a two-stage hybrid metaheuristic algorithm (chaotic search plus pattern search) in Python for automated feature selection and hyperparameter tuning, addressing data quality via missing-value imputation and SMOTE.",
      "Achieved 91.49% accuracy, outperforming all five prior published baselines (highest prior: 82%) across accuracy, precision, recall, F1 and confusion matrix.",
    ],
    link: {
      label: "Read on IEEE Xplore",
      href: "https://ieeexplore.ieee.org/abstract/document/11085203",
    },
  },
  {
    id: "ieee",
    kind: "Leadership",
    year: "2023 - Present",
    title: "IEEE CIS Club",
    subtitle: "Publicity Chair / Senior Executive",
    place: "Amrita Vishwa Vidyapeetham",
    points: [
      "Led social media and campus outreach campaigns, improving event visibility.",
      "Headed the PR team coordinating communication across student communities.",
      "Executed promotional strategies across digital marketing and class outreach.",
    ],
  },
  {
    id: "btech",
    kind: "Education",
    year: "2023 - 2027",
    title: "B.Tech AI & Data Science",
    subtitle: "CGPA 8.31 / 10",
    place: "Amrita Vishwa Vidyapeetham, Bengaluru",
    points: [
      "Relevant coursework: Machine Learning, Deep Learning, NLP, Computer Vision, Algorithms, Probability & Statistics, Big Data Analytics.",
    ],
  },
  {
    id: "hsc",
    kind: "Education",
    year: "2021",
    title: "Higher Secondary",
    subtitle: "95.5%",
    place: "Narayana College, Hyderabad",
    points: ["Completed higher secondary education with 95.5%."],
  },
];

export type StationModule = (typeof stationModules)[number];

/** Achievements and certifications, listed under the experience chapter. */
export const achievements = [
  {
    id: "meta-hackathon",
    title: "Meta PyTorch OpenEnv Hackathon — Grand Finalist",
    detail:
      "Advanced to the finale from 31,000+ teams at the 48-hour hackathon hosted by Scaler School of Technology with Meta, PyTorch and Hugging Face.",
  },
  {
    id: "overnight-hackathon",
    title: "Overnight Hackathon Winner",
    detail:
      "Built a sustainability-focused waste-reuse and green-mobility app in a 24-hour college hackathon.",
  },
  {
    id: "competitive",
    title: "Competitive Programming",
    detail:
      "100+ problems solved on LeetCode including active DSA practice in Java; Codeforces rating 1112.",
  },
  {
    id: "certification",
    title: "Complete Data Science, ML, Deep Learning & NLP Bootcamp",
    detail: "Udemy certification, mentored by Krish Naik.",
  },
];

export const contactChannels = [
  {
    id: "email",
    label: "Email",
    value: profile.email,
    href: `mailto:${profile.email}`,
    icon: "mail" as const,
    copyable: true,
  },
  {
    id: "phone",
    label: "Phone",
    value: profile.phone,
    href: `tel:${profile.phone.replace(/[\s-]/g, "")}`,
    icon: "phone" as const,
    copyable: true,
  },
  {
    id: "github",
    label: "GitHub",
    value: profile.githubHandle,
    href: profile.githubUrl,
    icon: "github" as const,
    copyable: false,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    value: profile.linkedinHandle,
    href: profile.linkedinUrl,
    icon: "linkedin" as const,
    copyable: false,
  },
];
