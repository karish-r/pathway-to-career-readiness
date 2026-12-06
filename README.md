# Pathway To Career Readiness

MASTER TECHNICAL DEVELOPMENT PROMPT
PROJECT: CAREERPILOT
Developed by SmartSphere | Team 10

Act as an elite full-stack software architect, AI engineer, product designer, UI/UX specialist and senior web developer.

Your task is to design and develop a complete, production-quality, responsive and functional AI-powered web application called:

CareerPilot – AI-Powered Career Roadmap Generator

Developed by: SmartSphere Team Number: 10 Course: Portfolio Development

TAGLINE: "Your Future. Your Skills. Your Roadmap."

IMPORTANT: This is a real academic software development project. Do not create just a landing page, static prototype or collection of decorative dashboard screens. Develop a complete application with functional user interactions, real data flow, backend integration, AI capabilities and deployment-ready source code.

1. PROJECT BACKGROUND

PROBLEM STATEMENT:

Students often lack clarity about industry requirements and the technical and professional skills required for employment.

They struggle to:

Identify suitable career paths.
Understand job-specific skill requirements.
Evaluate their existing capabilities.
Identify missing skills.
Find relevant learning resources.
Create structured learning schedules.
Monitor career preparation progress.

PROJECT OBJECTIVE:

Develop an intelligent career guidance platform that analyzes student profiles, compares their existing skills against career requirements and generates personalized learning roadmaps.

TARGET BENEFICIARIES:

College students.
Fresh graduates.
Placement coordinators.

EXPECTED OUTCOME:

A comprehensive career readiness toolkit for planning, monitoring and improving professional development.

2. BRAND IDENTITY AND VISUAL DIRECTION

Application name: CareerPilot.

Organization: SmartSphere.

Create a memorable, professional technology brand.

Design philosophy:

Futuristic but professional.
Minimalist SaaS interface.
AI-inspired visual identity.
Premium dashboard experience.
Strong information hierarchy.
Smooth, meaningful animations.
Excellent usability.

COLOR SYSTEM:

