// Realtime wakes recipients. Authenticated sync delivers encrypted chat even without WebSockets.
const {supabaseUrl,supabaseAnonKey}=GATHER_CONFIG
const session=sessionStorage.getItem('gather_s2_token')
let room,ready=false,self,peers=[],onPacket,cursor,publicKey
const cache=new Map()
export const connected=()=>ready
export const online=id=>!!peers[id]?.online
export const receive=fn=>{onPacket=fn}
export async function cast(kind,body={}){
 if(!ready)return 'offline'
 try{return await room.send({type:'broadcast',event:'office',payload:{kind,from:self,...body}})}catch{return 'offline'}
}
async function key(id){
 const hex=id==null?publicKey:peers[id]?.pair
 if(!hex)throw Error('請稍後再試')
 if(!cache.has(hex))cache.set(hex,crypto.subtle.importKey('raw',Uint8Array.from(hex.match(/../g),x=>parseInt(x,16)),'AES-GCM',false,['encrypt','decrypt']))
 return cache.get(hex)
}
const pack=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes)))
const unpack=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
export async function send(mode,to,s,prop){
 if(mode===2){
  const result=prop?await room?.send({type:'broadcast',event:'office',payload:{kind:'murmur',prop,s}}):await cast('chat',{mode,s})
  if(result!=='ok')throw Error('碎念需要即時連線')
  return
 }
 if(mode===1&&!online(to))throw Error('對方已離線')
 const recipient=mode===1?to:null
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(recipient),new TextEncoder().encode(JSON.stringify([self,recipient,s])))
 const result=await post({op:'chat',to:recipient,iv:pack(iv),cipher:pack(cipher)},AbortSignal.timeout(10000))
 if(!result.accepted)throw Error('未確認送出')
 void cast('refresh')
}
function accept({payload:p}){
 if(p?.kind==='murmur'&&typeof p.s==='string'&&p.s.length<=100){onPacket?.(p);return}
 if(!p||p.from===self||!Number.isInteger(p.from))return
 if(p.kind!=='refresh'&&!online(p.from))return
 if(p.kind==='chat'&&(p.mode!==2||typeof p.s!=='string'||p.s.length>100))return
 onPacket?.(p)
}
export async function deliver(d){
 const after=cursor
 cursor=Math.max(cursor??0,d.cursor??0)
 for(const m of d.mail||[]){
  if(after==null||m.seq<=after||m.sender===self||m.recipient!=null&&m.recipient!==self)continue
  try{
   const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:unpack(m.iv)},await key(m.recipient==null?null:m.sender),unpack(m.cipher))
   const [from,to,s]=JSON.parse(new TextDecoder().decode(raw))
   if(from===m.sender&&to===m.recipient&&typeof s==='string'&&s.length<=100)
    onPacket?.({kind:'chat',mode:to==null?0:1,from,s})
  }catch(err){console.warn('無法讀取這則訊息',err.name)}
 }
}
async function post(a,signal){
 const res=await fetch(supabaseUrl+'/rest/v1/rpc/gather_hideout',{method:'POST',signal,keepalive:a.op==='leave'||a.background===true,
 headers:{apikey:supabaseAnonKey,'Content-Type':'application/json'},body:JSON.stringify({session_token:session,a})})
 const d=await res.json()
 if(!res.ok){if(d.message?.includes('登入已失效')){ready=false;room?.unsubscribe()}throw Error(d.message||'連線失敗')}
 return d
}
export const leave=()=>post({op:'leave'},AbortSignal.timeout(2500)).catch(()=>{})
export const interactNPC=(op,npc,action)=>post({op,npc,action,px:0,py:0,room:0},AbortSignal.timeout(8000))
export async function rpc(a,signal){
 const d=await post({...a,after:cursor,background:document.hidden},signal)
 self=d.self;peers=[];publicKey=d.chatKey
 for(const p of d.people)peers[p.id]=p
 if(!room&&window.supabase)try{
  const db=window.supabase.createClient(supabaseUrl,supabaseAnonKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
  room=db.channel('office-'+d.topic,{config:{broadcast:{self:false,ack:true}}})
  room.on('broadcast',{event:'office'},accept).subscribe(s=>{ready=s==='SUBSCRIBED'})
 }catch{ready=false}
 return d
}
