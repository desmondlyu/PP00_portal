import {character} from './characters.js'
let c;
export const pen=ctx=>{c=ctx;c.imageSmoothingEnabled=false}
const K='#282342',D='#50456d',L='#9e93c6',W='#fff3df',P='#ff7499',T='#5befcc',Y='#ffcc68',U='#917aff',B='#548ed2',A='#8e5363'
let rx=Math.round
export function r(x,y,w,h,f){c.fillStyle=f;c.fillRect(rx(x),rx(y),rx(w),rx(h))}
function box(x,y,w,h,col,edge=K){r(x-1,y,w+2,h,edge);r(x,y-1,w,h+2,edge);r(x,y,w,h,col)}
function slab(x,y,w,h,col,side,dp=4){box(x,y+dp,w,h,side);box(x,y,w,h,col);r(x+1,y,w-2,1,'#ffffff82');r(x+w-2,y+1,2,h-1,'#34284420')}
function dot(x,y,col){r(x-1,y,3,1,col);r(x,y-1,1,3,col)}
function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
function sprite(x,y,data,p){data.split('/').forEach((line,j)=>{for(let i=0;i<line.length;i++)if(p[line[i]])r(x+i,y+j,1,1,p[line[i]])})}
export function shadow(w=14,y=0){oval(1,y,w,4,'#281a4a40');oval(0,y,w*.72,2,'#30244336')}
function plant(x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);box(-6,-10,12,9,'#e98a67');r(-5,-2,10,3,A);r(-4,-8,3,6,'#ffba78');box(-7,-11,14,3,'#fff0b3');r(-4,-17,2,6,'#335551');r(1,-24,2,13,'#335551');
 for(let [a,b,k] of [[-6,-23,0],[4,-25,1],[8,-18,0],[-8,-16,1],[0,-19,2],[4,-14,1],[-3,-13,0]]){
 let f=['#32a485','#45c884','#7ee584'][k];
 r(a-3,b-2,7,6,'#254b58');r(a-4,b-1,9,4,'#254b58');r(a-2,b-3,5,8,'#254b58');r(a-3,b-1,6,4,f);r(a-2,b-2,5,3,f);r(a-2,b-2,3,1,'#b5f598');r(a,b,2,3,'#217968')}
 c.restore()
}
function monitor(x,y,alt=0){
 box(x-3,y-7,6,7,D);r(x-6,y-1,12,2,K);slab(x-10,y-18,20,13,'#524c73',K,1);
 r(x-9,y-17,18,10,'#21274b');let col=[T,P,Y,'#80bfff'][alt];
 for(let i=0;i<4;i++){r(x-7,y-16+i*2,2,1,U);r(x-4,y-16+i*2,(i*7+alt)%9+3,1,i%2?W:col)}
 r(x+6,y-6,2,1,T)
}
// Shared cabinet palette and pixel grid. Main units and consoles use the same clock.
const ice='#d6daff',steel='#8985b7',glass='#172443',sky='#8deaff',heat='#ff8a63'
function label(text,x,y,color,size=7,width=50){
 c.save();c.fillStyle=color;c.font='bold '+size+'px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y,width);c.restore()
}
function vent(x,y,w){
 for(let j=0;j<3;j++){r(x,y+j*3,w,2,D);r(x,y+j*3,w,1,steel)}
}
function wafer(x,y){
 oval(x,y+1,8,3,K);oval(x,y,8,2,sky);oval(x+1,y,5,2,U);r(x-4,y-1,4,1,W)
}
export function machine(a,seconds){
 const phase=(seconds+a.unit*2.7)%12,run=phase<9
 const light=run?[T,sky,heat][a.family]:[T,T,sky][a.family]
 const temp=run?(a.unit===2?'130':'125'):'25'
 const status=[run?'RUN':'PASS',run?'LOAD':'ALIGN',temp+'°C'][a.family]
 if(a.console){
  shadow(19);box(-13,-22,26,19,steel);r(-12,-20,23,15,ice)
  r(-2,-17,1,11,steel);vent(2,-15,7);box(-5,-13,1,3,D)
  slab(-17,-24,34,5,ice,D,2);r(-15,-22,19,2,K);r(9,-23,5,3,light)
  box(-3,-31,6,6,D);slab(-16,-47,32,18,steel,K,2);r(-14,-45,28,14,glass)
  label(status,0,-40,light,7,26);r(-11,-35,22,2,D);r(-11,-35,run?2+20*phase/9:22,2,light)
  return
 }
 shadow(34);box(-26,-8,52,6,D);r(-24,-3,7,4,K);r(17,-3,7,4,K)
 const top=[-53,-57,-63][a.family]
 box(-30,top,60,-top-6,steel);r(-29,top+1,54,-top-9,ice)
 r(-29,top+1,2,-top-10,W);r(25,top,2,-top-6,L)
 slab(-31,top-4,62,6,W,steel,3);r(-29,top+3,54,2,[U,sky,heat][a.family])
 // Two-colour tower light and feet.
 box(20,top-11,2,7,D);box(18,top-18,6,11,K)
 r(19,top-17,4,4,phase%1<.75?light:steel);r(19,top-12,4,4,run?Y:T)
 r(19,top-17,1,3,W)
 if(a.family===0){
  // Test head, socket array and a live signal trace.
  box(-26,-44,29,24,D);r(-24,-42,25,19,glass)
  for(let j=0;j<21;j++){
   const high=(j+Math.floor(seconds*9))%8<4
   r(-22+j,-37,1,12,'#2c3855');r(-22+j,high?-38:-32,1,(j+Math.floor(seconds*9))%4===3?7:2,T)
  }
  box(7,-44,15,29,steel);vent(10,-40,9);dot(14,-25,P);dot(14,-19,T)
  slab(-30,-20,37,12,steel,D,4);box(-25,-18,26,8,glass)
  for(let i=0;i<6;i++)r(-23+i*4,-16,3,4,run&&Math.floor(phase*3)%6===i?Y:U)
  label('ATE',15,-10,K,6)
 }else if(a.family===1){
  // Glass enclosure with a telescoping wafer shuttle and twin load ports.
  box(-26,-48,48,28,B);r(-24,-46,44,24,glass)
  r(-22,-45,2,21,'#375780');r(16,-45,2,21,'#375780')
  const dx=run?Math.round(12*Math.sin(phase*Math.PI*2/3)):0
  r(-19,-28,34,3,steel);box(dx-5,-32,6,8,ice);r(dx-3,-36,2,5,Y)
  wafer(dx-2,-37);r(-22,-44,13,1,sky)
  for(const x of [-26,-2]){
   slab(x,-20,22,10,B,D,4);box(x+3,-22,16,11,'#4f53a0')
   for(let j=0;j<3;j++)r(x+5,-21+j*3,12,1,j===1?sky:L)
  }
 }else{
  // Thick insulated door, inspection window and temperature controller.
  box(-26,-54,33,44,steel);box(-24,-52,29,40,D)
  box(-21,-49,23,30,run?'#863956':'#264872')
  for(let j=0;j<4;j++){
   r(-19,-45+j*7,19,3,light);r(-17,-46+j*7,15,2,run?Y:W)
   if(run)r(-19+Math.floor(phase*5+j*3)%16,-45+j*7,3,2,W)
  }
  box(3,-40,3,13,W);box(10,-52,13,15,glass)
  label(temp,16,-47,light,6,12);label('°C',16,-41,W,5)
  dot(16,-31,P);vent(12,-22,9)
 }
}

