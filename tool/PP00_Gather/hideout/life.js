export const events=[
 {id:5,title:'處長巡視',help:'在辦公室坐上椅子或偽裝。被處長追上會被叫去開會。'},
 {id:12,title:'全棟停電',help:'每層 3 隻幽靈、2 隻殭屍！殭屍靠近會識破偽裝。碰到幽靈有 30% 機率昏迷 3 秒，醒來後保護 5 秒。'},
 {id:7,title:'大掃除',help:'美鳳阿姨會走近可疑物品。等她檢查後，向她詢問線索。'},
 {id:13,title:'鳥人入侵',help:'指揮官會追趕辦公室裡的玩家。開啟和平模式或偽裝就能躲過。'}
]
// Same five-minute UTC slots as gather_hideout. The first 100 seconds are active.
export function schedule(ms){
 const slot=Math.floor(ms/300000)%97,elapsed=ms%300000
 const event=events[((slot*(slot+7)+13)%97)%4]
 return {event:elapsed<100000?event:null,left:(elapsed<100000?100000:300000)-elapsed}
}
export function climate(q,ms){
 const day=new Date(ms+28800000).toISOString().slice(0,10).replaceAll('-','/')
 if(!q||q.date!==day)return {mood:0,chest:false}
 return {mood:q.percent>2?1:q.percent< -2?-1:0,chest:q.record===true}
}
export function ambience(ctx,{event,mood,width,height,x,y,t}){
 ctx.save()
 ctx.setTransform(ctx.canvas?.width/width||1,0,0,ctx.canvas?.height/height||1,0,0)
 if(event===12&&ctx.createRadialGradient){
  const radius=Math.max(115,Math.min(width,height)*.35)
  const g=ctx.createRadialGradient(x,y,25,x,y,radius)
  g.addColorStop(0,'#15133500');g.addColorStop(1,'#100e29ed')
  ctx.fillStyle=g;ctx.fillRect(0,0,width,height)
 }
 if(mood>0){
  for(let i=0;i<44;i++){
   ctx.fillStyle=['#ff92ab','#ffd97a','#7dfad3','#c9baff'][i%4]
   ctx.fillRect((i*59+Math.sin(i+t*2)*14)%width,(i*133+t*54)%height,4,7)
  }
 }
 ctx.restore()
}

// The original NPC visits PP00. Other floors have three local apparitions.
// Use the floor and server clock so players on a floor see the same paths.
export function apparitions(ms,room){
 if(schedule(ms).event?.id!==12)return []
 const u=(ms%300000)/1000+room*7.37
 const ghosts=[
  {x:12+10*Math.cos(.32*u),y:7+4*Math.sin(.56*u)},
  {x:12+7*Math.sin(.43*u),y:7+6*Math.cos(.38*u)}
 ]
 if(room!==0)ghosts.push({x:12+9*Math.sin(.35*u+2),y:7+5*Math.cos(.57*u+1)})
 // Stay in the public aisle, outside locked stalls.
 if(room===10)for(const g of ghosts)g.y=6+(g.y-1)*.58
 return ghosts
}
export function haunt(){
 let floor, touching=new Set()
 let safeUntil=0
 return (ms,ghosts,player,roll=Math.random,room=0)=>{
  if(room!==floor){touching.clear();floor=room}
  let entered=false
  for(const [id,g] of ghosts.entries()){
   if(!g){touching.delete(id);continue}
   const d=Math.hypot(g.x-player.x,g.y-player.y)
   if(d>1.2)touching.delete(id)
   if(d<.85&&!touching.has(id)){touching.add(id);entered=true}
  }
  if(!entered||ms<safeUntil)return 0
  const faint=roll()<.3
  safeUntil=ms+(faint?8000:1200)
  return faint?3000:1
 }
}
