import { z } from "zod";

export const skillSchema = z.object({
  name: z.string().min(1).max(60),
  level: z.enum(["Beginner", "Intermediate", "Advanced"]),
  category: z.enum(["Technical", "Professional"]),
});
export type Skill = z.infer<typeof skillSchema>;

export const profileSchema = z.object({
  full_name: z.string().min(2).max(100),
  qualification: z.string().min(2).max(100),
  college: z.string().max(150),
  graduation_year: z.number().int().min(2000).max(2050),
  experience: z.enum(["Beginner", "Intermediate", "Advanced"]),
  career: z.string().min(3).max(100),
  daily_hours: z.number().min(0.5).max(12),
  interests: z.string().max(1000),
});
export type Profile = z.infer<typeof profileSchema>;

export function isProfileCompleteForRoadmap(profile: Profile): boolean {
  return (
    profile.full_name.trim().length >= 2 &&
    profile.qualification.trim().length >= 2 &&
    profile.career.trim().length >= 3
  );
}

export const demoProfile: Profile = {
  full_name: "Demo Student",
  qualification: "B.Tech Computer Science",
  college: "SmartSphere College",
  graduation_year: 2027,
  experience: "Beginner",
  career: "Full Stack Developer",
  daily_hours: 2,
  interests: "Building useful web applications",
};

export const demoSkills: Skill[] = [
  { name: "HTML", level: "Advanced", category: "Technical" },
  { name: "CSS", level: "Intermediate", category: "Technical" },
  { name: "JavaScript", level: "Beginner", category: "Technical" },
];

export const resourceTopicCategories = [
  "Programming",
  "Web Development",
  "AI and Machine Learning",
  "Data Science",
  "Cybersecurity",
  "Cloud Computing",
  "UI/UX",
  "Business and Communication Skills",
] as const;
export type ResourceTopicCategory = (typeof resourceTopicCategories)[number];

export type ResourceProgressStatus = "not_started" | "in_progress" | "completed";

export const requirementSchema = z.object({
  name: z.string().min(1),
  required_level: skillSchema.shape.level,
  weight: z.number().positive(),
  category: skillSchema.shape.category,
  foundational: z.boolean(),
  reason: z.string(),
});
export type Requirement = z.infer<typeof requirementSchema>;

export type CareerRole = {
  id: string;
  title: string;
  category: string;
  description: string;
  skills: string[];
  requirements: Requirement[];
};

