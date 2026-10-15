import type { BrandSlug } from "@/lib/brand-icons";

/*
 * Every fact on the site lives here. The source of truth is the job-search
 * workspace (~/Documents/AutoJobFinderAndApplier): config/profile.yaml,
 * config/skills_inventory.yaml, templates/resume/base.tex and the Naukri
 * profile. Change a fact there first, then mirror it here.
 */

export const profile = {
  name: "Venkata Dharaneswara Reddy Palle",
  shortName: "Venkat",
  displayName: "Venkat Palle",
  role: "AI & ML Engineer",
  location: "Bengaluru, India",
  city: "Bengaluru",
  timeZone: "Asia/Kolkata",
  email: "dharaneswar339@gmail.com",
  phone: "+91-8247461148",
  phoneDisplay: "+91 82474 61148",
  githubUrl: "https://github.com/Dharaneswara-Reddy",
  githubHandle: "Dharaneswara-Reddy",
  linkedinUrl: "https://www.linkedin.com/in/palle-venkata-reddy/",
  linkedinHandle: "palle-venkata-reddy",
  resumePath: "/Venkata_Palle_Resume.pdf",
  availability: "Open to AI/ML internships",
  availabilityDetail: "Full-time from June 2027",
  workLocations: ["Bengaluru", "Hyderabad", "Remote"],
} as const;

/** Page sections, in page order. They double as the navigation. */
export const sections = [
  { id: "experience", index: "01", label: "Experience" },
  { id: "work", index: "02", label: "Work" },
  { id: "skills", index: "03", label: "Skills" },
  { id: "about", index: "04", label: "About" },
  { id: "contact", index: "05", label: "Contact" },
] as const;

export type SectionId = (typeof sections)[number]["id"];

export const hero = {
  lead: "I build machine learning systems that are",
  emphasis: "measured",
  tail: "before they're trusted.",
  summary:
    "Final-year B.Tech student in AI & Data Science at Amrita Vishwa Vidyapeetham, Bengaluru. I take models past the notebook — evaluated against real baselines, served behind an API and watched for drift.",
};

export type Readout = {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
  source: string;
};

/** The hero's instrument readout. Each figure is quoted from a project. */
export const readouts: Readout[] = [
  { value: 91.49, decimals: 2, suffix: "%", label: "Accuracy", source: "HCPSA · IEEE Xplore" },
  { value: 0.979, decimals: 3, label: "Recall@k", source: "AI Ops Copilot" },
  { value: 26, prefix: "~", suffix: " ms", label: "p50 inference", source: "Churn prediction API" },
  { value: 632, label: "Go tests", source: "CodeArena" },
];

export type PipelineStep = { label: string; note: string };