Primary: Deep Midnight Navy (#101A35) Secondary: Electric Indigo (#635BFF) Accent: Cyan (#22D3EE) Highlight: Violet (#A855F7) Background: Soft White (#F8FAFC) Text: Slate Navy (#172554) Success: Emerald (#10B981)

Use dark navy sections for branding and hero areas, balanced with clean light dashboard backgrounds.

VISUAL ELEMENTS:

Subtle gradient backgrounds.
Glassmorphism for selected feature cards.
Soft shadows.
Rounded cards.
Animated gradient highlights.
Modern line icons.
Interactive charts.
Progress rings.
Roadmap timelines.
Micro-interactions.

Typography: Use Inter, Poppins or Plus Jakarta Sans.

Do not overuse animations, gradients or decorative elements.

Create a consistent design system across every page.

3. TECHNOLOGY STACK

Use the following architecture:

FRONTEND:

Next.js with App Router.
React.js.
TypeScript.
Tailwind CSS.
shadcn/ui.
Lucide React icons.

BACKEND:

Next.js server-side API routes.
Node.js runtime.
Input validation using Zod.

AI:

Google Gemini API.
Structured JSON generation.
Prompt engineering.
Skill extraction.
Career recommendation logic.

DATABASE:

Supabase PostgreSQL.
Supabase Authentication.
Row Level Security.

DATA VISUALIZATION:

Recharts.

DOCUMENT GENERATION:

PDF export using a suitable client-side PDF library.

DEPLOYMENT:

GitHub for version control.
Vercel for hosting.

Use compatible stable package versions.

Maintain modular, maintainable and reusable code.

4. APPLICATION STRUCTURE

Build the following pages:

Landing Page
Sign Up
Login
Student Onboarding
Main Dashboard
Student Profile
Career Explorer
Skill Assessment
Skill Gap Analyzer
AI Roadmap Generator
Learning Resources
Progress Tracker
Placement Preparation
Roadmap Download
Settings

Create a responsive navigation system.

Desktop:

Left sidebar.
Top navigation bar.
Main dashboard content.

Mobile:

Responsive sidebar or navigation drawer.
Mobile-friendly cards.
Touch-friendly controls.
5. LANDING PAGE EXPERIENCE

Design an impressive landing page that immediately communicates the project's purpose.

HERO SECTION:

Headline: "Your Dream Career Starts With a Plan."

Subheadline: "Discover your potential, identify missing skills and build a personalized AI-powered roadmap to your dream career."

Primary CTA: "Build My Career Roadmap"

Secondary CTA: "Explore Career Paths"

Include:

Attractive AI-inspired visual illustration.
Animated roadmap preview.
Career statistics.
Feature highlights.
How it works section.
Supported career paths.
Student benefits.
Footer with SmartSphere branding.

Add an interactive demonstration preview of a career roadmap.

6. STUDENT ONBOARDING AND PROFILE

Create a guided onboarding process.

Collect:

Full name.
Email.
Educational qualification.
College/department.
Graduation year.
Current technical skills.
Soft skills.
Experience level.
Preferred career role.
Daily available learning hours.
Career interests.

Provide editable profile information.

Use appropriate form validation and helpful error messages.

Persist information in Supabase.

7. CAREER EXPLORER

Create an attractive career discovery interface.

Include predefined career roles:

Full Stack Developer.
Frontend Developer.
Backend Developer.
Software Engineer.
Data Analyst.
Data Scientist.
AI/ML Engineer.
Cybersecurity Analyst.
Cloud Engineer.
UI/UX Designer.
DevOps Engineer.
Mobile Application Developer.

Allow users to search and filter careers.

Every career card should include:

Role description.
Required technical skills.
Essential soft skills.
Common tools and technologies.
Typical responsibilities.
Suggested learning prerequisites.

Allow users to select a career and proceed to personalized assessment.

8. INTELLIGENT SKILL ASSESSMENT

Build an interactive skill evaluation module.

Let students add skills and assign proficiency levels:

Beginner.
Intermediate.
Advanced.

Group skills into:

TECHNICAL: Programming languages, frameworks, databases, cloud technologies and development tools.

PROFESSIONAL: Communication, teamwork, problem-solving, leadership and adaptability.

Provide:

Skill selection.
Search functionality.
Proficiency indicators.
Editable skill lists.
Assessment summary.

The application should understand the student's current capabilities before generating a roadmap.

9. AI-POWERED SKILL GAP ANALYZER

This is one of the core features.

Compare the student's existing skills against the selected career's requirements.

Display:

Skills already acquired.
Partially developed skills.
Missing skills.
Recommended priority skills.
Relevant learning suggestions.

Provide an interactive visual analysis.

Use:

Skill matching.
Keyword matching.
Normalization of equivalent skill names.
AI-assisted interpretation where appropriate.

Display a skill alignment percentage.

IMPORTANT: Explain how the percentage is calculated. Do not present it as an actual probability of getting hired.

Use a transparent weighted matching algorithm.

Example:

Target role: Full Stack Developer.

Existing skills:

HTML.
CSS.
JavaScript.

Identified skill gaps:

React.js.
Node.js.
Express.js.
Database management.
API development.
Git and deployment.

Display results using:

Donut charts.
Skill comparison cards.
Color-coded indicators.
Priority labels.
10. AI CAREER ROADMAP GENERATOR

THIS IS THE MAIN PROJECT FEATURE.

Build an intelligent roadmap generation engine using Gemini API.

INPUTS:

Student education.
Selected career role.
Existing skills.
Proficiency levels.
Experience level.
Daily learning availability.
Career goals.

PROCESS:

Analyze the student's profile.
Understand the selected career.
Determine relevant industry skills.
Identify missing competencies.
Prioritize learning requirements.
Generate a structured learning roadmap.
Recommend suitable resources.
Generate practical projects.
Suggest placement preparation activities.

ROADMAP OUTPUT:

Each roadmap must contain:

A. Career objective.

B. Learning phases.

C. Skills to develop.

D. Recommended technologies.

E. Estimated learning duration.

F. Weekly learning objectives.

G. Practical exercises.

H. Mini projects.

I. Major portfolio project.

J. Learning resources.

K. Interview preparation.

L. Completion milestones.

Display the roadmap as an attractive interactive timeline.

Each phase should include:

Phase title.
Learning objectives.
Skills covered.
Estimated duration.
Task checklist.
Completion status.
Recommended resources.

Allow users to mark completed tasks.

Generate roadmaps that adapt to the student's experience level and learning availability.

Avoid arbitrary timelines and unrealistic promises.

11. LEARNING RESOURCE RECOMMENDATION ENGINE

Recommend useful learning materials for each roadmap milestone.

Resource categories:

Official documentation.
Online courses.
YouTube educational tutorials.
Coding practice platforms.
GitHub repositories.
Technical articles.
Project-based learning.

Use legitimate, verified resource URLs where possible.

Do not fabricate course titles, certifications or URLs.

Include:

Resource title.
Description.
Category.
Difficulty.
Associated skill.
External link.

Prioritize free and accessible resources.

12. CAREER PROGRESS TRACKER

Create a visually engaging learning analytics dashboard.

Display:

Overall roadmap completion.
Completed milestones.
Pending tasks.
Skills acquired.
Current learning phase.
Weekly learning targets.
Learning streak.
Recent activities.

Use:

Circular progress indicators.
Bar charts.
Line charts.
Milestone timelines.
Progress cards.

Allow users to update progress.

Save progress in Supabase and restore it after login.

Make all charts reflect actual stored data rather than static decorative values.

13. PLACEMENT READINESS MODULE

Add a dedicated placement preparation section.

Include:

Resume preparation guidance.
Technical interview preparation.
Behavioral interview questions.
Aptitude preparation.
Communication skills.
Portfolio development suggestions.
Career-specific interview topics.

Generate role-specific practice questions using AI.

Allow students to save questions and track completed practice sessions.

Clearly distinguish preparation guidance from guaranteed placement outcomes.

14. PDF ROADMAP EXPORT

Allow users to download a professional career roadmap PDF.

Include:

CareerPilot branding.
Student profile summary.
Selected career.
Skill assessment results.
Identified skill gaps.
Learning phases.
Weekly targets.
Recommended resources.
Project suggestions.
Completion checklist.

Use a clean printable layout.

15. AI INTEGRATION AND BACKEND LOGIC

Integrate Google Gemini through secure server-side API routes.

Never expose the API key in frontend JavaScript.

Implement endpoints such as:

POST /api/generate-roadmap POST /api/analyze-skills POST /api/recommend-careers POST /api/interview-questions

Use structured prompts and validated JSON outputs.

Define clear TypeScript interfaces for AI responses.

Handle:

Invalid AI responses.
API rate limits.
Network errors.
Empty inputs.
Loading states.
Failed requests.

Create a clearly labelled demo mode with deterministic sample data.

If Gemini credentials are missing, use the demo data instead of displaying fake AI success messages.

16. DATABASE DESIGN

Use Supabase PostgreSQL.

Create tables:

profiles
career_roles
student_skills
roadmaps
roadmap_phases
roadmap_milestones
learning_resources
progress_tracking
saved_interview_questions

Establish proper relationships.

Implement:

User authentication.
Row Level Security.
User-specific data access.
Secure API handling.
Database validation.

Students should only access their own private profiles and roadmaps.

17. ADMIN / PLACEMENT COORDINATOR FEATURES

Create an optional placement coordinator dashboard.

Provide aggregate, privacy-conscious insights such as:

Number of registered students.
Popular career selections.
Common skill gaps.
Roadmap completion trends.
Career readiness participation.

Do not expose individual student information to other users without appropriate authorization.

18. DEMO EXPERIENCE

The application must be demonstrable even without live API credentials.

Create a preloaded sample profile:

Student: Demo Student Qualification: B.Tech Computer Science Career Goal: Full Stack Developer Experience: Beginner Existing Skills: HTML, CSS, JavaScript Daily Learning Availability: 2 hours

Provide a sample personalized roadmap.

The demo must allow faculty to:

Explore the dashboard.
View skill-gap analysis.
Open the roadmap.
Mark milestones complete.
Observe progress updates.
Download a roadmap PDF.

Label demo data honestly.

19. QUALITY ASSURANCE

Test all major application flows.

Ensure:

No broken navigation.
No empty pages.
No nonfunctional buttons.
No fake form submissions.
No fabricated AI responses.
No exposed API keys.
No unauthorized data access.
No broken resource links.
No layout overflow.
No console errors.
No deployment-breaking configuration.

Provide loading, success and error states.

Make the application accessible and responsive.

20. SOURCE CODE AND DEPLOYMENT DELIVERABLES

Generate:

Complete frontend source code.
Complete backend source code.
Supabase database schema.
API integration.
Authentication configuration.
.env.example file.
README.md.
Installation instructions.
Testing instructions.
GitHub-ready folder structure.
Vercel deployment configuration.

Use environment variables for secrets.

The project must run locally using documented installation commands.

Ensure the project is compatible with GitHub and Vercel.

21. FINAL PRODUCT EXPECTATION

The final application must look like a professional AI career development SaaS platform.

It should combine:

Modern UI/UX.
Intelligent skill analysis.
AI-generated career roadmaps.
Learning recommendations.
Progress analytics.
Placement preparation.

Do not compromise functional quality for visual effects.

Prioritize:

Working functionality.
Accurate and useful recommendations.
Professional visual design.
Secure architecture.
Clean source code.
Easy demonstration.

Build the complete application, not just a prototype.

Before considering the project complete, test the end-to-end journey from student registration to roadmap generation and progress tracking.

PROJECT BRANDING:

SmartSphere presents CareerPilot.

"Your Future. Your Skills. Your Roadmap."

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://pathway-to-career-readiness.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/40310e3a-ce9f-42eb-8902-50b4341ebfc9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