const careerDefinitions: Array<{
  id: string;
  title: string;
  category: string;
  description: string;
  skills: string[];
  supportingSkills: string[];
  reasons: Record<string, string>;
}> = [
    {
      id: "full-stack",
      title: "Full Stack Developer",
      category: "Development",
      description: "Bring ideas to life, from intuitive interfaces to reliable server-side systems.",
      skills: ["HTML", "CSS", "JavaScript", "React", "Node.js", "SQL", "Git", "APIs"],
      supportingSkills: ["Communication", "Problem-solving"],
      reasons: {
        HTML: "Structures accessible semantic web pages across every frontend feature.",
        CSS: "Controls responsive layouts, spacing and consistent visual hierarchy.",
        JavaScript: "Powers interactive browser behavior and full stack application logic.",
        React: "Builds reusable, stateful user interfaces for modern web apps.",
        "Node.js": "Runs server-side APIs, validation and business workflows.",
        SQL: "Queries and models relational application data reliably.",
        Git: "Tracks changes and supports collaborative team workflows.",
        APIs: "Connects client interfaces cleanly with backend services and databases.",
      },
    },
    {
      id: "frontend",
      title: "Frontend Developer",
      category: "Development",
      description: "Craft fast, accessible web experiences that people love to use.",
      skills: ["HTML", "CSS", "JavaScript", "React", "Git"],
      supportingSkills: ["Accessibility", "Communication"],
      reasons: {
        HTML: "Forms the accessible structural backbone of every web interface.",
        CSS: "Delivers responsive design across desktop, tablet and mobile screens.",
        JavaScript: "Drives client-side interactivity, state management and async requests.",
        React: "Creates modular UI components and predictable state updates.",
        Git: "Coordinates feature branches and code reviews safely.",
      },
    },
    {
      id: "backend",
      title: "Backend Developer",
      category: "Development",
      description: "Design the services, databases and APIs behind great digital products.",
      skills: ["Node.js", "SQL", "APIs", "Git"],
      supportingSkills: ["Security", "Problem-solving"],
      reasons: {
        "Node.js": "Executes server-side request handling and service integrations.",
        SQL: "Manages persistent schemas, queries and relational integrity.",
        APIs: "Exposes secure, well-structured contracts for clients and services.",
        Git: "Supports versioned releases and reliable rollbacks.",
      },
    },
    {
      id: "software",
      title: "Software Engineer",
      category: "Development",
      description: "Solve real-world problems through thoughtful, reliable software.",
      skills: ["JavaScript", "Algorithms", "Git", "SQL"],
      supportingSkills: ["Problem-solving", "Teamwork"],
      reasons: {
        JavaScript: "Builds maintainable application logic and automated tests.",
        Algorithms: "Improves efficiency, data modeling and technical interview readiness.",
        Git: "Enables clean version history and collaborative engineering.",
        SQL: "Supports structured data storage and accurate reporting.",
      },
    },
    {
      id: "analyst",
      title: "Data Analyst",
      category: "Data & AI",
      description: "Find the stories in data and translate them into actionable insights.",
      skills: ["Python", "SQL", "Excel", "Statistics"],
      supportingSkills: ["Communication", "Problem-solving"],
      reasons: {
        Python: "Automates data cleaning, exploration and reproducible analysis.",
        SQL: "Extracts, joins and aggregates business data from databases.",
        Excel: "Supports quick pivot modeling, validation and stakeholder reporting.",
        Statistics: "Ensures comparisons, trends and summaries are valid.",
      },
    },
    {
      id: "scientist",
      title: "Data Scientist",
      category: "Data & AI",
      description: "Use statistics and predictive models to answer complex questions.",
      skills: ["Python", "SQL", "Statistics", "Machine Learning"],
      supportingSkills: ["Communication", "Problem-solving"],
      reasons: {
        Python: "Powers end-to-end data pipelines, modeling and evaluation.",
        SQL: "Retrieves training and evaluation datasets from relational stores.",
        Statistics: "Guides hypothesis testing, feature selection and error analysis.",
        "Machine Learning": "Builds and validates predictive models on real datasets.",
      },
    },
    {
      id: "ml",
      title: "AI/ML Engineer",
      category: "Data & AI",
      description: "Build, evaluate and deploy intelligent machine learning systems.",
      skills: ["Python", "Machine Learning", "Statistics", "Git"],
      supportingSkills: ["APIs", "Problem-solving"],
      reasons: {
        Python: "Serves as the core language for ML frameworks and data pipelines.",
        "Machine Learning": "Covers model training, validation, tuning and deployment.",
        Statistics: "Measures model performance, bias and generalization.",
        Git: "Versions code, experiments and reproducible workflows.",
      },
    },
    {
      id: "security",
      title: "Cybersecurity Analyst",
      category: "Infrastructure",
      description: "Protect digital systems and investigate security vulnerabilities.",
      skills: ["Networking", "Linux", "Security", "Python"],
      supportingSkills: ["Communication", "Problem-solving"],
      reasons: {
        Networking: "Explains packets, protocols, ports and traffic anomalies.",
        Linux: "Supports log inspection, hardening and security tooling.",
        Security: "Covers threat modeling, OWASP risks and defensive controls.",
        Python: "Automates triage, parsing and security verification scripts.",
      },
    },
    {
      id: "cloud",
      title: "Cloud Engineer",
      category: "Infrastructure",
      description: "Create resilient and scalable infrastructure in the cloud.",
      skills: ["AWS", "Linux", "Networking", "Git"],
      supportingSkills: ["Security", "Communication"],
      reasons: {
        AWS: "Provides core compute, storage, IAM and managed cloud services.",
        Linux: "Underpins cloud instances, containers and server administration.",
        Networking: "Configures VPCs, routing, DNS and secure access boundaries.",
        Git: "Maintains infrastructure-as-code and deployment pipelines.",
      },
    },
    {
      id: "design",
      title: "UI/UX Designer",
      category: "Design",
      description: "Turn research into intuitive, accessible digital experiences.",
      skills: ["Figma", "User Research", "Prototyping", "Accessibility"],
      supportingSkills: ["Communication", "Teamwork"],
      reasons: {
        Figma: "Creates structured design systems, components and handoff specs.",
        "User Research": "Grounds product flows in real student and user needs.",
        Prototyping: "Tests user journeys early before engineering build-out.",
        Accessibility: "Ensures inclusive contrast, keyboard navigation and clarity.",
      },
    },
    {
      id: "devops",
      title: "DevOps Engineer",
      category: "Infrastructure",
      description: "Automate delivery and keep production systems reliable.",
      skills: ["Linux", "Docker", "Git", "AWS"],
      supportingSkills: ["Networking", "Teamwork"],
      reasons: {
        Linux: "Forms the foundation for build runners, servers and automation.",
        Docker: "Packages consistent runtime environments across dev and production.",
        Git: "Drives CI/CD triggers, pull requests and release workflows.",
        AWS: "Hosts scalable cloud deployments and observability stacks.",
      },
    },
    {
      id: "mobile",
      title: "Mobile Application Developer",
      category: "Development",
      description: "Create engaging apps for mobile devices and cross-platform users.",
      skills: ["JavaScript", "React Native", "APIs", "Git"],
      supportingSkills: ["Accessibility", "Communication"],
      reasons: {
        JavaScript: "Powers cross-platform mobile logic and state management.",
        "React Native": "Builds native-feeling iOS and Android screens from shared code.",
        APIs: "Connects mobile apps to authentication and live backend data.",
        Git: "Supports iterative mobile releases and team collaboration.",
      },
    },
  ];

