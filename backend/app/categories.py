from __future__ import annotations

CATEGORY_QUERY_MAP = {
    "Web Development": "web development OR frontend OR javascript OR react",
    "Data Science": "data science OR machine learning OR analytics",
    "Artificial Intelligence": "artificial intelligence OR ai OR llm OR generative ai",
    "Cyber Security": "cybersecurity OR security OR infosec",
    "Cloud Computing": "cloud computing OR aws OR azure OR gcp",
    "DevOps": "devops OR ci/cd OR kubernetes OR sre",
}

DEFAULT_CATEGORIES = list(CATEGORY_QUERY_MAP.keys())

CATEGORY_SKILLS_MAP = {
    "Web Development": ["React", "JavaScript", "TypeScript", "CSS", "Performance"],
    "Data Science": ["Python", "Pandas", "SQL", "Statistics", "Visualization"],
    "Artificial Intelligence": ["LLMs", "Prompting", "RAG", "Evaluation", "MLOps"],
    "Cyber Security": ["IAM", "Threat Modeling", "Vulnerability Management", "SOC", "Zero Trust"],
    "Cloud Computing": ["AWS", "Azure", "GCP", "Kubernetes", "Cost Optimization"],
    "DevOps": ["CI/CD", "Docker", "Kubernetes", "Observability", "SRE"],
}

SKILL_KEYWORDS = {
    "React": ["react", "next.js", "frontend"],
    "JavaScript": ["javascript", "js", "ecmascript"],
    "TypeScript": ["typescript", "ts"],
    "CSS": ["css", "tailwind", "styling"],
    "Performance": ["performance", "rendering", "latency"],
    "Python": ["python"],
    "Pandas": ["pandas", "dataframe"],
    "SQL": ["sql", "postgres", "query"],
    "Statistics": ["statistic", "hypothesis", "a/b test", "experiment"],
    "Visualization": ["dashboard", "visualization", "chart"],
    "LLMs": ["llm", "large language model", "gpt", "gen ai"],
    "Prompting": ["prompt", "instruction tuning"],
    "RAG": ["rag", "retrieval"],
    "Evaluation": ["evaluation", "benchmark", "grounding"],
    "MLOps": ["mlops", "model serving", "inference"],
    "IAM": ["iam", "identity", "access control"],
    "Threat Modeling": ["threat model", "attack surface"],
    "Vulnerability Management": ["vulnerability", "cve", "patch"],
    "SOC": ["soc", "incident response", "siem"],
    "Zero Trust": ["zero trust", "mfa", "passkey"],
    "AWS": ["aws", "amazon web services"],
    "Azure": ["azure"],
    "GCP": ["gcp", "google cloud"],
    "Kubernetes": ["kubernetes", "k8s"],
    "Cost Optimization": ["cost", "finops", "spend"],
    "CI/CD": ["ci/cd", "pipeline", "deployment"],
    "Docker": ["docker", "container"],
    "Observability": ["observability", "traces", "metrics", "logs"],
    "SRE": ["sre", "reliability", "slis", "slos"],
}

STOPWORDS = {
    "the",
    "and",
    "for",
    "with",
    "from",
    "that",
    "this",
    "into",
    "about",
    "your",
    "what",
    "when",
    "why",
    "how",
    "new",
    "using",
    "guide",
    "tech",
}