export function item(kind,t=0,alt=0){
 const f=kind==='plant';shadow(f?9:14);
 switch(kind){
 case 'desk':case 'counter':case 'table':
 for(let x of [-14,10]){box(x,-12,4,12,D);r(x,-10,1,8,L)}
 slab(-16,-18,32,13,kind==='table'?'#d48869':'#f4b682','#a36563',4);r(-15,-7,30,1,'#ffde99');
 if(kind==='desk'){monitor(-2,-12,alt);slab(-11,-10,16,3,'#dedaf7',D,1);for(let j=0;j<5;j++)r(-10+j*3,-9,2,1,L);box(8,-10,3,3,W);box(10,-17,4,5,[Y,P,T,U][alt]);r(10,-17,4,1,A);r(14,-16,2,3,D)}
 else{r(-11,-15,11,6,W);r(-10,-14,8,1,L);r(-10,-12,5,1,L);box(6,-16,5,6,alt?T:P);r(6,-16,5,2,W)}break;
 case 'divider':slab(-16,-13,32,6,'#afa0d2','#7876ac',8);r(-15,-6,30,1,L);r(-11,-7,5,4,Y);break;
 case 'chair':
 for(let d of [-8,0,8]){r(d-1,-4,4,4,K);r(d,-3,2,1,L)}r(-9,-5,19,2,K);r(-2,-9,5,6,D);slab(-9,-14,18,6,'#8981c6','#504677',3);
 for(let d of [-11,9])box(d,-15,2,6,D);
 box(-8,-22,16,12,'#403a6e');box(-7,-23,14,11,'#7771b8');r(-6,-22,12,2,'#aba5ec');r(-4,-19,8,4,'#575390');r(-2,-18,4,1,'#b4aff5');break;
 case 'plant':plant(0,-1);break;
 case 'tree':plant(0,-2,1.95);break;
 case 'bin':box(-7,-13,14,12,'#667898');r(-5,-11,2,9,L);r(2,-10,2,8,D);slab(-8,-15,16,4,'#a2bbd0',D,1);r(-5,-14,10,2,K);break;
 case 'box':slab(-11,-17,22,6,'#ffcc86','#c07a53',11);r(-2,-17,5,12,'#ffe5ab');r(-10,-14,20,1,A);r(-9,-7,5,4,W);r(7,-8,2,6,A);break;
 case 'water':
 box(-9,-24,18,23,'#e0deee');box(-6,-36,12,12,'#62bbef');r(-5,-35,3,9,'#cffdff');r(-6,-28,12,2,B);r(-8,-21,16,11,D);r(-5,-20,4,4,P);r(2,-20,4,4,T);r(-4,-16,2,2,W);r(3,-16,2,2,W);r(-7,-11,14,2,L);r(4,-7,3,5,L);break;
 case 'printer':
 box(-11,-18,22,16,L);box(-8,-26,16,10,W);for(let i=0;i<3;i++)r(-6,-25+i*3,10,1,L);
 slab(-12,-18,24,6,'#f0ebff','#8884b8',3);r(-10,-11,20,7,'#434272');r(6,-16,3,2,T);r(-7,-8,14,6,W);r(-5,-6,8,1,L);break;
 case 'cone':slab(-10,-5,20,3,'#ff9a53',A,2);for(let j=0;j<15;j++){let w=rx(j*.4)+2;r(-w,-20+j,w*2,1,K);r(1-w,-20+j,w*2-2,1,j>5&&j<10?W:'#ff6f4c')}break;
 case 'wafer':
 slab(-10,-19,20,5,'#ffd985','#f19e47',14);box(-6,-23,12,3,'#fff0b1');r(-8,-14,16,12,'#8a5147');
 for(let j=0;j<5;j++)r(-7,-13+j*2,14,1,j%2?'#e6c3ff':'#92fbf3');r(-9,-6,6,5,W);break;
 case 'pc':slab(-10,-8,20,6,'#eee4d5','#a88aa0',2);slab(-10,-23,20,14,'#fbebc9','#bcaccc',2);box(-7,-21,14,10,'#285062');r(-5,-18,2,3,T);r(3,-18,2,3,T);r(-2,-14,4,1,T);r(-7,-5,12,2,L);break;
 case 'coffee':
 slab(-9,-24,18,19,'#76516b',D,4);r(-7,-22,14,4,K);r(-5,-21,6,2,T);r(4,-21,2,2,P);r(-6,-16,12,11,K);r(-2,-16,4,4,'#dac0ba');r(-4,-10,8,6,W);r(-3,-10,6,1,A);r(4,-9,2,3,W);
 for(let j=0;j<3;j++)r(j*3-4,-25-(j*5+t*6)%12,2,3,'#fff9eeaa');break;
 case 'catbed':oval(0,-4,14,7,K);oval(0,-5,13,6,'#e2858d');oval(0,-6,10,4,'#ffd8b0');r(-5,-8,6,4,W);break;
 case 'locker':case 'shelf':case 'book':
 slab(-14,-38,28,6,'#e3b399','#a17176',31);
 for(let j=0;j<3;j++){let h=-31+j*10;r(-12,h,24,8,D);if(kind==='locker'){r(-12,h,24,8,'#ada9cc');r(-5,h+1,10,2,W);r(-3,h+4,6,2,K)}else for(let i=0;i<6;i++){let a=(i+j)%3;r(-11+i*4,h+a,3,8-a,[P,U,Y,W,T,'#719bee'][(i+j)%6]);r(-11+i*4,h+4,3,1,'#ffffff90')}}
 if(kind==='book')dot(5,-25,Y);break;
 case 'sofa':slab(-16,-21,32,11,'#fc917e','#a55066',9);slab(-15,-11,30,7,'#ffb17d','#b35869',4);r(-14,-19,28,2,'#ffd09c');box(-10,-18,11,8,alt?P:Y);break;
 case 'door':box(-16,-47,32,47,D);box(-13,-43,26,41,'#262844');for(let j of [-12,1]){r(j,-42,11,40,'#6e74a4');r(j,-40,10,4,'#9899cf');r(j+2,-32,6,11,'#403c70');r(j+3,-31,4,9,'#68beda')}
 r(-16,-2,32,3,T);r(-7,-47,14,3,T);for(let j=0;j<3;j++){r(-5+j*2,4+j,2,2,T);r(4-j*2,4+j,2,2,T)}break;
 case 'board':slab(-29,-39,58,29,W,D);for(let j=0;j<6;j++)r(-25+j*5,-19-j*2,4,6+j*2,[T,U,P][j%3]);for(let j=0;j<3;j++)r(10,-32+j*5,15-j*2,2,B);break;
 case 'arcade':
 box(-13,-41,26,40,D);box(-14,-43,28,7,P);r(-10,-41,20,2,W);box(-10,-34,20,16,'#203454');for(let j=0;j<8;j++)r(-8+j*2,-27+Math.sin(t*4+j)*4,2,2,T);slab(-13,-15,26,6,'#8377ab',D,2);r(-8,-18,2,7,K);box(-9,-19,4,4,P);r(4,-14,5,3,Y);r(-7,-6,15,2,K);break;
 case 'flag':box(-2,-32,3,32,W);r(0,-32,15,11,P);for(let j=0;j<4;j++)r(2+j*3,-32+3*(j%2),3,3,W);break;
 case 'chest':slab(-13,-21,26,18,'#bc5e4b',A,3);r(-12,-13,24,3,Y);for(let x of [-11,9])r(x,-20,3,18,Y);box(-3,-14,6,6,Y);dot(0,-11,K);dot(7,-25+Math.sin(t*5),Y);break
 }}
