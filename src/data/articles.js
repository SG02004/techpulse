export const DEFAULT_CATEGORIES = [
  "Web Development",
  "Data Science",
  "Artificial Intelligence",
  "Cyber Security",
  "Cloud Computing",
  "DevOps",
];

export const CATEGORIES = DEFAULT_CATEGORIES;

const RAW_ARTICLES_BY_CATEGORY = {
  "Web Development": [
    {
      id: "web-design-systems",
      title: "Design Systems That Scale Across Product Teams",
      excerpt:
        "How to build reusable UI foundations that reduce drift while keeping shipping velocity high.",
      category: "Web Development",
      level: "Intermediate",
      readTime: "8 min read",
      publishedAt: "2026-02-15",
    },
    {
      id: "web-react-rendering",
      title: "A Practical Guide to React Rendering Performance",
      excerpt:
        "Find and eliminate expensive re-renders with a repeatable profiling workflow and memo strategy.",
      category: "Web Development",
      level: "Intermediate",
      readTime: "10 min read",
      publishedAt: "2026-02-10",
    },
    {
      id: "web-css-architecture",
      title: "Modern CSS Architecture for Component-First Apps",
      excerpt:
        "Structure tokens, utilities, and component styles so your frontend remains maintainable over time.",
      category: "Web Development",
      level: "Beginner",
      readTime: "7 min read",
      publishedAt: "2026-01-29",
    },
    {
      id: "web-accessibility-pipeline",
      title: "Accessibility Checks You Can Automate in CI",
      excerpt:
        "Build accessibility quality gates with linting, automated tests, and review checklists.",
      category: "Web Development",
      level: "Intermediate",
      readTime: "6 min read",
      publishedAt: "2026-01-20",
    },
    {
      id: "web-state-management",
      title: "State Management in 2026: Keep It Simple First",
      excerpt:
        "A decision framework for choosing local state, context, or dedicated state libraries.",
      category: "Web Development",
      level: "Advanced",
      readTime: "9 min read",
      publishedAt: "2026-01-08",
    },
    {
      id: "web-edge-rendering",
      title: "Edge Rendering Patterns for Content-Heavy Platforms",
      excerpt:
        "Reduce latency with caching layers and selective dynamic rendering at the edge.",
      category: "Web Development",
      level: "Advanced",
      readTime: "11 min read",
      publishedAt: "2025-12-22",
    },
  ],
  "Data Science": [
    {
      id: "ds-feature-engineering",
      title: "Feature Engineering Tactics That Still Matter",
      excerpt:
        "Even with strong models, high-quality features can deliver the biggest accuracy jump.",
      category: "Data Science",
      level: "Intermediate",
      readTime: "9 min read",
      publishedAt: "2026-02-14",
    },
    {
      id: "ds-experimentation",
      title: "Experiment Design for Reliable Product Insights",
      excerpt:
        "Avoid false wins with better randomization, power analysis, and guardrail metrics.",
      category: "Data Science",
      level: "Intermediate",
      readTime: "8 min read",
      publishedAt: "2026-02-05",
    },
    {
      id: "ds-cleaning-playbook",
      title: "A Practical Data Cleaning Playbook",
      excerpt:
        "Use repeatable profiling and transformation steps before modeling to reduce noisy output.",
      category: "Data Science",
      level: "Beginner",
      readTime: "7 min read",
      publishedAt: "2026-01-28",
    },
    {
      id: "ds-time-series-basics",
      title: "Forecasting Basics: Time Series Without the Hype",
      excerpt:
        "Build trustworthy baseline forecasts and use diagnostics before moving to complex models.",
      category: "Data Science",
      level: "Beginner",
      readTime: "6 min read",
      publishedAt: "2026-01-15",
    },
    {
      id: "ds-model-monitoring",
      title: "Production Model Monitoring That Actually Works",
      excerpt:
        "Track drift, latency, and quality degradation with actionable alert thresholds.",
      category: "Data Science",
      level: "Advanced",
      readTime: "10 min read",
      publishedAt: "2026-01-05",
    },
    {
      id: "ds-analytics-stories",
      title: "Telling Better Stories with Analytical Dashboards",
      excerpt:
        "Use hierarchy, contrast, and context to make metrics useful for decision-makers.",
      category: "Data Science",
      level: "Beginner",
      readTime: "5 min read",
      publishedAt: "2025-12-18",
    },
  ],
  "Artificial Intelligence": [
    {
      id: "ai-rag-evaluation",
      title: "RAG Evaluation Metrics Beyond Accuracy",
      excerpt:
        "Measure retrieval quality, grounding, and user trust signals to improve real-world assistants.",
      category: "Artificial Intelligence",
      level: "Advanced",
      readTime: "11 min read",
      publishedAt: "2026-02-16",
    },
    {
      id: "ai-llm-cost-controls",
      title: "Controlling LLM Costs in Production",
      excerpt:
        "Token budgeting, caching, and prompt routing strategies that cut spend without hurting UX.",
      category: "Artificial Intelligence",
      level: "Intermediate",
      readTime: "8 min read",
      publishedAt: "2026-02-11",
    },
    {
      id: "ai-prompt-patterns",
      title: "Prompt Design Patterns for Reliable Outputs",
      excerpt:
        "Template constraints, role framing, and examples that improve consistency at scale.",
      category: "Artificial Intelligence",
      level: "Beginner",
      readTime: "7 min read",
      publishedAt: "2026-01-30",
    },
    {
      id: "ai-fine-tuning-signals",
      title: "When Fine-Tuning Beats Prompting",
      excerpt:
        "Identify the signals that justify custom training and avoid premature complexity.",
      category: "Artificial Intelligence",
      level: "Advanced",
      readTime: "9 min read",
      publishedAt: "2026-01-22",
    },
    {
      id: "ai-agent-architecture",
      title: "Agent Architectures: Tool Use and Guardrails",
      excerpt:
        "Design safe task loops with retries, bounded actions, and robust error handling.",
      category: "Artificial Intelligence",
      level: "Intermediate",
      readTime: "10 min read",
      publishedAt: "2026-01-12",
    },
    {
      id: "ai-ethics-practice",
      title: "Responsible AI in Day-to-Day Engineering",
      excerpt:
        "Operational practices teams can adopt immediately for fairness, transparency, and review.",
      category: "Artificial Intelligence",
      level: "Beginner",
      readTime: "6 min read",
      publishedAt: "2025-12-24",
    },
  ],
  "Cyber Security": [
    {
      id: "sec-zero-trust-foundations",
      title: "Zero Trust Foundations for Growing Teams",
      excerpt:
        "Implement identity-first controls gradually without blocking developer productivity.",
      category: "Cyber Security",
      level: "Intermediate",
      readTime: "8 min read",
      publishedAt: "2026-02-13",
    },
    {
      id: "sec-threat-modeling",
      title: "Threat Modeling for Web Products",
      excerpt:
        "Use lightweight attack-surface mapping to prioritize security fixes with high impact.",
      category: "Cyber Security",
      level: "Intermediate",
      readTime: "7 min read",
      publishedAt: "2026-02-04",
    },
    {
      id: "sec-secrets-management",
      title: "Secrets Management Mistakes to Avoid",
      excerpt:
        "A checklist to prevent credential leaks across CI, local dev, and cloud environments.",
      category: "Cyber Security",
      level: "Beginner",
      readTime: "6 min read",
      publishedAt: "2026-01-27",
    },
    {
      id: "sec-api-hardening",
      title: "API Hardening Techniques for Public Services",
      excerpt:
        "Layer rate limits, auth controls, and anomaly detection to reduce abuse risk.",
      category: "Cyber Security",
      level: "Advanced",
      readTime: "10 min read",
      publishedAt: "2026-01-17",
    },
    {
      id: "sec-soc-automation",
      title: "SOC Automation with Realistic Playbooks",
      excerpt:
        "Automate repetitive triage while keeping human judgment where it matters most.",
      category: "Cyber Security",
      level: "Advanced",
      readTime: "9 min read",
      publishedAt: "2026-01-06",
    },
    {
      id: "sec-passwordless-adoption",
      title: "Passwordless Authentication Rollout Guide",
      excerpt:
        "Practical rollout sequence for passkeys and MFA enforcement across organizations.",
      category: "Cyber Security",
      level: "Beginner",
      readTime: "7 min read",
      publishedAt: "2025-12-20",
    },
  ],
  "Cloud Computing": [
    {
      id: "cloud-multi-region",
      title: "Designing Resilient Multi-Region Architectures",
      excerpt:
        "Balance cost and reliability with active-passive and active-active deployment patterns.",
      category: "Cloud Computing",
      level: "Advanced",
      readTime: "12 min read",
      publishedAt: "2026-02-12",
    },
    {
      id: "cloud-cost-observability",
      title: "Cloud Cost Observability for Engineering Teams",
      excerpt:
        "Track spend by service and team with actionable ownership and alerting workflows.",
      category: "Cloud Computing",
      level: "Intermediate",
      readTime: "8 min read",
      publishedAt: "2026-02-03",
    },
    {
      id: "cloud-kubernetes-simplified",
      title: "Kubernetes Operations Simplified",
      excerpt:
        "A practical operations checklist for upgrades, capacity, and workload reliability.",
      category: "Cloud Computing",
      level: "Intermediate",
      readTime: "9 min read",
      publishedAt: "2026-01-26",
    },
    {
      id: "cloud-serverless-workloads",
      title: "Serverless Workloads That Scale Predictably",
      excerpt:
        "Use event-driven designs while managing cold starts, retries, and cost spikes.",
      category: "Cloud Computing",
      level: "Beginner",
      readTime: "7 min read",
      publishedAt: "2026-01-16",
    },
    {
      id: "cloud-iam-governance",
      title: "IAM Governance Patterns for Large Accounts",
      excerpt:
        "Reduce privilege sprawl with role templates, lifecycle policies, and audits.",
      category: "Cloud Computing",
      level: "Advanced",
      readTime: "10 min read",
      publishedAt: "2026-01-09",
    },
    {
      id: "cloud-disaster-recovery",
      title: "Disaster Recovery Testing: From Paper to Practice",
      excerpt:
        "Run repeatable recovery drills with measurable RTO and RPO outcomes.",
      category: "Cloud Computing",
      level: "Beginner",
      readTime: "6 min read",
      publishedAt: "2025-12-19",
    },
  ],
  DevOps: [
    {
      id: "devops-cicd-contracts",
      title: "CI/CD Contracts Between Teams and Pipelines",
      excerpt:
        "Define release expectations and ownership boundaries to reduce deployment friction.",
      category: "DevOps",
      level: "Intermediate",
      readTime: "8 min read",
      publishedAt: "2026-02-09",
    },
    {
      id: "devops-infra-testing",
      title: "Testing Infrastructure as Code Before Merge",
      excerpt:
        "Catch risky infrastructure changes early with policy checks and environment validation.",
      category: "DevOps",
      level: "Intermediate",
      readTime: "7 min read",
      publishedAt: "2026-02-01",
    },
    {
      id: "devops-platform-engineering",
      title: "Platform Engineering Without Internal Complexity",
      excerpt:
        "Create paved roads that improve autonomy instead of adding process bottlenecks.",
      category: "DevOps",
      level: "Advanced",
      readTime: "10 min read",
      publishedAt: "2026-01-24",
    },
    {
      id: "devops-observability-stack",
      title: "Observability Stack Essentials for Product Teams",
      excerpt:
        "Connect logs, metrics, and traces into workflows engineers can actually act on.",
      category: "DevOps",
      level: "Beginner",
      readTime: "6 min read",
      publishedAt: "2026-01-14",
    },
    {
      id: "devops-release-strategies",
      title: "Release Strategies: Blue-Green vs. Canary",
      excerpt:
        "Choose and operationalize rollout strategies based on product risk tolerance.",
      category: "DevOps",
      level: "Intermediate",
      readTime: "9 min read",
      publishedAt: "2026-01-03",
    },
    {
      id: "devops-sre-collaboration",
      title: "SRE and Product Engineering Collaboration Patterns",
      excerpt:
        "Align reliability goals, incident response, and roadmap planning across teams.",
      category: "DevOps",
      level: "Beginner",
      readTime: "7 min read",
      publishedAt: "2025-12-17",
    },
  ],
};

