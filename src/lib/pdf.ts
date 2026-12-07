import type { Profile, Requirement, Roadmap, Skill } from "./career-data";
import {
  analyzeSkills,
  completion,
  defaultRequirements,
  priorityGaps,
  resources,
  suggestBestResources,
} from "./career-data";

export async function exportRoadmap(
  profile: Profile,
  skills: Skill[],
  roadmap: Roadmap,
  completed: Record<string, string>,
  source: string,
  requirements?: Requirement[],
) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF();
  let y = 22;

  const line = (text: string, size = 10) => {
    pdf.setFontSize(size);
    const lines = pdf.splitTextToSize(text, 170) as string[];
    for (const l of lines) {
      if (y > 275) {
        pdf.addPage();
        y = 22;
      }
      pdf.text(l, 20, y);
      y += size * 0.48 + 2;
    }
    y += 3;
  };

  const progress = completion(roadmap, completed);
  const gap = analyzeSkills(
    skills,
    profile.career,
    requirements?.length ? requirements : defaultRequirements(profile.career),
  );
  const gaps = priorityGaps(gap);
  const suggested = suggestBestResources(
    resources,
    gaps.map((g) => g.name),
    {},
    4,
  );
  const durationLabel = roadmap.duration_months ? `${roadmap.duration_months} Months` : "Flexible";

  line("CareerPilot", 24);
  line("SmartSphere | Team 10 | Portfolio Development", 10);
  line("Your Future. Your Skills. Your Roadmap.");
  line(`Source: ${source}`);
  line(`${profile.full_name || "Student"} | ${profile.qualification || "Profile"}`, 14);
  if (profile.college) {
    line(`Institution: ${profile.college} (Class of ${profile.graduation_year})`);
  }
  line(
    `Goal: ${profile.career} | Duration: ${durationLabel} | Level: ${profile.experience} | ${profile.daily_hours} hours/day`,
  );
  line(
    `Skills: ${skills.length ? skills.map((s) => `${s.name} (${s.level})`).join(", ") : "No skills assessed yet"}`,
  );
  line(
    `Skill alignment: ${gap.percentage}% (self-assessed weighted match, not hiring probability)`,
  );
  line(
    `Priority gaps: ${
      gaps.map((r) => `${r.name} (${r.priority}: ${r.level} -> ${r.required_level})`).join(", ") ||
      "None"
    }`,
  );
  line(
    `Overall progress: ${progress.done} of ${progress.tasks} tasks completed (${progress.percentage}%)`,
    11,
  );

  if (roadmap.planning_note) {
    line(`Planning note: ${roadmap.planning_note}`);
  }
  line(roadmap.objective, 12);

  roadmap.phases.forEach((p, i) => {
    const phaseDone = p.tasks.filter((_, j) => Boolean(completed[`${i}-${j}`])).length;
    line(`Phase ${i + 1}: ${p.title} (${phaseDone}/${p.tasks.length} complete)`, 15);
    line(`${p.hours} estimated hours | ${p.weeks} weeks at five learning days per week`);
    line(p.objective);
    line(`Skills: ${p.skills.join(", ") || "Applied practice"}`);
    p.tasks.forEach((t, j) => line(`${completed[`${i}-${j}`] ? "[Completed]" : "[ ]"} ${t}`));
    if (p.weekly_targets.length) {
      line(`Weekly targets: ${p.weekly_targets.join("; ")}`);
    }
    line(`Assignment / Exercise: ${p.exercise}`);
    line(`Project: ${p.project}`);
    p.resource_ids.forEach((id) => {
      const r = resources.find((item) => item.id === id);
      if (r) line(`${r.title} (${r.platform}): ${r.url}`);
    });
  });

  line("Portfolio project", 15);
  line(roadmap.portfolio_project);
  line(`Interview topics: ${roadmap.interview_topics.join("; ")}`);
  line(`Milestones: ${roadmap.milestones.join("; ")}`);

  if (suggested.length) {
    line("Recommended learning resources", 15);
    suggested.forEach((r) => {
      line(`${r.title} (${r.platform} · ${r.skill}): ${r.url}`);
    });
  }

  line("Estimates are planning guidance, not guarantees of completion or employment.");

  const safeCareer = profile.career.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
  pdf.save(`CareerPilot-${safeCareer || "Roadmap"}.pdf`);
}