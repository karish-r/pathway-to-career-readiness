import { createFileRoute } from '@tanstack/react-router';
import { DownloadView } from '@/components/student-views';
export const Route = createFileRoute('/_authenticated/download')({
 
 head:()=>({meta:[{title:'Roadmap Download | CareerPilot'},{name:'description',content:'Roadmap Download with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:title',content:'Roadmap Download | CareerPilot'},{property:'og:description',content:'Roadmap Download with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:DownloadView,
});