export function buildDefaultRequirements(
  careerTitle: string,
  skills: string[],
  reasons: Record<string, string> = {},
): Requirement[] {
  return skills.map((name, index) => ({
    name,
    required_level: index < 3 ? "Advanced" : "Intermediate",
    weight: index < 3 ? 2 : 1,
    category: "Technical",
    foundational: index < 3,
    reason: reasons[name] ?? `${name} supports practical work as a ${careerTitle}.`,
  }));
}

export const careers: Array<CareerRole & { supportingSkills: string[] }> = careerDefinitions.map(
  (c) => ({
    id: c.id,
    title: c.title,
    category: c.category,
    description: c.description,
    skills: c.skills,
    supportingSkills: c.supportingSkills,
    requirements: buildDefaultRequirements(c.title, c.skills, c.reasons),
  }),
);

export function defaultRequirements(career: string): Requirement[] {
  const found = careers.find((c) => c.title === career);
  return found ? found.requirements : [];
}

export const learningResourceSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().default(""),
  url: z.url(),
  skill: z.string(),
  category: z.string(),
  topic: z.enum(resourceTopicCategories).optional(),
  difficulty: z.string(),
  covered_skills: z.array(z.string()),
  platform: z.string(),
  pricing: z.string(),
});
export type LearningResource = z.infer<typeof learningResourceSchema>;

