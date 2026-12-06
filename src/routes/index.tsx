import { createFileRoute } from '@tanstack/react-router';
import { useCareer } from '@/components/career-provider';
import { AuthView } from '@/components/auth-views';
import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Dashboard } from '@/components/dashboard';
export const Route = createFileRoute('/')({
 
 head:()=>({meta:[{title:'Dashboard | CareerPilot'},{name:'description',content:'Dashboard with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:title',content:'Dashboard | CareerPilot'},{property:'og:description',content:'Dashboard with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Home,
});

function Home(){const {user}=useCareer();const navigate=useNavigate();useEffect(()=>{if(new URLSearchParams(window.location.hash.slice(1)).get('type')==='recovery')void navigate({to:'/reset-password'});},[navigate]);return user?<Dashboard/>:<AuthView/>;}
