import { createFileRoute } from '@tanstack/react-router';
import { SettingsView } from '@/components/student-views';
export const Route = createFileRoute('/_authenticated/settings')({
 
 head:()=>({meta:[{title:'Settings | CareerPilot'},{name:'description',content:'Settings with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:title',content:'Settings | CareerPilot'},{property:'og:description',content:'Settings with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:SettingsView,
});
