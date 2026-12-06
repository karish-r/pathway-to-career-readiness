import { createFileRoute } from '@tanstack/react-router';
import { SkillGapView } from '@/components/student-views';
export const Route = createFileRoute('/_authenticated/skill-gap')({
 
 head:()=>({meta:[{title:'Skill Gap Analyzer | CareerPilot'},{name:'description',content:'Skill Gap Analyzer with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:title',content:'Skill Gap Analyzer | CareerPilot'},{property:'og:description',content:'Skill Gap Analyzer with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:SkillGapView,
});
