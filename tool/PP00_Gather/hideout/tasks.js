import {r,human} from './art.js?v=55'
const aqua='#6cffe0',white='#fff7e0',ink='#292343',gold='#ffd572'
export const prayers=['拜託這批良率創新高！','保佑驗證一次 PASS！','願今晚不用重跑測試。','祈求每顆 Die 都綠燈！','保佑今天準時下班！']
export function options(k,z){
 const work=z===2?'記錄會議':z===3?'簽核報告':z===5?'分析良率':z===4?'玩復古遊戲':'坐下辦公'
 return ({
  chair:[[work,'type'],['坐下休息','nap']],desk:[[work,'type'],['整理報告','read']],pc:[[work,'type'],['執行測試','scan']],
  sofa:[['躺下休息','nap']],table:z===1?[['享用點心','drink']]:[['整理會議紀錄','read']],
  board:[['上台簡報','present']],printer:[['列印報告','print']],divider:[['貼便利貼','read']],
  water:[['裝水喝','drink']],coffee:[['喝咖啡','drink']],counter:[['準備點心','drink']],tea:[['泡茶','drink']],fridge:[['拿冰飲','drink']],
  plant:[['澆水','water']],tree:[['照顧樹木','water']],lotus:[['照顧蓮花','water']],fountain:[['投幣許願','coin']],
  locker:[['整理物品','read']],shelf:[['翻閱資料','read']],catbed:[['放貓零食','feed']],wafer:[['檢查晶圓','scan']],
  bin:[['投紙球','toss']],box:[[z===8?'搜尋通道線索':'開箱清點','open']],cone:[['檢查路線','scan']],
  chime:[[z===9?'鑑定寶石':'敲響水晶','bell']],bell:[['敲鐘','bell']],lantern:[['點燈','light']],incense:[['上香','light']],
  mat:[['跪拜祈福','pray']],buddha:[['禮佛','pray']],altar:[['禮佛','pray']],dryer:[['烘手','dry']]
 })[k]||[]
}
export function anchor(o,objs){
 if(['desk','pc','table'].includes(o.kind))
  return objs.find(a=>a.kind==='chair'&&a.x===o.x&&a.y===o.y+1)||o
 if(o.kind==='divider')return objs.find(a=>a.kind==='chair'&&a.x===o.x&&a.y===o.y+2)||o
 return o
}
export function showTask(c,a,s,seconds,style){
 const k=s.key,u=seconds%1,b=Math.sin(seconds*10),bob=Math.sin(seconds*4)
 const kneel=k==='pray',sleep=k==='nap',sit=['chair','mat','sofa'].includes(s.kind)
 const dx=(s.tx-s.x)*32,dy=(s.ty-s.y)*32
 c.save()
 c.translate(0,sit?-6:0)
 if(kneel){c.scale(1,.82);c.rotate(.55*(1+bob))}
 if(sleep)c.rotate((s.kind==='sofa'?1.16:.24)+.05*bob)
 human(a.id,seconds,false,a.dir,false,k==='present'?'wave':'',style)
 if(sit&&!sleep)for(const x of [-7,2]){r(x,-7,6,7,ink);r(x,0,7,2,white)}
 c.restore()
 const hand='#ffcea1'
 if(sleep){
  c.fillStyle=white;c.font='bold 10px monospace'
  for(let j=0;j<3;j++)c.fillText('Z',9+j*4,-30-(seconds*9+j*8)%24)
 }else if(kneel){
  for(let i=0;i<9;i++){const x=Math.sin(i*13)*18,y=-8-(seconds*16+i*9)%43;r(x,y,5,1,gold);r(x+2,y-2,1,5,gold)}
  r(6,-19+bob*3,6,7,hand)
 }else if(k==='type'){
  r(-11,-11,22,6,ink)
  for(let i=-9;i<10;i+=3)r(i,-10,2,3,white)
  for(const d of [-1,1])r(d*6-3,-14+d*b*2,6,5,hand)
  const y=dy<0?dy-22:-43
  r(dx-10,y,21,9,ink);for(let j=0;j<3;j++)r(dx-8,y+1+j*3,3+(u*12+j*5)%14,1,aqua)
 }else if(k==='read'||k==='print'||k==='open'){
  const x=k==='print'?dx:0,y=k==='print'?dy-14-u*25:-24+bob
  r(x-9,y,18,15,white)
  for(let j=0;j<4;j++)r(x-7,y+2+j*3,5+(j*3+u*10)%10,1,ink)
  if(k==='open'){r(dx-15,dy-18,12,4,gold);r(dx+4,dy-18,12,4,gold)}
 }else if(k==='drink'){
  const y=-16-7*bob;r(5,y,9,10,white);r(6,y,7,2,'#a25a36');r(12,y+3,4,4,gold)
  for(let i=0;i<3;i++)r(7+i*2,y-3-(u*13+i*4)%13,2,3,white)
 }else if(k==='scan'){
  r(dx-15,dy-35+u*32,30,2,aqua)
  for(let i=0;i<6;i++)r(i*4-12,-47,3,3,i<6*u?aqua:ink)
 }else if(k==='present'){
  for(let i=0;i<5;i++){const h=5+((i*6+seconds*5)%16);r(dx-22+9*i,dy-12-h,6,h,i%2?aqua:gold)}
  r(dx-22+u*40,dy-30+bob*5,3,3,'#ef3958')
 }else if(['toss','feed','coin'].includes(k)){
  r(dx*u,dy*u-17*(1-u)-28*Math.sin(u*Math.PI),5,5,k==='toss'?white:gold)
 }else if(k==='water'||k==='dry'){
  for(let i=0;i<10;i++){const v=(u+i*.1)%1;r(dx*v+Math.sin(i)*7,dy*v-15-18*Math.sin(v*Math.PI),2,4,k==='water'?'#52befb':white)}
 }else{
  for(let i=0;i<16;i++){const angle=i*Math.PI/8;r(dx+Math.cos(angle)*u*34,dy-20+Math.sin(angle)*u*22,3,3,k==='bell'?aqua:gold)}
 }
}
