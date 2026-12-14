import {r,human,shadow} from './art.js?v=55'
const ink='#27213f',cream='#fff5db',mint='#6dffd6',red='#ff7894',blue='#8ce2ff'
function panel(x,y,w,h,color){
 r(x-1,y,w+2,h,ink);r(x,y-1,w,h+2,ink);r(x,y,w,h,color)
}
function text(c,s,x,y,size,color){
 c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px system-ui';c.fillText(s,x,y)
}
export const ROOM=10
export const places=[
 [4,5],[9,5],[14,5],[19,5],[16,10],[20,10],[5,10],[9,10]
].map(([x,y],i)=>({x,y,slot:i+1,kind:'fixture',type:i<4?'馬桶':i<6?'小便斗':'洗手台'}))
export function placeAt(x,y){
 return places.find(o=>{
  const dx=x-(32*o.x+16),dy=y-(32*o.y+25)
  return o.slot<=4?Math.abs(dx)<80&&dy>=-130&&dy<7:Math.abs(dx)<33&&dy>=-60&&dy<10
 })
}
export function roomFloor(c){
 c.save()
 for(let y=0;y<480;y+=24)for(let x=0;x<800;x+=24){
  r(x,y,24,24,'#69869f');r(x+1,y+1,23,23,(x+y)%48?'#9ec8ca':'#add2d3')
  r(x+1,y+1,23,1,'#d8e7df')
 }
 for(const [x,w,label] of [[108,264,'洗手區   /   WASH'],[461,264,'小便斗   /   WC']]){
  panel(x,272,w,116,'#68839e')
  r(x+3,275,w-6,110,'#859db8')
  for(let j=0;j<9;j++)r(x+5+j*29,276,1,107,'#ffffff30')
  text(c,label,x+w/2,375,10,cream)
 }
 for(const x of [110,355,464,708]){
  panel(x,281,12,18,'#e7ecf9')
  for(let j=0;j<4;j++)r(x+2,284+j*4,8,1,'#7981ad')
 }
 text(c,'P P 0 0    •    R E S T R O O M',385,236,11,'#486685')
 c.restore()
}
function toilet(c,x,y,flush){
 c.save();c.translate(x,y)
 shadow(24)
 panel(-18,-42,36,20,'#c0c4e3');panel(-20,-46,40,7,cream);r(8,-36,7,3,'#59619b')
 panel(-12,-19,24,20,'#acafd6');panel(-18,-25,36,17,'#eff6ff')
 r(-14,-22,28,10,'#6592be');r(-12,-20,24,7,blue)
 if(flush>0)for(let j=0;j<12;j++){
  const a=j*2+flush*5
  r(Math.cos(a)*11,-17+Math.sin(a)*4,3,2,cream)
  r(Math.sin(a)*15,-18-(j*3+flush*18)%24,2,3,blue)
 }
 c.restore()
}
export function fixture(c,o,ms,id,style,age=Infinity){
 const cubicle=o.slot<=4,sink=o.slot>=7
 const used=ms>0,elapsed=sink?3-ms/1000:(performance.now()/1000)%6
 const light=used?red:mint
 const caption=used?'使用中':'空閒'
 if(cubicle){
  panel(-79,-128,158,130,'#7779a9')
  for(let j=0;j<6;j++)for(let i=0;i<7;i++)r(-76+i*22,-121+j*20,21,19,j<2?'#bbe6dc':'#91a4bd')
  panel(-74,-116,148,21,'#415577')
  text(c,'WC 0'+o.slot+'   •   '+caption,0,-106,11,light)
  for(let x of [-78,72]){panel(x,-126,6,127,'#50507b');r(x,-125,4,123,'#b3ace4')}
  panel(38,-75,19,7,'#655d92');panel(40,-79,14,14,cream);r(43,-67,9,14,cream)
  panel(-56,-76,20,20,'#6d96a6')
  for(let j=0;j<4;j++)r(-54,-74+j*5,16,2,'#baf0e7')
  toilet(c,0,-32,used&&elapsed>5?elapsed-5:0)
  c.save()
  if(age<1.05)c.translate(Math.round(Math.sin(age*78)*4),-Math.abs(Math.sin(age*23))*3)
  const opening=used?0:36
  for(let x of [-73,opening]){panel(x,-14,73-opening,16,used?'#9b6889':'#477e96');r(x,-14,73-opening,3,used?'#ffb7aa':'#95f0db')}
  if(used){panel(-8,-13,16,11,red);r(-4,-17,8,4,ink);r(-1,-10,3,6,ink)}
  c.restore()
 }else{
  panel(-30,-57,60,62,sink?'#416982':'#666397')
  panel(-27,-54,54,16,ink);text(c,used?(sink?Math.ceil(ms/1000)+'s':'使用中'):o.type,0,-46,10,light)
  if(sink){
   panel(-27,-35,54,19,blue);r(-22,-31,11,2,cream);r(-26,-28,9,2,cream)
   panel(-28,-14,56,18,'#dad7eb');panel(-21,-11,40,10,'#628cb4')
   panel(-4,-20,9,9,'#a4bace');r(-2,-17,5,6,cream);r(20,-21,5,8,mint)
  }else{
   for(const x of [-30,26])panel(x,-37,4,43,'#988dc6')
   panel(-14,-34,28,33,cream);panel(-10,-29,20,21,'#9bc0d8')
   panel(-15,-10,30,9,'#f0f6ff');r(-10,-9,20,4,blue);r(-3,-33,6,2,ink)
   if(used&&elapsed>5)for(let k=-1;k<=1;k++)r(k*5,-27,2,17,cream)
  }
 }
 if(used&&id){
  c.save()
  const bob=Math.sin(6*elapsed)
  if(cubicle){
   c.translate(0,-32+bob)
   human(id,elapsed,false,1,false,'',style)
   for(let x of [-8,2]){panel(x,-6,6,7,'#484078');r(x,0,6,2,ink)}
  }else{
   c.translate(14,9+bob);human(id,elapsed,false,-1,false,'',style)
   if(sink){
    r(-18,-25,3,12,blue)
    for(let i=0;i<9;i++)r(-15+7*Math.sin(i+elapsed*5),-10-(i*5+elapsed*15)%15,3,3,i%2?cream:mint)
   }
  }
  c.restore()
  if(!sink&&elapsed<6)for(let j=0;j<3;j++)r((cubicle?15:-17)+j*5,(cubicle?-69:-27)+Math.sin(elapsed*5+j)*2,3,3,cream)
 }
}
export function accident(c,seconds,id,style){
 const u=Math.max(0,seconds)
 const fall=Math.min(1,u/.65,Math.max(0,(8-u)/.7))
 shadow(20)
 c.save();c.translate(-14*fall,-7*fall);c.rotate(Math.PI*.5*fall)
 human(id,u,false,1,false,'',style);c.restore()
 const level=Math.max(0,Math.min(1,(u-.45)/2.5,(7.6-u)/1.4))
 if(level<=0)return
 c.save();c.scale(Math.sqrt(level),level)
 // Stacked pixel swirls rise over the fallen sprite, then dissolve into bubbles.
 for(let j=0;j<4;j++){
  const w=28-j*6,x=Math.sin(u*5+j)*2,y=-7-j*9
  panel(x-w,y,w*2,10,'#80402f')
  r(x-w+2,y,w*2-4,6,'#b96136');r(x-w+5,y+1,w*.64,2,'#f8ac61')
 }
 panel(-3,-38,8,6,'#a65131');r(1,-41,5,5,'#a65131')
 for(const x of [-8,8]){panel(x-3,-20,6,8,cream);r(x-1,-18,3,5,ink)}
 r(-5,-10,10,2,cream);r(-3,-8,6,2,cream)
 for(let i=0;i<10;i++){
  const p=(u*1.8+i*.32)%1,x=(i%2?1:-1)*(16+p*22)
  r(x,-8-27*Math.sin(p*Math.PI),3,3,u>6?blue:'#be703b')
 }
 c.restore()
}

// Two kicks, each followed by a short burst at the point of impact.
export function drawKick(c,e,o,age){
 if(age>=1)return
 const reach=Math.sin(Math.PI*(age*2%1))**2
 const x=32*(e.x-o.x),y=32*(e.y-o.y)
 c.save()
 c.translate(o.x*32+16,o.y*32+25)
 const dx=x>0?-12:12,dy=-5
 const endX=x+dx*reach,endY=y+(dy-y)*reach
 for(let i=0;i<=12;i++){
  const u=i/12
  r(x+dx*reach*u-3,y-5+(endY-y+5)*u,7,6,ink)
  r(x+dx*reach*u-2,y-4+(endY-y+5)*u,5,3,'#706aa4')
 }
 panel(endX-6,endY-5,13,8,'#f78145')
 r(endX-5,endY,11,2,cream)
 if(reach>.65)for(let i=0;i<10;i++){
  const a=i*Math.PI/5,d=9+reach*8
  r(endX+Math.cos(a)*d,dy+Math.sin(a)*d,4,4,i%2?cream:'#ffca44')
 }
 c.restore()
}