function buildArticleSummary(article) {
  return `This article explains how teams can apply practical tactics in ${article.category} while keeping delivery quality high. It walks through the core idea behind ${article.title}, then breaks the process into small steps you can copy in real projects. You will see common mistakes, how to measure progress, and when to move from beginner patterns to more advanced workflows. By the end, you will have a clear checklist for planning, implementation, and review so your next release is faster, safer, and easier to maintain.`;
}

function buildWhyItMatters(article) {
  return `This ${article.category} update gives practical context you can turn into learning tasks and portfolio experiments this week.`;
}

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeArticle(input, fallbackCategory = "General") {
  // Ensures every article has a complete, UI-safe structure.
  const baseId =
    typeof input.id === "string" && input.id.trim()
      ? input.id.trim()
      : `${slugify(input.title || "article")}-${Date.now()}`;
  const category = input.category?.trim() || fallbackCategory;

  return {
    id: baseId,
    title: input.title?.trim() || "Untitled Article",
    excerpt: input.excerpt?.trim() || "No excerpt available.",
    category,
    level: input.level?.trim() || "Beginner",
    readTime: input.readTime?.trim() || "5 min read",
    publishedAt: input.publishedAt || new Date().toISOString().slice(0, 10),
    image: input.image || `https://picsum.photos/seed/${baseId}/1200/800`,
    url: input.url || "",
    whyItMatters:
      input.whyItMatters ||
      buildWhyItMatters({
        category,
      }),
    skillsCovered: Array.isArray(input.skillsCovered)
      ? input.skillsCovered.filter((skill) => typeof skill === "string" && skill.trim())
      : [],
    summary:
      input.summary ||
      buildArticleSummary({
        title: input.title?.trim() || "Untitled Article",
        category,
      }),
  };
}

export const DEFAULT_ARTICLES = Object.values(RAW_ARTICLES_BY_CATEGORY)
  .flat()
  .map((article) => normalizeArticle(article, article.category));

const dateSorter = (a, b) =>
  new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();

export function getArticlesForCategories(
  selectedCategories = [],
  articles = DEFAULT_ARTICLES,
) {
  // Filters by selected categories and keeps newest items first.
  const selectedSet = new Set(selectedCategories);
  return articles
    .filter((article) => selectedSet.has(article.category))
    .sort(dateSorter);
}

export function getFeaturedArticle(
  selectedCategories = [],
  articles = DEFAULT_ARTICLES,
) {
  // Featured article is the first (newest) item from filtered category list.
  const categoryArticles = getArticlesForCategories(selectedCategories, articles);
  return categoryArticles[0] ?? null;
}
