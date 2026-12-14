import {ROOM,places} from './restroom.js?v=58'
export const names=[]
export const kinds={plant:'龜背芋',chair:'辦公椅',bin:'垃圾桶',box:'紙箱',water:'飲水機',printer:'印表機',wafer:'晶圓盒',cone:'交通錐',pc:'復古電腦',coffee:'咖啡機',catbed:'貓窩',locker:'文件櫃'}
export const areas=['PP00 辦公室','茶水間','會議室','主管辦公室','休閒遊戲室','地下實驗室','頂樓花園','禮佛廳','秘密通道','隱藏寶物房','廁所與洗手間']
export const hints=['點桌椅辦公或休息，按「調查」找出偽裝','來一杯特調，跑得更快','點白板簡報、坐下開會或整理會議紀錄','書架後有秘密通道','找街機挑戰反應速度','點機台或控制台，操作測試機、晶圓裝載機和高溫爐','尋找躲在花園裡的橘貓','點「拜」字蓮花墊或靠近按 E，跪拜祈福','跟著發光腳印走','打開寶箱，戴上皇冠']
hints.push('靠近設備按「調查」，或直接點馬桶、小便斗、洗手台。')
export const rooms=areas.map((name,i)=>{
 const objs=[],floor=[],gates=[]
 const put=(kind,x,y,extra={})=>objs.push({kind,x,y,...extra})
 const rug=(x,y,w,h,col=0)=>floor.push({x,y,w,h,col})
 const gate=(x,y,d)=>{put('door',x,y,{d});gates.push({x,y,d})}
 const desks=(x,y,n=3)=>{for(let j=0;j<n;j++){put('desk',x+j,y,{alt:(x+y+j)%4});put('chair',x+j,y+1)}}
 const pots=(...a)=>a.forEach(([x,y])=>put('plant',x,y))
 if(i)gate(12,0,0)
 if(!i){
 gate(12,0,-1);gate(1,6,1);gate(23,6,2);gate(21,0,3);gate(3,0,4)
 rug(9,4,7,7,1);rug(2,2,6,4);rug(17,2,6,4);rug(2,9,6,4);rug(17,9,6,4)
 for(const x of [3,18])for(const y of [3,10]){desks(x,y,4);for(let j=0;j<4;j++)put('divider',x+j,y-1)}
 gate(17,0,ROOM)
 for(let x of [1,5,6,18,23])put('shelf',x,0)
 pots([0,0],[4,0],[9,1],[15,1],[20,0],[24,0],[2,3],[7,3],[17,3],[22,3],[10,5],[15,9],[7,10],[22,10],[2,10],[17,10],[0,14],[24,14])
 for(const [k,x,y] of [['water',9,3],['printer',15,3],['wafer',16,3],['bin',7,5],['box',8,5],['bin',17,5],['pc',11,11],['chair',11,12],['printer',1,11],['coffee',23,9],['locker',8,1],['box',16,11],['water',8,11],['catbed',14,11],['cone',1,8],['box',23,12],['sofa',12,11],['sofa',13,11]])put(k,x,y)
 }else if(i===1){
 rug(4,4,17,8,2);for(let x=3;x<=9;x++)put(x===4||x===8?'coffee':'counter',x,2)
 for(let x of [5,11,17]){put('table',x,7);put('table',x+1,7);put('chair',x,8);put('chair',x+1,6)}
 put('water',10,2);put('locker',15,2);put('locker',16,2);put('catbed',20,9);gate(22,1,4)
 }else if(i===2||i===3){
 rug(5,3,15,9,i===2?1:2);put('board',12,2)
 if(i===2){for(let x=8;x<17;x++){put('table',x,7);if(x%2===0){put('chair',x,8);put('chair',x,6)}}gate(22,1,8)}
 else{desks(10,6,4);for(let x=15;x<=21;x++)put(x===18?'book':'shelf',x,2);put('sofa',8,10);put('sofa',9,10);put('coffee',6,5)}
 }else if(i===4){
 rug(4,4,17,7,3);for(let x of [5,7,10,14,17,19])put('arcade',x,3);for(let x=8;x<=16;x++)put('sofa',x,10);put('pc',12,6)
 }else if(i===5){
 rug(3,2,19,10,0)
 const models=['T5830ES','EFEM-A','Burn-In','T5385ES','EFEM-B','HTOL']
 models.forEach((model,unit)=>{
  const family=unit%3,x=5+family*6,y=unit<3?4:10
  for(const offset of [0,3]){
   put('tester',x+offset,y,{family,unit,model,console:offset!==0})
   if(y===4)put('wafer',x+offset,5)
  }
 })
 gate(22,1,9)
 }else if(i===6){
 for(let x of [4,8,16,20])for(let y of [3,6,9,12]){put('tree',x,y);put('plant',x+1,y)}
 for(let x=10;x<=14;x++)put('sofa',x,11);put('catbed',17,7)
 }else if(i===7){
 rug(6,2,13,11,2);rug(1,5,4,7,3)
 put('buddha',12,4)
 for(let x=10;x<=14;x++)if(x!==12)put('altar',x,4)
 for(const x of [8,16]){put('lantern',x,4);put('lotus',x,6)}
 for(const x of [9,11,13,15])for(const y of [8,11])put('mat',x,y)
 for(const x of [2,22])for(const y of [3,7,11])put('lantern',x,y)
 for(const y of [6,9]){put('sofa',3,y);put('sofa',4,y)}
 put('bell',20,6);put('incense',12,6);put('lotus',20,10)
 }else if(i===8){
 for(let x=2;x<23;x++)if(x!==8&&x!==17){put('box',x,4);put('box',x,10)}
 gate(22,7,9);put('cone',4,7)
 }else if(i===ROOM){
  objs.push(...places)
  for(let x=2;x<=21;x++)for(let y=2;y<=5;y++){
   if(!places.some(o=>o.x===x&&o.y===y))put('partition',x,y)
  }
 }else{rug(6,3,13,9,2);for(let x of [7,9,15,17]){put('wafer',x,6);put('box',x,9)}put('chest',12,6)}
 const stations=[
  {shelf:[[0,4],[24,4]],locker:[[0,10],[24,10]],printer:[[8,13]],plant:[[16,13]],water:[[16,6]]},
  {fridge:[[13,2],[18,2]],counter:[[14,2],[17,2],[19,2]],sofa:[[3,11],[4,11],[5,11],[18,11],[19,11],[20,11]],tea:[[4,10],[19,10]],plant:[[2,6],[22,6]],bin:[[20,2]]},
  {board:[[5,2],[19,2]],pc:[[9,4],[15,4]],printer:[[3,11]],water:[[21,6]],shelf:[[2,2],[3,2],[4,12],[5,12]],sofa:[[18,11],[19,11],[20,11]],table:[[19,10]],plant:[[7,2],[17,2]],chair:[[7,7],[17,7]]},
  {shelf:[[3,2],[4,2],[5,2],[6,2]],locker:[[3,5],[3,6],[21,5],[21,6]],printer:[[16,6]],plant:[[7,6],[15,6],[20,12]],sofa:[[16,10],[17,10],[18,10]],tea:[[17,9],[9,9]],board:[[5,11]]},
  {arcade:[[3,6],[3,8],[21,6],[21,8]],pc:[[7,6],[17,6]],chair:[[7,7],[12,7],[17,7]],fridge:[[3,11]],coffee:[[4,11]],catbed:[[20,11]],chime:[[10,6],[14,6]]},
  {locker:[[2,2],[2,3],[2,4],[22,3],[22,4]],desk:[[4,13],[5,13],[18,13],[19,13]],chair:[[4,14],[5,14],[18,14],[19,14]],wafer:[[5,11],[11,11],[17,11]],printer:[[9,13],[15,13]]},
  {lotus:[[11,4],[13,4],[11,6],[13,6]],fountain:[[12,5]],lantern:[[2,4],[22,4],[2,11],[22,11]],tea:[[12,10]],catbed:[[6,8]],tree:[[11,1],[13,1]]},
  {tree:[[5,3],[19,3],[5,12],[19,12]],shelf:[[21,2],[22,2]],lotus:[[7,12],[17,12]]},
  {lantern:[[3,3],[8,3],[17,3],[21,3],[3,12],[8,12],[17,12],[21,12]],shelf:[[1,6],[1,7],[1,8]],chime:[[8,7],[17,7]],locker:[[23,5],[23,9]]},
  {lantern:[[6,4],[18,4],[6,10],[18,10]],chime:[[8,4],[16,4],[8,11],[16,11]],shelf:[[3,3],[4,3],[20,3],[21,3],[3,12],[4,12],[20,12]],lotus:[[10,6],[14,6]],locker:[[2,6],[2,7],[22,6],[22,7]],pc:[[12,10]],chair:[[12,11]]},
  {plant:[[1,8],[23,8],[1,12],[23,12]],dryer:[[3,10],[11,10]],locker:[[3,13],[4,13],[5,13],[19,13],[20,13],[21,13]],bin:[[10,13],[14,13]]}
 ]
 for(const [kind,points] of Object.entries(stations[i]))for(const [x,y] of points)put(kind,x,y)
 if(i&&i!==ROOM&&i!==7){pots([1,1],[23,13],[1,13],[10,0],[14,0]);put('bin',2,9);put('box',21,11);if(![4,6,8].includes(i))put('plant',21,4)}
 return {name,i,objs,floor,gates}
})
