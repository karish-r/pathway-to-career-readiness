import { createFileRoute } from '@tanstack/react-router';
import { ResourcesView } from '@/components/student-views';
export const Route = createFileRoute('/resources')({
 
 head:()=>({meta:[{title:'Learning Resources | CareerPilot'},{name:'description',content:'Learning Resources with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:title',content:'Learning Resources | CareerPilot'},{property:'og:description',content:'Learning Resources with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:ResourcesView,
});
