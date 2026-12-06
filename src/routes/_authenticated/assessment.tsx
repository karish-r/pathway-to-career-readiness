import { createFileRoute } from '@tanstack/react-router';
import { AssessmentView } from '@/components/student-views';
export const Route = createFileRoute('/_authenticated/assessment')({
 
 head:()=>({meta:[{title:'Skill Assessment | CareerPilot'},{name:'description',content:'Skill Assessment with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:title',content:'Skill Assessment | CareerPilot'},{property:'og:description',content:'Skill Assessment with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:AssessmentView,
});
