import {rooms} from '../hideout/world.js'
import {tracks,walkers,night} from '../hideout/outbreak.js'
import {anchor,options,showTask} from '../hideout/tasks.js'
import {custom,decor,zombie} from '../hideout/scenes.js'
import {pen} from '../hideout/art.js'
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const ctx=new Proxy({fillRect(...v){check(v.every(Number.isFinite),'invalid frame')}},{get:(o,k)=>o[k]??(()=>{})})
pen(ctx)
check(rooms[7].objs.filter(o=>o.kind==='mat').length===8,'prayer mats')
for(const room of rooms){
 const cells=new Set(room.objs.map(o=>o.x+25*o.y))
 check(cells.size===room.objs.length,'overlap '+room.name)
 const start=12+25*([0,5,10].includes(room.i)?7:room.i===7?12:3)
 check(!cells.has(start),'spawn '+room.name)
 const reached=new Set([start])
 for(const p of reached)for(const n of [p-25,p+25,p-1,p+1]){
  if(n>=0&&n<375&&Math.abs(n%25-p%25)<=1&&!cells.has(n))reached.add(n)
 }
 for(const o of room.objs){
  const a=anchor(o,room.objs)
  if(o.kind!=='partition')check([...reached].some(n=>Math.hypot(n%25-a.x,Math.floor(n/25)-a.y)<1.5),'blocked '+room.i+' '+o.kind+' '+o.x+','+o.y)
  if(custom.has(o.kind))decor(ctx,o.kind,1)
  for(const [,key] of options(o.kind,room.i))showTask(ctx,{id:14,dir:1},{key,kind:a.kind,x:a.x,y:a.y,tx:o.x,ty:o.y},1.2,0)
 }
 const paths=tracks(room)
 for(let ms=0;ms<100000;ms+=200){
  const pair=walkers(paths,ms,room.i)
  check(pair.length===2,'missing zombie')
  for(const z of pair)check(reached.has(Math.round(z.x)+25*Math.round(z.y)),'collision')
  if(ms%10000===0)zombie(ctx,pair[0],ms/1000,.5)
 }
}
check(night(Date.parse('2026-12-14T18:00:00+08:00'))&&!night(Date.parse('2026-12-14T06:00:00+08:00')),'night')
