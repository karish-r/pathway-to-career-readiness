import { createFileRoute } from '@tanstack/react-router';
import { ResetPasswordView } from '@/components/auth-views';
export const Route = createFileRoute('/reset-password')({
 
 head:()=>({meta:[{title:'Password Recovery | CareerPilot'},{name:'description',content:'Password Recovery with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:title',content:'Password Recovery | CareerPilot'},{property:'og:description',content:'Password Recovery with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:ResetPasswordView,
});
