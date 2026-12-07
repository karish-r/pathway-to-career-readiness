import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Flame,
  Map,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/button";
import {
  analyzeSkills,
  completion,
  personalizedResources,
  priorityGaps,
  profileCompletion,
} from "@/lib/career-data";
import { useCareer } from "./career-provider";
import { CareerShell } from "./career-shell";

export function Heading({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}

export function GapRing({ percentage }: { percentage: number }) {
  return (
    <div className="ring-chart">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={[{ value: percentage }, { value: Math.max(0, 100 - percentage) }]}
            dataKey="value"
            innerRadius="76%"
            outerRadius="95%"
            startAngle={90}
            endAngle={-270}
            stroke="none"
          >
            <Cell fill="var(--primary)" />
            <Cell fill="var(--accent)" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="ring-label">
        <strong>{percentage}%</strong>
        <small>Skill alignment</small>
      </div>
    </div>
  );
}

export function Bar({ value }: { value: number }) {
  return (
    <div className="progress-bar">
      <progress value={value} max={100} aria-label={`${value}% complete`} />
    </div>
  );
}

export function Dashboard() {
  const s = useCareer();
  const progress = completion(s.roadmap, s.completed);
  const profilePct = profileCompletion(s.profile);
  const gap = analyzeSkills(s.skills, s.profile.career, s.activeRequirements);
  const gaps = priorityGaps(gap);
  const gapSkillNames = gaps.map((g) => g.name);
  const recommendedResources = personalizedResources(s.resourceLibrary, gapSkillNames).slice(0, 3);
  const completedPhases =
    s.roadmap?.phases.filter((p, i) => p.tasks.every((_, j) => s.completed[`${i}-${j}`])).length ??
    0;
  const current =
    s.roadmap?.phases.findIndex((p, i) => !p.tasks.every((_, j) => s.completed[`${i}-${j}`])) ?? 0;
  const remainingTasks = Math.max(0, progress.tasks - progress.done);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return {
      date: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("en", { weekday: "short" }).slice(0, 1),
    };
  });
  const weekly = days.map((d) => ({
    ...d,
    count: Object.values(s.completed).filter((t) => t.startsWith(d.date)).length,
  }));
  const activeDays = weekly.filter((d) => d.count > 0).length;

  const recentTasks = Object.entries(s.completed)
    .sort((a, b) => b[1].localeCompare(a[1]))
    .slice(0, 3)
    .map(([key, date]) => {
      const [pi, tj] = key.split("-").map(Number);
      const taskTitle =
        pi !== undefined && tj !== undefined ? s.roadmap?.phases[pi]?.tasks[tj] : undefined;
      return { key, date, taskTitle };
    })
    .filter((item) => Boolean(item.taskTitle));

  return (
    <CareerShell title="Dashboard">
      <Heading
        title={`Let's shape your future${s.profile.full_name ? ", " + s.profile.full_name.split(" ")[0] : ""} 👋`}
        description="A clear direction. The right skills. One step closer to your dream career."
      >
        <div className="flex items-center gap-2 flex-wrap">
          <Link to="/profile" className="badge no-underline">
            Profile {profilePct}% complete
          </Link>
          <span className="badge">
            <span className="size-1.5 rounded-full bg-success" />
            {s.demo ? "Demo workspace" : "Your workspace"}
          </span>
        </div>
      </Heading>

      <section className="welcome-banner">
        <img
          className="welcome-art"
          src="/images/career-flight.png"
          alt="A rocket launching beside learning steps"
        />
        <div className="welcome-copy">
          <div className="eyebrow flex items-center gap-2">
            <Sparkles size={12} /> YOUR NEXT CHAPTER STARTS HERE
          </div>
          <h2>Your ambition. A smarter roadmap.</h2>
          <p>
            Turn your career goals into a personalized learning journey.
            <br className="hidden lg:block" /> We&apos;ll help you find the gaps and take the next
            step.
          </p>
          <div className="banner-actions">
            <Button asChild variant="secondary" size="sm">
              <Link to="/roadmap">
                <Sparkles /> {s.roadmap ? "View my roadmap" : "Build my roadmap"} <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="brandGhost" size="sm">
              <Link to="/careers">
                Explore careers <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="stats-grid">
        {[
          {
            label: "Learning Progress",
            value: progress.percentage,
            suffix: "%",
            icon: Map,
            note: s.roadmap
              ? `${progress.done} done · ${remainingTasks} tasks remaining`
              : "No active roadmap yet",
          },
          {
            label: "Skill Assessment",
            value: s.skills.length,
            suffix: s.skills.length ? "skills" : "assessed",
            icon: Target,
            note: s.skills.length
              ? `${gap.acquired} matched · ${gap.percentage}% role match`
              : "Complete your skill assessment",
          },
          {
            label: "Completed Milestones",
            value: completedPhases,
            suffix: `/ ${s.roadmap?.phases.length ?? 0}`,
            icon: CheckCircle2,
            note: s.roadmap
              ? `${progress.done}/${progress.tasks} milestone tasks complete`
              : "Phases appear after roadmap creation",
          },
          {
            label: "Profile & Activity",
            value: profilePct,
            suffix: "%",
            icon: Flame,
            note: `${activeDays} active learning ${activeDays === 1 ? "day" : "days"} this week`,
          },
        ].map((st) => (
          <div className="stat-card" key={st.label}>
            <div className="stat-top">
              <span>{st.label}</span>
              <div className="stat-icon">
                <st.icon size={18} />
              </div>
            </div>
            <div className="stat-value">
              {st.value}
              <small> {st.suffix}</small>
            </div>
            <div className="stat-note">
              <TrendingUp size={11} />
              {st.note}
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Your career roadmap</h2>
              <p>A step-by-step path from where you are to where you want to be.</p>
            </div>
            <Link to="/roadmap" className="text-link">
              View roadmap <ArrowUpRight size={13} />
            </Link>
          </div>

          <div className="career-summary">
            <div className="stat-icon">
              <Code2 size={20} />
            </div>
            <div>
              <h3>{s.profile.career}</h3>
              <p>
                {s.profile.experience} · {s.profile.daily_hours} hours / day
                {s.roadmap?.duration_months ? ` · ${s.roadmap.duration_months} months` : ""}
              </p>
            </div>
            <span className="badge">{s.demo ? "DEMO PLAN" : "MY GOAL"}</span>
          </div>

          {s.roadmap ? (
            <div className="roadmap-list">
              {s.roadmap.phases.map((p, i) => {
                const done = p.tasks.filter((_, j) => s.completed[`${i}-${j}`]).length;
                const pct = Math.round((done / p.tasks.length) * 100);
                return (
                  <div className="phase-row" key={`${p.title}-${i}`}>
                    <div
                      className={`phase-dot ${pct === 100 ? "done" : i === current ? "current" : ""}`}
                    >
                      {pct === 100 ? <Check size={14} /> : String(i + 1).padStart(2, "0")}
                    </div>
                    <div className="phase-content">
                      <h3>{p.title}</h3>
                      <p>{p.skills.join(" · ") || "Applied practice"}</p>
                      <Bar value={pct} />
                    </div>
                    <div className="phase-status">
                      <span
                        className={
                          pct === 100 ? "text-success" : i === current ? "text-primary" : ""
                        }
                      >
                        {pct === 100 ? "Completed" : i === current ? "In progress" : "Upcoming"}
                      </span>
                      <span>
                        {p.weeks} weeks · {done}/{p.tasks.length} tasks
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <Map className="mx-auto text-primary" />
              <h2>Your journey starts here</h2>
              <p>
                {profilePct < 100
                  ? "Complete your profile and skill assessment to generate a personalized roadmap."
                  : !s.skills.length
                    ? "Complete your skill assessment, then generate your personalized AI roadmap."
                    : "Your profile and skills are ready. Generate your first AI roadmap."}
              </p>
              <Button asChild>
                <Link
                  to={
                    !s.profile.qualification
                      ? "/onboarding"
                      : !s.skills.length
                        ? "/assessment"
                        : "/roadmap"
                  }
                >
                  {!s.profile.qualification
                    ? "Complete my profile"
                    : !s.skills.length
                      ? "Assess my skills"
                      : "Generate my roadmap"}{" "}
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          )}

          <div className="panel-footer flex justify-between items-center">
            <span className="subtle flex items-center gap-1.5">
              <Clock size={12} />{" "}
              {s.roadmap
                ? `${s.roadmap.phases.reduce((n, p) => n + p.weeks, 0)} estimated weeks`
                : "Learn at your own pace"}
            </span>
            <Link to="/roadmap" className="text-link">
              Continue learning <ArrowRight size={12} />
            </Link>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>How your skills align</h2>
              <p>Your starting point for {s.profile.career.toLowerCase()}.</p>
            </div>
            <Target size={17} className="text-muted-foreground" />
          </div>

          {s.skills.length ? (
            <>
              <div className="gap-summary">
                <GapRing percentage={gap.percentage} />
                <div className="legend">
                  <div>
                    <i />
                    Matched <strong>{gap.acquired}</strong>
                  </div>
                  <div>
                    <i />
                    To improve <strong>{gap.developing}</strong>
                  </div>
                  <div>
                    <i />
                    Missing <strong>{gap.missing}</strong>
                  </div>
                </div>
              </div>
              <h3 className="text-[10px] font-semibold">YOUR NEXT PRIORITY SKILLS</h3>
              <div className="skill-chips">
                {gaps.slice(0, 4).map((r) => (
                  <span className="skill-chip" key={r.name}>
                    {r.name} · {r.priority}
                  </span>
                ))}
                {!gaps.length && <span className="badge success">All required skills matched</span>}
              </div>
              <p className="subtle text-[9px]">
                Self-assessed skill match, not a probability of employment.
              </p>
            </>
          ) : (
            <div className="empty-state py-6">
              <Target className="mx-auto text-primary mb-2" size={28} />
              <p className="subtle">
                No skills assessed yet. Rate your current skills to calculate your match for{" "}
                {s.profile.career}.
              </p>
            </div>
          )}

          <div className="panel-footer">
            <Button asChild variant="outline" className="w-full" size="sm">
              <Link to={s.skills.length ? "/skill-gap" : "/assessment"}>
                {s.skills.length ? "Explore skill gaps" : "Start skill assessment"} <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      </div>

      <div className="lower-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Handpicked for your next step</h2>
              <p>Resources matched to your priority skill gaps.</p>
            </div>
            <Link
              to="/resources"
              search={
                gapSkillNames.length
                  ? { mode: "personalized", skills: gapSkillNames.join(",") }
                  : { mode: "global" }
              }
              className="text-link"
            >
              {gapSkillNames.length ? "Personalized list" : "View all"} <ArrowUpRight size={13} />
            </Link>
          </div>

          {recommendedResources.length ? (
            recommendedResources.map((r) => (
              <div className="resource-row" key={r.id}>
                <div className="resource-icon">
                  <BookOpen size={19} />
                </div>
                <div>
                  <h3>
                    {r.title}{" "}
                    <span className={`badge ${r.pricing === "Free" ? "success" : ""} ml-2`}>
                      {r.pricing.toUpperCase()}
                    </span>
                  </h3>
                  <p>
                    {r.platform} · {r.skill} · {r.difficulty}
                  </p>
                </div>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${r.title}`}
                  className="text-link"
                >
                  <ArrowUpRight size={15} />
                </a>
              </div>
            ))
          ) : (
            <div className="py-6 text-center">
              <p className="subtle">
                {s.skills.length
                  ? "No remaining gaps found — explore the full learning library for deeper mastery."
                  : "Complete your skill assessment to unlock personalized resource recommendations."}
              </p>
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Recent activity & momentum</h2>
              <p>Every completed task counts.</p>
            </div>
            <span className="badge">7 DAYS</span>
          </div>

          <div className="weekly-bars">
            {weekly.map((d) => (
              <div key={d.date} className="weekly-day">
                <meter
                  min={0}
                  max={Math.max(3, ...weekly.map((item) => item.count))}
                  value={d.count}
                  title={`${d.count} completed tasks`}
                  aria-label={`${d.date}: ${d.count} tasks`}
                />
                <span>{d.label}</span>
              </div>
            ))}
          </div>

          {recentTasks.length > 0 && (
            <div className="mt-4 space-y-2 border-t border-border pt-3">
              {recentTasks.map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="flex items-center gap-1.5 truncate">
                    <CheckCircle2 size={13} className="text-success shrink-0" />
                    <span className="truncate">{item.taskTitle}</span>
                  </span>
                  <span className="subtle shrink-0">
                    {new Date(item.date).toLocaleDateString("en", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="weekly-note">
            <Flame size={13} />
            {activeDays
              ? `${activeDays} active ${activeDays === 1 ? "day" : "days"} this week. Keep your momentum going!`
              : "A fresh start. Complete your first task today."}
          </div>
        </section>
      </div>
    </CareerShell>
  );
}
