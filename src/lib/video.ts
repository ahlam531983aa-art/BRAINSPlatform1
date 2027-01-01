export interface VideoSource {kind:'mp4'|'youtube'|'vimeo';url:string;id?:string}
export function parseVideo(value:string):VideoSource|null {
 if(!value)return null;
 let url:URL;try{url=new URL(value);}catch{return null;}
 if(url.protocol!=='https:')return null;
 const host=url.hostname.replace(/^www\./,'');
 if(['youtube.com','m.youtube.com','youtube-nocookie.com','youtu.be'].includes(host)){
 const id=host==='youtu.be'?url.pathname.split('/')[1]:url.searchParams.get('v')||url.pathname.split('/').filter(Boolean)[1];
 return id&&/^[\w-]{11}$/.test(id)?{kind:'youtube',url:value,id}:null;
 }
 if(['vimeo.com','player.vimeo.com'].includes(host)){const id=url.pathname.split('/').find(part=>/^\d+$/.test(part));return id?{kind:'vimeo',url:value,id}:null;}
 return {kind:'mp4',url:value};
}
export function embedVideo(source:VideoSource,muted:boolean,loop:boolean){
 if(source.kind==='youtube')return `https://www.youtube-nocookie.com/embed/${source.id}?autoplay=1&mute=${muted?1:0}&controls=1&playsinline=1&loop=${loop?1:0}${loop?`&playlist=${source.id}`:''}&rel=0`;
 return `https://player.vimeo.com/video/${source.id}?autoplay=1&muted=${muted?1:0}&loop=${loop?1:0}&controls=1&dnt=1`;
}
export function mediaTime(seconds:number){return `${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;}
