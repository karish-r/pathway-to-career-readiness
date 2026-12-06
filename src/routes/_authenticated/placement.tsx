import { createFileRoute } from '@tanstack/react-router';
import { PlacementView } from '@/components/student-views';
export const Route = createFileRoute('/_authenticated/placement')({
 
 head:()=>({meta:[{title:'Placement Preparation | CareerPilot'},{name:'description',content:'Placement Preparation with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:title',content:'Placement Preparation | CareerPilot'},{property:'og:description',content:'Placement Preparation with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:PlacementView,
});
