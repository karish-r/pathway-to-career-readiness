import { createFileRoute } from '@tanstack/react-router';
import { CareersView } from '@/components/student-views';
export const Route = createFileRoute('/careers')({
 validateSearch: (search: Record<string, unknown>): {q?:string} => typeof search['q']==='string'?{q:search['q']}:{},
 head:()=>({meta:[{title:'Career Explorer | CareerPilot'},{name:'description',content:'Career Explorer with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:title',content:'Career Explorer | CareerPilot'},{property:'og:description',content:'Career Explorer with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:CareerPage,
});
function CareerPage(){const search=Route.useSearch();return <CareersView initialQuery={search.q??''}/>;}
