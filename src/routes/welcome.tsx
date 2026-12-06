import { createFileRoute } from '@tanstack/react-router';
import { WelcomeView } from '@/components/welcome';
export const Route = createFileRoute('/welcome')({
 
 head:()=>({meta:[{title:'Your Career Starts With a Plan | CareerPilot'},{name:'description',content:'Your Career Starts With a Plan with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:title',content:'Your Career Starts With a Plan | CareerPilot'},{property:'og:description',content:'Your Career Starts With a Plan with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:WelcomeView,
});
