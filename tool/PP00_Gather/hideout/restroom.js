import {r,human,shadow} from './art.js?v=55'
const ink='#27213f',cream='#fff5db',mint='#6dffd6',red='#ff7894',blue='#8ce2ff'
function panel(x,y,w,h,color){
 r(x-1,y,w+2,h,ink);r(x,y-1,w,h+2,ink);r(x,y,w,h,color)
}
function text(c,s,x,y,size,color){
 c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px system-ui';c.fillText(s,x,y)
}
export function door(c,slot,remaining){
 const busy=remaining>0,light=busy?red:mint
 shadow(16)
 panel(-15,-49,30,49,'#70689a')
 panel(-12,-37,24,37,busy?'#ac5576':'#33757f')
 r(-10,-35,19,30,busy?'#d47a8d':'#59bdb6')
 r(-10,-35,2,30,'#ffffff50');r(-10,-3,19,2,ink)
 panel(-14,-51,28,12,ink);text(c,'WC '+slot,0,-45,8,light)
 panel(-9,-31,18,12,ink);text(c,busy?Math.ceil(remaining/1000)+'s':'空',0,-25,8,light)
 panel(5,-15,5,3,cream)
 if(busy){panel(-4,-13,8,6,red);r(-2,-16,5,3,ink);r(-1,-15,3,2,cream)}
 else r(-10,-1,20,2,mint)
}
// Private cutaway, only rendered on the occupying player's canvas.
export function insideStall(c,progress,width,height,dpr,player,style,slot){
 const s=Math.min(3.2,(width-24)/128,(height-32)/130)
 c.save();c.setTransform(dpr,0,0,dpr,0,0)
 r(0,0,width,height,'#12132bba');c.translate(width/2,height/2);c.scale(s,s)
 panel(-61,-62,122,124,'#443863');panel(-57,-58,114,116,ink)
 text(c,'WC '+slot+'   •   使用中',0,-49,8,red)
 r(-52,-40,104,73,'#80b9c8')
 for(let i=-52;i<52;i+=13)for(let j=-40;j<31;j+=12)r(i,j,12,11,j<8?'#b6e4db':'#7e92b6')
 panel(26,-15,15,5,'#74658b');panel(29,-19,10,9,cream);r(31,-14,6,11,cream)
 panel(-39,-30,18,21,'#537999');for(let i=0;i<4;i++)r(-37,-27+i*5,14,2,'#86cdcb')
 panel(-17,-10,26,22,cream);r(-15,-8,8,2,blue)
 panel(-10,12,18,11,'#bfbdda');panel(-14,9,29,8,cream)
 const flush=progress>5.8
 if(!flush){
  c.save();c.translate(0,15+Math.sin(progress*7)*1.4);human(player,progress,false,1,false,'',style);c.restore()
  for(let i=0;i<3;i++)if(progress>.7+i*.5)r(15+i*5,-27+Math.sin(progress*5+i),3,3,ink)
  for(const x of [-8,2]){panel(x,8,6,7,"#484078");r(x,14,6,2,ink)}
 }else{
  r(-10,10,21,4,blue)
  for(let i=0;i<14;i++){
   const a=i*2.4+progress*6
   r(Math.cos(a)*(7+i%4),10+Math.sin(a)*2-(progress*18+i*2)%19,2,2,i%2?cream:blue)
  }
  c.save();c.translate(24,19);human(player,progress,true,1,false,'',style);c.restore()
 }
 const shutter=Math.max(0,1-progress*2,(progress-7.5)*2)
 if(shutter>0){r(-52,-40,104*shutter,73,'#48948f');r(-54+104*shutter,-40,2,73,ink)}
 text(c,progress<.6?'關門上鎖':flush?'沖水中！':'請稍候…',0,43,8,cream)
 r(-47,50,94,3,'#534c77');r(-47,50,94*Math.min(progress/8,1),3,mint);c.restore()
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
