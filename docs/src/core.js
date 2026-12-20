export const DEFAULT_STATE = {
  settings:{name:"",language:"en",theme:"aurora",hour12:true,showSeconds:false,searchEngine:"google",focusMinutes:25},
  shortcuts:[
    {id:"github",title:"GitHub",url:"https://github.com"},
    {id:"youtube",title:"YouTube",url:"https://youtube.com"},
    {id:"wikipedia",title:"Wikipedia",url:"https://wikipedia.org"},
    {id:"calendar",title:"Calendar",url:"https://calendar.google.com"}
  ],
  notes:"",todos:[]
};
export const SEARCH_ENGINES={google:"https://www.google.com/search?q=",duckduckgo:"https://duckduckgo.com/?q=",bing:"https://www.bing.com/search?q="};
export function greetingKey(hour){ if(hour<5)return"night"; if(hour<12)return"morning"; if(hour<17)return"afternoon"; if(hour<21)return"evening"; return"night"; }
export function normalizeUrl(input){ const s=String(input||"").trim(); if(!s)return null; const candidate=/^[a-z][a-z0-9+.-]*:\/\//i.test(s)?s:"https://"+s; try{const u=new URL(candidate); if(!["http:","https:"].includes(u.protocol))return null; if(!u.hostname.includes("."))return null; return u.href;}catch{return null;} }
export function searchTarget(input,engine="google"){ const s=String(input||"").trim(); if(!s)return null; const url=normalizeUrl(s); if(url && !s.includes(" "))return url; const base=SEARCH_ENGINES[engine]||SEARCH_ENGINES.google; return base+encodeURIComponent(s); }
export function sanitizeState(raw){ const d=structuredClone(DEFAULT_STATE); if(!raw||typeof raw!=="object")return d;
  const s=raw.settings||{}; d.settings={...d.settings,
    name:String(s.name||"").slice(0,40),
    language:["en","hi","mr"].includes(s.language)?s.language:"en",
    theme:["aurora","sunset","ocean","mono"].includes(s.theme)?s.theme:"aurora",
    hour12:s.hour12!==false, showSeconds:!!s.showSeconds,
    searchEngine:SEARCH_ENGINES[s.searchEngine]?s.searchEngine:"google",
    focusMinutes:[5,15,25,45,60].includes(Number(s.focusMinutes))?Number(s.focusMinutes):25};
  if(Array.isArray(raw.shortcuts)) d.shortcuts=raw.shortcuts.slice(0,24).map((x,i)=>({id:String(x.id||"s"+i),title:String(x.title||"Link").slice(0,40),url:normalizeUrl(x.url)})).filter(x=>x.url);
  d.notes=String(raw.notes||"").slice(0,20000);
  if(Array.isArray(raw.todos)) d.todos=raw.todos.slice(0,200).map((x,i)=>({id:String(x.id||"t"+i),text:String(x.text||"").slice(0,200),done:!!x.done})).filter(x=>x.text);
  return d; }
export function todoProgress(todos){ if(!todos.length)return 0; return Math.round(todos.filter(t=>t.done).length/todos.length*100); }
export function formatRemaining(ms){ const total=Math.max(0,Math.ceil(ms/1000)); const m=Math.floor(total/60),s=total%60; return String(m).padStart(2,"0")+":"+String(s).padStart(2,"0"); }
export function initials(title){ return String(title||"?").trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase()||"?"; }
