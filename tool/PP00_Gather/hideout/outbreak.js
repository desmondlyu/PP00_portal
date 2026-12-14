// The SQL migration stores the same walkable loops.
export function tracks(room){
 const blocked=new Set(room.objs.map(o=>o.y*25+o.x))
 function section(a,b){
  const q=[[a]],seen=new Set([a])
  for(const path of q){
   const p=path.at(-1)
   if(p===b)return path.slice(1)
   for(const d of [1,-1,25,-25]){
    const n=p+d
    if(n<0||n>=375||Math.abs(n%25-p%25)>1||blocked.has(n)||seen.has(n))continue
    seen.add(n);q.push([...path,n])
   }
  }
  throw Error('No patrol route in '+room.name)
 }
 const loop=points=>{
  const goals=points.map(([x,y])=>{
   const cells=Array.from({length:375},(_,i)=>i).filter(n=>!blocked.has(n))
   const cost=n=>Math.hypot(n%25-x,Math.floor(n/25)-y)
   return cells.sort((a,b)=>cost(a)-cost(b))[0]
  })
  return goals.flatMap((n,i)=>section(n,goals[(i+1)%goals.length]))
 }
 const top=room.i===10?6:2
 return [loop([[2,top],[12,top],[21,7],[12,12],[2,12],[8,7]]),
  loop([[22,12],[22,top],[15,top],[4,7],[14,9],[15,13]])]
}
export function walkers(paths,ms,zone){
 return paths.map((path,j)=>{
  const u=ms%300000/650+7*zone+13*j,i=Math.floor(u)%path.length
  const a=path[i],b=path[(i+1)%path.length],w=u%1
  return {x:a%25+(b%25-a%25)*w,y:Math.floor(a/25)+(Math.floor(b/25)-Math.floor(a/25))*w,dir:b<a?-1:1,j}
 })
}
export function night(ms){
 const hour=new Date(ms+28800000).getUTCHours()
 return hour>=18||hour<6
}
