import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase,backendConfigured } from '@/lib/api';
export default function VisitTracker(){const {pathname}=useLocation();useEffect(()=>{if(!backendConfigured)return;if(pathname.startsWith('/admin')||pathname.startsWith('/verify')||pathname.startsWith('/society/shared'))return;let visitor:string;try{visitor=sessionStorage.getItem('brains:visit')||crypto.randomUUID();sessionStorage.setItem('brains:visit',visitor);}catch{return;}void supabase.rpc('brains_record_visit',{route:pathname,session_id:visitor}).then(({error})=>{if(error)console.warn('Visit metrics unavailable');});},[pathname]);return null;}
