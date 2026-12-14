// Game state lives in Postgres. Broadcast carries transient animation and chat only.
const {supabaseUrl,supabaseAnonKey}=GATHER_CONFIG
const session=sessionStorage.getItem('gather_s2_token')
let room,ready=false,self,peers=[],onPacket
const cache=new Map()
export const connected=()=>ready
export const online=id=>!!peers[id]?.online
export const receive=fn=>{onPacket=fn}
export function cast(kind,body={}){
 if(!ready)return Promise.resolve('offline')
 return room.send({type:'broadcast',event:'office',payload:{kind,from:self,...body}})
}
async function key(id){
 const hex=peers[id]?.pair
 if(!hex)throw Error('同事不在線上')
 if(!cache.has(hex))cache.set(hex,crypto.subtle.importKey('raw',Uint8Array.from(hex.match(/../g),x=>parseInt(x,16)),'AES-GCM',false,['encrypt','decrypt']))
 return cache.get(hex)
}
export async function send(mode,to,s,prop){
 if(mode===2&&prop){
  if(!ready||await room.send({type:'broadcast',event:'office',payload:{kind:'murmur',prop,s}})!=='ok')throw Error('連線中斷')
  return
 }
 let payload={mode,s}
 if(mode===1){
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(to),new TextEncoder().encode(JSON.stringify([self,to,s,Date.now()])))
  payload={mode,to,iv:[...iv],cipher:[...new Uint8Array(cipher)]}
 }
 if(await cast('chat',payload)!=='ok')throw Error('連線中斷，請重試')
}
async function accept({payload:p}){
 if(p?.kind==='murmur'&&typeof p.s==='string'&&p.s.length<=100){onPacket?.(p);return}
 if(!p||p.from===self||!Number.isInteger(p.from)||!online(p.from))return
 if(p.kind==='chat'){
  if(p.mode===1){
   if(p.to!==self||p.cipher?.length>1024)return
   try{
    const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(p.iv)},await key(p.from),new Uint8Array(p.cipher))
    const [from,to,msg,stamp]=JSON.parse(new TextDecoder().decode(raw))
    if(from!==p.from||to!==self||Math.abs(Date.now()-stamp)>120000)return
    p.s=msg
   }catch{return}
  }
  if(![0,1,2].includes(p.mode)||typeof p.s!=='string'||p.s.length>100)return
 }
 onPacket?.(p)
}
export async function rpc(a,signal){
 const res=await fetch(supabaseUrl+'/rest/v1/rpc/gather_hideout',{method:'POST',signal,
 headers:{apikey:supabaseAnonKey,'Content-Type':'application/json'},body:JSON.stringify({session_token:session,a})})
 const d=await res.json()
 if(!res.ok){if(d.message?.includes('登入已失效')){ready=false;room?.unsubscribe()}throw Error(d.message||'連線失敗')}
 self=d.self;peers=[]
 for(const p of d.people)peers[p.id]=p
 if(!room&&window.supabase){
  const db=window.supabase.createClient(supabaseUrl,supabaseAnonKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
  room=db.channel('office-'+d.topic,{config:{broadcast:{self:false,ack:true}}})
  room.on('broadcast',{event:'office'},accept).subscribe(s=>{ready=s==='SUBSCRIBED'})
 }
 return d
}
