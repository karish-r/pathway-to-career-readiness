
# CareerPilot – Pathway to Career Readiness 

**An intelligent, personalized career preparation platform designed to help students identify skill gaps, build structured learning roadmaps, access relevant learning resources, and prepare for internships and placements.**

 **Live Website:** https://pathway-to-career-readiness.vercel.app/

---

##  About the Project

CareerPilot is a web-based career development and placement preparation platform that helps students understand their current technical skill levels and work towards their desired career goals.

Many students struggle to identify which skills they need to learn, what resources they should follow, and how to prepare effectively for technical interviews and placements.

CareerPilot addresses these challenges by providing a centralized platform that analyzes a student's existing skills, identifies learning gaps, generates personalized career roadmaps, tracks learning progress, and provides placement preparation practice.

The platform aims to transform career preparation from an unstructured process into a personalized, measurable, and goal-oriented learning experience.

---

##  Key Features

### 1.  Student Profile Management
- Create and manage a personalized student profile.
- Maintain academic and career-related information.
- Track existing technical skills and competencies.
- Identify incomplete profile information when required for roadmap generation.

### 2.  Skill Gap Analyzer
- Analyze the student's current technical skills.
- Identify missing skills based on the selected career role.
- Compare existing competencies with industry-relevant skill requirements.
- Highlight strengths and areas that require improvement.
- Use analyzed skills as the foundation for personalized career roadmaps.

### 3.  Personalized Career Roadmap Generator
- Generate customized learning roadmaps based on the student's career interests and current skill levels.
- Consider existing skills to avoid unnecessarily repeating completed learning.
- Organize learning into structured stages and milestones.
- Identify the skills and technologies required for the selected career path.
- Recommend suitable learning resources for each topic.
- Provide a clear direction from beginner-level preparation towards career readiness.

### 4.  Learning Resources & Progress Tracking
- Access curated learning resources for different technical subjects.
- Find relevant resources for programming, DSA, AI/ML, and other career-related skills.
- Mark resources as completed or track ongoing learning progress.
- Monitor learning activities and completion status.
- Receive relevant resource recommendations alongside roadmap topics.

### 5.  Placement Preparation

Prepare for internship and placement opportunities through dedicated practice sections.

**Technical Interview Preparation**
- Practice technical interview questions.
- Strengthen programming and computer science fundamentals.
- Explore questions relevant to the selected career path.

**Aptitude Preparation**
- Practice quantitative aptitude.
- Improve logical reasoning and analytical thinking.
- Develop problem-solving abilities.

**Communication Preparation**
- Practice communication-related questions.
- Improve professional communication skills.
- Build confidence for placement interviews.

Practice content can be tailored to the student's career interests and learning requirements.

### 6.  Progress & Career Readiness Tracking
- Monitor learning progress.
- Track completed and pending learning activities.
- Identify remaining skill gaps.
- Understand progress towards career goals.
- Maintain a structured approach to internship and placement preparation.

---

##  Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| TypeScript | Type-safe application development |
| Vite | Development server and build tooling |
| Tailwind CSS | Responsive UI styling |
| Supabase | Backend services and database integration |
| Lucide React | Icons and UI elements |
| Vercel | Website deployment |

---

##  System Architecture

CareerPilot follows a frontend-and-backend architecture.

1. **Frontend:** React and TypeScript provide the user interface and interactive application experience.
2. **Backend:** Supabase provides backend infrastructure and database capabilities.
3. **Data Management:** Student profiles, skills, and learning-related information can be maintained through the backend.
4. **Personalization:** Student information and skill-gap analysis are used to generate relevant learning recommendations.
5. **Deployment:** Vercel hosts the deployed web application.

---

##  How the Platform Works

1. **Create Profile:** The student provides academic details, career interests, and relevant information.
2. **Analyze Skills:** The Skill Gap Analyzer evaluates existing skills against the requirements of the selected career.
3. **Identify Gaps:** The platform highlights skills that need improvement.
4. **Generate Roadmap:** A personalized roadmap is generated using the student's profile and analyzed skills.
5. **Explore Resources:** Students access recommended learning materials for individual roadmap topics.
6. **Track Progress:** Learning activities are marked as completed or in progress.
7. **Practice for Placements:** Students prepare using technical questions, aptitude exercises, and communication practice.
8. **Monitor Readiness:** Students evaluate their progress and work towards their career goals.

---

##  Installation & Setup

Follow these steps to run the project locally.

### Prerequisites

- Node.js (LTS version recommended)
- npm
- Git
- Supabase account

### 1. Clone the Repository

```bash
git clone https://github.com/karish-r/pathway-to-career-readiness.git
```

### 2. Navigate to the Project Directory

```bash
cd pathway-to-career-readiness
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory.

Add the required Supabase configuration:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Use the environment variable names required by your actual application configuration.

**Security Note:** Never expose Supabase Service Role keys, secret API keys, or other privileged credentials in frontend environment variables or public repositories.

### 5. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal to access the application.

### 6. Build for Production

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

---

##  Project Objectives

- Provide students with a clear and structured career preparation pathway.
- Help students understand the technical skills required for their desired roles.
- Reduce confusion when selecting courses and learning resources.
- Encourage consistent learning through progress tracking.
- Improve technical, aptitude, and communication skills.
- Support students in becoming internship- and placement-ready.

---

##  Future Enhancements

- AI-powered mock interview simulations.
- Resume analysis and improvement recommendations.
- Integration with internship and job opportunity platforms.
- Personalized placement readiness scoring.
- Advanced analytics and learning performance dashboards.
- Adaptive question difficulty based on student performance.
- More career paths and industry-specific learning roadmaps.

---

##  Project Information

**Project Name:** CareerPilot – Pathway to Career Readiness

**Project Category:** Career Development / EdTech / Web Application

**Project Type:** Student Portfolio Building Project

**Target Audience:** College students, aspiring software developers, and students preparing for internships and placements.

**Live Deployment:** https://pathway-to-career-readiness.vercel.app/

---

## ⭐ Acknowledgement

CareerPilot is developed with the objective of making career preparation more accessible, personalized, and structured for students.
