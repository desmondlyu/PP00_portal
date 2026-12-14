export const events=[
 {id:5,title:'處長巡視',help:'在辦公室坐上椅子或偽裝。被處長追上會被叫去開會。'},
 {id:12,title:'全棟停電',help:'視野縮小，幽靈會在辦公室出沒。靠近時小心被嚇到！'},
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
