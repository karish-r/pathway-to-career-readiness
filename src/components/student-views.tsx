import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Download,
  FileUp,
  History,
  LoaderCircle,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  UserRound,
  XCircle,
} from "lucide-react";
import {
  Bar as RechartsBar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import {
  allKnownSkills,
  analyzeSkills,
  careers as fallbackCareers,
  completion,
  isProfileCompleteForRoadmap,
  learningBudget,
  makeDemoRoadmap,
  mergeConfirmedSkills,
  normalizeSkill,
  personalizedResources,
  priorityGaps,
  profileCompletion,
  profileSchema,
  resolveResourceTopic,
  resourceTopicCategories,
  skillSchema,
  suggestBestResources,
  type DurationMonths,
  type ResourceProgressStatus,
  type Skill,
} from "@/lib/career-data";
import { generateCareerContent } from "@/lib/career.functions";
import { exportRoadmap } from "@/lib/pdf";
import { extractResumeSkills, type ResumeExtractionResult } from "@/lib/resume";
import { useCareer } from "./career-provider";
import { CareerShell } from "./career-shell";
import { Bar, GapRing, Heading } from "./dashboard";

function fail(error: unknown) {
  toast.error(error instanceof Error ? error.message : "Something went wrong. Please try again.");
}

export function ProfileView({ onboarding = false }: { onboarding?: boolean }) {
  const s = useCareer();
  const [profile, setProfile] = useState(s.profile);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    setProfile(s.profile);
  }, [s.profile]);

  const completionPct = profileCompletion(profile);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const result = profileSchema.safeParse(profile);
    if (!result.success) {
      setError(result.error.issues.map((i) => `${i.path.join(" ")}: ${i.message}`).join("; "));
      return;
    }
    setBusy(true);
    try {
      await s.saveProfile(result.data);
      toast.success(s.demo ? "Demo profile updated" : "Profile saved");
      if (onboarding) await navigate({ to: "/assessment" });
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <CareerShell title={onboarding ? "Student Onboarding" : "My Profile"}>
      <Heading
        title={onboarding ? "Make this journey yours" : "Your profile, your possibilities"}
        description="A little about you helps us build a better path forward."
      >
        <span className="badge">{completionPct}% complete</span>
      </Heading>
      <section className="panel max-w-4xl">
        <div className="mb-6">
          <div className="flex justify-between text-xs mb-2">
            <span className="font-semibold">Profile completion</span>
            <span>{completionPct}%</span>
          </div>
          <Bar value={completionPct} />
        </div>
        {s.demo && (
          <p className="notice">
            Demo profile · Changes stay in this browser session.{" "}
            <Link to="/auth" className="underline">
              Create an account
            </Link>{" "}
            to save your own journey.
          </p>
        )}
        {onboarding && (
          <div className="flex gap-3 mb-7">
            {["About you", "Career direction"].map((t, i) => (
              <Button
                key={t}
                type="button"
                variant={step === i + 1 ? "default" : "outline"}
                size="sm"
                onClick={() => setStep(i + 1)}
              >
                {i + 1}. {t}
              </Button>
            ))}
          </div>
        )}
        <form onSubmit={(e) => void submit(e)}>
          <div className="form-grid">
            {(!onboarding || step === 1) && (
              <>
                <div className="field">
                  <label htmlFor="name">Full name</label>
                  <input
                    id="name"
                    required
                    minLength={2}
                    value={profile.full_name}
                    onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="email">Email</label>
                  <input id="email" value={s.user?.email ?? ""} readOnly />
                  <small className="subtle">Your account email is managed at sign-in.</small>
                </div>
                <div className="field">
                  <label htmlFor="qualification">Educational qualification</label>
                  <input
                    id="qualification"
                    required
                    value={profile.qualification}
                    onChange={(e) => setProfile({ ...profile, qualification: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="college">College / department</label>
                  <input
                    id="college"
                    value={profile.college}
                    onChange={(e) => setProfile({ ...profile, college: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="year">Graduation year</label>
                  <input
                    id="year"
                    type="number"
                    min={2000}
                    max={2050}
                    value={profile.graduation_year}
                    onChange={(e) =>
                      setProfile({ ...profile, graduation_year: Number(e.target.value) })
                    }
                  />
                </div>
              </>
            )}
            {(!onboarding || step === 2) && (
              <>
                <div className="field">
                  <label htmlFor="career">Preferred career</label>
                  <select
                    id="career"
                    value={profile.career}
                    onChange={(e) => setProfile({ ...profile, career: e.target.value })}
                  >
                    {s.careerRoles.map((c) => (
                      <option key={c.id} value={c.title}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="experience">Experience level</label>
                  <select
                    id="experience"
                    value={profile.experience}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        experience: profileSchema.shape.experience.parse(e.target.value),
                      })
                    }
                  >
                    {["Beginner", "Intermediate", "Advanced"].map((l) => (
                      <option key={l}>{l}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="hours">Daily learning availability (hours)</label>
                  <input
                    id="hours"
                    type="number"
                    step=".5"
                    min=".5"
                    max={12}
                    value={profile.daily_hours}
                    onChange={(e) =>
                      setProfile({ ...profile, daily_hours: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="interests">Career interests & goals</label>
                  <textarea
                    id="interests"
                    rows={3}
                    value={profile.interests}
                    onChange={(e) => setProfile({ ...profile, interests: e.target.value })}
                  />
                </div>
              </>
            )}
          </div>
          {error && (
            <p role="alert" className="error-notice">
              {error}
            </p>
          )}
          <div className="form-actions">
            {onboarding && step === 1 ? (
              <Button type="button" onClick={() => setStep(2)}>
                Next: career direction <ArrowRight />
              </Button>
            ) : (
              <Button disabled={busy} type="submit">
                {busy ? <LoaderCircle className="animate-spin" /> : <CheckCircle2 />}
                {onboarding ? "Save & assess my skills" : "Save profile"}
              </Button>
            )}
          </div>
        </form>
      </section>
    </CareerShell>
  );
}

export function CareersView({ initialQuery = "" }: { initialQuery?: string }) {
  const s = useCareer();
  const [search, setSearch] = useState(initialQuery);
  const [category, setCategory] = useState("All careers");
  const [selected, setSelected] = useState<string | null>(null);
  const [busyCareer, setBusyCareer] = useState<string | null>(null);
  const navigate = useNavigate();

  const filtered = s.careerRoles.filter(
    (c) =>
      (category === "All careers" || c.category === category) &&
      `${c.title} ${c.description} ${c.skills.join(" ")}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );

  async function choose(title: string) {
    if (!s.user && !s.demo) {
      toast.info("Sign in to save your career goal and personalize your roadmap.");
      await navigate({ to: "/auth" });
      return;
    }
    setBusyCareer(title);
    try {
      await s.selectCareer(title);
      toast.success(`${title} selected — skill requirements updated`);
      await navigate({ to: "/assessment" });
    } catch (err) {
      fail(err);
    } finally {
      setBusyCareer(null);
    }
  }

  return (
    <CareerShell title="Career Explorer">
      <Heading
        title="Find the career that feels like you"
        description="Explore possibilities. Discover what it takes. Choose your direction."
      >
        <span className="badge">Goal: {s.profile.career}</span>
      </Heading>
      <div className="filter-row">
        <div className="field flex-1">
          <input
            aria-label="Search career paths"
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roles or skills..."
          />
        </div>
        <div className="field">
          <select
            aria-label="Career category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {["All careers", "Development", "Data & AI", "Infrastructure", "Design"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>
      <p className="subtle mb-4">{filtered.length} career paths to explore</p>
      <div className="section-grid">
        {filtered.map((c) => {
          const isCurrent = s.profile.career === c.title;
          const fallbackMeta = fallbackCareers.find((fc) => fc.title === c.title);
          return (
            <article className="panel career-card flex flex-col" key={c.id}>
              <div className="flex items-center justify-between gap-2">
                <div className="stat-icon">
                  {c.category === "Development" ? <Code2 size={20} /> : <Compass size={20} />}
                </div>
                <div className="flex items-center gap-1.5">
                  {isCurrent && <span className="badge success">SELECTED GOAL</span>}
                  <span className="badge">{c.category}</span>
                </div>
              </div>
              <h2>{c.title}</h2>
              <p>{c.description}</p>
              <div className="skill-chips">
                {c.skills.map((sk) => (
                  <span key={sk} className="skill-chip">
                    {sk}
                  </span>
                ))}
              </div>
              {selected === c.id && (
                <div className="mb-4 rounded-md border border-border bg-background p-3 text-xs space-y-2">
                  <h3 className="font-semibold text-xs">Skill requirements & weights</h3>
                  {c.requirements.map((req) => (
                    <div
                      key={req.name}
                      className="border-b border-border pb-1.5 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between gap-2 font-medium">
                        <span>{req.name}</span>
                        <span className="text-[10px] text-primary">
                          {req.required_level} · weight {req.weight}
                        </span>
                      </div>
                      <p className="subtle text-[10px] mt-0.5">{req.reason}</p>
                    </div>
                  ))}
                  {fallbackMeta?.supportingSkills.length ? (
                    <p className="subtle text-[10px] pt-1">
                      <strong>Supporting skills:</strong> {fallbackMeta.supportingSkills.join(", ")}
                    </p>
                  ) : null}
                </div>
              )}
              <div className="flex justify-between gap-2 mt-auto">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelected(selected === c.id ? null : c.id)}
                >
                  {selected === c.id ? "Less detail" : "Role details"}
                </Button>
                <Button
                  size="sm"
                  disabled={busyCareer === c.title}
                  onClick={() => void choose(c.title)}
                >
                  {busyCareer === c.title ? (
                    <LoaderCircle className="animate-spin" />
                  ) : (
                    <ArrowRight />
                  )}
                  {isCurrent ? "Assess skills" : "Choose path"}
                </Button>
              </div>
            </article>
          );
        })}
      </div>
      {!filtered.length && (
        <div className="empty-state">
          <Search className="mx-auto" />
          <h2>No matching careers</h2>
          <p>Try another role, skill or category.</p>
        </div>
      )}
    </CareerShell>
  );
}

export function AssessmentView() {
  const s = useCareer();
  const [skills, setSkills] = useState<Skill[]>(s.skills);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Skill["category"]>("Technical");
  const [level, setLevel] = useState<Skill["level"]>("Beginner");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSkills(s.skills);
  }, [s.skills]);

  const unassessedRequired = useMemo(() => {
    const assessedKeys = new Set(skills.map((sk) => normalizeSkill(sk.name)));
    return s.activeRequirements.filter((req) => !assessedKeys.has(normalizeSkill(req.name)));
  }, [skills, s.activeRequirements]);

  async function save() {
    setBusy(true);
    try {
      await s.saveSkills(skills);
      toast.success("Skill assessment saved & skill gap updated");
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  function addSkill(skillName: string, skillLevel: Skill["level"], skillCat: Skill["category"]) {
    const res = skillSchema.safeParse({
      name: skillName.trim(),
      level: skillLevel,
      category: skillCat,
    });
    if (!res.success) {
      toast.error("Enter a skill name, up to 60 characters.");
      return false;
    }
    if (skills.some((sk) => normalizeSkill(sk.name) === normalizeSkill(res.data.name))) {
      toast.error("This skill (or an equivalent name) is already in your assessment.");
      return false;
    }
    setSkills([...skills, res.data]);
    return true;
  }

  return (
    <CareerShell title="Skill Assessment">
      <Heading
        title="What do you already bring to the table?"
        description={`Rate your proficiency honestly for ${s.profile.career}. Saved answers power your Skill Gap Analyzer and AI Roadmap.`}
      >
        <Button disabled={busy} onClick={() => void save()}>
          {busy ? <LoaderCircle className="animate-spin" /> : <CheckCircle2 />}
          Save assessment
        </Button>
      </Heading>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
            <h2 className="font-semibold">Your skill inventory</h2>
            <span className="badge">{s.profile.career}</span>
          </div>

          {unassessedRequired.length > 0 && (
            <div className="mb-5 rounded-md border border-border bg-background p-3">
              <p className="text-xs font-semibold mb-2">
                Quick-add skills required for {s.profile.career}
              </p>
              <div className="flex flex-wrap gap-2">
                {unassessedRequired.map((req) => (
                  <Button
                    key={req.name}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => addSkill(req.name, "Beginner", req.category)}
                  >
                    <Plus size={13} /> {req.name}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <form
            className="filter-row"
            onSubmit={(e) => {
              e.preventDefault();
              if (addSkill(name, level, category)) setName("");
            }}
          >
            <div className="field flex-1">
              <input
                list="skill-options"
                aria-label="Skill name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Add a skill, e.g. React"
              />
              <datalist id="skill-options">
                {allKnownSkills.map((sk) => (
                  <option key={sk}>{sk}</option>
                ))}
              </datalist>
            </div>
            <div className="field">
              <select
                aria-label="Skill category"
                value={category}
                onChange={(e) => setCategory(skillSchema.shape.category.parse(e.target.value))}
              >
                <option>Technical</option>
                <option>Professional</option>
              </select>
            </div>
            <div className="field">
              <select
                aria-label="New skill proficiency"
                value={level}
                onChange={(e) => setLevel(skillSchema.shape.level.parse(e.target.value))}
              >
                {["Beginner", "Intermediate", "Advanced"].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
            <Button type="submit" size="icon" aria-label="Add skill">
              <Plus />
            </Button>
          </form>

          <input
            className="search-input w-full mb-3"
            aria-label="Filter my skills"
            placeholder="Find a skill in your list..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {skills
            .filter((sk) => sk.name.toLowerCase().includes(search.toLowerCase()))
            .map((sk) => (
              <div key={sk.name} className="skill-entry">
                <div>
                  <h3>{sk.name}</h3>
                  <small>{sk.category}</small>
                </div>
                <select
                  aria-label={`${sk.name} proficiency`}
                  value={sk.level}
                  onChange={(e) =>
                    setSkills(
                      skills.map((item) =>
                        item.name === sk.name
                          ? { ...item, level: skillSchema.shape.level.parse(e.target.value) }
                          : item,
                      ),
                    )
                  }
                >
                  {["Beginner", "Intermediate", "Advanced"].map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${sk.name}`}
                  onClick={() => setSkills(skills.filter((item) => item.name !== sk.name))}
                >
                  <Trash2 />
                </Button>
              </div>
            ))}

          {!skills.length && (
            <p className="subtle py-8">
              No skills added yet. Start with quick-add above or enter skills you&apos;ve practiced.
            </p>
          )}
        </section>

        <section className="panel h-fit">
          <Target className="text-primary mb-4" />
          <h2 className="font-semibold mb-3">Your assessment summary</h2>
          <div className="stat-value">
            {skills.length} <small>skills</small>
          </div>
          <p className="subtle">
            {skills.filter((sk) => sk.category === "Technical").length} technical ·{" "}
            {skills.filter((sk) => sk.category === "Professional").length} professional
          </p>
          <div className="skill-chips">
            {["Beginner", "Intermediate", "Advanced"].map((l) => (
              <span className="skill-chip" key={l}>
                {l}: {skills.filter((sk) => sk.level === l).length}
              </span>
            ))}
          </div>
          <p className="subtle mb-4">
            Beginner (30%): guided practice. Intermediate (65%): independent projects. Advanced
            (100%): confident application and explanation.
          </p>
          {s.lastAssessmentAt && (
            <p className="subtle mb-4">
              Saved assessments: {s.assessmentCount} · Last saved{" "}
              {new Date(s.lastAssessmentAt).toLocaleDateString("en", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          )}
          <Button asChild variant="outline" className="w-full">
            <Link to="/skill-gap">
              See my skill gaps <ArrowRight />
            </Link>
          </Button>
        </section>
      </div>
    </CareerShell>
  );
}

export function SkillGapView() {
  const s = useCareer();
  const gap = analyzeSkills(s.skills, s.profile.career, s.activeRequirements);
  const gaps = priorityGaps(gap);

  const matchedRows = gap.rows.filter((r) => r.status === "Acquired");
  const improveRows = gap.rows.filter((r) => r.status === "Developing");
  const missingRows = gap.rows.filter((r) => r.status === "Missing");
  const gapSkillNames = gaps.map((g) => g.name);

  const chartData = gap.rows.map((r) => ({
    name: r.name,
    Current: Math.round(r.credit * 100),
    Required: Math.round(r.requiredCredit * 100),
  }));

  const [resumeBusy, setResumeBusy] = useState(false);
  const [resumeError, setResumeError] = useState("");
  const [resumeResult, setResumeResult] = useState<ResumeExtractionResult | null>(null);
  const [confirmedResumeSkills, setConfirmedResumeSkills] = useState<Record<string, boolean>>({});
  const [savingResumeSkills, setSavingResumeSkills] = useState(false);

  const existingKeys = useMemo(
    () => new Set(s.skills.map((sk) => normalizeSkill(sk.name))),
    [s.skills],
  );

  async function handleResumeUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setResumeError("");
    setResumeResult(null);
    setResumeBusy(true);
    try {
      const result = await extractResumeSkills(
        file,
        s.activeRequirements.map((r) => r.name),
      );
      setResumeResult(result);
      const initialSelection: Record<string, boolean> = {};
      for (const sk of result.recognizedSkills) {
        if (!existingKeys.has(normalizeSkill(sk))) {
          initialSelection[sk] = true;
        }
      }
      setConfirmedResumeSkills(initialSelection);
    } catch (err) {
      setResumeError(err instanceof Error ? err.message : "Could not read this resume file.");
    } finally {
      setResumeBusy(false);
    }
  }

  async function saveConfirmedResumeSkills() {
    if (!resumeResult) return;
    const chosen = resumeResult.recognizedSkills.filter((sk) => confirmedResumeSkills[sk]);
    if (!chosen.length) {
      toast.info("Select at least one new skill to add.");
      return;
    }
    setSavingResumeSkills(true);
    try {
      const merged = mergeConfirmedSkills(s.skills, chosen);
      await s.saveSkills(merged);
      toast.success(
        `${chosen.length} skill(s) added at Beginner (unverified). Update their exact level in Skill Assessment.`,
      );
      setResumeResult(null);
    } catch (err) {
      fail(err);
    } finally {
      setSavingResumeSkills(false);
    }
  }

  const profileIncomplete = !s.profile.qualification.trim() || !s.profile.full_name.trim();
  const assessmentIncomplete = !s.skills.length;

  return (
    <CareerShell title="Skill Gap Analyzer">
      <Heading
        title="Know your strengths. Find your next step."
        description={`Your skills, compared with the requirements for ${s.profile.career}.`}
      >
        <Button asChild>
          <Link to="/roadmap">
            <Sparkles /> Build my roadmap
          </Link>
        </Button>
      </Heading>

      {(profileIncomplete || assessmentIncomplete) && (
        <div className="notice flex flex-wrap items-center justify-between gap-3">
          <span>
            {profileIncomplete && assessmentIncomplete
              ? "Complete your student profile and skill assessment for an accurate personalized analysis."
              : profileIncomplete
                ? "Complete your student profile details to personalize roadmap pacing."
                : "Your skill assessment has no skills yet. Add your skills so your match score reflects your real experience."}
          </span>
          <div className="flex gap-2">
            {profileIncomplete && (
              <Button asChild size="sm" variant="outline">
                <Link to="/profile">Complete profile</Link>
              </Button>
            )}
            {assessmentIncomplete && (
              <Button asChild size="sm">
                <Link to="/assessment">Complete assessment</Link>
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="dashboard-grid">
        <div className="space-y-6">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Skill-by-skill alignment</h2>
                <p>Comparing your assessed proficiency against required levels.</p>
              </div>
              <span className="badge">{s.profile.career}</span>
            </div>

            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Matched Skills ({matchedRows.length})
                  </h3>
                  <span className="text-[11px] text-emerald-700">Meets or exceeds requirement</span>
                </div>
                {matchedRows.length ? (
                  matchedRows.map((r) => (
                    <div className="skill-entry" key={r.name}>
                      <div>
                        <h3>{r.name}</h3>
                        <small>
                          {r.category} · Weight {r.weight}
                        </small>
                      </div>
                      <div>
                        <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Matched
                        </span>
                        <p className="subtle mt-1">
                          Current: {r.level} · Required: {r.required_level}
                        </p>
                      </div>
                      <CheckCircle2 className="text-emerald-600" size={18} />
                    </div>
                  ))
                ) : (
                  <p className="subtle py-2">No matched skills at target proficiency yet.</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700">
                    Skills to Improve ({improveRows.length})
                  </h3>
                  <span className="text-[11px] text-amber-700">Developing toward target level</span>
                </div>
                {improveRows.length ? (
                  improveRows.map((r) => (
                    <div className="skill-entry" key={r.name}>
                      <div>
                        <h3>{r.name}</h3>
                        <small>
                          {r.category} · Weight {r.weight}
                        </small>
                      </div>
                      <div>
                        <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          Needs improvement
                        </span>
                        <p className="subtle mt-1">
                          Current: {r.level} · Required: {r.required_level}
                        </p>
                      </div>
                      <AlertTriangle className="text-amber-600" size={18} />
                    </div>
                  ))
                ) : (
                  <p className="subtle py-2">No partially developed gaps right now.</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700">
                    Missing Skills ({missingRows.length})
                  </h3>
                  <span className="text-[11px] text-rose-700">Not yet in your assessment</span>
                </div>
                {missingRows.length ? (
                  missingRows.map((r) => (
                    <div className="skill-entry" key={r.name}>
                      <div>
                        <h3>{r.name}</h3>
                        <small>
                          {r.category} · Weight {r.weight}
                        </small>
                      </div>
                      <div>
                        <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                          Missing
                        </span>
                        <p className="subtle mt-1">
                          Current: Missing · Required: {r.required_level}
                        </p>
                      </div>
                      <XCircle className="text-rose-600" size={18} />
                    </div>
                  ))
                ) : (
                  <p className="subtle py-2">No missing required skills.</p>
                )}
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Current vs. required proficiency</h2>
                <p>Visual comparison across every skill required for {s.profile.career}.</p>
              </div>
              <span className="badge">CHART</span>
            </div>
            <div className="w-full" style={{ height: Math.max(240, chartData.length * 36) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 6, right: 20, left: 10, bottom: 6 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={110}
                    tick={{ fontSize: 11, fill: "var(--foreground)" }}
                  />
                  <Tooltip formatter={(value) => `${value}%`} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <RechartsBar
                    dataKey="Current"
                    name="Current Proficiency"
                    fill="var(--primary)"
                    radius={[0, 4, 4, 0]}
                    barSize={12}
                  />
                  <RechartsBar
                    dataKey="Required"
                    name="Required Proficiency"
                    fill="var(--cyan)"
                    radius={[0, 4, 4, 0]}
                    barSize={12}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Optional: extract skills from resume</h2>
                <p>
                  Upload a PDF or DOCX (max 5 MB) to detect skills. Existing proficiency levels are
                  never overwritten.
                </p>
              </div>
              <FileUp size={18} className="text-primary" />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-xs font-semibold hover:bg-muted">
                <FileUp size={14} />
                {resumeBusy ? "Reading resume..." : "Select PDF or DOCX"}
                <input
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="sr-only"
                  disabled={resumeBusy}
                  onChange={(e) => void handleResumeUpload(e)}
                />
              </label>
              <span className="subtle">Processed locally in your browser.</span>
            </div>
            {resumeError && (
              <p role="alert" className="error-notice">
                {resumeError}
              </p>
            )}
            {resumeResult && (
              <div className="mt-4 rounded-md border border-border bg-background p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-xs">
                    {resumeResult.fileName} ({resumeResult.fileType.toUpperCase()})
                  </strong>
                  <span className="badge">{resumeResult.recognizedSkills.length} detected</span>
                </div>
                <p className="subtle text-[11px]">
                  Preview: {resumeResult.text.slice(0, 180)}
                  {resumeResult.text.length > 180 ? "..." : ""}
                </p>
                {resumeResult.recognizedSkills.length ? (
                  <>
                    <div className="space-y-2">
                      {resumeResult.recognizedSkills.map((sk) => {
                        const alreadyExists = existingKeys.has(normalizeSkill(sk));
                        return (
                          <label
                            key={sk}
                            className="flex items-center justify-between gap-2 text-xs py-1"
                          >
                            <span className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                disabled={alreadyExists}
                                checked={alreadyExists ? false : Boolean(confirmedResumeSkills[sk])}
                                onChange={(e) =>
                                  setConfirmedResumeSkills({
                                    ...confirmedResumeSkills,
                                    [sk]: e.target.checked,
                                  })
                                }
                              />
                              <span>{sk}</span>
                            </span>
                            <span className="subtle">
                              {alreadyExists
                                ? "Already assessed (kept)"
                                : "Add as Beginner (unverified)"}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2">
                      <Button
                        size="sm"
                        disabled={savingResumeSkills}
                        onClick={() => void saveConfirmedResumeSkills()}
                      >
                        {savingResumeSkills ? (
                          <LoaderCircle className="animate-spin" />
                        ) : (
                          <CheckCircle2 />
                        )}
                        Confirm & save skills
                      </Button>
                      <Button asChild size="sm" variant="outline">
                        <Link to="/assessment">Rate levels in Assessment</Link>
                      </Button>
                    </div>
                  </>
                ) : (
                  <p className="subtle">
                    No catalog skills matched automatically. You can add skills manually in{" "}
                    <Link to="/assessment" className="underline text-primary">
                      Skill Assessment
                    </Link>
                    .
                  </p>
                )}
              </div>
            )}
          </section>
        </div>

        <section className="panel h-fit">
          <h2 className="font-semibold mb-4">Overall Skill Match</h2>
          <div className="flex justify-center">
            <GapRing percentage={gap.percentage} />
          </div>
          <div className="grid grid-cols-3 gap-2 text-center mt-4">
            <div className="rounded-md bg-emerald-50 border border-emerald-200 p-2">
              <strong className="block text-base text-emerald-700">{gap.acquired}</strong>
              <span className="text-[10px] text-emerald-700">Matched</span>
            </div>
            <div className="rounded-md bg-amber-50 border border-amber-200 p-2">
              <strong className="block text-base text-amber-700">{gap.developing}</strong>
              <span className="text-[10px] text-amber-700">To Improve</span>
            </div>
            <div className="rounded-md bg-rose-50 border border-rose-200 p-2">
              <strong className="block text-base text-rose-700">{gap.missing}</strong>
              <span className="text-[10px] text-rose-700">Missing</span>
            </div>
          </div>

          <p className="subtle mt-4">
            Overall Skill Match = Σ (skill weight × proficiency credit) ÷ Σ skill weights × 100.
          </p>
          <p className="subtle mt-2">
            Beginner = 30%, Intermediate = 65%, Advanced = 100%, Missing = 0%.
          </p>
          <p className="notice">
            This percentage represents self-assessed skill alignment, not employment probability.
          </p>

          <h3 className="font-semibold text-xs mt-5 mb-3">Priority recommendations</h3>
          {gaps.length ? (
            <div className="space-y-2.5 mb-5">
              {gaps.map((r) => (
                <div key={r.name} className="rounded-md border border-border bg-background p-3">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-xs">{r.name}</strong>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                        r.priority === "High"
                          ? "bg-rose-50 text-rose-700 border border-rose-200"
                          : r.priority === "Medium"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                      }`}
                    >
                      {r.priority} Priority
                    </span>
                  </div>
                  <p className="subtle text-[11px] mt-1">
                    {r.level} → {r.required_level}: {r.reason}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="subtle mb-5">
              Great work — every required skill for {s.profile.career} meets its target proficiency.
            </p>
          )}

          {s.analysisCount > 0 && (
            <p className="subtle mb-4">Saved analysis snapshots: {s.analysisCount}</p>
          )}

          <Button asChild variant="outline" className="w-full">
            <Link
              to="/resources"
              search={
                gapSkillNames.length
                  ? { mode: "personalized", skills: gapSkillNames.join(",") }
                  : { mode: "personalized" }
              }
            >
              Find Learning Resources <BookOpen />
            </Link>
          </Button>
        </section>
      </div>
    </CareerShell>
  );
}

export function RoadmapView() {
  const s = useCareer();
  const generate = useServerFn(generateCareerContent);
  const [durationMonths, setDurationMonths] = useState<DurationMonths>(
    s.roadmap?.duration_months ?? 6,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState<number | null>(0);

  const profileReady = isProfileCompleteForRoadmap(s.profile);
  const gapAnalysis = useMemo(
    () => analyzeSkills(s.skills, s.profile.career, s.activeRequirements),
    [s.skills, s.profile.career, s.activeRequirements],
  );
  const knownSkillsList = useMemo(
    () => s.skills.map((sk) => `${sk.name} (${sk.level})`),
    [s.skills],
  );
  const gapSkillNames = useMemo(
    () => priorityGaps(gapAnalysis).map((g) => g.name),
    [gapAnalysis],
  );
  const budget = learningBudget(durationMonths, s.profile.daily_hours);

  const bestOverallResources = useMemo(
    () =>
      suggestBestResources(
        s.resourceLibrary,
        gapSkillNames.length ? gapSkillNames : s.activeRequirements.map((r) => r.name),
        s.resourceStatuses,
        4,
      ),
    [s.resourceLibrary, gapSkillNames, s.activeRequirements, s.resourceStatuses],
  );

  async function create() {
    if (busy) return;
    setError("");
    if (!profileReady) {
      setError("Complete your profile (name, qualification, career) before generating a roadmap.");
      return;
    }

    if (s.demo) {
      try {
        await s.saveRoadmap(
          makeDemoRoadmap(s.profile, s.skills, durationMonths),
          "Demo • deterministic sample (skill-gap synced)",
          durationMonths,
        );
        toast.success("Demo roadmap updated using your known skills & skill gaps.");
      } catch (err) {
        fail(err);
      }
      return;
    }

    const valid = profileSchema.safeParse(s.profile);
    if (!valid.success) {
      setError("Complete your profile (name, qualification, career) before generating a roadmap.");
      return;
    }

    setBusy(true);
    try {
      const requestId = crypto.randomUUID().slice(0, 16);
      const enrichedInterests = [
        valid.data.interests.trim(),
        knownSkillsList.length ? `Known skills: ${knownSkillsList.join(", ")}.` : "",
        gapSkillNames.length ? `Priority skill gaps to cover: ${gapSkillNames.join(", ")}.` : "",
      ]
        .filter(Boolean)
        .join(" ");

      const res = await generate({
        data: {
          profile: { ...valid.data, interests: enrichedInterests },
          skills: s.skills,
          kind: "roadmap",
          durationMonths,
          requirements: s.activeRequirements,
          requestId,
        },
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      if (res.kind === "roadmap") {
        await s.saveRoadmap(
          res.roadmap,
          "Gemini AI • skill-gap personalized roadmap",
          durationMonths,
          res.generationKey,
        );
        toast.success(`Your ${durationMonths}-month personalized roadmap is ready`);
      }
    } catch {
      setError("Generation could not complete. Your previous roadmap and input are preserved.");
    } finally {
      setBusy(false);
    }
  }

  const r = s.roadmap;
  const progress = completion(r, s.completed);

  return (
    <CareerShell title="AI Roadmap">
      <Heading
        title="Your ambition, mapped into action"
        description="A practical learning plan built around your known skills, skill gaps, career goal and available time."
      >
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 rounded-md border border-border bg-card p-1">
            {([3, 6, 12] as const).map((m) => (
              <button
                key={m}
                type="button"
                disabled={busy}
                onClick={() => setDurationMonths(m)}
                className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
                  durationMonths === m
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                {m} Months
              </button>
            ))}
          </div>
          <Button disabled={busy || s.loading || !profileReady} onClick={() => void create()}>
            {busy ? <LoaderCircle className="animate-spin" /> : <Sparkles />}
            {busy
              ? "Building your roadmap..."
              : r
                ? "Generate New Roadmap"
                : "Generate My Career Roadmap"}
          </Button>
        </div>
      </Heading>

      {!profileReady && (
        <div className="notice flex flex-wrap items-center justify-between gap-3">
          <span>
            Complete your profile (full name, educational qualification, and target career) before
            generating a personalized roadmap.
          </span>
          <Button asChild size="sm">
            <Link to="/profile">
              Complete profile <ArrowRight />
            </Link>
          </Button>
        </div>
      )}

      <div className="panel mb-5 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <strong>Known skills ({s.skills.length}): </strong>
            {knownSkillsList.length ? (
              <span>{knownSkillsList.join(", ")}</span>
            ) : (
              <span className="subtle">None assessed yet</span>
            )}
          </div>
          <div>
            <strong>Skill gaps ({gapSkillNames.length}): </strong>
            {gapSkillNames.length ? (
              <span>{gapSkillNames.join(", ")}</span>
            ) : (
              <span className="subtle">All required skills matched</span>
            )}
          </div>
        </div>
      </div>

      <div className="notice flex flex-wrap justify-between items-center gap-3">
        <span>
          {s.demo
            ? "Demo mode · Deterministic sample. Sign in to generate with Gemini."
            : `${s.source} · Selected planning window: ${durationMonths} months (~${budget.hours} study hours at ${s.profile.daily_hours} hrs/day)`}
        </span>
        {s.demo && (
          <Button asChild size="sm">
            <Link to="/auth">
              Sign in <ArrowRight />
            </Link>
          </Button>
        )}
      </div>

      {s.roadmaps.length > 1 && (
        <div className="panel mb-5 flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <History size={16} className="text-primary" />
            <span>Saved roadmap history ({s.roadmaps.length})</span>
          </div>
          <select
            aria-label="Select saved roadmap"
            className="search-input"
            value={s.activeRoadmapId ?? ""}
            onChange={(e) => s.selectRoadmap(e.target.value)}
          >
            {s.roadmaps.map((item) => {
              const dateLabel = new Date(item.created_at).toLocaleDateString("en", {
                month: "short",
                day: "numeric",
                year: "numeric",
              });
              return (
                <option key={item.id} value={item.id}>
                  {item.career} · {item.duration_months ? `${item.duration_months}m` : "Plan"} ·{" "}
                  {dateLabel}
                </option>
              );
            })}
          </select>
        </div>
      )}

      {error && (
        <p role="alert" className="error-notice">
          {error}{" "}
          <Link to="/profile" className="underline">
            Review profile
          </Link>
        </p>
      )}

      {busy && (
        <div className="panel mb-5 loading-pulse">
          <p>
            Gemini is analyzing your known skills, skill gaps, priorities and {durationMonths}
            -month schedule. Your previous roadmaps remain safely preserved.
          </p>
        </div>
      )}

      {r ? (
        <>
          <div className="panel mb-7">
            <div className="panel-heading">
              <div>
                <h2>
                  {s.profile.career}
                  {r.duration_months ? ` · ${r.duration_months}-Month Plan` : ""}
                </h2>
                <p>{r.objective}</p>
              </div>
              <span className="badge">{progress.percentage}% complete</span>
            </div>
            <Bar value={progress.percentage} />
            <p className="subtle mt-3">
              {r.phases.reduce((n, p) => n + p.hours, 0)} estimated hours ·{" "}
              {r.phases.reduce((n, p) => n + p.weeks, 0)} estimated weeks · {s.profile.daily_hours}{" "}
              hours/day, five learning days/week.
            </p>
            {r.planning_note && <p className="subtle mt-1">{r.planning_note}</p>}
          </div>

          {r.phases.map((p, i) => {
            const phaseSuggestions = suggestBestResources(
              s.resourceLibrary,
              [...p.skills, ...gapSkillNames],
              s.resourceStatuses,
              2,
            );
            return (
              <section className="timeline-phase" key={`${p.title}-${i}`}>
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <div className="eyebrow mb-2">
                      PHASE {i + 1} · {p.weeks} WEEKS · {p.hours} HOURS
                    </div>
                    <h2>{p.title}</h2>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setExpanded(expanded === i ? null : i)}
                  >
                    {expanded === i ? "Collapse" : "View phase"}
                  </Button>
                </div>
                <p>{p.objective}</p>
                <div className="skill-chips">
                  {p.skills.map((sk) => (
                    <span className="skill-chip" key={sk}>
                      {sk}
                    </span>
                  ))}
                </div>
                {p.tasks.map((task, j) => (
                  <label
                    className={`task-row ${s.completed[`${i}-${j}`] ? "completed" : ""}`}
                    key={`${i}-${j}-${task}`}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(s.completed[`${i}-${j}`])}
                      onChange={() => void s.toggleTask(`${i}-${j}`)}
                    />
                    <span>{task}</span>
                  </label>
                ))}
                {expanded === i && (
                  <div className="mt-5">
                    <h3 className="text-xs font-bold">Weekly learning goals</h3>
                    {p.weekly_targets.map((t, j) => (
                      <p key={j}>
                        {j + 1}. {t}
                      </p>
                    ))}
                    <h3 className="text-xs font-bold mt-4">Practical assignment & mini project</h3>
                    <p>{p.exercise}</p>
                    <p>{p.project}</p>
                    <div className="flex gap-4 flex-wrap mt-3">
                      {p.resource_ids.map((id) => {
                        const resItem = s.resourceLibrary.find((item) => item.id === id);
                        return resItem ? (
                          <a
                            className="text-link"
                            href={resItem.url}
                            target="_blank"
                            rel="noreferrer"
                            key={id}
                          >
                            {resItem.title} <ArrowUpRight size={12} />
                          </a>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}

                {phaseSuggestions.length > 0 && (
                  <div className="mt-4 rounded-md border border-border bg-background p-3">
                    <p className="text-xs font-semibold mb-2">
                      Recommended resources to refer for Phase {i + 1}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-3">
                        {phaseSuggestions.map((resItem) => {
                          const st = s.resourceStatuses[resItem.id] ?? "not_started";
                          return (
                            <span key={resItem.id} className="inline-flex items-center gap-1.5 text-xs">
                              <a
                                className="text-link"
                                href={resItem.url}
                                target="_blank"
                                rel="noreferrer"
                              >
                                {resItem.title} <ArrowUpRight size={12} />
                              </a>
                              <span className="subtle text-[11px]">
                                ({st === "in_progress" ? "In progress" : "Not started"})
                              </span>
                            </span>
                          );
                        })}
                      </div>
                      <Link to="/resources" className="text-link text-xs">
                        Track status in Resources
                      </Link>
                    </div>
                  </div>
                )}
              </section>
            );
          })}

          <section className="panel">
            <h2 className="text-lg font-semibold mb-3">Your major portfolio project</h2>
            <p className="subtle">{r.portfolio_project}</p>
            <h3 className="text-xs font-bold mt-5 mb-3">Completion milestones</h3>
            {r.milestones.map((m) => (
              <p key={m} className="subtle">
                - {m}
              </p>
            ))}

            {bestOverallResources.length > 0 && (
              <div className="mt-6 rounded-md border border-border bg-background p-4">
                <h3 className="text-xs font-bold mb-2">
                  Best resources recommended below for your skill gaps
                </h3>
                <div className="space-y-2">
                  {bestOverallResources.map((resItem) => {
                    const st = s.resourceStatuses[resItem.id] ?? "not_started";
                    return (
                      <div
                        key={resItem.id}
                        className="flex flex-wrap items-center justify-between gap-2 text-xs border-b border-border pb-2 last:border-b-0 last:pb-0"
                      >
                        <div>
                          <a
                            href={resItem.url}
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-primary hover:underline inline-flex items-center gap-1"
                          >
                            {resItem.title} <ArrowUpRight size={12} />
                          </a>
                          <span className="subtle ml-2">
                            {resItem.platform} · {resItem.skill}
                          </span>
                        </div>
                        <span className="badge">
                          {st === "in_progress" ? "IN PROGRESS" : "TO LEARN"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="form-actions">
              <Button
                onClick={() =>
                  void exportRoadmap(
                    s.profile,
                    s.skills,
                    r,
                    s.completed,
                    s.source,
                    s.activeRequirements,
                  ).catch(fail)
                }
              >
                <Download /> Download PDF
              </Button>
              <Button asChild variant="outline">
                <Link to="/placement">
                  Prepare for interviews <ArrowRight />
                </Link>
              </Button>
            </div>
          </section>
        </>
      ) : (
        <div className="panel empty-state">
          <Sparkles className="text-primary mx-auto" size={35} />
          <h2>Let&apos;s turn your goal into a plan</h2>
          <p>
            Choose a 3-, 6-, or 12-month planning window above and generate your personalized
            roadmap.
          </p>
          {!profileReady && (
            <Button asChild variant="outline">
              <Link to="/profile">
                Complete my profile <ArrowRight />
              </Link>
            </Button>
          )}
        </div>
      )}
    </CareerShell>
  );
}

export function ResourcesView({
  mode = "global",
  skillsParam = "",
}: {
  mode?: "personalized" | "global";
  skillsParam?: string;
}) {
  const [search, setSearch] = useState("");
  const [topicCategory, setTopicCategory] = useState("All categories");
  const [difficulty, setDifficulty] = useState("All levels");
  const [pricing, setPricing] = useState("All pricing");
  const [statusFilter, setStatusFilter] = useState<"all" | ResourceProgressStatus>("all");
  const s = useCareer();

  const analysis = analyzeSkills(s.skills, s.profile.career, s.activeRequirements);
  const derivedGapSkills = priorityGaps(analysis).map((r) => r.name);
  const urlSkills = skillsParam
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const personalizedSkills = urlSkills.length ? urlSkills : derivedGapSkills;
  const isPersonalized = mode === "personalized";

  const baseList = isPersonalized
    ? personalizedResources(s.resourceLibrary, personalizedSkills)
    : s.resourceLibrary;

  const filtered = baseList.filter((r) => {
    const topic = resolveResourceTopic(r);
    const matchesSearch =
      `${r.title} ${r.platform} ${r.skill} ${r.covered_skills.join(" ")} ${r.description}`
        .toLowerCase()
        .includes(search.toLowerCase());
    if (!matchesSearch) return false;
    const currentStatus = s.resourceStatuses[r.id] ?? "not_started";
    if (statusFilter !== "all" && currentStatus !== statusFilter) return false;
    if (isPersonalized) return true;
    const matchesTopic = topicCategory === "All categories" || topic === topicCategory;
    const matchesDiff = difficulty === "All levels" || r.difficulty === difficulty;
    const matchesPrice = pricing === "All pricing" || r.pricing === pricing;
    return matchesTopic && matchesDiff && matchesPrice;
  });

  const completedCount = Object.values(s.resourceStatuses).filter((st) => st === "completed").length;
  const inProgressCount = Object.values(s.resourceStatuses).filter(
    (st) => st === "in_progress",
  ).length;

  return (
    <CareerShell title="Learning Resources">
      <Heading
        title={isPersonalized ? "Personalized Recommendations" : "Explore All Learning Resources"}
        description={
          isPersonalized
            ? "Resources tailored specifically to your missing skills and skills to improve."
            : "Trusted documentation, courses and interactive platforms across career domains."
        }
      >
        <div className="flex items-center gap-2 flex-wrap">
          <span className="badge">
            {inProgressCount} in progress · {completedCount} completed
          </span>
          {isPersonalized ? (
            <Button asChild variant="outline" size="sm">
              <Link to="/resources" search={{ mode: "global" }}>
                Explore All Learning Resources <ArrowRight />
              </Link>
            </Button>
          ) : (
            <span className="badge">GLOBAL LIBRARY</span>
          )}
        </div>
      </Heading>

      {isPersonalized && (
        <div className="notice flex flex-wrap items-center justify-between gap-3">
          <div>
            <strong>Targeted gap skills: </strong>
            {personalizedSkills.length ? (
              <span>{personalizedSkills.join(", ")}</span>
            ) : (
              <span>No skill gaps detected for {s.profile.career}.</span>
            )}
          </div>
          <Link to="/skill-gap" className="text-link">
            Back to Skill Gap Analyzer <ArrowUpRight size={12} />
          </Link>
        </div>
      )}

      <div className="filter-row">
        <input
          className="search-input flex-1"
          aria-label="Search resources"
          placeholder="Search by title, platform or skill..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="field">
          <select
            aria-label="Learning status filter"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | ResourceProgressStatus)
            }
          >
            <option value="all">All statuses</option>
            <option value="not_started">Not started</option>
            <option value="in_progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        {!isPersonalized && (
          <>
            <div className="field">
              <select
                aria-label="Resource category"
                value={topicCategory}
                onChange={(e) => setTopicCategory(e.target.value)}
              >
                <option>All categories</option>
                {resourceTopicCategories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <select
                aria-label="Resource difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                {["All levels", "Beginner", "Intermediate", "Advanced"].map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <select
                aria-label="Resource pricing"
                value={pricing}
                onChange={(e) => setPricing(e.target.value)}
              >
                {["All pricing", "Free", "Free & paid"].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
          </>
        )}
      </div>

      <div className="section-grid">
        {filtered.map((r) => {
          const topic = resolveResourceTopic(r);
          const status = s.resourceStatuses[r.id] ?? "not_started";
          return (
            <article className="panel career-card flex flex-col" key={r.id}>
              <div className="flex justify-between gap-2">
                <div className="resource-icon">
                  <BookOpen size={19} />
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`badge ${
                      status === "completed" ? "success" : status === "in_progress" ? "" : ""
                    }`}
                  >
                    {status === "completed"
                      ? "COMPLETED"
                      : status === "in_progress"
                        ? "IN PROGRESS"
                        : "NOT STARTED"}
                  </span>
                  <span className={`badge ${r.pricing === "Free" ? "success" : ""}`}>
                    {r.pricing.toUpperCase()}
                  </span>
                </div>
              </div>
              <h2>{r.title}</h2>
              <p>{r.description}</p>
              <div className="skill-chips">
                <span className="skill-chip">{r.platform}</span>
                <span className="skill-chip">{r.skill}</span>
                <span className="skill-chip">{topic}</span>
                <span className="skill-chip">{r.difficulty}</span>
              </div>

              <div className="mb-4">
                <label className="block text-[11px] font-semibold mb-1.5">Learning status</label>
                <div className="flex gap-1.5 flex-wrap">
                  {(
                    [
                      { id: "not_started", label: "Not started" },
                      { id: "in_progress", label: "In progress" },
                      { id: "completed", label: "Completed" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => s.setResourceStatus(r.id, opt.id)}
                      className={`rounded px-2 py-1 text-[11px] font-semibold border transition-colors ${
                        status === opt.id
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background text-muted-foreground border-border hover:bg-muted"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <Button asChild variant="outline" className="w-full mt-auto">
                <a href={r.url} target="_blank" rel="noreferrer">
                  Start learning <ArrowUpRight />
                </a>
              </Button>
            </article>
          );
        })}
      </div>

      {!filtered.length && (
        <div className="panel empty-state">
          <BookOpen className="mx-auto text-primary" />
          <h2>
            {isPersonalized
              ? "No gap-specific resources matched"
              : "No resources match your filters"}
          </h2>
          <p>
            {isPersonalized
              ? "Try exploring all learning resources or update your skill assessment."
              : "Adjust your search or category filters to view more learning platforms."}
          </p>
          {isPersonalized && (
            <Button asChild variant="outline">
              <Link to="/resources" search={{ mode: "global" }}>
                Explore All Learning Resources
              </Link>
            </Button>
          )}
        </div>
      )}
    </CareerShell>
  );
}

export function ProgressView() {
  const s = useCareer();
  const p = completion(s.roadmap, s.completed);
  const completedPhases =
    s.roadmap?.phases.filter((ph, i) => ph.tasks.every((_, j) => s.completed[`${i}-${j}`]))
      .length ?? 0;
  const current = s.roadmap?.phases.find((ph, i) =>
    ph.tasks.some((_, j) => !s.completed[`${i}-${j}`]),
  );
  const recent = Object.entries(s.completed)
    .sort((a, b) => b[1].localeCompare(a[1]))
    .slice(0, 8);

  return (
    <CareerShell title="Progress Tracker">
      <Heading
        title="Every step forward counts"
        description="A real view of your learning progress, one completed milestone at a time."
      />
      <div className="stats-grid">
        {[
          { label: "Overall completion", value: `${p.percentage}%` },
          { label: "Completed milestones", value: completedPhases },
          { label: "Tasks remaining", value: Math.max(0, p.tasks - p.done) },
          { label: "Completed tasks", value: p.done },
        ].map((st) => (
          <div className="stat-card" key={st.label}>
            <div className="stat-top">{st.label}</div>
            <div className="stat-value">{st.value}</div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <h2 className="font-semibold mb-5">Progress by phase</h2>
          {s.roadmap?.phases.map((ph, i) => {
            const done = ph.tasks.filter((_, j) => s.completed[`${i}-${j}`]).length;
            const pct = ph.tasks.length ? Math.round((done / ph.tasks.length) * 100) : 0;
            return (
              <div key={`${ph.title}-${i}`} className="mb-6">
                <div className="flex justify-between text-xs mb-2">
                  <span>{ph.title}</span>
                  <strong>
                    {done}/{ph.tasks.length} ({pct}%)
                  </strong>
                </div>
                <Bar value={pct} />
                <div className="mt-2 space-y-1">
                  {ph.tasks.map((task, j) => (
                    <label
                      key={`${i}-${j}-${task}`}
                      className={`task-row ${s.completed[`${i}-${j}`] ? "completed" : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(s.completed[`${i}-${j}`])}
                        onChange={() => void s.toggleTask(`${i}-${j}`)}
                      />
                      <span>{task}</span>
                    </label>
                  ))}
                </div>
              </div>
            );
          }) ?? <p className="subtle">Generate a roadmap to start tracking progress.</p>}
          <h3 className="text-xs font-semibold mb-3">Current phase</h3>
          <p className="subtle">
            {current?.title ??
              (s.roadmap ? "All phases complete — well done!" : "No active roadmap")}
          </p>
          <Button asChild className="mt-5">
            <Link to="/roadmap">
              Open full roadmap <ArrowRight />
            </Link>
          </Button>
        </section>

        <section className="panel">
          <h2 className="font-semibold mb-5">Recent activity</h2>
          {recent.length ? (
            recent.map(([key, date]) => {
              const [i, j] = key.split("-").map(Number);
              const task = i !== undefined && j !== undefined ? s.roadmap?.phases[i]?.tasks[j] : "";
              return (
                <div className="resource-row" key={key}>
                  <CheckCircle2 className="text-success shrink-0" size={18} />
                  <div>
                    <h3>{task || `Task ${key}`}</h3>
                    <p>
                      {new Date(date).toLocaleDateString("en", {
                        month: "short",
                        day: "numeric",
                      })}{" "}
                      · Milestone task completed
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="empty-state">
              <Clock className="mx-auto text-primary" />
              <h2>A fresh chapter</h2>
              <p>Your completed tasks will appear here.</p>
            </div>
          )}
        </section>
      </div>

      <section className="panel mt-6">
        <h2 className="font-semibold mb-4">Skills practiced in completed phases</h2>
        <div className="skill-chips">
          {s.roadmap?.phases
            .filter((ph, i) => ph.tasks.every((_, j) => s.completed[`${i}-${j}`]))
            .flatMap((ph) => ph.skills)
            .map((sk, i) => (
              <span className="skill-chip" key={`${sk}-${i}`}>
                {sk}
              </span>
            ))}
        </div>
        <p className="subtle">
          Task completion records practice, not independently verified skill mastery. Update your
          assessment as your confidence improves.
        </p>
      </section>
    </CareerShell>
  );
}

function buildRolePlacementSet(
  role: string,
  skills: Skill[],
  gaps: string[],
): Array<{ question: string; category: "Practice" | "Aptitude" | "Communication" }> {
  const coreSkills = gaps.length
    ? gaps.slice(0, 3)
    : skills.length
      ? skills.slice(0, 3).map((sk) => sk.name)
      : ["Core Fundamentals"];
  const primarySkill = coreSkills[0] ?? "Core Fundamentals";
  const secondarySkill = coreSkills[1] ?? role;

  return [
    {
      question: `[${role}] How would you design and debug a real-world feature using ${primarySkill} while keeping performance and edge cases in mind?`,
      category: "Practice",
    },
    {
      question: `[${role}] Compare two approaches involving ${primarySkill} and ${secondarySkill} — when would you pick one over the other?`,
      category: "Practice",
    },
    {
      question: `[${role}] Aptitude: If a ${role} task takes 6 hours alone or 4 hours with a pair partner, and you complete 40% solo before pairing up, how many total hours will the task take?`,
      category: "Aptitude",
    },
    {
      question: `[${role}] Logical & Data Reasoning: A test suite catches 85% of defects before release and 60% of the remainder in staging. What percentage of total defects reach production?`,
      category: "Aptitude",
    },
    {
      question: `[${role}] Communication: Walk through a project or technical concept in 90 seconds to a non-technical stakeholder without using jargon.`,
      category: "Communication",
    },
    {
      question: `[${role}] Communication & Teamwork: Describe a time you received critical feedback on your work and how you incorporated it constructively.`,
      category: "Communication",
    },
  ];
}

export function PlacementView() {
  const s = useCareer();
  const [tab, setTab] = useState("Practice questions");
  const [questions, setQuestions] = useState<{ question: string; category: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const gen = useServerFn(generateCareerContent);

  const gapAnalysis = useMemo(
    () => analyzeSkills(s.skills, s.profile.career, s.activeRequirements),
    [s.skills, s.profile.career, s.activeRequirements],
  );
  const gapSkillNames = useMemo(
    () => priorityGaps(gapAnalysis).map((g) => g.name),
    [gapAnalysis],
  );
  const roleSet = useMemo(
    () => buildRolePlacementSet(s.profile.career, s.skills, gapSkillNames),
    [s.profile.career, s.skills, gapSkillNames],
  );

  async function create() {
    const fallbackRoleQuestions = buildRolePlacementSet(
      s.profile.career,
      s.skills,
      gapSkillNames,
    );
    if (s.demo) {
      setQuestions(fallbackRoleQuestions);
      toast.info(`Generated ${s.profile.career} practice, aptitude & communication questions.`);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const r = await gen({
        data: {
          profile: s.profile,
          skills: s.skills,
          kind: "interview",
          requirements: s.activeRequirements,
        },
      });
      if (!r.ok) {
        setQuestions(fallbackRoleQuestions);
        setError(r.error);
        return;
      }
      if (r.kind === "interview") {
        const extraAptitudeAndComm = fallbackRoleQuestions.filter(
          (item) => item.category !== "Practice",
        );
        setQuestions([...r.questions, ...extraAptitudeAndComm]);
      }
    } catch {
      setQuestions(fallbackRoleQuestions);
      setError("Live AI call failed; loaded role-specific practice set instead.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <CareerShell title="Placement Prep">
      <Heading
        title="Show up prepared. Speak with confidence."
        description={`Role-specific practice, aptitude, and communication prep for ${s.profile.career}.`}
      >
        <Button disabled={busy} onClick={() => void create()}>
          {busy ? <LoaderCircle className="animate-spin" /> : <Sparkles />} Generate questions
        </Button>
      </Heading>
      <p className="notice">
        Target role: <strong>{s.profile.career}</strong> ·{" "}
        {s.demo
          ? "Demo mode · Role-specific questions tailored to your selected career and skills."
          : "Live Gemini practice + role-specific aptitude & communication prompts."}{" "}
        Preparation supports readiness; it does not guarantee a placement.
      </p>
      <div className="filter-row">
        {[
          "Practice questions",
          "Saved questions",
          "Resume & portfolio",
          "Aptitude & communication",
        ].map((t) => (
          <Button key={t} variant={tab === t ? "default" : "outline"} onClick={() => setTab(t)}>
            {t}
          </Button>
        ))}
      </div>
      {error && (
        <p role="alert" className="error-notice">
          {error}
        </p>
      )}

      {tab === "Practice questions" && (
        <div className="space-y-4">
          {!questions.length && (
            <div className="panel empty-state">
              <Sparkles className="mx-auto text-primary" />
              <h2>Your {s.profile.career} practice starts here</h2>
              <p>
                Click &ldquo;Generate questions&rdquo; to build role-specific practice, aptitude, and
                communication questions for {s.profile.career}.
              </p>
            </div>
          )}
          {questions.map((q, i) => (
            <section className="panel" key={`${q.category}-${i}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="badge">{q.category}</span>
                  <h2 className="text-sm font-semibold mt-3">
                    {i + 1}. {q.question}
                  </h2>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void s.saveQuestion(q.question, q.category).catch(fail)}
                >
                  <Bookmark /> Save
                </Button>
              </div>
            </section>
          ))}
        </div>
      )}

      {tab === "Saved questions" && (
        <section className="panel">
          <h2 className="font-semibold mb-4">
            Your practice collection · {s.questions.filter((q) => q.completed).length} completed
          </h2>
          {s.questions.length ? (
            s.questions.map((q) => (
              <label key={q.id} className={`task-row ${q.completed ? "completed" : ""}`}>
                <input
                  type="checkbox"
                  checked={q.completed}
                  onChange={() => void s.toggleQuestion(q.id)}
                />
                <span>{q.question}</span>
              </label>
            ))
          ) : (
            <p className="subtle">Save questions to build your practice collection.</p>
          )}
        </section>
      )}

      {tab === "Resume & portfolio" && (
        <div className="section-grid">
          {[
            {
              title: "Make your resume evidence-based",
              items: [
                "Use a clean one-page layout where practical.",
                "Describe accomplishments with context and honest metrics.",
                "Include relevant skills, education and accessible project links.",
                `Tailor the summary to ${s.profile.career}.`,
              ],
            },
            {
              title: "Build a portfolio that tells a story",
              items: [
                "Explain the problem, your approach and trade-offs.",
                "Share screenshots, a working demo and source where appropriate.",
                "Document installation, tests and limitations.",
                "Describe what you would improve next.",
              ],
            },
            {
              title: "Prepare your project walkthrough",
              items: [
                "Practice a concise two-minute introduction.",
                "Explain one challenging technical decision.",
                "Be ready to describe testing and debugging.",
                "Invite feedback and revise your presentation.",
              ],
            },
          ].map((g) => (
            <section className="panel" key={g.title}>
              <h2 className="font-semibold mb-4">{g.title}</h2>
              {g.items.map((t) => (
                <p key={t} className="subtle mb-3">
                  - {t}
                </p>
              ))}
            </section>
          ))}
        </div>
      )}

      {tab === "Aptitude & communication" && (
        <section className="panel space-y-5">
          <div>
            <h2 className="font-semibold mb-2">
              {s.profile.career} — Aptitude & Communication Drills
            </h2>
            <p className="subtle">
              Tailored to your <strong>{s.profile.career}</strong> goal and current skill set. Save
              any prompt to track completion.
            </p>
          </div>
          {roleSet
            .filter((item) => item.category === "Aptitude" || item.category === "Communication")
            .map((item, idx) => (
              <div
                key={`${item.category}-${idx}`}
                className="rounded-md border border-border bg-background p-3.5 flex items-start justify-between gap-4"
              >
                <div>
                  <span className="badge">{item.category}</span>
                  <p className="text-xs font-medium mt-2">{item.question}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void s.saveQuestion(item.question, item.category).catch(fail)}
                >
                  <Bookmark /> Save
                </Button>
              </div>
            ))}
          <p className="subtle">
            Interview topics:{" "}
            {s.roadmap?.interview_topics.join(" · ") ??
              "Core concepts · Problem-solving · Project trade-offs · Teamwork"}
          </p>
        </section>
      )}
    </CareerShell>
  );
}

const DOWNLOAD_TABS = [
  "Profile & assessment",
  "Skill gaps",
  "Weekly targets",
  "Projects & resources",
  "Completion checklist",
] as const;
type DownloadTab = (typeof DOWNLOAD_TABS)[number];

export function DownloadView() {
  const s = useCareer();
  const [busy, setBusy] = useState(false);
  const [activeTab, setActiveTab] = useState<DownloadTab>("Profile & assessment");
  const progress = completion(s.roadmap, s.completed);
  const gap = useMemo(
    () => analyzeSkills(s.skills, s.profile.career, s.activeRequirements),
    [s.skills, s.profile.career, s.activeRequirements],
  );
  const gaps = useMemo(() => priorityGaps(gap), [gap]);

  async function download() {
    if (!s.roadmap) return;
    setBusy(true);
    try {
      await exportRoadmap(
        s.profile,
        s.skills,
        s.roadmap,
        s.completed,
        s.source,
        s.activeRequirements,
      );
      toast.success("Roadmap PDF downloaded");
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <CareerShell title="Download Roadmap">
      <Heading
        title="Your future, ready to take with you"
        description="A clean, printable record of your goals, learning plan and progress."
      />
      <section className="panel max-w-4xl">
        <div className="flex items-start justify-between gap-4 flex-wrap mb-5">
          <div>
            <div className="stat-icon mb-3">
              <Download size={20} />
            </div>
            <h2 className="text-xl font-semibold">Your CareerPilot roadmap</h2>
            <p className="subtle mt-1">
              {s.profile.full_name || "Your profile"} · {s.profile.career}
              {s.roadmap?.duration_months ? ` · ${s.roadmap.duration_months} Months` : ""}
              {s.roadmap ? ` · ${progress.percentage}% complete` : ""}
            </p>
          </div>
          <p className="notice m-0">{s.source}</p>
        </div>

        <div className="flex gap-2 flex-wrap mb-5" role="tablist" aria-label="Roadmap sections">
          {DOWNLOAD_TABS.map((tabName) => (
            <Button
              key={tabName}
              type="button"
              role="tab"
              aria-selected={activeTab === tabName}
              size="sm"
              variant={activeTab === tabName ? "default" : "outline"}
              onClick={() => setActiveTab(tabName)}
            >
              {tabName}
            </Button>
          ))}
        </div>

        <div className="rounded-md border border-border bg-background p-4 mb-6 text-xs space-y-2.5">
          {activeTab === "Profile & assessment" && (
            <>
              <h3 className="font-semibold text-sm">Profile & Assessment Overview</h3>
              <p>
                <strong>Name:</strong> {s.profile.full_name || "Not provided"} ·{" "}
                <strong>Qualification:</strong> {s.profile.qualification || "Not provided"}
              </p>
              <p>
                <strong>Target Role:</strong> {s.profile.career} · <strong>Level:</strong>{" "}
                {s.profile.experience} · <strong>Daily Availability:</strong> {s.profile.daily_hours}{" "}
                hrs/day
              </p>
              <p>
                <strong>Assessed Skills ({s.skills.length}):</strong>{" "}
                {s.skills.length
                  ? s.skills.map((sk) => `${sk.name} (${sk.level})`).join(", ")
                  : "No skills assessed yet."}
              </p>
            </>
          )}

          {activeTab === "Skill gaps" && (
            <>
              <h3 className="font-semibold text-sm">
                Skill Gaps Overview ({gap.percentage}% weighted match)
              </h3>
              {gaps.length ? (
                gaps.map((g) => (
                  <p key={g.name}>
                    <strong>{g.name}</strong> ({g.priority} Priority): {g.level} →{" "}
                    {g.required_level} — {g.reason}
                  </p>
                ))
              ) : (
                <p className="subtle">No skill gaps remaining for {s.profile.career}.</p>
              )}
            </>
          )}

          {activeTab === "Weekly targets" && (
            <>
              <h3 className="font-semibold text-sm">Weekly Targets & Phase Schedule</h3>
              {s.roadmap?.phases.length ? (
                s.roadmap.phases.map((ph, idx) => (
                  <div key={`${ph.title}-${idx}`} className="border-b border-border pb-2 last:border-b-0">
                    <p className="font-semibold">
                      Phase {idx + 1}: {ph.title} ({ph.weeks} weeks · {ph.hours} hrs)
                    </p>
                    <p className="subtle mt-0.5">
                      {ph.weekly_targets.length
                        ? ph.weekly_targets.join(" · ")
                        : ph.tasks.join(" · ")}
                    </p>
                  </div>
                ))
              ) : (
                <p className="subtle">Generate a roadmap to view weekly targets.</p>
              )}
            </>
          )}

          {activeTab === "Projects & resources" && (
            <>
              <h3 className="font-semibold text-sm">Capstone Project & Learning Resources</h3>
              {s.roadmap ? (
                <>
                  <p>
                    <strong>Portfolio Project:</strong> {s.roadmap.portfolio_project}
                  </p>
                  <div className="space-y-1 pt-1">
                    {s.resourceLibrary.slice(0, 6).map((resItem) => {
                      const st = s.resourceStatuses[resItem.id] ?? "not_started";
                      return (
                        <p key={resItem.id}>
                          <strong>{resItem.title}</strong> ({resItem.platform} · {resItem.skill}) —{" "}
                          <span className="uppercase text-[10px]">
                            {st === "in_progress"
                              ? "In progress"
                              : st === "completed"
                                ? "Completed"
                                : "Not started"}
                          </span>
                        </p>
                      );
                    })}
                  </div>
                </>
              ) : (
                <p className="subtle">Generate a roadmap to view project and resource details.</p>
              )}
            </>
          )}

          {activeTab === "Completion checklist" && (
            <>
              <h3 className="font-semibold text-sm">
                Completion Checklist ({progress.done}/{progress.tasks} tasks · {progress.percentage}%)
              </h3>
              {s.roadmap?.phases.length ? (
                s.roadmap.phases.flatMap((ph, i) =>
                  ph.tasks.map((task, j) => {
                    const isDone = Boolean(s.completed[`${i}-${j}`]);
                    return (
                      <p key={`${i}-${j}`} className={isDone ? "line-through opacity-75" : ""}>
                        {isDone ? "[✓]" : "[ ]"} Phase {i + 1}: {task}
                      </p>
                    );
                  }),
                )
              ) : (
                <p className="subtle">Generate a roadmap to track task completion.</p>
              )}
            </>
          )}
        </div>

        {s.roadmap ? (
          <Button disabled={busy} onClick={() => void download()}>
            {busy ? <LoaderCircle className="animate-spin" /> : <Download />}
            {busy ? "Preparing PDF..." : "Download roadmap PDF"}
          </Button>
        ) : (
          <Button asChild>
            <Link to="/roadmap">
              Generate a roadmap first <ArrowRight />
            </Link>
          </Button>
        )}
      </section>
    </CareerShell>
  );
}

export function SettingsView() {
  const s = useCareer();
  return (
    <CareerShell title="Settings">
      <Heading
        title="Your workspace settings"
        description="Manage your account and keep your learning journey in your hands."
      />
      <section className="panel max-w-3xl">
        <div className="flex gap-3 items-center mb-5">
          <UserRound className="text-primary" />
          <h2 className="font-semibold">Account</h2>
        </div>
        <p className="subtle">{s.user?.email ?? "Demo account · No personal data is uploaded"}</p>
        <div className="form-actions">
          <Button asChild variant="outline">
            <Link to="/profile">Edit my profile</Link>
          </Button>
          {s.user ? (
            <Button variant="outline" onClick={() => void s.signOut()}>
              Sign out
            </Button>
          ) : (
            <Button asChild>
              <Link to="/auth">Create an account</Link>
            </Button>
          )}
        </div>
        <div className="panel-footer mt-7">
          <h2 className="font-semibold flex gap-2 items-center mb-3">
            <ShieldCheck size={18} /> Privacy & data
          </h2>
          <p className="subtle">
            Your signed-in profile, skills, roadmaps and practice records are private to your
            account. Demo progress stays in this browser session.
          </p>
          {s.demo && (
            <Button variant="outline" className="mt-4" onClick={s.resetDemo}>
              <RotateCcw /> Reset demo progress
            </Button>
          )}
        </div>
        <div className="panel-footer mt-7">
          <h2 className="font-semibold mb-3">About CareerPilot</h2>
          <p className="subtle">
            Developed by SmartSphere · Team 10 · Portfolio Development
            <br />
            Your Future. Your Skills. Your Roadmap.
          </p>
          <Link to="/welcome" className="text-link mt-4">
            About the project <ArrowUpRight size={13} />
          </Link>
        </div>
      </section>
    </CareerShell>
  );
}