export type Project = {
  id: string;
  index: string;
  name: string;
  kind: string;
  period: string;
  status: "In progress" | "Completed";
  summary: string;
  metrics: { value: string; label: string }[];
  stack: string[];
  highlights: string[];
  pipelineTitle: string;
  pipeline: PipelineStep[];
  links: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    id: "codearena",
    index: "01",
    name: "CodeArena",
    kind: "Online judge platform",
    period: "Mar 2026 — Present",
    status: "In progress",
    summary:
      "A competitive-programming judge that runs untrusted code in five languages inside locked-down containers, queues every submission and never judges the same one twice.",
    metrics: [
      { value: "632", label: "Go tests" },
      { value: "5", label: "Languages sandboxed" },
      { value: "ARM64", label: "AWS Graviton" },
    ],
    stack: ["Go", "Gin", "React", "MongoDB", "Docker", "RabbitMQ", "AWS"],
    highlights: [
      "Sandboxed execution engine in Go: submissions run in read-only, non-root containers with no network, a PID cap and hard memory, CPU and wall-clock limits.",
      "Verdict logic — Accepted, WA, TLE, MLE, OLE, runtime and compile errors — decoupled from Docker through interface-driven design.",
      "Submissions flow from the API through RabbitMQ to a Go worker pool with at-least-once delivery, dead-lettering and conditional writes, so a redelivered job is never judged twice.",
      "React UI for problem browsing, the code editor and submission history, behind HttpOnly JWT cookies and role-based access.",
      "Real-time 1v1 coding races over WebSockets with Redis pub/sub, and an AI tutor with a four-rung hint ladder engineered never to emit code.",
      "632 Go tests including container-containment and broker-recovery suites; runs on AWS ARM64 Graviton behind nginx over HTTPS, with images built by GitHub Actions.",
    ],
    pipelineTitle: "Submission path",
    pipeline: [
      { label: "Submit", note: "Code in one of five languages" },
      { label: "Gin API", note: "HttpOnly JWT cookies · role-based access" },
      { label: "RabbitMQ", note: "At-least-once delivery · dead-lettering" },
      { label: "Worker pool", note: "Go workers with conditional writes" },
      { label: "Sandbox", note: "No network · PID cap · CPU, memory & time limits" },
      { label: "Verdict", note: "Recorded once, even on redelivery" },
    ],
    links: [{ label: "Live site", href: "https://codearena-live.duckdns.org" }],
  },
  {
    id: "aiops",
    index: "02",
    name: "AI Ops Copilot",
    kind: "Multi-agent RAG for logs & knowledge",
    period: "Aug 2026",
    status: "Completed",
    summary:
      "A LangGraph supervisor that answers questions across 220 documents and 18,000 log lines, checks every claim against its source and hands low-confidence answers to a human.",
    metrics: [
      { value: "0.979", label: "Recall@k" },
      { value: "0.851", label: "MRR" },
      { value: "264", label: "Tests in CI" },
    ],
    stack: ["Python", "LangGraph", "LLMs", "AWS", "Terraform", "OpenTelemetry"],
    highlights: [
      "A LangGraph supervisor routes each question to a knowledge agent, a log analyst or a SQL tool.",
      "Hybrid BM25 + dense retrieval with cross-encoder re-ranking and multi-hop, scored on every change against a 95-case golden set built by hand.",
      "Deterministic guardrails verify each cited claim against its source and block PII and prompt injection; answers below a confidence threshold escalate to a human reviewer.",
      "264 tests and the retrieval benchmark gate merges in CI, with OpenTelemetry tracing of cost and latency per query.",
      "Deployed on AWS with Terraform — ECS Fargate, RDS, S3 and CloudFront — for about $52 a month.",
    ],
    pipelineTitle: "Query path",
    pipeline: [
      { label: "Question", note: "About logs, documentation or data" },
      { label: "Supervisor", note: "LangGraph routing" },
      { label: "Agents", note: "Knowledge · log analyst · SQL tool" },
      { label: "Retrieval", note: "BM25 + dense · cross-encoder re-rank" },
      { label: "Verification", note: "Citations · PII · prompt injection" },
      { label: "Answer", note: "Or escalated to a human reviewer" },
    ],
    links: [{ label: "Live demo", href: "https://d269rj5uf8ejau.cloudfront.net" }],
  },
  {
    id: "churn",
    index: "03",
    name: "Customer Churn Prediction",
    kind: "Full ML lifecycle, statistics to production",
    period: "Jan 2025 — Present",
    status: "In progress",
    summary:
      "A churn model compared honestly, served fast and watched in production — retrained on drift and promoted only when a challenger clears statistical gates.",
    metrics: [
      { value: "~26 ms", label: "p50 inference" },
      { value: "3", label: "Models on PR-AUC" },
      { value: "295", label: "Tests" },
    ],
    stack: ["Python", "Scikit-Learn", "SHAP", "MLflow", "FastAPI", "Docker", "Prometheus", "Grafana"],
    highlights: [
      "Pandera data contracts make a schema or range violation fail the run instead of silently training on bad data.",
      "Logistic regression, random forest and gradient boosting compared on PR-AUC with bootstrap confidence intervals, because the positive class is rare.",
      "Calibration measured separately with the Brier score, and SHAP attributions checked by hand against what each feature should mean.",
      "Served through FastAPI at about 26 ms p50, with API-key auth, rate limiting, a transactional outbox for audit logs and MLflow tracking every run.",
      "Population-stability-index drift detection triggers retraining; a challenger is promoted only after statistical gates, with rollback, monitored in Prometheus and Grafana.",
    ],
    pipelineTitle: "Model lifecycle",
    pipeline: [
      { label: "Data", note: "Behavioural data, cleaned with Pandas" },
      { label: "Contracts", note: "Pandera schema & range checks" },
      { label: "Selection", note: "3 models · PR-AUC with bootstrap CIs" },
      { label: "Serving", note: "FastAPI · ~26 ms p50" },
      { label: "Monitoring", note: "PSI drift · Prometheus & Grafana" },
      { label: "Retraining", note: "Challenger promoted after gates" },
    ],
    links: [
      { label: "Source", href: "https://github.com/Dharaneswara-Reddy/Churn_ML_System" },
    ],
  },
];

export const moreProjects = [
  {
    id: "durable",
    name: "Distributed Durable Execution Engine",
    year: "2026",
    summary:
      "Runs long workflows to completion across node failures. Every action is written to an append-only PostgreSQL event log before it happens, so another node can replay and resume; 16 shards are held through renewable leases with fencing tokens — no ZooKeeper or etcd.",
    figure: "378 tests · 8 benchmarks",
    stack: ["Go", "PostgreSQL 16", "pgvector", "Docker"],
  },
  {
    id: "lakehouse",
    name: "E-Commerce Analytics Lakehouse",
    year: "2026",
    summary:
      "A medallion lakehouse on Azure over 1.2 GB of order data split across GitHub, MySQL and MongoDB. Data Factory ingests nine datasets, PySpark on Databricks joins seven entities and engineers about 20 features, served through Synapse to Power BI.",
    figure: "9 datasets · 7 entities joined",
    stack: ["Azure Data Factory", "Databricks", "PySpark", "Synapse", "Power BI"],
  },
];

