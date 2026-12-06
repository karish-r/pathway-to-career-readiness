import { createFileRoute } from '@tanstack/react-router';
import { RoadmapView } from '@/components/student-views';
export const Route = createFileRoute('/_authenticated/roadmap')({
 
 head:()=>({meta:[{title:'AI Roadmap | CareerPilot'},{name:'description',content:'AI Roadmap with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:title',content:'AI Roadmap | CareerPilot'},{property:'og:description',content:'AI Roadmap with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:RoadmapView,
});
