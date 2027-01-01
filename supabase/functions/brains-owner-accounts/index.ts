import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { corsHeaders,json } from '../_shared/cors.ts';
import { authorizeUser,serviceClient } from '../_shared/ownerAuth.ts';
import { handleAccounts } from './accounts.ts';
serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});
 if(req.method!=='POST')return json({error:'POST required'},405);
 try{const {user}=await authorizeUser(req,true);return await handleAccounts(serviceClient(),user.id,await req.json());}
 catch(error){console.error('Owner account operation failed');return json({error:error instanceof Error?error.message:'تعذر تنفيذ العملية'},400);}
});
