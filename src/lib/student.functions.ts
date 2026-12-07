import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  analyzeSkills,
  defaultRequirements,
  durationSchema,
  normalizeSkill,
  profileSchema,
  requirementSchema,
  roadmapSchema,
  skillSchema,
} from "./career-data";

export const ensureStudentProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ full_name: z.string().max(100).optional() }).parse(input ?? {}),
  )
  .handler(async ({ data, context }) => {
    const existing = await context.supabase
      .from("profiles")
      .select("id")
      .eq("id", context.userId)
      .maybeSingle();
    if (existing.error) {
      throw new Error("Could not verify your student profile.");
    }
    if (!existing.data) {
      const created = await context.supabase.from("profiles").insert({
        id: context.userId,
        full_name: data.full_name?.trim() ?? "",
      });
      if (created.error && created.error.code !== "23505") {
        throw new Error("Could not initialize your student profile.");
      }
    }
    return { ok: true };
  });

export const updateStudentProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => profileSchema.parse(input))
  .handler(async ({ data, context }) => {
    const career = await context.supabase
      .from("career_roles")
      .select("id")
      .eq("title", data.career)
      .maybeSingle();
    if (career.error || !career.data) {
      throw new Error("Choose an available career path.");
    }
    const result = await context.supabase.from("profiles").upsert({ id: context.userId, ...data });
    if (result.error) {
      throw new Error("Your profile could not save. Please try again.");
    }
    return { ok: true };
  });

export const selectStudentCareer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ career: z.string().min(1).max(100) }).parse(input))
  .handler(async ({ data, context }) => {
    const career = await context.supabase
      .from("career_roles")
      .select("id")
      .eq("title", data.career)
      .maybeSingle();
    if (career.error || !career.data) {
      throw new Error("Choose an available career path.");
    }
    const existing = await context.supabase
      .from("profiles")
      .select("id")
      .eq("id", context.userId)
      .maybeSingle();
    if (existing.error) {
      throw new Error("Your career choice could not save.");
    }
    const result = existing.data
      ? await context.supabase
          .from("profiles")
          .update({ career: data.career })
          .eq("id", context.userId)
      : await context.supabase.from("profiles").insert({ id: context.userId, career: data.career });
    if (result.error) {
      throw new Error("Your career choice could not save.");
    }
    return { ok: true };
  });

export const updateStudentSkills = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.array(skillSchema).max(100).parse(input))
  .handler(async ({ data, context }) => {
    const keys = data.map((s) => normalizeSkill(s.name));
    if (new Set(keys).size !== keys.length) {
      throw new Error("Equivalent skills cannot be added more than once.");
    }
    const { error } = await context.supabase.rpc("save_student_assessment", { p_skills: data });
    if (error) {
      throw new Error("Your assessment could not save. No changes were applied.");
    }
    return { ok: true };
  });

export const saveRoadmapHistory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        career: z.string().min(1).max(100),
        durationMonths: durationSchema,
        roadmap: roadmapSchema,
        generationKey: z.string().min(8).max(128),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const payload = {
      ...data.roadmap,
      duration_months: data.durationMonths,
    };
    const { data: roadmapId, error } = await context.supabase.rpc("save_student_roadmap", {
      p_content: payload,
      p_career: data.career,
      p_months: data.durationMonths,
      p_key: data.generationKey,
    });
    if (error || !roadmapId) {
      throw new Error("Your roadmap could not be saved to Supabase.");
    }
    return { roadmapId };
  });

export const updateStudentTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        roadmapId: z.uuid(),
        key: z.string().regex(/^\d+-\d+$/),
        completed: z.boolean(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("set_student_task", {
      p_roadmap_id: data.roadmapId,
      p_key: data.key,
      p_completed: data.completed,
    });
    if (error) {
      throw new Error("Progress could not save. Please try again.");
    }
    return { updatedAt: new Date().toISOString() };
  });

export const saveSkillAnalysis = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const p = await context.supabase
      .from("profiles")
      .select("career,qualification")
      .eq("id", context.userId)
      .maybeSingle();
    if (p.error || !p.data) {
      throw new Error("Profile not found.");
    }
    const s = await context.supabase
      .from("student_skills")
      .select("name,level,category")
      .eq("user_id", context.userId)
      .order("name")
      .limit(100);
    if (s.error) {
      throw new Error("Assessment could not load.");
    }
    if (!p.data.career || !s.data.length) {
      return { saved: false as const };
    }
    const c = await context.supabase
      .from("career_roles")
      .select("requirements")
      .eq("title", p.data.career)
      .maybeSingle();
    if (c.error) {
      throw new Error("Career requirements could not load.");
    }
    const skills = s.data.map((row) => skillSchema.parse(row));
    const parsedReq = c.data?.requirements
      ? z.array(requirementSchema).safeParse(c.data.requirements)
      : null;
    const requirements =
      parsedReq?.success && parsedReq.data.length
        ? parsedReq.data
        : defaultRequirements(p.data.career);
    const analysis = analyzeSkills(skills, p.data.career, requirements);
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(JSON.stringify({ career: p.data.career, skills, requirements })),
    );
    const fingerprint = Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    const prior = await context.supabase
      .from("skill_gap_analyses")
      .select("id")
      .eq("user_id", context.userId)
      .eq("fingerprint", fingerprint)
      .maybeSingle();
    if (prior.error) {
      throw new Error("Analysis history could not load.");
    }
    if (!prior.data) {
      const r = await context.supabase
        .from("skill_gap_analyses")
        .insert({ user_id: context.userId, career: p.data.career, fingerprint, analysis });
      if (r.error && r.error.code !== "23505") {
        throw new Error("Analysis could not save.");
      }
    }
    return { saved: true as const, analysis };
  });

export const savePracticeQuestion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({ question: z.string().min(10).max(2000), category: z.string().min(1).max(100) })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const existing = await context.supabase
      .from("saved_interview_questions")
      .select("*")
      .eq("user_id", context.userId)
      .eq("question", data.question)
      .limit(1)
      .maybeSingle();
    if (existing.error) {
      throw new Error("Saved questions could not load.");
    }
    if (existing.data) return existing.data;
    const r = await context.supabase
      .from("saved_interview_questions")
      .insert({ user_id: context.userId, ...data })
      .select("*")
      .single();
    if (r.error) {
      throw new Error("Question could not save.");
    }
    return r.data;
  });

export const completePracticeQuestion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ id: z.uuid(), completed: z.boolean() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const r = await context.supabase
      .from("saved_interview_questions")
      .update({ completed: data.completed })
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .select("id")
      .maybeSingle();
    if (r.error || !r.data) {
      throw new Error("Practice could not save.");
    }
    return { ok: true };
  });