export type MarqueeItem = { slug: BrandSlug; name: string };

export type MarqueeRowData = {
  label: string;
  direction: "left" | "right";
  items: MarqueeItem[];
};

/** Two rows that travel in opposite directions. */
export const marqueeRows: MarqueeRowData[] = [
  {
    label: "Machine learning and data",
    direction: "left",
    items: [
      { slug: "python", name: "Python" },
      { slug: "pytorch", name: "PyTorch" },
      { slug: "tensorflow", name: "TensorFlow" },
      { slug: "scikitlearn", name: "scikit-learn" },
      { slug: "huggingface", name: "Hugging Face" },
      { slug: "langchain", name: "LangChain" },
      { slug: "langgraph", name: "LangGraph" },
      { slug: "crewai", name: "CrewAI" },
      { slug: "pandas", name: "pandas" },
      { slug: "numpy", name: "NumPy" },
      { slug: "apachespark", name: "Apache Spark" },
      { slug: "databricks", name: "Databricks" },
      { slug: "mlflow", name: "MLflow" },
      { slug: "jupyter", name: "Jupyter" },
      { slug: "pydantic", name: "Pydantic" },
      { slug: "streamlit", name: "Streamlit" },
    ],
  },
  {
    label: "Engineering and cloud",
    direction: "right",
    items: [
      { slug: "go", name: "Go" },
      { slug: "gin", name: "Gin" },
      { slug: "fastapi", name: "FastAPI" },
      { slug: "flask", name: "Flask" },
      { slug: "react", name: "React" },
      { slug: "docker", name: "Docker" },
      { slug: "aws", name: "AWS" },
      { slug: "azure", name: "Azure" },
      { slug: "googlecloud", name: "Google Cloud" },
      { slug: "terraform", name: "Terraform" },
      { slug: "postgresql", name: "PostgreSQL" },
      { slug: "mongodb", name: "MongoDB" },
      { slug: "mysql", name: "MySQL" },
      { slug: "rabbitmq", name: "RabbitMQ" },
      { slug: "prometheus", name: "Prometheus" },
      { slug: "grafana", name: "Grafana" },
      { slug: "opentelemetry", name: "OpenTelemetry" },
      { slug: "githubactions", name: "GitHub Actions" },
      { slug: "git", name: "Git" },
      { slug: "linux", name: "Linux" },
      { slug: "openjdk", name: "Java" },
    ],
  },
];

/** The readable, scannable version of the marquee. */
export const skillGroups = [
  {
    label: "Machine learning",
    items: [
      "PyTorch",
      "TensorFlow",
      "Scikit-Learn",
      "CNNs, RNNs & LSTMs",
      "Reinforcement learning (TRL, Unsloth)",
      "Reward modelling",
      "Feature engineering",
    ],
  },
  {
    label: "Evaluation",
    items: [
      "PR-AUC & ROC-AUC",
      "Bootstrap confidence intervals",
      "Calibration (Brier)",
      "SHAP",
      "Cross-validation",
      "Drift detection (PSI)",
      "LLM-as-a-judge",
    ],
  },
  {
    label: "LLMs & agents",
    items: [
      "LangGraph",
      "LangChain",
      "CrewAI",
      "AutoGen",
      "RAG pipelines",
      "Hybrid retrieval & re-ranking",
      "Prompt engineering",
      "Structured outputs",
      "Guardrails",
    ],
  },
  {
    label: "Data",
    items: [
      "Pandas",
      "NumPy",
      "SQL",
      "PySpark & Spark SQL",
      "Pandera",
      "Azure Databricks",
      "Data Factory",
      "Synapse",
      "Parquet & Delta Lake",
      "Power BI",
    ],
  },
  {
    label: "Engineering",
    items: [
      "Python",
      "Go",
      "Java",
      "FastAPI",
      "Flask",
      "Gin",
      "React",
      "PostgreSQL",
      "MongoDB",
      "MySQL",
      "RabbitMQ",
      "Test-driven development",
    ],
  },
  {
    label: "Cloud & MLOps",
    items: [
      "AWS (ECS Fargate, RDS, S3, CloudFront, Graviton)",
      "Microsoft Azure",
      "GCP & Vertex AI",
      "Docker",
      "Terraform",
      "GitHub Actions",
      "MLflow",
      "Prometheus",
      "Grafana",
      "OpenTelemetry",
      "Kubernetes (learning)",
    ],
  },
];

