export const profile = {
  name: "Venkata Dharaneswara Reddy Palle",
  shortName: "Venkat",
  initials: "VDR",
  role: "Machine Learning Engineer",
  tagline: "ML Engineer · Builder · Problem Solver",
  education:
    "B.Tech AI & Data Science at Amrita Vishwa Vidyapeetham, Bengaluru",
  batch: "2023-27",
  cgpa: "8.37",
  email: "dharaneswar339@gmail.com",
  phone: "+91-8247461148",
  location: "Bengaluru, India",
  coordinates: { lat: "12.9716° N", lng: "77.5946° E" },
  githubUrl: "https://github.com/Dharaneswara-Reddy",
  githubHandle: "github.com/Dharaneswara-Reddy",
  linkedinUrl: "https://www.linkedin.com/in/venkata-dharaneswara-reddy-palle",
  linkedinHandle: "linkedin.com/in/palle-venkata-reddy",
  resumePath: "/venkat-resume.pdf",
  availability: "Open to internships & collaborations",
  availabilityNote: "Available for 2026 internship opportunities",
};

/**
 * The six chapters double as page anchors and as destinations on the 3D
 * camera path. `code` is the HUD label, `distance` the fictional readout
 * shown while travelling between them.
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
  { value: "4", label: "Projects", detail: "Shipped systems" },
  { value: "3", label: "Cloud Platforms", detail: "GCP · Azure · Docker" },
];

export const aboutParagraphs = [
  "I am a B.Tech student in Artificial Intelligence & Data Science at Amrita Vishwa Vidyapeetham, Bengaluru, with a CGPA of 8.37.",
  "I build production-grade ML systems, from drift-aware retraining pipelines to multilingual RAG applications. I care about the full lifecycle: clean data, reliable inference, and systems that do not break at 3 AM.",
  "Currently: Publicity Chair at IEEE CIS Club. Always: learning something I did not know yesterday.",
];

export const aboutFacts = [
  { label: "Degree", value: "B.Tech AI & DS", detail: "Amrita Vishwa Vidyapeetham" },
  { label: "CGPA", value: profile.cgpa, detail: "Batch of 2023-27" },
  { label: "Location", value: "Bengaluru", detail: "India" },
  { label: "Focus", value: "ML · RAG · MLOps", detail: "LLM systems & cloud" },
];

/**
 * Each skill group becomes a planet orbiting the central star in chapter 03.
 * `orbit` is the radius in world units, `hue` drives the procedural surface
 * shader, and `speed` the angular velocity.
 */
export const skillGroups = [
  {
    id: "languages",
    label: "Languages",
    summary: "The base layer everything else is written in.",
    skills: ["Python", "Java", "SQL", "HTML+CSS"],
    orbit: 26,
    radius: 3.0,
    hue: 0.58,
    speed: 0.22,
    inclination: 0.05,
  },
  {
    id: "ml-dl",
    label: "ML / DL",
    summary: "Modelling, training and squeezing accuracy out of data.",
    skills: [
      "PyTorch",
      "Scikit-Learn",
      "NumPy",
      "Pandas",
      "Feature Engineering",
      "Model Optimization",
      "NLP",
    ],
    orbit: 36,
    radius: 4.2,
    hue: 0.62,
    speed: 0.16,
    inclination: -0.12,
  },
  {
    id: "genai",
    label: "GenAI & LLMs",
    summary: "Retrieval, embeddings and agents on top of large models.",
    skills: [
      "RAG Pipelines",
      "Vector Databases",
      "LLM APIs",
      "Prompt Engineering",
      "AI Agents",
      "Embeddings",
    ],
    orbit: 47,
    radius: 3.9,
    hue: 0.72,
    speed: 0.12,
    inclination: 0.16,
  },
  {
    id: "mlops",
    label: "MLOps",
    summary: "Getting models to production and keeping them healthy there.",
    skills: [
      "Docker",
      "FastAPI",
      "Flask",
      "CI/CD",
      "GitHub Actions",
      "Drift Detection",
      "Model Monitoring",
      "Data Pipelines",
    ],
    orbit: 59,
    radius: 4.6,
    hue: 0.53,
    speed: 0.09,
    inclination: -0.08,
  },
  {
    id: "cloud",
    label: "Cloud",
    summary: "Where the pipelines and data lakes actually run.",
    skills: ["Google Cloud Platform", "Microsoft Azure"],
    orbit: 70,
    radius: 3.4,
    hue: 0.5,
    speed: 0.07,
    inclination: 0.2,
  },
  {
    id: "tools",
    label: "Tools",
    summary: "Daily drivers for building, shipping and debugging.",
    skills: ["VS Code", "Streamlit", "Docker", "GitHub", "Linux (Fedora)"],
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
    id: "churn",
    number: "01",
    title: "Production-Grade Churn Prediction ML System",
    badges: ["MLOps", "FastAPI", "Docker"],
    status: "In Progress",
    period: "Jan 2025 - Present",
    statusTone: "amber" as const,
    tagline:
      "Drift-aware ML lifecycle with automated retraining, promotion, and monitoring.",
    points: [
      "End-to-end churn prediction with data validation, temporal splitting, and leakage-safe training.",
      "FastAPI serving with Pydantic validation, API key auth, rate limiting, and PII-safe logging.",
      "PSI-based drift detection with champion-challenger promotion and lineage rollbacks.",
      "Containerized with Docker and CI via GitHub Actions for lint, tests, and smoke runs.",
    ],
    metrics: [
      { value: "PSI", label: "Drift signal" },
      { value: "CI/CD", label: "GitHub Actions" },
    ],
    tech: ["Python", "FastAPI", "Docker", "GitHub Actions", "PSI Drift", "Pydantic"],
    links: [
      {
        label: "View Code",
        href: "https://github.com/Dharaneswara-Reddy/Churn_ML_System",
      },
    ],
    orbit: 44,
    radius: 4.0,
    hue: 0.09,
    speed: 0.085,
    inclination: 0.1,
    phase: 0.2,
  },
  {
    id: "recipe",
    number: "02",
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
    orbit: 62,
    radius: 4.6,
    hue: 0.72,
    speed: 0.062,
    inclination: -0.14,
    phase: 1.9,
  },
  {
    id: "student",
    number: "03",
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
    orbit: 80,
    radius: 3.6,
    hue: 0.45,
    speed: 0.048,
    inclination: 0.19,
    phase: 3.6,
  },
  {
    id: "datalake",
    number: "04",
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
    orbit: 98,
    radius: 4.2,
    hue: 0.55,
    speed: 0.036,
    inclination: -0.07,
    phase: 5.1,
  },
];

export type Project = (typeof projects)[number];

/**
 * Station modules for chapter 05. Each entry is one docking ring on the
 * orbital station and one node on the trajectory timeline.
 */
export const stationModules = [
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
    subtitle: "CGPA 8.37",
    place: "Amrita Vishwa Vidyapeetham, Bengaluru",
    points: [
      "Core coursework across artificial intelligence, data science and systems.",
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
