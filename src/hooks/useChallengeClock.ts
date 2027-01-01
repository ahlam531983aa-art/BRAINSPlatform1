import { useEffect,useState } from 'react';
export function useChallengeClock(){const [now,setNow]=useState(Date.now());useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[]);return now;}
