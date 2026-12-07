# CareerPilot — Your Career. Reimagined.

CareerPilot is a web application designed to help students explore career paths, assess their current skills, identify skill gaps, follow personalized multi-month learning roadmaps, track milestone progress, and prepare for placements.

## Key Features

- **Student Dashboard:** Overview of profile completion, roadmap progress, skill alignment score, recommended learning resources, and weekly task activity.
- **Profile & Onboarding:** Manage student details, academic qualification, college/department, graduation year, target career role, experience level, daily learning hours, and career interests.
- **Career Explorer:** Browse role cards across categories (Development, Data & AI, Infrastructure, Design), inspect required skills and weights, and select a target career path.
- **Skill Assessment:** Add, update, remove, and rate proficiency levels (`Beginner`, `Intermediate`, `Advanced`) across technical and professional skills.
- **Skill Gap Analyzer:** Weighted proficiency alignment comparing current skills against role requirements with matched, needs-improvement, and missing skill breakdowns, Recharts proficiency comparison charts, priority recommendations, and optional PDF/DOCX resume skill extraction.
- **AI Roadmap:** Generate and view 3-, 6-, or 12-month learning roadmaps tailored to target roles, known skills, skill gaps, and daily study hours, with saved roadmap history.
- **Learning Resources:** Filter personalized gap-focused recommendations or the global resource catalog by search query, learning status (`Not started`, `In progress`, `Completed`), category, difficulty, and pricing.
- **Progress Tracker:** Track completion across roadmap phases and individual tasks with live progress bars and recent activity history.
- **Placement Prep & PDF Export:** Generate and save role-specific practice, aptitude, and communication questions, review resume/portfolio guidance, and download a formatted roadmap PDF.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, TanStack Router, TanStack Start, TanStack Query, Recharts, Lucide React, Sonner
- **Backend & Auth:** Supabase (PostgreSQL database, Authentication, server functions)
- **Validation & Utilities:** Zod, PDF export utility (`@/lib/pdf`), resume parser (`@/lib/resume`)

## Live Deployment & Repository

- **Live App:** `https://pathway-to-career-readiness.lovable.app`
- **GitHub Repository:** `https://github.com/karish-r/pathway-to-career-readiness`

## Getting Started Locally

1. **Install dependencies:**
   ```bash
   npm install
