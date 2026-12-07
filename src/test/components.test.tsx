import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { careers, demoProfile, demoSkills, makeDemoRoadmap, resources } from "@/lib/career-data";

const mockCareerContext = {
  profile: demoProfile,
  skills: demoSkills,
  roadmap: makeDemoRoadmap(demoProfile, demoSkills, 6),
  roadmapId: "rm-1",
  source: "Gemini AI • personalized roadmap",
  roadmaps: [
    {
      id: "rm-1",
      career: demoProfile.career,
      duration_months: 6 as const,
      source: "Gemini AI • personalized roadmap",
      created_at: "2026-12-07T00:00:00Z",
      content: makeDemoRoadmap(demoProfile, demoSkills, 6),
    },
    {
      id: "rm-2",
      career: demoProfile.career,
      duration_months: 3 as const,
      source: "Gemini AI • personalized roadmap",
      created_at: "2026-12-06T00:00:00Z",
      content: makeDemoRoadmap(demoProfile, demoSkills, 3),
    },
  ],
  activeRoadmapId: "rm-1",
  selectRoadmap: vi.fn(),
  completed: { "0-0": "2026-12-07T08:00:00Z" },
  questions: [],
  assessmentCount: 2,
  lastAssessmentAt: "2026-12-07T08:00:00Z",
  analysisCount: 1,
  careerRoles: careers,
  activeRequirements: careers[0]!.requirements,
  resourceLibrary: resources,
  user: { id: "user-1", email: "student@example.com" },
  demo: false,
  loading: false,
  saveProfile: vi.fn(),
  selectCareer: vi.fn(),
  saveSkills: vi.fn(),
  saveRoadmap: vi.fn(),
  toggleTask: vi.fn(),
  saveQuestion: vi.fn(),
  toggleQuestion: vi.fn(),
  signOut: vi.fn(),
  refreshAccount: vi.fn(),
  resetDemo: vi.fn(),
};

vi.mock("@/components/career-provider", () => ({
  useCareer: () => mockCareerContext,
}));

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    to,
    search,
    className,
  }: {
    children: ReactNode;
    to: string;
    search?: Record<string, unknown>;
    className?: string;
  }) => {
    const query = search
      ? "?" + new URLSearchParams(Object.entries(search).map(([k, v]) => [k, String(v)])).toString()
      : "";
    return (
      <a href={`${to}${query}`} className={className}>
        {children}
      </a>
    );
  },
  useLocation: () => ({ pathname: "/" }),
  useNavigate: () => vi.fn(),
}));

vi.mock("@tanstack/react-start", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-start")>();
  return {
    ...actual,
    useServerFn: () => vi.fn(),
  };
});

import { Dashboard } from "@/components/dashboard";
import { ProgressView, ResourcesView, RoadmapView, SkillGapView } from "@/components/student-views";

describe("CareerPilot enhanced views", () => {
  it("renders connected Dashboard stats, profile completion, and personalized resources", () => {
    render(<Dashboard />);
    expect(screen.getByText(/Profile 100% complete/i)).toBeInTheDocument();
    expect(screen.getByText("Full Stack Developer", { selector: "h3" })).toBeInTheDocument();
    expect(screen.getByText(/1 done · 11 tasks remaining/i)).toBeInTheDocument();
    expect(screen.getByText(/Recent activity & momentum/i)).toBeInTheDocument();
  });

  it("renders SkillGapView with three categories, priority recommendations, resume upload, and personalized resources link", () => {
    render(<SkillGapView />);
    expect(screen.getByText(/Matched Skills \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Skills to Improve \(2\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Missing Skills \(5\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Current vs\. required proficiency/i)).toBeInTheDocument();
    expect(screen.getByText(/Optional: extract skills from resume/i)).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /Find Learning Resources/i });
    expect(link.getAttribute("href")).toContain("/resources?mode=personalized");
  });

  it("renders ResourcesView in personalized mode without unrelated global resources and global mode with full library", () => {
    const { rerender } = render(<ResourcesView mode="personalized" skillsParam="SQL" />);
    expect(screen.getByText(/Personalized Recommendations/i)).toBeInTheDocument();
    expect(screen.getByText(/SQLBolt Interactive SQL/i)).toBeInTheDocument();
    expect(screen.queryByText(/Figma Resource Library/i)).not.toBeInTheDocument();

    rerender(<ResourcesView mode="global" skillsParam="" />);
    expect(screen.getByText(/Explore All Learning Resources/i)).toBeInTheDocument();
    expect(screen.getByText(/Figma Resource Library/i)).toBeInTheDocument();
  });

  it("renders RoadmapView with 3/6/12 month selectors and saved roadmap history", () => {
    render(<RoadmapView />);
    expect(screen.getByRole("button", { name: "3 Months" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "6 Months" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "12 Months" })).toBeInTheDocument();
    expect(screen.getByText(/Saved roadmap history \(2\)/i)).toBeInTheDocument();
  });

  it("renders ProgressView with real task and milestone completion counts", () => {
    render(<ProgressView />);
    expect(screen.getByText(/Overall completion/i)).toBeInTheDocument();
    expect(screen.getByText(/Tasks remaining/i)).toBeInTheDocument();
    expect(screen.getByText(/Milestone task completed/i)).toBeInTheDocument();
  });
});