const coats=['#8564f2','#f46e6d','#5dbad0','#f6aa44','#8dc96b','#543b6e','#364969','#62c7bb','#6b7d99','#fc83a1','#93bdff']
const hairs=['#433353','#a65341','#373a60','#70455c','#394f60','#312e48','#a8a4c7','#6e494f','#344361','#954263','#74523f']
export function human(i,t,walk=0,dir=1,hat=false,mode='',style=i){
 shadow(10);let bob=walk?rx(Math.sin(t*16)*1.2):rx(Math.sin(t*3+i)*.65)
 c.save();c.scale(dir,1);c.translate(0,bob)
 if(i<5||i>=14){character(style,t,walk,mode,hat,box,r,dot);c.restore();return}
 if(i===11){sprite(-9,-13,'..kk....kk......../..kokkkkok.....kk./..koooooook....kok/.koowooowook...kok/.kokoowokook..kok./.koowwpwwooookok../..kwwwwwwwoooook../...koowwoooooook../...kokkkkkkkook.../....kk......kk....',{k:K,o:'#fa9c48',w:W,p:P});c.restore();return}
 if(i===12){c.translate(0,Math.sin(t*4)*3);box(-8,-22,16,16,'#d2dbff');r(-6,-24,12,3,'#d2dbff');r(-8,-7,5,5,'#d2dbff');r(3,-7,5,5,'#d2dbff');r(-3,-17,2,5,D);r(3,-17,2,5,D);r(-2,-10,4,1,D);c.restore();return}
 if(i===13){r(-3,-11,2,10,'#c94e6f');r(3,-11,2,10,'#c94e6f');box(-6,-16,13,7,P);box(3,-23,3,9,P);box(1,-28,8,7,P);r(6,-26,2,2,K);r(9,-24,5,3,Y);r(12,-22,3,3,K);r(-3,-14,6,3,'#ffd1a1');c.restore();return}
 for(let d of [-1,1]){let k=walk?rx(d*Math.sin(t*12)*2):0;box(d*4-2,-7+k,4,6,K);r(d*4-2,-4+k,4,2,L)}
 box(-6,-15,13,10,coats[i]);r(-6,-8,13,3,'#3c2d6e55');r(0,-14,3,6,W);r(1,-12,2,4,i===0?Y:P);
 for(let d of [-1,1]){let h=mode==='wave'&&d>0?-21:-13+(walk?rx(d*Math.sin(t*12)*2):0);box(d*8-1,h,3,6,coats[i]);r(d*8-1,h+4,3,3,'#ffb782')}
 let hair=hairs[i];box(-9,-28,18,13,hair);box(-7,-29,14,15,hair);r(-8,-25,17,9,'#ffbf91');r(-6,-23,15,8,'#ffdaab');r(-5,-15,12,1,'#d78c7d');
 r(-8,-28,17,5,hair);r(-6,-31,12,5,hair);r(-9,-26,3,8,hair);r(-6,-29,8,2,'#ffffff30');r(1,-25,3,3,hair);r(-4,-25,3,4,hair);
 for(let x of [-3,5]){r(x,-21,2,Math.sin(t*1.65+i)>.993?1:4,K);r(x-2,-17,3,1,'#ef897f')}
 if(i===2||i===5||i===6){for(let x of [-5,3])box(x,-22,5,4,'#354561');r(0,-21,4,1,K);r(-4,-22,3,1,T)}
 if(i===0){box(-11,-23,4,7,'#a98bff');r(-10,-22,2,5,T);r(-10,-28,2,6,U);r(-7,-31,13,2,U);r(-8,-16,6,1,K)}
 if(i===7||i===8){box(-10,-31,19,6,coats[i]);r(-5,-27,17,3,K);r(-1,-30,4,3,Y)}
 if(i===7){r(-15,-25,2,22,A);box(-18,-6,9,5,Y)}
 if(i===1||i===3||i===9){box(-12,-26,5,8,hair);r(-10,-28,4,3,Y)}
 if(hat){box(-7,-35,15,5,Y);for(let j of [-7,-1,5])r(j,-38,3,5,Y);dot(0,-33,P)}
 c.restore()
}
export function buildRoom(level,ctx){
 pen(ctx);let night=[4,5,7,8,9].includes(level.i),garden=level.i===6;
 const base=garden?'#7cc684':night?'#686998':'#e8b287';
 r(0,0,800,480,base)
 for(let j=0;j<30;j++)for(let i=-1;i<17;i++){let x=i*52+26*(j%2),y=j*16;r(x,y,51,15,(i+j*3)%5===0?'#ffffff12':'#49255a09');r(x,y,52,1,'#34224924');r(x,y+1,1,15,'#34224922');r(x+2,y+1,49,1,'#fff9eb2b');r(x+5+(j*7+i*3)%21,y+9,13,1,'#55245010')}
 for(let a of level.floor){let x=a.x*32-5,y=a.y*32-2,w=a.w*32+10,h=a.h*32+4;
 r(x-2,y+2,w+4,h,'#402e4d54');r(x,y,w,h,['#9083b3','#5d9caf','#c67473','#735390'][a.col]);r(x+2,y+2,w-4,h-4,'#33215138');
 for(let j=0;j<h-12;j+=8)for(let i=0;i<w-12;i+=8)r(x+6+i,y+6+j,4,4,'#ffffff09');
 for(let j of [4,h-6])r(x+5,y+j,w-10,2,'#ffffff50');for(let i of [4,w-6])r(x+i,y+4,2,h-8,'#ffffff50');
 }
 r(-12,-107,824,107,'#504269');r(0,-102,800,98,'#936a86');
 for(let j=0;j<8;j++){
 let x=j*100;box(x+4,-95,92,81,K);let g=c.createLinearGradient(0,-94,0,-22);
 g.addColorStop(0,night?'#43368f':'#816dce');g.addColorStop(.55,night?'#846aca':'#fc9c9d');g.addColorStop(1,night?'#ff96a7':'#ffdc8c');r(x+7,-92,86,70,g)
 if(j===4)oval(x+25,-65,13,13,'#fff8bb');
 for(let k=0;k<6;k++){let u=x+8+k*14,y=-31-(j*39+k*47)%26;r(u,y,13,-19-y,'#775c98');r(u+5,y-4,5,5,'#775c98');for(let h=2;h<9;h+=4)for(let l=y+3;l<-23;l+=5)r(u+h,l,2,2,(l*k+j)%3===0?Y:'#ac89ba')}
 r(x+48,-94,5,73,K);r(x+5,-77,88,3,D);r(x+6,-25,88,6,D);slab(x+2,-18,96,4,'#c996a1',D)
 for(let y=0;y<95;y++)r(x+7-y*.48,y,83,1,'rgba(255,221,155,'+(night?.04:.2)*(1-y/95)+')')
 }

 if(level.i===5){
  for(const a of level.objs.filter(o=>o.kind==='tester'&&!o.console)){
   const x=a.x*32+16,y=a.y*32+25
   const tint=[U,sky,heat][a.family]
   r(x-42,y-44,166,62,'#23204352')
   r(x-42,y+12,166,2,'#d0c4fa77')
   for(let i=0;i<5;i++)r(x-40+i*7,y+12,4,2,tint)
   r(x+29,y-5,60,3,K);r(x+30,y-5,58,1,tint)
  }
 }
 if(level.i===0){
 const badge='#ffffff34';
 for(const j of [0,1]){
  const y=j?320:154;
  for(let i=0;i<9;i++)r(368+i*8,y,4,2,badge)
 }
 c.save();c.textAlign='center';c.fillStyle='#ffffff47';c.font='bold 16px monospace';c.fillText('P P 0 0',400,314);c.restore()
 }
 for(let j=0;j<8;j++){
  let x=j*100+20;for(let i=0;i<90;i++){r(x-i*.46,i,27,1,'rgba(255,237,172,'+(night?.02:.12)*(1-i/90)+')')}
 }
 r(0,0,800,6,'#42316033');for(let x of [-14,800]){r(x,-108,14,603,K);r(x+3,-105,9,588,'#776188');r(x+4,-101,3,579,L)}
 r(-14,480,828,16,K);r(-12,480,824,5,'#b897b3')
}

