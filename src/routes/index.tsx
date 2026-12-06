import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/components/dashboard';
export const Route = createFileRoute('/')({
 
 head:()=>({meta:[{title:'Dashboard | CareerPilot'},{name:'description',content:'Dashboard with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:title',content:'Dashboard | CareerPilot'},{property:'og:description',content:'Dashboard with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Dashboard,
});
