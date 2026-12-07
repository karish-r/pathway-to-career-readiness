# CareerPilot: connected live student experience

## Preserve and reuse
Keep the existing CareerPilot interface, navigation and React/TypeScript architecture. Use the **one already-connected Lovable Cloud backend** for all students. Preserve all ten student modules and the existing Gemini integration; do not introduce a second authentication system, roadmap generator or database project.

## Inspection findings
- Real account registration, password recovery, protected student pages, owner-scoped records and Gemini server-side generation already exist.
- The current skill score uses the requested 30% / 65% / 100% proficiency credits, but does not yet model required proficiency, store analysis history or display a comparison chart.
- Learning Resources currently shows a static global catalog without a refresh-safe personalized mode.
- Roadmaps save phases, milestones and task progress, but generation does not yet accept 3-, 6- or 12-month goals or provide a history selector.
- Some writes happen as separate browser requests, which can leave partial saves. End-to-end account and live-AI verification remains outstanding.

## What to improve
1. **Reliable student details:** validate important saves on the server, prevent partial assessment and roadmap writes, keep account data synchronized and show useful loading and empty states. Add profile/assessment completion indicators without changing the dashboard layout.
2. **Intelligent Skill Gap Analyzer:** load career requirements and saved assessments automatically; retain the weighted formula; distinguish matched, improving and missing skills against required proficiency; show explained high/medium/low priorities and a current-versus-required Recharts comparison within the existing two-column page. Save each changed analysis without overwriting assessment or roadmap progress.
3. **Relevant learning resources:** add explicit personalized and global modes using URL parameters. The analyzer opens only resources relevant to its gaps; the sidebar always opens the complete library. Refresh preserves the active mode. Reuse and expand the existing verified catalog where coverage is missing.
4. **Personalized Gemini roadmaps:** add a 3-, 6- or 12-month planning choice; feed actual saved skills, requirements, priorities and available learning time to the existing Gemini function. Explain when a time budget is insufficient rather than promise unrealistic outcomes. Save validated output, preserve previous roadmaps, provide history selection and prevent duplicate in-flight generation.
5. **Optional resume skills:** accept size-limited PDF/DOCX files, extract recognized skills, and require student confirmation before adding them. Preserve existing proficiency and describe extracted skills as unverified. Prefer processing without retaining the private document when storage is unnecessary.
6. **Progress, practice and PDF:** use saved milestone status consistently across roadmap, dashboard and tracker; preserve progress on assessment updates; export the selected saved roadmap and duration. Keep placement preparation working with the student’s chosen career.

## Technical changes
Reuse `career-provider`, `student-views`, `career-data`, `career.functions`, the existing route files, dashboard and PDF helper. Split only focused enhancements into reusable modules where needed.

Reuse `profiles`, `career_roles`, `student_skills`, `learning_resources`, `roadmaps`, `roadmap_phases`, `roadmap_milestones`, `progress_tracking` and `saved_interview_questions`. Add only necessary career-requirement metadata, assessment/analysis history and roadmap planning metadata. Every new private structure gets owner-scoped access, explicit grants and appropriate indexes; secrets stay server-side.

## Verification and delivery
- Test concrete proficiency credits, skill normalization, required-level status, priorities, resource relevance, duration budgets and completion calculations.
- Exercise registration/confirmation, sign-in, protected-page refresh, profile edits, career changes, assessment updates and both resource modes.
- Generate and restore live Gemini roadmaps for the requested planning durations; confirm saved progress, practice questions and PDF contents.
- Verify two independent student accounts cannot read or modify each other’s private data; inspect database policies and runtime errors.
- Check desktop/tablet/mobile layouts while preserving the approved design.
- Provide an implementation report covering reused files/tables, changes, actual test results and anything not verified. Update setup/testing documentation. Publishing is separate and only follows a clean verification result.
