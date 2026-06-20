export const profile = {
  name: "Venkata Dharaneswara Reddy Palle",
  shortName: "Venkat",
  initials: "VDR",
  role: "Machine Learning Engineer",
  education:
    "B.Tech AI & Data Science at Amrita Vishwa Vidyapeetham, Bengaluru",
  batch: "2023-27",
  cgpa: "8.37",
  email: "dharaneswar339@gmail.com",
  phone: "+91-8247461148",
  location: "Bengaluru, India",
  githubUrl: "https://github.com/Dharaneswara-Reddy",
  linkedinUrl: "https://www.linkedin.com/in/venkata-dharaneswara-reddy-palle",
  resumePath: "/venkat-resume.pdf",
  availability: "Open to internships & collaborations",
};

export const navLinks = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

export const skillGroups = [
  {
    label: "Languages",
    skills: ["Python", "Java", "SQL", "HTML+CSS"],
  },
  {
    label: "ML/DL",
    skills: [
      "PyTorch",
      "Scikit-Learn",
      "NumPy",
      "Pandas",
      "Feature Engineering",
      "Model Optimization",
      "NLP",
    ],
  },
  {
    label: "GenAI & LLMs",
    skills: [
      "RAG Pipelines",
      "Vector Databases",
      "LLM APIs",
      "Prompt Engineering",
      "AI Agents",
      "Embeddings",
    ],
  },
  {
    label: "MLOps",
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
  },
  {
    label: "Cloud",
    skills: ["Google Cloud Platform", "Microsoft Azure"],
  },
  {
    label: "Tools",
    skills: ["VS Code", "Streamlit", "Docker", "GitHub", "Linux (Fedora)"],
  },
];

export const projects = [
  {
    number: "01",
    title: "Production-Grade Churn Prediction ML System",
    badges: ["MLOps", "FastAPI", "Docker"],
    status: "In Progress - Jan 2025 to Present",
    statusTone: "amber",
    tagline:
      "Drift-aware ML lifecycle with automated retraining, promotion, and monitoring.",
    points: [
      "End-to-end churn prediction with data validation, temporal splitting, and leakage-safe training.",
      "FastAPI serving with Pydantic validation, API key auth, rate limiting, and PII-safe logging.",
      "PSI-based drift detection with champion-challenger promotion and lineage rollbacks.",
      "Containerized with Docker and CI via GitHub Actions for lint, tests, and smoke runs.",
    ],
    tech: [
      "Python",
      "FastAPI",
      "Docker",
      "GitHub Actions",
      "PSI Drift",
      "Pydantic",
    ],
    links: [
      { label: "View Code", href: "https://github.com/Dharaneswara-Reddy/Churn_ML_System" },
      { label: "Live Demo", href: "#contact" },
    ],
  },
  {
    number: "02",
    title: "Multi-Lingual Recipe Generation",
    badges: ["RAG", "LLM", "Vector DB"],
    status: "Completed - Oct 2025 to Nov 2025",
    statusTone: "green",
    tagline:
      "Retrieval-Augmented Generation system for multilingual recipe creation.",
    points: [
      "Embedded a 2.3GB Recipe NLG dataset and indexed vectors in a vector database.",
      "Optimized preprocessing and embedding workflows for a 35% latency reduction.",
      "Built a multilingual LLM pipeline covering 7+ Indian languages.",
      "Automated translation flow with improved output consistency.",
    ],
    tech: [
      "Python",
      "RAG",
      "Vector DB",
      "LLM APIs",
      "Embeddings",
      "Multilingual NLP",
    ],
    links: [{ label: "View Code", href: "https://github.com/Dharaneswara-Reddy/Multilingual_Recipe_Genarator" }],
  },
  {
    number: "03",
    title: "Student Performance Prediction System",
    badges: ["ML", "Pipeline", "Deployment"],
    status: "Completed - Apr 2025 to May 2025",
    statusTone: "green",
    tagline:
      "Full ML lifecycle from ingestion and preprocessing to training and deployment.",
    points: [
      "Automated pipelines for feature engineering, model training, evaluation, and batch prediction.",
      "Built regression and classification models with 20-25% prediction stability improvement.",
      "Designed the project as a reproducible, industry-style ML pipeline.",
    ],
    tech: [
      "Python",
      "Scikit-Learn",
      "Pandas",
      "Flask",
      "Streamlit",
      "Batch Prediction",
    ],
    links: [{ label: "View Code", href: "https://github.com/Dharaneswara-Reddy/End-to-End-Student-Data-Analysis-Project" }],
  },
  {
    number: "04",
    title: "Scalable E-Commerce Azure Data Lake",
    badges: ["Azure", "ETL", "Data Lake"],
    status: "Completed",
    statusTone: "blue",
    tagline:
      "Cloud data architecture for the Olist e-commerce dataset with automated ETL orchestration.",
    points: [
      "Designed a data lake architecture with Azure Data Factory, ADLS Gen2, and Azure Synapse.",
      "Automated ingestion and transformation workflows to reduce manual ETL effort by 50%.",
      "Modeled analytics-ready layers for reporting and downstream machine learning use cases.",
    ],
    tech: [
      "Azure Data Factory",
      "ADLS Gen2",
      "Azure Synapse",
      "ETL",
      "Data Lake",
    ],
    links: [{ label: "View Code", href: "https://github.com/Dharaneswara-Reddy/Design-and-Deployment-of-Big-Data-Analytics-Pipeline-on-Azure" }],
  },
];
