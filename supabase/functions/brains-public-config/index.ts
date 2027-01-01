import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { corsHeaders,json } from '../_shared/cors.ts';
// Only public browser configuration is returned. Never expose service-role or integration credentials.
serve((req)=>{if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});const url=Deno.env.get('SUPABASE_URL');const anon_key=Deno.env.get('SUPABASE_ANON_KEY');if(!url||!anon_key)return json({error:'Public OnSpace Cloud configuration is unavailable'},503);return new Response(JSON.stringify({url,anon_key}),{headers:{...corsHeaders,'Content-Type':'application/json','Cache-Control':'public,max-age=300'}});});