export const resources: LearningResource[] = [
  {
    id: "mdn",
    title: "MDN Web Docs: Learn Web Development",
    description: "A practical foundation for HTML, CSS, JavaScript, APIs and accessibility.",
    url: "https://developer.mozilla.org/en-US/docs/Learn_web_development",
    skill: "JavaScript",
    category: "Documentation",
    topic: "Web Development",
    difficulty: "Beginner",
    covered_skills: ["HTML", "CSS", "JavaScript", "Accessibility", "APIs"],
    platform: "MDN Web Docs",
    pricing: "Free",
  },
  {
    id: "w3-html",
    title: "W3Schools HTML & CSS Tutorial",
    description: "Interactive examples and quick references for semantic HTML and CSS layouts.",
    url: "https://www.w3schools.com/html/",
    skill: "HTML",
    category: "Practice",
    topic: "Web Development",
    difficulty: "Beginner",
    covered_skills: ["HTML", "CSS"],
    platform: "W3Schools",
    pricing: "Free",
  },
  {
    id: "react",
    title: "React: Learn",
    description: "Official guide to components, state, effects and interactive interfaces.",
    url: "https://react.dev/learn",
    skill: "React",
    category: "Documentation",
    topic: "Web Development",
    difficulty: "Beginner",
    covered_skills: ["React", "JavaScript"],
    platform: "React Official Docs",
    pricing: "Free",
  },
  {
    id: "node",
    title: "Node.js: Learn",
    description: "Explore server-side JavaScript, async patterns and backend APIs.",
    url: "https://nodejs.org/en/learn",
    skill: "Node.js",
    category: "Documentation",
    topic: "Web Development",
    difficulty: "Intermediate",
    covered_skills: ["Node.js", "APIs", "JavaScript"],
    platform: "Node.js Official Docs",
    pricing: "Free",
  },
  {
    id: "mdn-http",
    title: "MDN HTTP & REST APIs Overview",
    description: "Understand HTTP methods, status codes, headers and API architecture.",
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP",
    skill: "APIs",
    category: "Documentation",
    topic: "Web Development",
    difficulty: "Intermediate",
    covered_skills: ["APIs", "Networking"],
    platform: "MDN Web Docs",
    pricing: "Free",
  },
  {
    id: "fcc",
    title: "freeCodeCamp Curriculum",
    description: "Free interactive coding curricula and hands-on full stack projects.",
    url: "https://www.freecodecamp.org/learn/",
    skill: "Web Development",
    category: "Course",
    topic: "Web Development",
    difficulty: "Beginner",
    covered_skills: [
      "HTML",
      "CSS",
      "JavaScript",
      "React",
      "Node.js",
      "SQL",
      "Git",
      "APIs",
      "Algorithms",
      "Python",
    ],
    platform: "freeCodeCamp",
    pricing: "Free",
  },
  {
    id: "odin",
    title: "The Odin Project",
    description: "A structured, project-based path to full stack web development.",
    url: "https://www.theodinproject.com/paths",
    skill: "Web Development",
    category: "Project-based",
    topic: "Web Development",
    difficulty: "Intermediate",
    covered_skills: ["HTML", "CSS", "JavaScript", "React", "Node.js", "SQL", "Git", "APIs"],
    platform: "The Odin Project",
    pricing: "Free",
  },
  {
    id: "python",
    title: "The Python Tutorial",
    description: "The official introduction to Python syntax, data structures and modules.",
    url: "https://docs.python.org/3/tutorial/",
    skill: "Python",
    category: "Documentation",
    topic: "Programming",
    difficulty: "Beginner",
    covered_skills: ["Python", "Algorithms"],
    platform: "Python Official Docs",
    pricing: "Free",
  },
  {
    id: "typescript",
    title: "TypeScript Handbook",
    description: "Official guide to static types, interfaces and safer JavaScript engineering.",
    url: "https://www.typescriptlang.org/docs/",
    skill: "Algorithms",
    category: "Documentation",
    topic: "Programming",
    difficulty: "Intermediate",
    covered_skills: ["JavaScript", "Algorithms"],
    platform: "TypeScript Docs",
    pricing: "Free",
  },
  {
    id: "git",
    title: "Pro Git Book",
    description: "Version control fundamentals, branching, rebasing and team workflows.",
    url: "https://git-scm.com/book/en/v2",
    skill: "Git",
    category: "Book",
    topic: "Programming",
    difficulty: "Beginner",
    covered_skills: ["Git"],
    platform: "Git Official Docs",
    pricing: "Free",
  },
  {
    id: "sql",
    title: "SQLBolt Interactive SQL",
    description: "Interactive browser lessons for querying and joining relational data.",
    url: "https://sqlbolt.com/",
    skill: "SQL",
    category: "Practice",
    topic: "Data Science",
    difficulty: "Beginner",
    covered_skills: ["SQL"],
    platform: "SQLBolt",
    pricing: "Free",
  },
  {
    id: "w3-sql",
    title: "W3Schools SQL Tutorial",
    description: "Clear SQL query examples, joins and database exercises.",
    url: "https://www.w3schools.com/sql/",
    skill: "SQL",
    category: "Practice",
    topic: "Data Science",
    difficulty: "Beginner",
    covered_skills: ["SQL"],
    platform: "W3Schools",
    pricing: "Free",
  },
  {
    id: "w3-excel",
    title: "W3Schools Excel Tutorial",
    description: "Formulas, functions, charts and data summaries in spreadsheets.",
    url: "https://www.w3schools.com/excel/",
    skill: "Excel",
    category: "Practice",
    topic: "Data Science",
    difficulty: "Beginner",
    covered_skills: ["Excel"],
    platform: "W3Schools",
    pricing: "Free",
  },
  {
    id: "kaggle",
    title: "Kaggle Learn Micro-Courses",
    description: "Short hands-on Python, SQL, pandas and machine learning courses.",
    url: "https://www.kaggle.com/learn",
    skill: "Data Science",
    category: "Course",
    topic: "Data Science",
    difficulty: "Beginner",
    covered_skills: ["Python", "SQL", "Statistics", "Machine Learning", "Excel"],
    platform: "Kaggle",
    pricing: "Free",
  },
  {
    id: "google-ml",
    title: "Google Machine Learning Crash Course",
    description: "Applied machine learning concepts, metrics and real-world engineering.",
    url: "https://developers.google.com/machine-learning/crash-course",
    skill: "Machine Learning",
    category: "Course",
    topic: "AI and Machine Learning",
    difficulty: "Intermediate",
    covered_skills: ["Machine Learning", "Python", "Statistics"],
    platform: "Google Developers",
    pricing: "Free",
  },
  {
    id: "khan-stats",
    title: "Khan Academy Statistics & Probability",
    description: "Foundational probability, distributions and statistical inference.",
    url: "https://www.khanacademy.org/math/statistics-probability",
    skill: "Statistics",
    category: "Course",
    topic: "AI and Machine Learning",
    difficulty: "Beginner",
    covered_skills: ["Statistics"],
    platform: "Khan Academy",
    pricing: "Free",
  },
  {
    id: "owasp",
    title: "OWASP Web Security Testing Guide",
    description: "Open community methodology for testing and securing web applications.",
    url: "https://owasp.org/www-project-web-security-testing-guide/",
    skill: "Security",
    category: "Documentation",
    topic: "Cybersecurity",
    difficulty: "Intermediate",
    covered_skills: ["Security", "APIs", "Networking"],
    platform: "OWASP",
    pricing: "Free",
  },
  {
    id: "ms-learn",
    title: "Microsoft Learn Cloud & Security Paths",
    description: "Free role-based cloud, Linux, networking and security modules.",
    url: "https://learn.microsoft.com/en-us/training/",
    skill: "Networking",
    category: "Course",
    topic: "Cloud Computing",
    difficulty: "Beginner",
    covered_skills: ["Networking", "Security", "Linux", "AWS", "Python"],
    platform: "Microsoft Learn",
    pricing: "Free",
  },
  {
    id: "linux",
    title: "Linux Journey",
    description: "Interactive chapters covering the shell, permissions and Linux administration.",
    url: "https://linuxjourney.com/",
    skill: "Linux",
    category: "Course",
    topic: "Cloud Computing",
    difficulty: "Beginner",
    covered_skills: ["Linux", "Networking"],
    platform: "Linux Journey",
    pricing: "Free",
  },
  {
    id: "docker",
    title: "Docker: Get Started",
    description: "Official guide to containers, Dockerfiles and multi-service local stacks.",
    url: "https://docs.docker.com/get-started/",
    skill: "Docker",
    category: "Documentation",
    topic: "Cloud Computing",
    difficulty: "Beginner",
    covered_skills: ["Docker", "Linux"],
    platform: "Docker Official Docs",
    pricing: "Free",
  },
  {
    id: "aws",
    title: "AWS Skill Builder",
    description: "Explore cloud architecture and AWS labs; some offerings require payment.",
    url: "https://skillbuilder.aws/",
    skill: "AWS",
    category: "Course",
    topic: "Cloud Computing",
    difficulty: "Intermediate",
    covered_skills: ["AWS", "Networking"],
    platform: "AWS Skill Builder",
    pricing: "Free & paid",
  },
  {
    id: "figma",
    title: "Figma Resource Library",
    description: "Explore design systems, user research, prototyping and UI workflows.",
    url: "https://www.figma.com/resource-library/",
    skill: "Figma",
    category: "Articles",
    topic: "UI/UX",
    difficulty: "Beginner",
    covered_skills: ["Figma", "User Research", "Prototyping", "Accessibility"],
    platform: "Figma",
    pricing: "Free",
  },
  {
    id: "webdev-a11y",
    title: "web.dev Learn Accessibility",
    description: "Practical accessibility patterns from Google Developers for modern apps.",
    url: "https://web.dev/learn/accessibility",
    skill: "Accessibility",
    category: "Course",
    topic: "UI/UX",
    difficulty: "Beginner",
    covered_skills: ["Accessibility", "HTML", "CSS", "User Research"],
    platform: "Google Developers",
    pricing: "Free",
  },
  {
    id: "react-native",
    title: "React Native Documentation",
    description: "Official guide to building cross-platform iOS and Android apps.",
    url: "https://reactnative.dev/docs/getting-started",
    skill: "React Native",
    category: "Documentation",
    topic: "Web Development",
    difficulty: "Intermediate",
    covered_skills: ["React Native", "JavaScript", "React", "APIs"],
    platform: "React Native Docs",
    pricing: "Free",
  },
  {
    id: "communication",
    title: "Communication & Soft Skills Guide",
    description: "Practical communication, teamwork, leadership and presentation techniques.",
    url: "https://www.skillsyouneed.com/ips/communication-skills.html",
    skill: "Communication",
    category: "Articles",
    topic: "Business and Communication Skills",
    difficulty: "Beginner",
    covered_skills: ["Communication", "Teamwork", "Leadership", "Adaptability", "Problem-solving"],
    platform: "SkillsYouNeed",
    pricing: "Free",
  },
];

