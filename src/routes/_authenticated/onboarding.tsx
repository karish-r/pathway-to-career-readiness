import { createFileRoute } from '@tanstack/react-router';
import { ProfileView } from '@/components/student-views';
export const Route = createFileRoute('/_authenticated/onboarding')({
 
 head:()=>({meta:[{title:'Student Onboarding | CareerPilot'},{name:'description',content:'Student Onboarding with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:title',content:'Student Onboarding | CareerPilot'},{property:'og:description',content:'Student Onboarding with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:() => <ProfileView onboarding/>,
});
