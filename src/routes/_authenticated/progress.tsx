import { createFileRoute } from '@tanstack/react-router';
import { ProgressView } from '@/components/student-views';
export const Route = createFileRoute('/_authenticated/progress')({
 
 head:()=>({meta:[{title:'Progress Tracker | CareerPilot'},{name:'description',content:'Progress Tracker with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:title',content:'Progress Tracker | CareerPilot'},{property:'og:description',content:'Progress Tracker with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:ProgressView,
});