export function resolveResourceTopic(resource: LearningResource): ResourceTopicCategory {
  if (resource.topic && resourceTopicCategories.includes(resource.topic)) {
    return resource.topic;
  }
  const skillKey = normalizeSkill(resource.skill);
  if (["machine learning", "statistics"].includes(skillKey)) return "AI and Machine Learning";
  if (["sql", "excel", "data science"].includes(skillKey)) return "Data Science";
  if (["security"].includes(skillKey)) return "Cybersecurity";
  if (["aws", "docker", "linux", "networking"].includes(skillKey)) return "Cloud Computing";
  if (["figma", "user research", "prototyping", "accessibility"].includes(skillKey)) return "UI/UX";
  if (["communication", "teamwork", "leadership", "adaptability"].includes(skillKey)) {
    return "Business and Communication Skills";
  }
  if (["python", "git", "algorithms"].includes(skillKey)) return "Programming";
  return "Web Development";
}

const aliases: Record<string, string> = {
  reactjs: "react",
  "react.js": "react",
  nodejs: "node.js",
  node: "node.js",
  js: "javascript",
  ecmascript: "javascript",
  es6: "javascript",
  ts: "javascript",
  typescript: "javascript",
  html5: "html",
  css3: "css",
  postgresql: "sql",
  postgres: "sql",
  mysql: "sql",
  sqlite: "sql",
  "rest api": "apis",
  "rest apis": "apis",
  "restful api": "apis",
  "api development": "apis",
  ml: "machine learning",
  "deep learning": "machine learning",
  "scikit-learn": "machine learning",
  py: "python",
  python3: "python",
  "amazon web services": "aws",
  github: "git",
  gitlab: "git",
  cybersecurity: "security",
  infosec: "security",
  owasp: "security",
  a11y: "accessibility",
  wcag: "accessibility",
  "ux research": "user research",
  "problem solving": "problem-solving",
  dsa: "algorithms",
  "data structures": "algorithms",
  spreadsheets: "excel",
};

