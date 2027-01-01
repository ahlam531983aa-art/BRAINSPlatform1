import { useEffect, useState } from 'react';
import { resolveReadingFile } from '@/lib/management';
interface State {url:string;mimeType:string;loading:boolean;error:Error|null}
export function useReadingFile(source:string,protectedFile:boolean,shareToken?:string){
 const [attempt,setAttempt]=useState(0);const [state,setState]=useState<State>({url:'',mimeType:'',loading:true,error:null});
 useEffect(()=>{let alive=true;let objectUrl='';setState({url:'',mimeType:'',loading:true,error:null});
 const task=protectedFile?resolveReadingFile(source,shareToken):Promise.resolve({url:source,mimeType:''});
 void task.then(file=>{if(protectedFile)objectUrl=file.url;if(alive)setState({url:file.url,mimeType:file.mimeType||'',loading:false,error:null});else if(objectUrl)URL.revokeObjectURL(objectUrl);},error=>{if(alive)setState({url:'',mimeType:'',loading:false,error:error instanceof Error?error:new Error('تعذر فتح الملف')});});
 return()=>{alive=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};},[source,protectedFile,shareToken,attempt]);
 return {...state,retry:()=>setAttempt(v=>v+1)};
}
