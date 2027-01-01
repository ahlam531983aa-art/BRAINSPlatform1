const encoder=new TextEncoder();
const base64=(bytes:Uint8Array)=>btoa(String.fromCharCode(...bytes));
const bytes=(value:string)=>Uint8Array.from(atob(value),c=>c.charCodeAt(0));
async function key(){const secret=Deno.env.get('INSTAGRAM_TOKEN_ENCRYPTION_KEY');if(!secret||secret.length<32)throw new Error('يلزم سر تشفير خادمي بطول 32 حرفًا على الأقل');const digest=await crypto.subtle.digest('SHA-256',encoder.encode(secret));return crypto.subtle.importKey('raw',digest,{name:'AES-GCM'},false,['encrypt','decrypt']);}
export async function encryptToken(value:string){const iv=crypto.getRandomValues(new Uint8Array(12));const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(),encoder.encode(value));return `${base64(iv)}.${base64(new Uint8Array(cipher))}`;}
export async function decryptToken(value:string){const [iv,cipher]=value.split('.');const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(iv)},await key(),bytes(cipher));return new TextDecoder().decode(plain);}