export function normalizeSkill(name: string): string {
  const key = name.toLowerCase().trim();
  return aliases[key] ?? key;
}

export const levelWeights: Record<Skill["level"], number> = {
  Beginner: 0.3,
  Intermediate: 0.65,
  Advanced: 1,
};

export function analyzeSkills(
  skills: Skill[],
  career: string,
  requirements: Requirement[] = defaultRequirements(career),
) {
  const rows = requirements.map((r) => {
    const found = skills
      .filter((s) => normalizeSkill(s.name) === normalizeSkill(r.name))
      .sort((a, b) => levelWeights[b.level] - levelWeights[a.level])[0];
    const credit = found ? levelWeights[found.level] : 0;
    const requiredCredit = levelWeights[r.required_level];
    const status: "Acquired" | "Developing" | "Missing" = found
      ? credit >= requiredCredit
        ? "Acquired"
        : "Developing"
      : "Missing";
    const deficit = Math.max(0, requiredCredit - credit);
    const score = r.weight * deficit + (r.foundational && deficit > 0 ? 0.5 : 0);
    const priority: "None" | "High" | "Medium" | "Low" =
      deficit === 0 ? "None" : score >= 1 ? "High" : score >= 0.5 ? "Medium" : "Low";
    return {
      ...r,
      credit,
      requiredCredit,
      level: (found?.level ?? "Missing") as Skill["level"] | "Missing",
      status,
      deficit,
      priority,
      priorityScore: score,
    };
  });
  const total = rows.reduce((s, r) => s + r.weight, 0);
  return {
    rows,
    percentage: total
      ? Math.round((100 * rows.reduce((s, r) => s + r.weight * r.credit, 0)) / total)
      : 0,
    acquired: rows.filter((r) => r.status === "Acquired").length,
    developing: rows.filter((r) => r.status === "Developing").length,
    missing: rows.filter((r) => r.status === "Missing").length,
  };
}

export function priorityGaps(analysis: ReturnType<typeof analyzeSkills>) {
  return analysis.rows
    .filter((r) => r.status !== "Acquired")
    .sort((a, b) => b.priorityScore - a.priorityScore || a.name.localeCompare(b.name));
}

export function personalizedResources(library: LearningResource[], gapSkills: string[]) {
  const keys = new Set(gapSkills.map(normalizeSkill).filter(Boolean));
  if (!keys.size) return [];
  return library
    .map((resource) => {
      const covered = new Set([resource.skill, ...resource.covered_skills].map(normalizeSkill));
      const matchedCount = [...keys].filter((k) => covered.has(k)).length;
      return { resource, matchedCount };
    })
    .filter((item) => item.matchedCount > 0)
    .sort(
      (a, b) =>
        Number(a.resource.pricing !== "Free") - Number(b.resource.pricing !== "Free") ||
        b.matchedCount - a.matchedCount ||
        a.resource.title.localeCompare(b.resource.title),
    )
    .map((item) => item.resource);
}