export function stage(cv,style,t,pose,crown){
 pen(cv.getContext('2d'));c.save()
 const x=cv.width/2
 r(0,0,cv.width,76,'#7c72ac')
 for(let i=-3;i<=3;i++){
  let s=x+i*32-15
  box(s,4,28,32,D);r(s+2,5,24,28,'#83c7ea');r(s+2,17,24,16,'#ffc9b0')
  r(s+2,12,24,6,'#b3d9f1');r(s+6,10,8,2,W);r(s+8,9,4,1,W)
  for(let j=0;j<4;j++){let y=22+Math.round(Math.sin(i*3+j*8)*5);r(s+2+j*6,y,6,33-y,'#928bcb');r(s+4+j*6,y+2,2,2,'#ffdfa1')}
  r(s+13,5,2,29,D);r(s,34,28,2,'#c1adf2')
 }
 r(0,41,cv.width,4,D);r(0,45,cv.width,34,'#dea186')
 for(let i=0;i<5;i++){r(0,45+i*7,cv.width,1,'#a76570');r(0,46+i*7,cv.width,1,'#ffc99a');for(let j=0;j<5;j++)r(j*34+i%2*17,45+7*i,1,7,'#bf7d74')}
 r(0,0,cv.width,77,'#34286833')
 plant(x-33,53,.98);slab(x+24,38,34,7,'#fec182','#b2645d',5);r(x+26,50,4,7,D);monitor(x+36,40)
 oval(x,60,25,7,D);oval(x,59,25,7,'#534879');oval(x,59,23,6,T);oval(x,59,21,5,'#8476c9')
 for(let i=0;i<4;i++)dot(x+(i%2?1:-1)*(16+i),23+i*6+Math.sin(i+t*3)*2,i%2?Y:W)
 c.translate(x,59);human(0,t,pose===1,1,crown,pose===2?'wave':'',style);c.restore()
}
