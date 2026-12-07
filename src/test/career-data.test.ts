import { describe, expect, it } from "vitest";
import {
  allKnownSkills,
  analyzeSkills,
  careers,
  completion,
  defaultRequirements,
  learningBudget,
  makeDemoRoadmap,
  mergeConfirmedSkills,
  normalizeSkill,
  personalizedResources,
  priorityGaps,
  profileCompletion,
  demoProfile,
  recognizeResumeSkills,
  resolveResourceTopic,
  resources,
  resourceTopicCategories,
} from "@/lib/career-data";

describe("CareerPilot domain logic", () => {
  it("calculates weighted skill alignment with 30% / 65% / 100% / 0% credits", () => {
    const reqs = defaultRequirements("Full Stack Developer");
    // Full Stack Developer has 8 skills: first 3 (HTML, CSS, JS) weight 2 Advanced, remaining 5 weight 1 Intermediate.
    // Total weight = 2*3 + 1*5 = 11.
    const result = analyzeSkills(
      [
        { name: "HTML5", level: "Advanced", category: "Technical" }, // normalized -> HTML, 2 * 1.0 = 2.0
        { name: "CSS3", level: "Intermediate", category: "Technical" }, // normalized -> CSS, 2 * 0.65 = 1.3
        { name: "JS", level: "Beginner", category: "Technical" }, // normalized -> JavaScript, 2 * 0.30 = 0.6
      ],
      "Full Stack Developer",
      reqs,
    );

    // Weighted sum = 3.9 / 11 = 35.45% -> 35%
    expect(result.percentage).toBe(35);
    expect(result.acquired).toBe(1); // HTML meets Advanced
    expect(result.developing).toBe(2); // CSS and JavaScript below Advanced
    expect(result.missing).toBe(5);
  });

  it("normalizes equivalent skill names consistently", () => {
    expect(normalizeSkill("React.js")).toBe("react");
    expect(normalizeSkill("ReactJS")).toBe("react");
    expect(normalizeSkill("NodeJS")).toBe("node.js");
    expect(normalizeSkill("PostgreSQL")).toBe("sql");
    expect(normalizeSkill("ML")).toBe("machine learning");
  });

  it("prioritizes missing foundational skills ahead of lower-weight gaps", () => {
    const reqs = defaultRequirements("Full Stack Developer");
    const analysis = analyzeSkills(
      [{ name: "Git", level: "Beginner", category: "Technical" }],
      "Full Stack Developer",
      reqs,
    );
    const gaps = priorityGaps(analysis);
    expect(gaps[0]?.priority).toBe("High");
    expect(gaps.some((g) => g.name === "Git" && g.status === "Developing")).toBe(true);
    expect(gaps.every((g) => g.status !== "Acquired")).toBe(true);
  });

  it("filters personalized resources strictly to gap skills and prioritizes free platforms", () => {
    const matched = personalizedResources(resources, ["AWS", "Linux"]);
    expect(matched.length).toBeGreaterThan(0);
    // Every returned resource must cover at least one of the gap skills
    for (const item of matched) {
      const covered = [item.skill, ...item.covered_skills].map(normalizeSkill);
      expect(covered.some((s) => s === "aws" || s === "linux")).toBe(true);
    }
    // Free resources must appear before "Free & paid"
    const awsIdx = matched.findIndex((r) => r.id === "aws");
    const linuxIdx = matched.findIndex((r) => r.id === "linux");
    expect(linuxIdx).toBeGreaterThanOrEqual(0);
    expect(awsIdx).toBeGreaterThan(linuxIdx);

    // Empty gap skills must return zero resources (never leak unrelated global catalog)
    expect(personalizedResources(resources, [])).toEqual([]);
  });

  it("maps global resources across all required topic categories", () => {
    const topics = new Set(resources.map((r) => resolveResourceTopic(r)));
    for (const expectedCategory of resourceTopicCategories) {
      expect(topics.has(expectedCategory)).toBe(true);
    }
  });

  it("recognizes resume skills and merges them without overwriting existing proficiencies", () => {
    const extracted = recognizeResumeSkills(
      "Built web apps with React.js, TypeScript, NodeJS, PostgreSQL, and Docker.",
      allKnownSkills,
    );
    expect(extracted).toContain("React");
    expect(extracted).toContain("Node.js");
    expect(extracted).toContain("SQL");
    expect(extracted).toContain("Docker");

    const existing = [
      { name: "React", level: "Advanced" as const, category: "Technical" as const },
    ];
    const merged = mergeConfirmedSkills(existing, ["React", "Docker", "SQL"]);
    expect(merged.find((s) => s.name === "React")?.level).toBe("Advanced");
    expect(merged.find((s) => s.name === "Docker")?.level).toBe("Beginner");
    expect(merged.find((s) => s.name === "SQL")?.level).toBe("Beginner");
  });

  it("computes duration budgets, demo roadmaps, profile completion, and task completion", () => {
    expect(learningBudget(3, 2)).toEqual({ weeks: 12, hours: 120 });
    expect(learningBudget(6, 2)).toEqual({ weeks: 24, hours: 240 });
    expect(learningBudget(12, 2)).toEqual({ weeks: 48, hours: 480 });

    const r3 = makeDemoRoadmap(demoProfile, [], 3);
    const r12 = makeDemoRoadmap(demoProfile, [], 12);
    expect(r3.duration_months).toBe(3);
    expect(r12.duration_months).toBe(12);
    expect(r12.phases.reduce((sum, p) => sum + p.hours, 0)).toBeGreaterThan(
      r3.phases.reduce((sum, p) => sum + p.hours, 0),
    );

    expect(profileCompletion(demoProfile)).toBe(100);
    expect(
      profileCompletion({ ...demoProfile, full_name: "", qualification: "", college: "" }),
    ).toBeLessThan(100);

    const prog = completion(r3, { "0-0": "2026-12-07T10:00:00Z" });
    expect(prog.done).toBe(1);
    expect(prog.tasks).toBeGreaterThan(1);
    expect(prog.percentage).toBeGreaterThan(0);
    expect(careers.length).toBe(12);
  });
});
