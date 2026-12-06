import { createFileRoute } from '@tanstack/react-router';
import { ProfileView } from '@/components/student-views';
export const Route = createFileRoute('/_authenticated/profile')({
 
 head:()=>({meta:[{title:'My Profile | CareerPilot'},{name:'description',content:'My Profile with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:title',content:'My Profile | CareerPilot'},{property:'og:description',content:'My Profile with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:ProfileView,
});
