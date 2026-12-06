import { createFileRoute } from '@tanstack/react-router';
import { AuthView } from '@/components/auth-views';
export const Route = createFileRoute('/auth')({
 
 head:()=>({meta:[{title:'Sign In & Sign Up | CareerPilot'},{name:'description',content:'Sign In & Sign Up with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:title',content:'Sign In & Sign Up | CareerPilot'},{property:'og:description',content:'Sign In & Sign Up with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:AuthView,
});
