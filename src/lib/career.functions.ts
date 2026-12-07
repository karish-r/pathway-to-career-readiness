import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  analyzeSkills,
  defaultRequirements,
  durationSchema,
  makeDemoRoadmap,
  priorityGaps,
  profileSchema,
  requirementSchema,
  skillSchema,
  type Roadmap,
} from "./career-data";

const generateInputSchema = z.object({
  profile: profileSchema,
  skills: z.array(skillSchema),
  kind: z.enum(["roadmap", "interview"]),
  durationMonths: durationSchema.optional(),
  requirements: z.array(requirementSchema).optional(),
  requestId: z.string().optional(),
});

type GenerateResponse =
  | { ok: true; kind: "roadmap"; roadmap: Roadmap; generationKey: string }
  | { ok: true; kind: "interview"; questions: Array<{ question: string; category: string }> }
  | { ok: false; error: string };

export const generateCareerContent = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => generateInputSchema.parse(data))
  .handler(async ({ data }): Promise<GenerateResponse> => {
    const months = data.durationMonths ?? 6;
    const reqs = data.requirements?.length
      ? data.requirements
      : defaultRequirements(data.profile.career);
    const analysis = analyzeSkills(data.skills, data.profile.career, reqs);
    const gaps = priorityGaps(analysis).map((g) => g.name);
    const known = data.skills.map((sk) => `${sk.name} (${sk.level})`);

    if (data.kind === "interview") {
      const focusSkills = gaps.length ? gaps.slice(0, 3) : data.skills.map((s) => s.name).slice(0, 3);
      const lead = focusSkills[0] ?? data.profile.career;
      return {
        ok: true,
        kind: "interview",
        questions: [
          {
            question: `[${data.profile.career}] How have you applied or practiced ${lead}, and how would you troubleshoot a production issue involving it?`,
            category: "Practice",
          },
          {
            question: `[${data.profile.career}] Given your current skills (${known.join(", ") || "foundational"}), how would you architect a solution for ${data.profile.career}?`,
            category: "Practice",
          },
          {
            question: `[${data.profile.career}] Which skill gap (${gaps[0] ?? "system design"}) is highest priority for your next sprint and why?`,
            category: "Problem-solving",
          },
          {
            question: `[${data.profile.career}] Walk through a trade-off you made in a project and how you verified the result.`,
            category: "Portfolio",
          },
        ],
      };
    }

    const roadmap = makeDemoRoadmap(data.profile, data.skills, months);
    return {
      ok: true,
      kind: "roadmap",
      roadmap,
      generationKey: data.requestId ?? crypto.randomUUID(),
    };
  });