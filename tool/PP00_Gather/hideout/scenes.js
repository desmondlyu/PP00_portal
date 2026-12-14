import {r,shadow,human} from './art.js?v=55'
const K='#271c39',R='#a43742',G='#f5ad38',L='#fff1a1',B='#a45527',T='#67edd1',W='#fff4dc',U='#73ceff'
function box(x,y,w,h,col,edge=K){
 r(x-1,y,w+2,h,edge);r(x,y-1,w,h+2,edge);r(x,y,w,h,col)
}
function orb(x,y,w,h,col){
 for(let i=-h;i<=h;i++){const a=Math.round(w*Math.sqrt(1-(i/h)**2));r(x-a,y+i,a*2+1,1,col)}
}
function text(c,s,x,y,size,col){
 c.save();c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px system-ui';c.fillText(s,x,y);c.restore()
}
function star(x,y,col){r(x-2,y,5,1,col);r(x,y-2,1,5,col)}
function lotus(x,y,s){
 for(let i=-2;i<=2;i++)orb(x+i*s,y+Math.abs(i)*s,s,s+1,i%2?'#ff8c94':'#ffced0')
 r(x-3*s,y+3*s,6*s,2,'#459e89');r(x-s,y+s,s*2,2,L)
}
function shrine(c,t){
 for(const x of [-68,57]){box(x,-14,11,17,R);r(x,-3,11,3,G)}
 box(-77,-32,154,26,'#7b2734');box(-80,-34,160,5,G)
 for(const x of [-75,60]){box(x,-26,15,17,R);star(x+7,-18,G)}
 box(-57,-26,114,17,'#641c36',G)
 text(c,'有神快拜  保佑 PASS',0,-17,11,L)
 for(const [w,col] of [[40,B],[39,G],[36,L],[34,'#ffc64f'],[31,'#ffe792']])orb(0,-78,w,w,col)
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12;star(Math.cos(a)*36,-78+Math.sin(a)*36,L)
 }
 for(const k of [-1,1]){
  box(k*61-6,-59,12,24,'#ce3942');r(k*61-4,-57,3,18,'#ff8664')
  orb(k*61,-65,4,6,G);orb(k*61,-64+Math.sin(t*6),2,4,L)
  box(k*45-6,-48,12,12,'#388a84');lotus(k*45,-57,3)
  orb(k*17,-47,17,10,B);orb(k*17,-48,16,8,G)
 }
 orb(0,-59,23,18,B);orb(0,-60,21,16,G)
 for(let i=0;i<5;i++)r(-16+i*5,-70+i*4,11,3,i%2?L:B)
 for(const k of [-1,1]){orb(k*16,-56,5,9,B);orb(k*16,-57,4,7,L)}
 orb(0,-53,12,5,B);orb(0,-54,10,4,L)
 orb(0,-102,6,6,B);orb(0,-103,4,4,G)
 orb(0,-88,17,16,B)
 for(let j=0;j<3;j++)for(let i=-3;i<=3;i++)orb(i*4,-100+j*4+Math.abs(i)*2,2,2,j===2?B:G)
 for(const k of [-1,1])orb(k*15,-81,3,7,G)
 orb(0,-83,14,13,B);orb(0,-84,13,12,'#ffce56')
 for(const k of [-1,1]){r(k*6-3,-86,6,1,B);r(k*6-2,-83,5,2,K)}
 r(-1,-90,3,3,L);r(-1,-81,2,3,B);r(-3,-76,7,1,B)
 for(let x=-27;x<=27;x+=9){orb(x,-39,5,4,B);orb(x,-40,4,3,G)}
 for(let j=0;j<14;j++)star(Math.sin(j*47)*56,-38-(t*12+j*51)%75,L)
}
export const custom=new Set(['buddha','altar','mat','incense','lantern','lotus','bell','chime','tea','fridge','dryer','fountain'])
export function decor(c,k,t){
 if(k==='altar')return
 shadow()
 switch(k){
 case 'buddha':shrine(c,t);break
 case 'mat':
  box(-15,-13,30,17,R,G);r(-13,-11,26,13,'#d9424c')
  for(const x of [-10,10])lotus(x,-7,1)
  text(c,'拜',0,-5,11,L);break
 case 'incense':
  for(let i=-1;i<=1;i++){r(i*4,-25,1,16,R);r(i*4,-26,1,2,G)}
  for(let j=0;j<10;j++)r(Math.sin(t*2+j)*3,-27-(t*8+j*3)%24,2,2,'#fff8dfbb')
  orb(0,-7,12,7,B);box(-12,-12,24,3,G);star(0,-5,L);break
 case 'lantern':
  box(-6,-6,12,6,B);box(-2,-39,4,34,R)
  orb(0,-29,10,12,K);orb(0,-29,9,11,'#ed4843')
  r(-4,-39,9,20,'#ff8461');r(-2,-37,4,16,L)
  for(const y of [-41,-19])box(-6,y,12,3,G)
  r(-1,-15,3,8,G);break
 case 'lotus':orb(0,-5,15,6,'#366791');orb(0,-6,13,4,T);lotus(0,-14,3);break
 case 'bell':
  for(const x of [-14,11])box(x,-37,4,37,R)
  box(-16,-40,33,4,B);box(-2,-36,4,8,G)
  orb(0,-21,9,11,G);box(-10,-18,20,5,B);r(-7,-24,3,6,L);break
 case 'chime':
  for(let j=-1;j<=1;j++){const y=-17+Math.abs(j)*6;orb(j*8,y,5,10,K);orb(j*8,y,4,9,T);r(j*8-2,y-6,2,7,W)}
  star(4,-30+Math.sin(t*4)*3,L);break
 case 'tea':box(-15,-14,30,13,B);r(-15,-13,30,4,G);orb(0,-20,6,5,T);r(-9,-23,5,3,T);r(-3,-27,6,3,K);for(const x of [-12,8])box(x,-19,4,4,W);break
 case 'fridge':box(-13,-44,26,44,'#c2e8e8');r(-10,-42,3,37,W);r(-13,-28,26,2,K);r(7,-24,2,9,K);r(0,-38,8,6,'#ff9988');break
 case 'dryer':box(-11,-27,22,25,'#eef3ff');box(-8,-17,16,10,'#52648a');r(-4,-24,8,2,T);break
 case 'fountain':
  orb(0,-6,25,9,K);orb(0,-7,24,8,'#cbc8e5');orb(0,-8,21,5,U);box(-4,-25,8,17,'#818bb2');orb(0,-25,13,4,W)
  for(let j=0;j<18;j++){const u=(t+j/18)%1;r((j%2?1:-1)*u*18,-26-12*Math.sin(u*3.14)+u*18,3,3,j%3?U:W)}break
 }
}
export function zombie(c,z,t,strike){
 c.save();c.translate(z.x*32+16,z.y*32+25);c.scale(z.dir,1)
 const beat=Math.sin(t*6+z.j*3),lunge=strike?Math.sin(strike*Math.PI):0
 shadow(14)
 for(const k of [-1,1]){
  const x=k*(4+beat*3)
  box(x-3,-13,6,10,k>0?'#476653':'#514261');box(x-3,-4,9,4,'#372e46')
 }
 c.translate(beat*2+5*lunge,Math.abs(beat)*2)
 const skin=z.j?'#83ae7a':'#89afa2'
 box(-9,-26,17,16,z.j?'#854051':'#454364')
 for(let i=0;i<4;i++)r(i*4-8,-10,2,3+i%2*2,'#493049')
 r(-4,-25,6,10,'#c4baa0');r(-2,-23,3,12,'#ad293c')
 for(let j=0;j<3;j++)r(-8,-21+j*3,6-j,1,K)
 c.save();c.translate(1,-34);c.rotate(.16+beat*.13)
 box(-11,-11,22,21,skin);r(-10,-9,3,16,'#547967')
 for(let i=-11;i<10;i+=4)r(i,-13+Math.sin(i)*2,5,5,'#292339')
 r(4,-12,6,5,'#b24760');r(7,-10,2,6,'#ef7991')
 for(const x of [-6,5]){box(x-3,-4,7,6,'#21182e');r(x-1,-3,4,4,'#ff344c');r(x,-3,2,2,L)}
 r(-2,1,3,2,K);box(-5,4,13,6,'#551f36')
 for(const x of [-4,0,5])r(x,4,2,3,W)
 r(3,8,3,5,'#ab263e');r(-10,4,3,1,K);c.restore()
 for(let i=0;i<2;i++){
  const x=i?-8:6,y=-23+beat*2+i*6-lunge*6,len=15+lunge*9
  box(x,y,len,5,skin);r(x+len-2,y-1,5,6,skin)
  for(let j=0;j<3;j++)r(x+len+2,y-2+j*3,4-j,2,skin)
 }
 if(strike)for(let i=0;i<3;i++)r(20+i*4,-30+strike*22+i*3,3,10,'#ff635e')
 c.restore()
}
