import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireAuthenticatedUser } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import {
  analyzeSkills,
  defaultRequirements,
  durationSchema,
  profileSchema,
  roadmapSchema,
  skillSchema,
} from "./career-data";

const tokenField = z.object({ accessToken: z.string().optional() });

async function getCaller(explicitToken?: string) {
  let request: Request | null = null;
  try {
    request = getRequest();
  } catch {
    request = null;
  }
  return requireAuthenticatedUser(request, explicitToken);
}

export const ensureStudentProfile = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ full_name: z.string().optional(), accessToken: z.string().optional() }).parse(
      data ?? {},
    ),
  )
  .handler(async ({ data }) => {
    const { user } = await getCaller(data.accessToken);
    const { data: existing, error: selectError } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();

    if (selectError) throw new Error(selectError.message);
    if (existing) return { id: existing.id };

    const { error: insertError } = await supabaseAdmin.from("profiles").insert({
      id: user.id,
      full_name: data.full_name ?? "",
      qualification: "",
      college: "",
      graduation_year: 2027,
      experience: "Beginner",
      career: "Full Stack Developer",
      daily_hours: 2,
      interests: "",
    });
    if (insertError) throw new Error(insertError.message);
    return { id: user.id };
  });

export const updateStudentProfile = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => profileSchema.merge(tokenField).parse(data))
  .handler(async ({ data }) => {
    const { user } = await getCaller(data.accessToken);
    const { error } = await supabaseAdmin.from("profiles").upsert(
      {
        id: user.id,
        full_name: data.full_name,
        qualification: data.qualification,
        college: data.college,
        graduation_year: data.graduation_year,
        experience: data.experience,
        career: data.career,
        daily_hours: data.daily_hours,
        interests: data.interests,
      },
      { onConflict: "id" },
    );
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const selectStudentCareer = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ career: z.string().min(1), accessToken: z.string().optional() }).parse(data),
  )
  .handler(async ({ data }) => {
    const { user } = await getCaller(data.accessToken);
    const { error } = await supabaseAdmin
      .from("profiles")
      .upsert({ id: user.id, career: data.career }, { onConflict: "id" });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updateStudentSkills = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ skills: z.array(skillSchema), accessToken: z.string().optional() }).parse(data),
  )
  .handler(async ({ data }) => {
    const { user } = await getCaller(data.accessToken);
    const { error: deleteError } = await supabaseAdmin
      .from("student_skills")
      .delete()
      .eq("user_id", user.id);
    if (deleteError) throw new Error(deleteError.message);

    if (data.skills.length) {
      const rows = data.skills.map((sk) => ({
        user_id: user.id,
        name: sk.name,
        level: sk.level,
        category: sk.category,
      }));
      const { error: insertError } = await supabaseAdmin.from("student_skills").insert(rows);
      if (insertError) throw new Error(insertError.message);
    }

    const { error: assessError } = await supabaseAdmin.from("skill_assessments").insert({
      user_id: user.id,
      answers: data.skills,
    });
    if (assessError) throw new Error(assessError.message);

    return { ok: true };
  });

export const saveSkillAnalysis = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => tokenField.parse(data ?? {}))
  .handler(async ({ data }) => {
    const { user } = await getCaller(data.accessToken);
    const [profileRes, skillsRes] = await Promise.all([
      supabaseAdmin.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabaseAdmin.from("student_skills").select("*").eq("user_id", user.id),
    ]);
    const career = profileRes.data?.career || "Full Stack Developer";
    const parsedSkills = (skillsRes.data ?? []).map((s) => skillSchema.parse(s));
    const analysis = analyzeSkills(parsedSkills, career, defaultRequirements(career));
    const fingerprint = `${user.id}:${career}:${parsedSkills
      .map((s) => `${s.name}:${s.level}`)
      .sort()
      .join("|")}`;

    const { error } = await supabaseAdmin.from("skill_gap_analyses").insert({
      user_id: user.id,
      career,
      fingerprint,
      analysis,
    });
    if (error) return { saved: false as const };
    return { saved: true as const };
  });

export const saveRoadmapHistory = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        career: z.string().min(1),
        durationMonths: durationSchema,
        roadmap: roadmapSchema,
        generationKey: z.string().optional(),
        accessToken: z.string().optional(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { user } = await getCaller(data.accessToken);
    const genKey = data.generationKey ?? crypto.randomUUID();
    const { data: inserted, error } = await supabaseAdmin
      .from("roadmaps")
      .insert({
        user_id: user.id,
        career: data.career,
        duration_months: data.durationMonths,
        generation_key: genKey,
        source: "CareerPilot • personalized roadmap",
        content: data.roadmap,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { roadmapId: inserted.id };
  });

export const updateStudentTask = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        roadmapId: z.string().min(1),
        key: z.string().min(1),
        completed: z.boolean(),
        accessToken: z.string().optional(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { user } = await getCaller(data.accessToken);
    const updatedAt = new Date().toISOString();
    const { error } = await supabaseAdmin.from("progress_tracking").upsert(
      {
        user_id: user.id,
        roadmap_id: data.roadmapId,
        task_key: data.key,
        completed: data.completed,
        updated_at: updatedAt,
      },
      { onConflict: "roadmap_id,task_key" },
    );
    if (error) throw new Error(error.message);
    return { ok: true, updatedAt };
  });

export const savePracticeQuestion = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        question: z.string().min(1),
        category: z.string().min(1),
        accessToken: z.string().optional(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { user } = await getCaller(data.accessToken);
    const { data: inserted, error } = await supabaseAdmin
      .from("saved_interview_questions")
      .insert({
        user_id: user.id,
        question: data.question,
        category: data.category,
        completed: false,
      })
      .select("id, question, category, completed")
      .single();
    if (error) throw new Error(error.message);
    return inserted;
  });

export const completePracticeQuestion = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        id: z.string().min(1),
        completed: z.boolean(),
        accessToken: z.string().optional(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { user } = await getCaller(data.accessToken);
    const { error } = await supabaseAdmin
      .from("saved_interview_questions")
      .update({ completed: data.completed })
      .eq("id", data.id)
      .eq("user_id", user.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });