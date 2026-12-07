import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import {
  careers as fallbackCareers,
  defaultRequirements,
  demoProfile,
  demoSkills,
  durationSchema,
  learningResourceSchema,
  makeDemoRoadmap,
  profileSchema,
  requirementSchema,
  resources as fallbackResources,
  resolveResourceTopic,
  roadmapSchema,
  skillSchema,
  type CareerRole,
  type DurationMonths,
  type LearningResource,
  type Profile,
  type Requirement,
  type ResourceProgressStatus,
  type Roadmap,
  type Skill,
} from "@/lib/career-data";
import {
  completePracticeQuestion,
  ensureStudentProfile,
  savePracticeQuestion,
  saveRoadmapHistory,
  saveSkillAnalysis,
  selectStudentCareer,
  updateStudentProfile,
  updateStudentSkills,
  updateStudentTask,
} from "@/lib/student.functions";

const RESOURCE_STATUS_STORAGE_KEY = "careerpilot.resource.statuses.v1";

function readStoredResourceStatuses(): Record<string, ResourceProgressStatus> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(RESOURCE_STATUS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const valid: Record<string, ResourceProgressStatus> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (v === "not_started" || v === "in_progress" || v === "completed") {
        valid[k] = v;
      }
    }
    return valid;
  } catch {
    return {};
  }
}

export type Question = {
  id: string;
  question: string;
  category: string;
  completed: boolean;
};

export type SavedRoadmap = {
  id: string;
  career: string;
  duration_months: DurationMonths | null;
  source: string;
  created_at: string;
  content: Roadmap;
};

type State = {
  profile: Profile;
  skills: Skill[];
  roadmaps: SavedRoadmap[];
  activeRoadmapId: string | null;
  completedByRoadmap: Record<string, Record<string, string>>;
  questions: Question[];
  assessmentCount: number;
  lastAssessmentAt: string | null;
  analysisCount: number;
};

const emptyState = (): State => ({
  profile: { ...demoProfile, full_name: "", qualification: "", college: "", interests: "" },
  skills: [],
  roadmaps: [],
  activeRoadmapId: null,
  completedByRoadmap: {},
  questions: [],
  assessmentCount: 0,
  lastAssessmentAt: null,
  analysisCount: 0,
});

const initialDemo = (): State => {
  const demoRoadmap = makeDemoRoadmap(demoProfile, demoSkills, 6);
  return {
    profile: demoProfile,
    skills: demoSkills,
    roadmaps: [
      {
        id: "demo-roadmap",
        career: demoProfile.career,
        duration_months: 6,
        source: "Demo • deterministic sample",
        created_at: new Date().toISOString(),
        content: demoRoadmap,
      },
    ],
    activeRoadmapId: "demo-roadmap",
    completedByRoadmap: {},
    questions: [],
    assessmentCount: 1,
    lastAssessmentAt: new Date().toISOString(),
    analysisCount: 1,
  };
};

type CareerContext = {
  profile: Profile;
  skills: Skill[];
  roadmap: Roadmap | null;
  roadmapId: string | null;
  source: string;
  roadmaps: SavedRoadmap[];
  activeRoadmapId: string | null;
  selectRoadmap: (id: string) => void;
  completed: Record<string, string>;
  resourceStatuses: Record<string, ResourceProgressStatus>;
  setResourceStatus: (resourceId: string, status: ResourceProgressStatus) => void;
  questions: Question[];
  assessmentCount: number;
  lastAssessmentAt: string | null;
  analysisCount: number;
  careerRoles: CareerRole[];
  activeRequirements: Requirement[];
  resourceLibrary: LearningResource[];
  user: User | null;
  demo: boolean;
  loading: boolean;
  saveProfile: (p: Profile) => Promise<void>;
  selectCareer: (career: string) => Promise<void>;
  saveSkills: (s: Skill[]) => Promise<void>;
  saveRoadmap: (
    r: Roadmap,
    source: string,
    durationMonths?: DurationMonths,
    generationKey?: string,
  ) => Promise<void>;
  toggleTask: (key: string) => Promise<void>;
  saveQuestion: (question: string, category: string) => Promise<void>;
  toggleQuestion: (id: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshAccount: () => Promise<void>;
  resetDemo: () => void;
};

const Context = createContext<CareerContext | null>(null);

function resolveCareerRoles(
  dbRoles: Array<{
    id: string;
    title: string;
    category: string;
    description: string;
    skills: unknown;
    requirements: unknown;
  }> | null,
): CareerRole[] {
  if (!dbRoles?.length) return fallbackCareers;
  return dbRoles.map((row) => {
    const skills = z.array(z.string()).catch([]).parse(row.skills);
    const parsedReqs = z.array(requirementSchema).safeParse(row.requirements);
    const fallback = fallbackCareers.find((c) => c.title === row.title);
    const requirements =
      parsedReqs.success && parsedReqs.data.length
        ? parsedReqs.data
        : (fallback?.requirements ?? defaultRequirements(row.title));
    return {
      id: row.id,
      title: row.title,
      category: row.category,
      description: row.description,
      skills: skills.length ? skills : (fallback?.skills ?? []),
      requirements,
    };
  });
}

function resolveResourceLibrary(
  dbResources: Array<{
    id: string;
    title: string;
    url: string;
    skill: string;
    category: string;
    difficulty: string;
    covered_skills: unknown;
    platform: string;
    pricing: string;
  }> | null,
): LearningResource[] {
  const byId = new Map<string, LearningResource>();
  for (const item of fallbackResources) {
    byId.set(item.id, item);
  }
  for (const row of dbResources ?? []) {
    const existing = byId.get(row.id);
    const covered = z.array(z.string()).catch([row.skill]).parse(row.covered_skills);
    const candidate = learningResourceSchema.safeParse({
      id: row.id,
      title: row.title,
      description:
        existing?.description ?? `${row.platform || row.title} resource for ${row.skill}.`,
      url: row.url,
      skill: row.skill,
      category: row.category,
      topic: existing?.topic,
      difficulty: row.difficulty || "Beginner",
      covered_skills: covered.length ? covered : [row.skill],
      platform: row.platform || existing?.platform || row.title,
      pricing: row.pricing || existing?.pricing || "Free",
    });
    if (candidate.success) {
      byId.set(row.id, {
        ...candidate.data,
        topic: candidate.data.topic ?? resolveResourceTopic(candidate.data),
      });
    }
  }
  return Array.from(byId.values());
}

export function CareerProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<State>(emptyState);
  const [loadedUser, setLoadedUser] = useState<string | null>(null);
  const [resourceStatuses, setResourceStatuses] = useState<Record<string, ResourceProgressStatus>>(
    readStoredResourceStatuses,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(RESOURCE_STATUS_STORAGE_KEY, JSON.stringify(resourceStatuses));
    } catch {
      // Ignore storage quota errors
    }
  }, [resourceStatuses]);

  const setResourceStatus = (resourceId: string, status: ResourceProgressStatus) => {
    setResourceStatuses((prev) => ({ ...prev, [resourceId]: status }));
  };

  const queryClient = useQueryClient();
  const router = useRouter();

  const ensureProfileFn = useServerFn(ensureStudentProfile);
  const updateProfileFn = useServerFn(updateStudentProfile);
  const selectCareerFn = useServerFn(selectStudentCareer);
  const updateSkillsFn = useServerFn(updateStudentSkills);
  const saveAnalysisFn = useServerFn(saveSkillAnalysis);
  const saveRoadmapFn = useServerFn(saveRoadmapHistory);
  const updateTaskFn = useServerFn(updateStudentTask);
  const saveQuestionFn = useServerFn(savePracticeQuestion);
  const completeQuestionFn = useServerFn(completePracticeQuestion);

  const getAccessToken = async (): Promise<string | undefined> => {
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) {
      return data.session.access_token;
    }
    const { data: refreshed } = await supabase.auth.refreshSession();
    return refreshed.session?.access_token ?? undefined;
  };

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (active) {
        setUser(data.user);
        setReady(true);
        if (data.user) setState(emptyState());
      }
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) return;
      setUser(session?.user ?? null);
      setReady(true);
      if (event === "SIGNED_OUT") {
        setState(emptyState());
        setLoadedUser(null);
      } else if (event === "SIGNED_IN") {
        setState(emptyState());
      }
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [queryClient, router]);

  const catalogQuery = useQuery({
    queryKey: ["career-catalog"],
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const [rolesRes, resourcesRes] = await Promise.all([
        supabase.from("career_roles").select("*").order("title"),
        supabase.from("learning_resources").select("*").order("title"),
      ]);
      return {
        roles: rolesRes.error ? null : rolesRes.data,
        resources: resourcesRes.error ? null : resourcesRes.data,
      };
    },
  });

  const account = useQuery({
    queryKey: ["career-account", user?.id],
    enabled: ready && Boolean(user),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    retry: 1,
    queryFn: async () => {
      if (!user) return null;
      const [p, s, r, q, assessments, analyses] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("student_skills").select("*").eq("user_id", user.id).order("name").limit(100),
        supabase
          .from("roadmaps")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(20),
        supabase
          .from("saved_interview_questions")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("skill_assessments")
          .select("id, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(50),
        supabase.from("skill_gap_analyses").select("id").eq("user_id", user.id).limit(50),
      ]);

      for (const result of [p, s, r, q]) {
        if (result.error) throw result.error;
      }

      if (!p.data) {
        const metaName =
          typeof user.user_metadata?.["full_name"] === "string"
            ? user.user_metadata["full_name"]
            : "";
        const accessToken = await getAccessToken();
        await ensureProfileFn({ data: { full_name: metaName, accessToken } });
      }

      const roadmapIds = (r.data ?? []).map((row) => row.id);
      const progressRes = roadmapIds.length
        ? await supabase
            .from("progress_tracking")
            .select("*")
            .in("roadmap_id", roadmapIds)
            .eq("user_id", user.id)
            .order("updated_at")
            .limit(2000)
        : null;
      if (progressRes?.error) throw progressRes.error;

      const completedByRoadmap: Record<string, Record<string, string>> = {};
      for (const row of progressRes?.data ?? []) {
        if (!row.completed) continue;
        const map = completedByRoadmap[row.roadmap_id] ?? {};
        map[row.task_key] = row.updated_at;
        completedByRoadmap[row.roadmap_id] = map;
      }

      const parsedRoadmaps: SavedRoadmap[] = [];
      for (const row of r.data ?? []) {
        const parsedContent = roadmapSchema.safeParse(row.content);
        if (!parsedContent.success) continue;
        const parsedDuration = durationSchema.safeParse(row.duration_months);
        parsedRoadmaps.push({
          id: row.id,
          career: row.career,
          duration_months: parsedDuration.success
            ? parsedDuration.data
            : (parsedContent.data.duration_months ?? null),
          source: row.source,
          created_at: row.created_at,
          content: parsedContent.data,
        });
      }

      const base = emptyState();
      const metaFullName =
        typeof user.user_metadata?.["full_name"] === "string"
          ? user.user_metadata["full_name"]
          : "";
      const profileRow = p.data;

      return {
        ...base,
        profile: profileRow
          ? {
              ...base.profile,
              ...profileRow,
              graduation_year: profileRow.graduation_year ?? 2027,
              experience: profileSchema.shape.experience
                .catch("Beginner")
                .parse(profileRow.experience),
              daily_hours: Number(profileRow.daily_hours) || 2,
            }
          : { ...base.profile, full_name: metaFullName },
        skills: (s.data ?? []).map((item) => skillSchema.parse(item)),
        roadmaps: parsedRoadmaps,
        activeRoadmapId: parsedRoadmaps[0]?.id ?? null,
        completedByRoadmap,
        questions: q.data ?? [],
        assessmentCount: assessments.data?.length ?? (s.data?.length ? 1 : 0),
        lastAssessmentAt: assessments.data?.[0]?.created_at ?? null,
        analysisCount: analyses.data?.length ?? 0,
      } satisfies State;
    },
  });

  useEffect(() => {
    if (account.data && user) {
      setState((prev) => {
        const preservedId =
          prev.activeRoadmapId && account.data?.roadmaps.some((r) => r.id === prev.activeRoadmapId)
            ? prev.activeRoadmapId
            : (account.data?.activeRoadmapId ?? null);
        return { ...account.data!, activeRoadmapId: preservedId };
      });
      setLoadedUser(user.id);
    }
  }, [account.data, user]);

  useEffect(() => {
    if (account.error) {
      toast.error("Your saved data could not load. Check your connection or database setup.");
    }
  }, [account.error]);

  const careerRoles = useMemo(
    () => resolveCareerRoles(catalogQuery.data?.roles ?? null),
    [catalogQuery.data?.roles],
  );

  const resourceLibrary = useMemo(
    () => resolveResourceLibrary(catalogQuery.data?.resources ?? null),
    [catalogQuery.data?.resources],
  );

  const activeRequirements = useMemo(() => {
    const matched = careerRoles.find((c) => c.title === state.profile.career);
    return matched?.requirements ?? defaultRequirements(state.profile.career);
  }, [careerRoles, state.profile.career]);

  const activeRoadmapObj = useMemo(
    () => state.roadmaps.find((r) => r.id === state.activeRoadmapId) ?? state.roadmaps[0] ?? null,
    [state.roadmaps, state.activeRoadmapId],
  );

  const refreshAccount = async () => {
    await queryClient.invalidateQueries({ queryKey: ["career-account", user?.id] });
  };

  const saveProfile = async (profile: Profile) => {
    let analysisSaved = false;
    if (user) {
      const accessToken = await getAccessToken();
      await updateProfileFn({ data: { ...profile, accessToken } });
      if (state.skills.length) {
        const res = await saveAnalysisFn({ data: { accessToken } }).catch(() => ({
          saved: false as const,
        }));
        analysisSaved = Boolean(res.saved);
      }
    }
    setState((s) => ({
      ...s,
      profile,
      analysisCount: analysisSaved ? s.analysisCount + 1 : s.analysisCount,
    }));
  };

  const selectCareer = async (career: string) => {
    if (user) {
      const accessToken = await getAccessToken();
      await selectCareerFn({ data: { career, accessToken } });
      if (state.skills.length) {
        await saveAnalysisFn({ data: { accessToken } }).catch(() => ({ saved: false as const }));
      }
      await refreshAccount();
    }
    setState((s) => ({ ...s, profile: { ...s.profile, career } }));
  };

  const saveSkills = async (skills: Skill[]) => {
    const now = new Date().toISOString();
    let analysisSaved = false;
    if (user) {
      const accessToken = await getAccessToken();
      await updateSkillsFn({ data: { skills, accessToken } });
      const res = await saveAnalysisFn({ data: { accessToken } }).catch(() => ({
        saved: false as const,
      }));
      analysisSaved = Boolean(res.saved);
    }
    setState((s) => ({
      ...s,
      skills,
      assessmentCount: s.assessmentCount + 1,
      lastAssessmentAt: now,
      analysisCount: analysisSaved ? s.analysisCount + 1 : s.analysisCount,
    }));
  };

  const saveRoadmap = async (
    roadmap: Roadmap,
    source: string,
    durationMonths: DurationMonths = roadmap.duration_months ?? 6,
    generationKey?: string,
  ) => {
    const normalizedRoadmap: Roadmap = { ...roadmap, duration_months: durationMonths };
    let roadmapId: string = crypto.randomUUID();
    if (user) {
      const accessToken = await getAccessToken();
      const saved = await saveRoadmapFn({
        data: {
          career: state.profile.career,
          durationMonths,
          roadmap: normalizedRoadmap,
          generationKey: generationKey ?? crypto.randomUUID(),
          accessToken,
        },
      });
      roadmapId = saved.roadmapId;
    }
    const newEntry: SavedRoadmap = {
      id: roadmapId,
      career: state.profile.career,
      duration_months: durationMonths,
      source,
      created_at: new Date().toISOString(),
      content: normalizedRoadmap,
    };
    setState((s) => ({
      ...s,
      roadmaps: [newEntry, ...s.roadmaps.filter((item) => item.id !== roadmapId)],
      activeRoadmapId: roadmapId,
      completedByRoadmap: { ...s.completedByRoadmap, [roadmapId]: {} },
    }));
  };

  const selectRoadmap = (id: string) => {
    setState((s) => ({ ...s, activeRoadmapId: id }));
  };

  const toggleTask = async (key: string) => {
    const roadmapId = activeRoadmapObj?.id;
    if (!roadmapId) return;
    const currentCompleted = state.completedByRoadmap[roadmapId] ?? {};
    const done = !currentCompleted[key];
    let updatedAt = new Date().toISOString();
    if (user) {
      try {
        const accessToken = await getAccessToken();
        const res = await updateTaskFn({ data: { roadmapId, key, completed: done, accessToken } });
        updatedAt = res.updatedAt;
      } catch {
        toast.error("Progress could not save. Please try again.");
        return;
      }
    }
    setState((s) => {
      const prevMap = { ...(s.completedByRoadmap[roadmapId] ?? {}) };
      if (done) prevMap[key] = updatedAt;
      else delete prevMap[key];
      return {
        ...s,
        completedByRoadmap: { ...s.completedByRoadmap, [roadmapId]: prevMap },
      };
    });
  };

  const saveQuestion = async (question: string, category: string) => {
    if (state.questions.some((q) => q.question === question)) {
      toast.info("Already saved");
      return;
    }
    let q: Question = {
      id: crypto.randomUUID(),
      question,
      category,
      completed: false,
    };
    if (user) {
      const accessToken = await getAccessToken();
      const saved = await saveQuestionFn({ data: { question, category, accessToken } });
      q = saved;
    }
    setState((s) => ({ ...s, questions: [q, ...s.questions] }));
    toast.success("Question saved");
  };

  const toggleQuestion = async (id: string) => {
    const q = state.questions.find((item) => item.id === id);
    if (!q) return;
    const nextCompleted = !q.completed;
    if (user) {
      try {
        const accessToken = await getAccessToken();
        await completeQuestionFn({ data: { id, completed: nextCompleted, accessToken } });
      } catch {
        toast.error("Practice could not save");
        return;
      }
    }
    setState((s) => ({
      ...s,
      questions: s.questions.map((item) =>
        item.id === id ? { ...item, completed: nextCompleted } : item,
      ),
    }));
  };

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await router.navigate({ to: "/auth", replace: true });
  };

  const isLoading = !ready || (Boolean(user) && loadedUser !== user?.id && !account.error);
  const completed = activeRoadmapObj ? (state.completedByRoadmap[activeRoadmapObj.id] ?? {}) : {};

  return (
    <Context.Provider
      value={{
        profile: state.profile,
        skills: state.skills,
        roadmap: activeRoadmapObj?.content ?? null,
        roadmapId: activeRoadmapObj?.id ?? null,
        source: activeRoadmapObj?.source ?? "No roadmap yet",
        roadmaps: state.roadmaps,
        activeRoadmapId: activeRoadmapObj?.id ?? null,
        selectRoadmap,
        completed,
        resourceStatuses,
        setResourceStatus,
        questions: state.questions,
        assessmentCount: state.assessmentCount,
        lastAssessmentAt: state.lastAssessmentAt,
        analysisCount: state.analysisCount,
        careerRoles,
        activeRequirements,
        resourceLibrary,
        user,
        demo: false,
        loading: isLoading,
        saveProfile,
        selectCareer,
        saveSkills,
        saveRoadmap,
        toggleTask,
        saveQuestion,
        toggleQuestion,
        signOut,
        refreshAccount,
        resetDemo: () => {
          setState(initialDemo());
          toast.success("Demo reset");
        },
      }}
    >
      {isLoading ? (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background">
          <p>Loading your CareerPilot workspace...</p>
        </div>
      ) : user && account.error ? (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background px-6 text-center max-w-md mx-auto">
          <h1 className="text-xl font-semibold">Could not load your CareerPilot workspace</h1>
          <p className="subtle">
            The Supabase backend returned an error while loading your student records. If you just
            connected a new Supabase project, make sure the SQL migrations in{" "}
            <code>drizzle/migrations/</code> have been applied.
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => void account.refetch()}
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              Retry loading
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center justify-center rounded-md border border-border bg-card px-4 py-2 text-sm font-medium"
            >
              Sign out
            </button>
          </div>
        </div>
      ) : (
        children
      )}
    </Context.Provider>
  );
}

export function useCareer() {
  const value = useContext(Context);
  if (!value) throw new Error("CareerProvider missing");
  return value;
}