export const about = {
  lead: "I'm Venkat — a final-year B.Tech student in Artificial Intelligence & Data Science at Amrita Vishwa Vidyapeetham, Bengaluru. I build machine learning systems end to end, not just models in notebooks.",
  paragraphs: [
    "In practice that means comparing models on PR-AUC with bootstrap confidence intervals rather than reading a single accuracy number, scoring every retrieval change against an evaluation set I built by hand, and watching live inputs for drift before a model is retrained.",
    "Alongside the modelling, I build the systems underneath it. I spent three months as a Software Development Co-Op Intern at AlgoUniversity, backed by Y Combinator, building an online judge from the ground up — test-first, in weekly sprints, with every change through code review.",
    "I've published a hybrid optimisation algorithm in IEEE Xplore, and was a Grand Finalist in Meta's PyTorch OpenEnv Hackathon, from more than 31,000 teams.",
  ],
  facts: [
    { label: "Studying", value: "B.Tech, AI & Data Science", note: "Amrita Vishwa Vidyapeetham" },
    { label: "Graduating", value: "2027", note: "CGPA 8.31 / 10" },
    { label: "Looking for", value: "AI / ML engineering roles", note: "Internships now · full-time from June 2027" },
    { label: "Open to", value: "Bengaluru · Hyderabad · Remote", note: "Based in Bengaluru, India" },
  ],
};

export type ExperienceItem = {
  id: string;
  kind: "Internship" | "Publication" | "Education";
  period: string;
  title: string;
  org: string;
  note: string;
  points: string[];
  tags?: string[];
  link?: { label: string; href: string };
};

export const experience: ExperienceItem[] = [
  {
    id: "algouniversity",
    kind: "Internship",
    period: "Jul — Sep 2026",
    title: "Software Development Co-Op Intern",
    org: "AlgoUniversity",
    note: "Backed by Y Combinator · Remote",
    points: [
      "Built CodeArena, an online judge platform, end to end — a Go and Gin backend, a React frontend and MongoDB Atlas.",
      "Owned authentication end to end: HttpOnly JWT cookies, SameSite protection and role-based access, written test-first under strict TDD.",
      "Added an AI tutor, then reviewed its outputs by hand against held-out problems until it stopped leaking solutions.",
      "Worked in weekly sprints with every change through code review, documenting each architecture decision in a public build-in-public series.",
    ],
    tags: ["Go", "Gin", "React", "MongoDB Atlas", "TDD"],
  },
  {
    // Year, title and venue verified against Crossref for DOI
    // 10.1109/NGISE64126.2025.11085203 (the job-search files say 2026).
    id: "hcpsa",
    kind: "Publication",
    period: "Mar 2025",
    title:
      "Hybrid Chaotic Pattern Search Algorithm to Find Optimal Features for Water Potability and Hyperparameter Tuning for Random Forest Model",
    org: "IEEE Xplore",
    note: "NGISE 2025 · Ghaziabad, India",
    points: [
      "A two-stage metaheuristic in Python — chaotic search for exploration, pattern search for local refinement — that selects features and tunes hyperparameters, with missing-value imputation and SMOTE for class imbalance.",
      "Reached 91.49% accuracy, beating all five previously published baselines on the dataset (best prior: 82%).",
    ],
    link: {
      label: "Read on IEEE Xplore",
      href: "https://ieeexplore.ieee.org/abstract/document/11085203",
    },
  },
  {
    id: "amrita",
    kind: "Education",
    period: "2023 — 2027",
    title: "B.Tech in Artificial Intelligence & Data Science",
    org: "Amrita Vishwa Vidyapeetham",
    note: "Bengaluru · CGPA 8.31 / 10",
    points: [
      "Coursework in Machine Learning, Deep Learning, Natural Language Processing, Computer Vision, Algorithms, Probability & Statistics and Big Data Analytics.",
    ],
  },
];

export const recognition = [
  {
    title: "Grand Finalist",
    event: "Meta PyTorch OpenEnv Hackathon",
    detail:
      "From 31,000+ teams in a 48-hour build hosted by Scaler School of Technology with Meta, PyTorch and Hugging Face.",
  },
  {
    title: "Winner",
    event: "Overnight Hackathon",
    detail: "A sustainability-focused waste-reuse and green-mobility app, built in 24 hours.",
  },
  {
    title: "Publicity Chair",
    event: "IEEE Computational Intelligence Society",
    detail:
      "Coordinated outreach and logistics with faculty and industry speakers across a full calendar of AI and ML workshops and seminars.",
  },
  {
    title: "Competitive programming",
    event: "LeetCode · Codeforces",
    detail: "100+ problems solved on LeetCode, mostly in Java; Codeforces rating 1112.",
  },
  {
    title: "Certification",
    event: "Complete Data Science, ML, Deep Learning & NLP Bootcamp",
    detail: "Udemy.",
  },
];