export function suggestBestResources(
  library: LearningResource[],
  targetSkills: string[],
  statuses: Record<string, ResourceProgressStatus> = {},
  limit = 3,
): LearningResource[] {
  const keys = new Set(targetSkills.map(normalizeSkill).filter(Boolean));
  const incomplete = library.filter((r) => statuses[r.id] !== "completed");
  const pool = incomplete.length ? incomplete : library;

  return pool
    .map((resource) => {
      const covered = new Set([resource.skill, ...resource.covered_skills].map(normalizeSkill));
      const matchedCount = [...keys].filter((k) => covered.has(k)).length;
      const statusRank =
        statuses[resource.id] === "in_progress" ? 0 : statuses[resource.id] === "completed" ? 2 : 1;
      return {
        resource,
        matchedCount,
        statusRank,
        isFree: resource.pricing === "Free" ? 0 : 1,
      };
    })
    .filter((item) => (keys.size ? item.matchedCount > 0 : true))
    .sort(
      (a, b) =>
        b.matchedCount - a.matchedCount ||
        a.statusRank - b.statusRank ||
        a.isFree - b.isFree ||
        a.resource.title.localeCompare(b.resource.title),
    )
    .slice(0, limit)
    .map((item) => item.resource);
}

export function profileCompletion(p: Profile): number {
  const fields = [
    p.full_name.trim().length >= 2,
    p.qualification.trim().length >= 2,
    Boolean(p.college.trim()),
    p.graduation_year >= 2000,
    Boolean(p.career),
    p.daily_hours > 0,
    Boolean(p.interests.trim()),
  ];
  return Math.round((fields.filter(Boolean).length / fields.length) * 100);
}

export const durationSchema = z.union([z.literal(3), z.literal(6), z.literal(12)]);
export type DurationMonths = z.infer<typeof durationSchema>;

export function learningBudget(months: DurationMonths, dailyHours: number) {
  return { weeks: months * 4, hours: Math.round(months * 4 * 5 * dailyHours) };
}

export function recognizeResumeSkills(text: string, knownSkills: string[]): string[] {
  const lowered = text.toLowerCase();
  const tokens = new Set([...knownSkills, ...Object.keys(aliases)]);
  const found = new Set<string>();
  for (const name of tokens) {
    const escaped = name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, "i").test(lowered)) {
      const normalized = normalizeSkill(name);
      const canonical = knownSkills.find((s) => normalizeSkill(s) === normalized);
      if (canonical) found.add(canonical);
    }
  }
  return [...found].sort();
}

export function mergeConfirmedSkills(existing: Skill[], names: string[]): Skill[] {
  const keys = new Set(existing.map((s) => normalizeSkill(s.name)));
  return [
    ...existing,
    ...names
      .filter((name) => {
        const key = normalizeSkill(name);
        if (keys.has(key)) return false;
        keys.add(key);
        return true;
      })
      .map((name) => ({
        name,
        level: "Beginner" as const,
        category: [
          "Communication",
          "Teamwork",
          "Leadership",
          "Adaptability",
          "Problem-solving",
        ].includes(name)
          ? ("Professional" as const)
          : ("Technical" as const),
      })),
  ];
}

export const phaseSchema = z.object({
  title: z.string(),
  objective: z.string(),
  skills: z.array(z.string()),
  hours: z.number().positive(),
  weeks: z.number().int().positive(),
  tasks: z.array(z.string()).min(2).max(10),
  weekly_targets: z.array(z.string()),
  exercise: z.string(),
  project: z.string(),
  resource_ids: z.array(z.string()),
});

export const roadmapSchema = z.object({
  duration_months: durationSchema.optional(),
  planning_note: z.string().optional(),
  objective: z.string(),
  phases: z.array(phaseSchema).min(3).max(8),
  portfolio_project: z.string(),
  interview_topics: z.array(z.string()),
  milestones: z.array(z.string()),
});
export type Roadmap = z.infer<typeof roadmapSchema>;

export function makeDemoRoadmap(
  profile: Profile,
  skills: Skill[],
  durationMonths: DurationMonths = 6,
): Roadmap {
  const role = careers.find((c) => c.title === profile.career) ?? careers[0];
  const gap = analyzeSkills(skills, profile.career);
  const missing = priorityGaps(gap).map((r) => r.name);
  const knownSkillNames = skills.map((sk) => sk.name);
  const req = role?.skills ?? [];
  const scale = durationMonths === 3 ? 0.65 : durationMonths === 12 ? 1.5 : 1;
  const budget = learningBudget(durationMonths, profile.daily_hours);

  const foundationFocus = missing.slice(0, 2).length
    ? missing.slice(0, 2)
    : knownSkillNames.slice(0, 3).length
      ? knownSkillNames.slice(0, 3)
      : req.slice(0, 3);

  const basePhases = [
    {
      title: "Build on known skills & core foundations",
      skills: foundationFocus,
      hours: Math.max(15, Math.round(28 * scale)),
      objective: knownSkillNames.length
        ? `Consolidate known skills (${knownSkillNames.join(", ")}) and bridge immediate gaps for ${profile.career}.`
        : "Strengthen core concepts through deliberate, hands-on practice.",
      tasks: [
        "Review core concepts and document your learning",
        "Complete three guided exercises",
        "Build and review a foundational mini project",
      ],
      project: "A small interactive project demonstrating your core skills",
      resource_ids: [
        profile.career.includes("Data") || profile.career.includes("ML") ? "python" : "mdn",
        "fcc",
      ],
    },
    {
      title: "Develop role-specific gap skills",
      skills: missing.slice(0, 3).length ? missing.slice(0, 3) : req.slice(1, 4),
      hours: Math.max(20, Math.round(42 * scale)),
      objective: "Practice the tools and techniques most relevant to your chosen role.",
      tasks: [
        "Work through the official learning guide",
        "Build a feature using your priority skills",
        "Review your work and write tests",
      ],
      project: `A working ${profile.career} practice project`,
      resource_ids: profile.career.includes("Data") ? ["kaggle", "sql"] : ["react", "git"],
    },
    {
      title: "Connect, test & deploy",
      skills: missing.slice(3).length ? missing.slice(3) : req.slice(3),
      hours: Math.max(20, Math.round(42 * scale)),
      objective: "Integrate your work, validate quality and share it with others.",
      tasks: [
        "Connect your project to real data",
        "Add validation, tests and error handling",
        "Publish your project and write a clear README",
      ],
      project: "An integrated project with documented testing and deployment",
      resource_ids: ["node", "git", "sql"],
    },
    {
      title: "Portfolio & placement preparation",
      skills: ["Communication", "Problem-solving"],
      hours: Math.max(15, Math.round(28 * scale)),
      objective: "Turn your learning into evidence and prepare to discuss it confidently.",
      tasks: [
        "Polish your portfolio project and resume",
        "Practice five role-specific interview questions",
        "Present your project and reflect on feedback",
      ],
      project: "A polished portfolio case study with a project walkthrough",
      resource_ids: ["git", "communication"],
    },
  ];
  const totalPlannedHours = basePhases.reduce((sum, p) => sum + p.hours, 0);
  const planningNote =
    totalPlannedHours > budget.hours
      ? `At ${profile.daily_hours} hours/day over ${durationMonths} months (~${budget.hours} study hours), focus on High Priority skills first or extend your timeline.`
      : `Paced for ${durationMonths} months (~${budget.hours} available hours at ${profile.daily_hours} hrs/day, 5 days/week).`;

  return {
    duration_months: durationMonths,
    planning_note: planningNote,
    objective: `Build practical readiness for a ${profile.career} role over ${durationMonths} months at ${profile.daily_hours} learning hours per day.`,
    phases: basePhases.map((p) => ({
      ...p,
      weeks: Math.max(1, Math.ceil(p.hours / (profile.daily_hours * 5))),
      weekly_targets: p.tasks.map((t) => t),
      exercise: "Practice the current skill, record obstacles and explain your solution.",
    })),
    portfolio_project: `Create and document a complete ${profile.career} portfolio project that solves a problem in ${profile.interests || "your college community"}.`,
    interview_topics: [
      "Explain a project and its trade-offs",
      "Core role-specific concepts",
      "Debugging and problem-solving",
      "Teamwork and communication",
    ],
    milestones: [
      "Foundation project reviewed",
      "Role-specific project completed",
      "Integrated project published",
      "Portfolio and interview practice completed",
    ],
  };
}

export function completion(roadmap: Roadmap | null, completed: Record<string, string>) {
  const tasks = roadmap?.phases.reduce((n, p) => n + p.tasks.length, 0) ?? 0;
  const done =
    roadmap?.phases.reduce(
      (n, p, i) => n + p.tasks.filter((_, j) => Boolean(completed[`${i}-${j}`])).length,
      0,
    ) ?? 0;
  return { tasks, done, percentage: tasks ? Math.round((done / tasks) * 100) : 0 };
}

export const allKnownSkills: string[] = Array.from(
  new Set([
    ...careers.flatMap((c) => [...c.skills, ...c.supportingSkills]),
    "TypeScript",
    "Communication",
    "Teamwork",
    "Leadership",
    "Problem-solving",
    "Adaptability",
  ]),
).sort();