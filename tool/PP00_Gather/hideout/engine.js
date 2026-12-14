import {night,tracks,walkers} from './outbreak.js?v=61'
import {custom,decor,zombie} from './scenes.js?v=61'
import {anchor,options,prayers,showTask} from './tasks.js?v=61'
import {drawKick,ROOM,places,fixture,placeAt,roomFloor,accident} from './restroom.js?v=58'
import {schedule,climate,ambience,apparitions,haunt} from './life.js?v=61'
import {patrol,gateFor,counterChance} from './patrol.js?v=51'
import {market} from './market.js?v=53'
import {rpc,interactNPC,deliver,leave,receive,cast,connected,online} from './link.js?v=52'
import {styles,clothes} from './characters.js'
import {stage} from './art.js?v=55'
import {areas,rooms,names,kinds,hints} from './world.js?v=61'
import {pen,human,item,machine,buildRoom,r,shadow} from './art.js?v=55'
import {content,icon} from './ui.js'
import {setupChat} from './talk.js?v=52'
const $=id=>document.getElementById(id)
const chosen=$('entry')?.dataset?.look
$('office').innerHTML=content
let screen=$('scene'),ctx=screen.getContext('2d'),bg=document.createElement('canvas'),under=bg.getContext('2d')
bg.width=832;bg.height=608
const M='#7dfad3',V='#c9baff',Y='#ffdb7b',K='#292443',W='#fff8ed',T=32
let player=0
let world,rev=-1,offset=0,busy=false,cloud=false,pending=false,zone=0,room=rooms[0],width,height,dpr,scale=2,zoom=1,overview=false,ox=0,oy=0,t=0,prev=0,drawn=0,helpTill=12,audio,fx=[],burst=null,aim=null,follow=null,selected=null,peace=false,seat=false,pause=false,maskStep=0,wallTime=0,unlock=false,crown=false,boost=0,mult=0,keys=new Set(),actors=[],peaceUntil=0,carry=null,shake=0,freeze=false,slideX=0,slideY=0
const npc=['處長','VP','美鳳阿姨','警衛','新人','工程師','橘貓','幽靈','鳥人指揮官']
const all=Array(5).concat(npc),me={id:player,x:12,y:7,dir:1},cam={x:12,y:7}
const now=()=>Date.now()+offset,mask=()=>world?.m[player],dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),coord=(x,y)=>({x,y}),round=p=>coord(Math.round(p.x),Math.round(p.y)),inside=(x,y)=>x>=0&&x<25&&y>=0&&y<15
const time=ms=>{let s=Math.floor(Math.max(ms,0)/1000);return (s>=3600?Math.floor(s/3600)+' 小時 ':'')+(s>=60?Math.floor(s/60)%60+' 分 ':'')+s%60+' 秒'}
const cap=(n,a,b)=>Math.min(b,Math.max(a,n)),pick=a=>a[Math.floor(Math.random()*a.length)]
const misses=()=>world?.miss[player].filter(m=>m>now())||[]
const active=()=>world?[...world.props,mask()].filter(m=>m&&m.room===zone):[]
const blocks=()=>[...room.objs,...active()]
function objAt(x,y){return room.objs.find(o=>o.x===x&&o.y===y)||active().find(m=>m.x===x&&m.y===y)}
function open(x,y){return inside(x,y)&&!objAt(x,y)}
function modal(title,txt=''){
 $('modal').classList.remove('styling');keys.clear();$('title').textContent=title;$('body').replaceChildren();$('shade').hidden=false;$('modal').scrollTop=0
 if(txt)para(txt);return $('body')
}
function close(){ if(location.hash==='#style')history.replaceState(null,'',location.pathname+location.search);$('shade').hidden=true;screen.focus({preventScroll:true})}
function node(tag,cls='',txt='',parent=$('body')){const a=document.createElement(tag);a.className=cls;a.textContent=txt;parent.append(a);return a}
const para=s=>node('p','',s)
function btn(p,title,fn,cl=''){let a=node('button',cl,title,p);a.onclick=fn;return a}
function tell(s){const a=node('div','',s,$('toasts'));if($('toasts').childElementCount>3)$('toasts').firstChild.remove();setTimeout(()=>a.remove(),3400)}
function hint(s,n=5){$('helpLine').textContent=s;helpTill=t+n}
function sound(hz=640,dur=.1,delay=0){
 if(!audio)return;const o=audio.createOscillator(),g=audio.createGain(),n=audio.currentTime+delay;o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(.16,n);g.gain.exponentialRampToValueAtTime(.0001,n+dur);o.connect(g).connect(audio.destination);o.start(n);o.stop(n+dur)
}
function chime(){[523,659,784,1046].forEach((v,i)=>sound(v,.22,i*.085))}
function say(a,s,seconds=4){a.text=s;a.end=Date.now()+seconds*1000}
const chat=setupChat({$,node,btn,names,tell,say,sound,me,profile:i=>profile(i),here:i=>i===player?me:actors.find(a=>a.id===i),hidden:i=>world?.m[i],touch:()=>{keys.clear()},help:()=>showHelp()})
function puff(a,count=20,f=Y){for(let i=0;i<count;i++)fx.push({x:a.x,y:a.y,dx:(Math.random()-.5)*95,dy:-Math.random()*80-15,at:t,col:pick([W,M,f,V]),life:.4+Math.random()*.55})}
const look=id=>world?.looks?.[id]??0
function iconCanvas(cv,k,who=0){
 const c=cv.getContext('2d');pen(c);c.setTransform(1,0,0,1,20,36);c.clearRect(-20,-36,40,40);
 if(k==='person'){human(who,0,0,1,who===player&&crown,'',look(who));return}
 if(k==='scan'){for(let j=0;j<10;j++)r(3+j,-13+j,5,5,K);for(let j=0;j<8;j++)r(4+j,-12+j,3,3,Y);for(let [rad,col] of [[12,K],[10,W],[8,'#4b86ac'],[6,'#81dffc']]){c.fillStyle=col;c.beginPath();c.arc(-3,-20,rad,0,7);c.fill()}r(-8,-24,4,3,W);return}
 if(k==='push'){for(let x of [-12,-6,0,6]){r(x,-27,7,18,K);r(x+1,-26,5,13,'#ffb673');r(x+1,-25,5,5,W)}r(-12,-17,24,12,K);r(-10,-15,20,8,'#ff866e');r(-14,-19,9,9,K);r(-12,-17,9,5,'#ffcc8a');r(11,-32,3,5,Y);return}
 if(k==='social'){r(-15,-28,30,21,K);r(-12,-30,24,25,K);r(-12,-26,24,17,'#ff91b1');r(-9,-28,18,21,'#ff91b1');r(-7,-10,5,7,'#ff91b1');for(let x of [-8,-2,4])r(x,-20,4,4,K);return}
 if(k==='mask'){c.drawImage(ghost,-18,-36,36,36);return}
 item(k)
}
const cells=new Map()
function cached(k,alt){
 const key=k+':'+(alt||0)
 if(!cells.has(key)){
 const cv=document.createElement('canvas');cv.width=80;cv.height=80;const d=cv.getContext('2d');d.translate(40,67);pen(d);item(k,0,alt);pen(ctx);cells.set(key,cv)
 }
 ctx.drawImage(cells.get(key),-40,-67)
}
const ghost=new Image();ghost.src=new URL('./favicon.svg',import.meta.url).href;ghost.onload=()=>iconCanvas($('act0').firstChild,'mask')
;['mask','scan','push','chair','social'].forEach((k,i)=>{if(i)iconCanvas($('act'+i).firstChild,k)})
function update(){
 $('nick').textContent=names[player];$('xp').textContent=(world?.xp[player]||0)+' XP · 造型'
 $('zone').textContent=areas[zone];iconCanvas($('avatar'),'person',player);
 $('act0').children[1].textContent=mask()?'解除偽裝':'偽裝';$('act0').classList.toggle('masked',!!mask());$('act3').children[1].textContent=seat?'下椅子':'騎椅子'
 hud()
}
const board=market({modal,para,btn,now})
let liveEvent=null,mood=0,chest=false,affinity={},story,stats
const score=id=>affinity[id]?.score||0
const activity=node('button','','',$('hud'))
activity.id='activity'
activity.onclick=showActivity
function tripFor(id,ms){
 const trip=patrol(id,ms)
 const event=schedule(ms).event
 if(event?.id===id)return {...trip,room:0,leg:-id,left:999999,from:-1}
 if(id===12&&!night(ms))return {...trip,room:-2}
 return trip
}
function refreshLife(){
 const stamp=now(),slot=schedule(stamp)
 const current=slot.event
 if(liveEvent!==current){
  liveEvent=current;nextPatrol=0
  if(current&&world)hint(current.title+' · '+current.help,5)
 }
 const state=climate(board.data,stamp)
 mood=zone===0?state.mood:0
 chest=zone===0&&state.chest&&!localStorage.getItem('pp.gold.'+player+'.'+board.data.date)
 activity.textContent=(current?.title||'辦公室動態')+' · '+Math.ceil(slot.left/1000)+' 秒'+(chest?' · 黃金寶箱':'')
}
function showActivity(){
 modal('辦公室動態',liveEvent?liveEvent.title+' · '+liveEvent.help:'每五分鐘隨機發生一次事件，持續 100 秒。')
 if(zone!==0)btn($('body'),'前往 PP00 辦公室',()=>travel(0))
 para('台股 '+(mood>0?'大漲，辦公室灑彩帶！':mood<0?'大跌，處長更容易反擊。':'漲跌超過 2% 時會改變辦公室氣氛。'))
 if(chest)btn($('body'),'打開收盤新高寶箱',openGold,'primary')
 btn($('body'),'我的躲藏紀錄',report)
}
function openGold(){
 if(!chest)return
 localStorage.setItem('pp.gold.'+player+'.'+board.data.date,'1')
 localStorage.setItem('pp.crown.'+player,'y');crown=true;boost=t+90;chest=false
 close();update();puff(me,60,Y);chime();tell('收盤新高！獲得黃金皇冠與 90 秒加速。')
}
function report(){
 modal('我的躲藏紀錄','每次同步統計兩格內經過的不同玩家，以及附近調查失敗的次數。')
 function summary(m,data){
  node('b','',areas[m.room]+' · '+kinds[m.kind]+' · '+time((m.found||now())-m.at))
  para((data.visitors||0)+' 位同事經過，附近誤查 '+(data.misses||0)+' 次。')
 }
 if(mask()){summary(mask(),stats||{});para('有 '+(stats?.witnesses||0)+' 位 NPC 看過你。')}
 if(story){
  para('上次被識破');summary(story,story)
  para((names[story.by]||'同事')+' 發現了你。'+(story.tip?'對方在前十分鐘內問過'+all[story.tip]+'。':''))
 }
 if(!story&&!mask())para('目前沒有紀錄。試著偽裝成物品再離線吧！')
}
async function bond(a,action){
 try{
  const result=await interactNPC('bond',a.id,action)
  affinity[a.id]={score:result.score}
  tell(all[a.id]+' 好感度 '+(result.score>0?'+':'')+result.score)
 }catch(e){tell(e.message)}
}
async function ask(a){
 try{
  const clue=await interactNPC('tip',a.id)
  const line=clue.room==null?'我沒看到可疑的東西。':areas[clue.room]+'的'+(clue.kind?kinds[clue.kind]:'東西')+'好像有點奇怪！'
  say(a,line,5);chat.log(all[a.id]+'：'+line);tell(line)
 }catch(e){tell(e.message)}
}
names[-1]='殭屍'
const routes61=rooms.map(tracks)
let undead=[],lastScan=0,nextBite=0,strikeAt=-1000,striker=-1
const nearbyDead=new Set()
let serverPatrol=false
const visibleMe=()=>me.task?.until>now()?me.task:me
async function checkMasks(){
 const m=mask()
 if(!serverPatrol&&m&&undead.some(z=>dist(z,m)<=1.2)){
  // Compatibility with v58 RPC. Only release this session's own disguise.
  if(await request('unhide',{startedAt:m.at})){
   close();puff(me,24,V);shake=5;tell('殭屍靠近，偽裝被識破了！')
  }
 }else request()
}
function outbreak(ms){
 undead=schedule(ms).event?.id===12?walkers(routes61[zone],ms,zone):[]
 if(!undead.length){nearbyDead.clear();return}
 if(ms-lastScan>850&&!pending&&!busy&&active().some(p=>undead.some(z=>dist(z,p)<=1.2))){
  lastScan=ms;checkMasks()
 }
 if(peace||mask()||occupied()||busy||fainted()||me.physics||burst||document.hidden||!$('shade').hidden)return
 for(const z of undead){
  const d=dist(z,visibleMe())
  if(d>1.8)nearbyDead.delete(z.j)
  if(d>1.15||nearbyDead.has(z.j))continue
  nearbyDead.add(z.j)
  if(ms<nextBite||Math.random()>=.4)continue
  striker=z.j;strikeAt=ms;nextBite=ms+6000
  stop();seat=false;carry=null;launch(me,z,6);shake=5;update()
  sound(86,.24);tell('殭屍撲過來了！');break
 }
}
let shades=[]
const contact=haunt()
const fainted=()=>me.faintUntil>now()
function blackout(){
 const ms=now()
 outbreak(ms)
 shades=apparitions(ms,zone)
 if(!shades.length||peace||mask()||occupied()||me.physics||busy||burst||document.hidden||!$('shade').hidden)return
 const original=zone===0&&actors.find(a=>a.id===12&&a!==carry)
 const result=contact(ms,[original,...shades],visibleMe(),Math.random,zone)
 if(!result)return
 shake=8;puff(me,22,V);sound(122)
 if(result===1){say(me,'嚇死我了！',1.2);return}
 stop();keys.clear();seat=false;carry=null;me.mode='';me.walk=false;me.text=''
 me.faintUntil=ms+result
 update();tell('被幽靈嚇昏了！3 秒後醒來')
}
function lifeTick(a,dt){
 const special=a.id===liveEvent?.id&&zone===0
 if(a.interacting>t)return false
 const friend=score(a.id)>=2
 let target,speed=2
 if(special&&a.id===7){
  target=active().sort((x,y)=>dist(a,x)-dist(a,y))[0]||room.objs.find(o=>o.kind==='plant')
  if(target&&dist(a,target)<1.9){say(a,'這裡得仔細檢查。',1);a.walk=false;return true}
 }else if(!mask()&&a.id===11&&friend&&dist(a,me)<9){
  target=me
  if(dist(a,me)<1.7){a.walk=false;return true}
 }else if(!mask()&&!peace&&!me.physics&&!(a.rest>t)&&(
  special&&(a.id===13||a.id===12||a.id===5&&!seat&&me.task?.kind!=='chair'&&!['sleep','box'].includes(me.mode))||
  a.id===8&&score(8)<=-3&&dist(a,me)<6)){
  target=me;speed=a.id===13?3.1:2.45
  if(dist(a,me)<(a.id===12 ? .85 : 1.6)){
   a.rest=t+10;a.path=[];a.walk=false
   if(a.id===5){say(a,'來開會！',2);stop();travel(2);tell('被處長叫去開會了！')}
   else if(a.id===12)say(a,'嚇！',2)
   else{say(a,a.id===8?'我還記得你！':'全體列隊！',2);stop();launch(me,a,5);shake=4}
   return true
  }
 }
 if(!target)return false
 if(!(a.nextRoute>t)){a.path=route(a,target,target!==me)||[];a.nextRoute=t+.4}
 a.walk=walk(a,dt,speed);return true
}

let wc={left:Infinity,slot:0,until:0},stalls={},occupants={},lastUrgent=false
const resting=()=>wc.since>0&&wc.slot>=1&&wc.slot<=6
const occupied=()=>resting()||wc.until>now()
async function exitWC(){
 if(!resting()||busy)return
 if(await request('wc_exit',{since:wc.since})){sound(570);tell('沖水完成！')}
}
const wcActive=()=>!document.hidden&&!document.body.classList.contains('pure')&&!mask()
const wcButton=node('button','','',$('hud'))
wcButton.id='wcBtn';wcButton.hidden=true;wcButton.onclick=()=>resting()?exitWC():visit()
function updateWC(){
 const urgent=wc.left<=60000&&!mask()&&!occupied()
 wcButton.hidden=!urgent&&!resting()
 if(resting())wcButton.textContent='沖水並離開'+(wc.slot<=4?'隔間':'小便斗')
 if(urgent){
  wcButton.textContent='快去廁所！ '+Math.ceil(wc.left/1000)+' 秒 ›'
  if(!lastUrgent){tell('肚子咕嚕咕嚕…按「快去廁所」自動帶路！');sound(240);sound(160,.2,.18)}
 }
 lastUrgent=urgent
}
function freezeWC(){
 stop();keys.clear();carry=null;seat=false;me.physics=null;me.mode='';me.text='';me.z=0;me.walk=false
 if(!$('shade').hidden)close()
}
function visit(chosen){
 if(occupied()||busy)return
 if(mask())return tell('請先解除偽裝。')
 const free=o=>!(stalls[o.slot]>now())
 const target=chosen?places.find(o=>o.slot===chosen):places.filter(o=>o.slot<=6&&free(o)).sort((a,b)=>dist(a,me)-dist(b,me))[0]
 const owner=target&&chosen&&target.slot<=4&&!free(target)&&occupants[target.slot]
 if(!target||!free(target)&&!owner)return tell('使用中，請稍候或選另一個位置。')
 close()
 if(zone!==ROOM)enter(ROOM)
 seat=false;carry=null
 function use(){
  if(zone!==ROOM||dist(me,target)>1.73||occupied())return
  if(owner){stop();return request('kick',{stall:target.slot,owner})}
  if(!free(target))return chosen?tell('使用中！'):visit()
  stop();request('wc',{stall:target.slot,hold:true})
 }
 if(dist(me,target)<=1.73)use();else go(target,use,true)
}
function investigateFixture(){
 const sorted=[...places].sort((a,b)=>dist(a,me)-dist(b,me))
 const nearest=sorted.find(o=>!(stalls[o.slot]>now())&&dist(o,me)<=1.73)||sorted[0]
 visit(nearest.slot)
}
function hud(){
 updateWC()
 if(world)refreshLife()
 board.update(!!world&&zone===0)
 const m=mask(),ms=misses()
 $('charge').textContent=5-ms.length
 $('status').textContent=(busy?'儲存中…':!cloud?'連線中斷':m?kinds[m.kind]+' · '+time(now()-m.at):connected()?'多人連線 · '+people.filter(p=>p.online).length+' 人在線':'定期更新 · 可聊天')+(peace?' · 和平':'')+(ms.length===5?' · '+time(ms[0]-now()):'')
}
let people=[],lead,refresh=false
const bubbles=new Map()
function syncActors(){
 const visible=people.filter(p=>p.online&&p.pose?.room===zone)
 lead=Math.min(...visible.map(p=>p.id))
 actors=actors.filter(a=>a.id<14||visible.some(p=>p.id===a.id))
 for(const p of visible){
  if(p.id===player)continue
  let a=actors.find(a=>a.id===p.id)
  if(!a){a=actor(p.id,p.pose);actors.push(a)}
  a.fallUntil=p.fallUntil||0
  if(a.fallUntil>now()||!a.last||t-a.last>1)Object.assign(a,p.pose)
 }
 if(follow&&!actors.includes(follow))follow=null
}
function ingest(d){
 serverPatrol=d.patrol61===true
 const prior=mask(),first=!world
 const oldUntil=wc.until,oldSince=wc.since
 stalls=d.stalls||{};occupants=d.occupants||{}
 if(d.wc)wc=d.wc
 if(resting()?oldSince!==wc.since:wc.until>now()&&oldUntil!==wc.until){
  freezeWC()
  if(wc.slot<0){shake=6;sound(130,.35);tell('來不及了！')}
  else sound(430,.1)
  if(wc.slot<0)cast('refresh')
 }
 affinity=d.affinity||{};story=d.story;stats=d.stats
 player=me.id=d.self
 const next={m:[],xp:[],miss:[],looks:[],events:d.events}
 next.xp[player]=d.xp;next.miss[player]=d.fees
 if(d.mine)next.m[player]={...d.mine,id:player}
 next.props=d.props.map(p=>({...p,id:p.key}))
 for(const p of d.people){
  if(!first&&p.id!==player&&p.online!==!!people.find(v=>v.id===p.id)?.online)chat.log(p.name+(p.online?' 上線了':' 離線了'))
  names[p.id]=all[p.id]=p.name;next.looks[p.id]=p.look
  if(p.id===player)peace=p.peace
 }
 people=d.people;world=next;rev=d.rev
 if(first)return
 syncActors()
 effectsFrom(d)
 if(mask()){
  if(mask().room!==zone)enter(mask().room,mask())
  else Object.assign(me,coord(mask().x,mask().y))
 }else if(prior){
  stop();Object.assign(me,{x:prior.x,y:prior.y,dir:prior.dir,physics:null,walk:0,mode:'',z:0,text:''})
  const e=world.events.find(e=>e.id===player&&e.at===prior.at)
  if(e){if(e.by===-1)close();localStorage.setItem('seen'+player,String(e.found));reveal(e)}
  if(document.querySelector('.releaseActions'))close()
 }
 update()
}
let leaving=false,latestSync=0
window.leaveGather=()=>{leaving=true;chat.fold();return leave()}
async function request(op,params={}){
 if(leaving||op&&occupied()&&op!=='wc_exit')return false
 if(busy||pending&&!op){if(op)tell('儲存中');else refresh=true;return false}
 if(op)busy=true;else pending=true
 hud()
 try{
  const nearby=document.hidden?[]:actors.filter(v=>v.id<14&&v!==carry).map(v=>({id:v.id,x:+v.x.toFixed(2),y:+v.y.toFixed(2)}))
  const d=await rpc({op,rev,wcActive:wcActive(),task:me.task||null,nearby,room:zone,px:me.x,py:me.y,dir:me.dir,...params},AbortSignal.timeout(10000))
  if(d.t<latestSync||d.rev<rev||(!op&&busy))return false
  latestSync=d.t;offset=d.t-Date.now();cloud=true;ingest(d);await deliver(d)
  if(op)cast('refresh')
  return true
 }catch(err){
  if(!op)cloud=false
  if(op||!world)tell(err.message)
  if(err.message.includes('登入已失效')){modal('登入已失效','請重新登入後繼續。');btn($('body'),'登入',()=>location.reload(),'primary')}
  if(op)refresh=true
  return false
 }finally{
  if(op)busy=false;else pending=false
  hud()
  if(refresh&&!pending&&!busy){refresh=false;setTimeout(()=>request(),80)}
 }
}
receive(p=>{
 if(!world)return
 if(p.kind==='murmur'){
  const prop=world.props.find(o=>o.key===p.prop&&o.room===zone)
  if(prop){const bubble={...prop};say(bubble,p.s,20);bubbles.set(p.prop,bubble);setTimeout(()=>{if(bubbles.get(p.prop)===bubble)bubbles.delete(p.prop)},20000)}
  return
 }
 if(p.kind==='refresh'){request();return}
 const a=actors.find(v=>v.id===p.from)
 if(p.kind==='chat'){
  if(p.mode===2){if(a)say(a,p.s,20)}
  else chat.add(p.mode,p.from,p.s,player)
  return
 }
 if(p.zone!==zone||!a||a.fallUntil>now()||occupied())return
 if(fainted())return
 if(p.kind==='push'&&p.to===player&&!peace&&!mask()&&dist(a,me)<3)launch(me,a)
 if(p.kind==='gesture'&&p.to===player&&dist(a,me)<3&&['揮手','送禮'].includes(p.action)){
  tell(names[p.from]+' · '+p.action);puff(me);say(a,p.action)
 }
 if(p.kind==='npcPush'&&!peace&&!people.find(v=>v.id===p.from)?.peace){
  const target=actors.find(v=>v.id===p.npc&&v.id<14)
  if(target&&dist(a,target)<3&&!target.physics&&!target.counter&&target!==carry){
   launch(target,a)
   if(p.retaliate)startCounter(target,a.id)
  }
  return
 }
 if(p.kind!=='pose')return
 function apply(v,b){
  if(!v||!b||!Number.isFinite(b.x)||!Number.isFinite(b.y)||!inside(b.x,b.y))return
  Object.assign(v,{x:b.x,y:b.y,dir:b.dir===-1?-1:1,walk:!!b.walk,last:t})
 }
 apply(a,p);a.task=p.task||null
 a.faintUntil=Number.isFinite(p.faintUntil)?Math.min(now()+3000,p.faintUntil):0
 if(p.from===lead&&Array.isArray(p.npcs))for(const b of p.npcs.slice(0,9))if(b?.id<14){
  const v=actors.find(o=>o.id===b.id);if(v?.physics||v?.counter||v===carry)continue;apply(v,b)
  if(v&&typeof b.line==='string'&&b.line)say(v,b.line.slice(0,60),.6)
 }
})
const pose=a=>({id:a.id,x:a.x,y:a.y,dir:a.dir,walk:!!a.walk})
setInterval(()=>{
 if(!connected()||document.hidden||!world||mask()||busy||occupied())return
 const npcs=lead===player?actors.filter(a=>a.id<14).map(a=>({...pose(a),line:a.end>Date.now()?a.text:''})):undefined
 cast('pose',{...pose(me),zone,npcs,task:me.task||null,faintUntil:me.faintUntil||0})
},200)
function actor(id,p){return {id,...p,dir:1,wait:t+Math.random()*4,path:[],speed:id===11?2.3:1.1+Math.random()*.65,home:p}}
// Keep idle NPCs outside the display. Players can still cross the entire rug.
function inFrontOfTV(x,y){return zone===0&&x>=10&&x<=14&&y>=2&&y<=5}
function space([x,y],avoidTV=false){
 for(let d=0;d<25;d++)for(let k=-d;k<=d;k++)for(let j of [d,-d])for(let p of [[x+k,y+j],[x+j,y+k]])if(open(...p)&&(!avoidTV||!inFrontOfTV(...p)))return coord(...p)
 return coord(12,7)
}
let nextPatrol=0
function syncPatrol(fresh=false){
 const ms=now()
 if(!fresh&&ms<nextPatrol)return
 nextPatrol=ms+250
 for(let id=5;id<=13;id++){
  const trip=tripFor(id,ms)
  let a=actors.find(v=>v.id===id)
  if(a&&(trip.room!==zone||trip.leg!==a.leg)){
   if(a===carry)carry=null
   if(follow===a||aim===a)stop()
   actors.splice(actors.indexOf(a),1)
   a=null
  }
  if(trip.room!==zone)continue
  if(!a){
   const gate=gateFor(room,trip.from)
   const arriving=!fresh||trip.left>80000
   const start=arriving?[gate.x,gate.y]:[3+(id*7+trip.leg)%19,2+(id*5+trip.leg)%11]
   a=actor(id,space(start,true));a.leg=trip.leg
   actors.push(a)
   if(arriving){a.path=route(a,space([12,7]),true,true)||[];a.wait=t+1}
  }
  if(trip.left<=15000&&!a.departure){
   a.departure=gateFor(room,trip.next)
   a.path=[];say(a,'我要去'+areas[trip.next]+'！',2.5)
   if(a===carry)carry=null
  }
 }
}
function enter(idx,p){
 undead=[];nearbyDead.clear();me.task=null;shades=[];zone=idx;room=rooms[idx];seat=false;mult=0;carry=null;follow=null;aim=null;burst=null;fx=[];selected=null;slideX=slideY=0
 const spawn=p||space(idx===0||idx===5||idx===ROOM?[12,7]:idx===7?[12,12]:[12,3]);Object.assign(me,{x:spawn.x,y:spawn.y,path:[],dir:p?.dir||1,physics:null,after:null,mode:'',text:''});cam.x=me.x;cam.y=me.y
 under.setTransform(1,0,0,1,16,110);under.clearRect(-16,-110,832,608);buildRoom(room,under);if(zone===ROOM)roomFloor(under)
 actors=[];syncActors()
 syncPatrol(true)
 update();hint(hints[idx],4);if(zone===ROOM&&world)request()
}
function travel(i){if(occupied()||fainted())return;if(mask())return tell('請先解除偽裝。');if(busy)return;close();enter(i);chat.log('來到'+areas[i]);sound(490)}
function mapDialog(){
 modal('辦公室地圖','點選區域快速移動，也可以直接走到場景中的門。')
 let g=node('div','grid locations')
 areas.forEach((a,i)=>{let b=btn(g,(i===zone?'● ':'')+a,()=>travel(i),i===zone?'on':'');if(i===9&&!unlock){b.disabled=true;b.textContent='？ 寶物房'}})
 const stamp=now()
 for(let i=0;i<areas.length;i++){
  const dark=schedule(stamp).event?.id===12
  const visitors=npc.filter((_,j)=>(!dark||j!==7)&&tripFor(j+5,stamp).room===i)
  if(dark)visitors.push('幽靈 ×3','殭屍 ×2')
  if(visitors.length&&(i!==9||unlock))node('small','',visitors.join('、'),g.children[i])
 }
 para('小提示：主管辦公室有一本會發光的書，通道盡頭有扇門。')
 btn($('body'),overview?'回到角色旁':'查看整層全景',()=>{overview=!overview;close()})
}
function wardrobe(){
 const root=modal('角色造型')
 $('modal').classList.add('styling')
 const start=world.looks?.[player]??player
 let pick=start%10,wear=Math.floor(start/10),pose=1
 const view=node('div','lookLayout','',root),preview=node('div','portrait','',view)
 const cv=node('canvas','px','',preview);cv.width=110;cv.height=74
 const label=node('div','caption','',preview)
 const poses=node('div','variants','',preview)
 const opt=node('div','choices','',view)
 const info=node('div','between','',opt)
 node('b','',names[player],info)
 btn(info,'玩家紀錄',choosePlayer,'slim')
 const grid=node('div','avatars','',opt)
 const tiles=styles.map((name,i)=>{
   const button=btn(grid,'',()=>{pick=i;refresh()})
   const thumb=node('canvas','px','',button);thumb.width=thumb.height=40
   node('span','',name,button)
   return button
 })
 const outfits=node('div','variants','',opt)
 const outfitsBtns=clothes.map((v,i)=>btn(outfits,v,()=>{wear=i;refresh()}))
 const actions=['站立','走路','揮手'].map((v,i)=>btn(poses,v,()=>{pose=i;refresh()}))
 const warn=node('div','wardrobeNote','',root)
 const foot=node('div','lookFoot','',root)
 const cancel=btn(foot,'取消',close)
 const apply=btn(foot,'套用造型',async()=>{
  if(busy)return
  const code=pick+10*wear
  if(code===world.looks?.[player])return close()
  apply.textContent='儲存中…'
  const locks=[...$('modal').querySelectorAll('button')]
  locks.forEach(b=>b.disabled=true)
  const ok=await request('style',{look:code})
  locks.forEach(b=>b.disabled=false)
  if(!root.contains(cv))return
  if(!ok){apply.textContent='重新套用';warn.textContent='尚未確認儲存，請稍後再試。';return}
  close();chime()
  if(!mask())puff(me)
  hint(mask()?'已儲存造型，恢復人形後就會顯示。':'已換上「'+styles[pick]+'」 · '+clothes[wear])
 },'primary')
 function refresh(){
   const mark=(el,yes)=>el.setAttribute('aria-pressed',String(yes))
   tiles.forEach((el,i)=>{
    mark(el,pick===i)
    const d=el.firstChild.getContext('2d');pen(d);d.setTransform(1,0,0,1,20,36);d.clearRect(-20,-36,40,40)
    human(0,0,0,1,false,'',i+10*wear)
   })
   outfitsBtns.forEach((el,i)=>mark(el,wear===i))
   actions.forEach((el,i)=>mark(el,pose===i))
   label.textContent=styles[pick]+'  ·  '+clothes[wear]
   warn.textContent=mask()?'目前偽裝成'+kinds[mask().kind]+'，恢復人形後就會顯示新造型。':'只更換 '+names[player]+' 的外觀，保留目前的遊戲進度。'
   pen(ctx)
 }
 refresh()
 const render=()=>{
  if($('shade').hidden||!cv.isConnected)return
  stage(cv,pick+10*wear,t,pose,crown);pen(ctx);requestAnimationFrame(render)
 }
 render()
}

function choosePlayer(){
 modal('玩家紀錄')
 let caught=world.events.filter(e=>e.by===player).length, best=Math.max(0,...world.events.filter(e=>e.id===player).map(e=>e.found-e.at))
 let title=best>=604800000?'離職都沒人發現':best>=259200000?'公司固定資產':best>=86400000?'辦公室家具':best>=28800000?'薪水小偷':caught>=10?'抓耙仔':best?'摸魚新手':caught?'辦公室偵探':'新進同事'
 node('strong','',title+'  ·  '+world.xp[player]+' XP')
 para('最近 50 次紀錄中，你抓到 '+caught+' 人，最久躲藏 '+time(best)+'。')
 const links=node('div','row');btn(links,'角色造型',wardrobe,'primary');btn(links,'查看識破紀錄',records)
}
function eventCard(e,inbox=false){
 modal(inbox?'你被抓到了！':'識破成功！')
 node('div','large',names[e.by]+' 找到 '+names[e.id])
 para(areas[e.room]+' · '+kinds[e.kind]+' · 躲藏 '+time(e.found-e.at))
 para(e.by===-1?'殭屍靠近時識破偽裝，本次不計分。':names[e.by]+' ＋150 XP　'+names[e.id]+' ＋'+e.bonus+' XP')
 let row=node('div','row')
 if(e.id===player)btn(row,'查看躲藏紀錄',report)
 btn(row,'重播動畫',()=>{close();burst={...e,atTime:performance.now(),replay:true};chime()})
 btn(row,'繼續探索',close,'primary')
}
function records(){
 modal('識破紀錄','偵探每次成功可得 150 XP，躲藏者依時間獲得 30～530 XP。')
 btn($('body'),'我的躲藏紀錄',report)
 if(!world.events.length)para('還沒有人被識破。先從辦公區中間的地毯找起。')
 world.events.forEach(e=>{let row=node('div','logrow');node('div','',names[e.by]+' 識破 '+names[e.id]+' · '+kinds[e.kind],row);node('small','',new Date(e.found).toLocaleString('zh-TW')+' · '+time(e.found-e.at)+'　',row);btn(row,'重播',()=>eventCard(e),'slim')})
}
function showHelp(){
 modal('辦公室躲貓貓')
 para('點家具使用，走動即可結束。禮佛廳點蓮花墊跪拜。幽靈只在晚間 6 點至早上 6 點或停電時出沒。停電時每層有 3 隻幽靈和 2 隻殭屍。殭屍靠近會識破偽裝，平常現身時也可能被撲倒。')
 para('點地板或用 WASD、方向鍵移動。點物品就會自動靠近使用。第一次來，可以留意中央地毯右半部會晃動的盆栽。')
 para('遊玩 4～9 分鐘後會想上廁所。請在 60 秒內點提醒，或從地圖前往「廁所與洗手間」。靠近馬桶、小便斗或洗手台按「調查」。')
 para('按「偽裝」選物品，讓同事來找你。關閉網頁也會保存。偽裝者可用方向鍵或點相鄰空格偷偷移動。點下方「解除偽裝」或按 Q，再選「確認解除」即可原地現身。本次躲藏不計分。')
 para('猜錯扣 1 次，每 10 分鐘補回 1 次，上限 5 次。藏得越久，越容易冒汗、打瞌睡或打噴嚏。')
 para('地圖會列出 NPC 所在樓層。推 NPC 可能被反推，看到「換我了！」就快閃開。和平模式可避免打鬧。')
 if(zone===0)btn($('body'),'查看中央電視行情',board.show)
 para('點人物互動。騎椅子可滑行碰撞，開啟和平模式可避免被推。點地圖探索其他樓層。按 Enter 聊天，M 碎念。')
 para('點左上角更換造型。連線中斷時會定期更新場景，公開與私人訊息仍可收發，碎念需即時連線。')
 const row=node('div','row');btn(row,'玩家紀錄',choosePlayer);btn(row,'登出',async()=>{
 const client=new GatherProfileClient(GATHER_CONFIG.supabaseUrl+'/functions/v1/gather-season2',{storage:sessionStorage})
 try{await window.leaveGather();await client.send('logout');client.clear();location.reload()}catch{leaving=false;para('登出失敗，請重試。')}
 })
}
function confirmUnhide(){
 const m=mask()
 if(!m||busy)return
 const owner=player
 modal('解除偽裝？')
 const summary=node('div','maskSummary')
 const preview=node('canvas','px','',summary);preview.width=preview.height=40
 iconCanvas(preview,m.kind);pen(ctx)
 const details=node('div','','',summary)
 node('strong','',kinds[m.kind]+' · '+areas[m.room],details)
 node('div','muted','已躲藏 '+time(now()-m.at),details)
 para('解除後會在原地恢復人形。本次躲藏不會獲得 XP，也不會列入識破紀錄。已累積的 XP 會保留。')
 const msg=node('div','releaseMsg')
 msg.setAttribute('role','status')
 const row=node('div','releaseActions')
 const keep=btn(row,'繼續躲藏',close)
 const accept=btn(row,'確認解除',async()=>{
  if(busy)return
  if(owner!==player||mask()?.at!==m.at){close();tell('偽裝狀態已更新。');return}
  keep.disabled=accept.disabled=true
  accept.textContent='解除中…'
  const ok=await request('unhide',{startedAt:m.at})
  if(!ok){
   if(!mask()||mask().at!==m.at){if(accept.isConnected)close();return}
   keep.disabled=accept.disabled=false;accept.textContent='重新確認'
   msg.textContent=cloud?'場景有更新，請重新確認。':'尚未確認解除，請檢查連線後重試。'
   return
  }
  if(accept.isConnected)close()
  if(owner===player&&!mask()){puff(me,32,M);sound(520,.15);hint('已解除偽裝，現在可以自由移動。')}
 },'primary')

}

function hide(){
 if(!world||busy)return
 if(mask())return confirmUnhide()
 let p=round(me);if(!open(p.x,p.y)||room.gates.some(g=>dist(g,p)<1.5))return tell('請先離開門口或家具，走到空地。')
 stop();modal('偽裝成什麼？','離線也會維持偽裝，直到你主動解除、被玩家或停電時的殭屍識破。')
 let grid=node('div','grid')
 Object.entries(kinds).forEach(([k,n])=>{let b=btn(grid,'',async()=>{
 if(busy)return
 if(await request('hide',{...p,kind:k,dir:me.dir})){
 seat=false;carry=null;me.mode='';me.text='';puff(me,32,V);chime()
 modal('偽裝已存檔','你已變成'+n+'。離線後仍會留在這裡。想恢復人形，點「解除偽裝」或按 Q。')
 let row=node('div','row');
 btn(row,'繼續躲藏',close);btn(row,'解除偽裝',confirmUnhide)
 }
 });let cv=node('canvas','px','',b);cv.width=cv.height=40;iconCanvas(cv,k);node('span','',n,b)})
}
function reveal(e){
 burst={...e,atTime:performance.now()};puff(e,52,'#ff80bc');chime();shake=5
 const a=actors.find(a=>a.id===e.id);if(a){Object.assign(a,coord(e.x,e.y));a.wait=t+3;a.path=[]};helpTill=0
 chat.log(names[e.by]+' 識破了 '+names[e.id]+'！藏了 '+time(e.found-e.at))
}
async function inspect(o){
 if(mask())return tell('請先解除偽裝，再調查物品。')
 if(!o||busy||burst)return
 if(dist(me,o)>2.1){go(o,()=>inspect(o),true);return}
 if(misses().length>=5)return tell('調查次數用完了，'+time(misses()[0]-now())+' 後補一次。')
 const discovered=active().find(m=>m.x===o.x&&m.y===o.y)
 if(o.id!==undefined&&!discovered)return tell('物品移動了，請再試一次。')
 if(await request('look',{x:o.x,y:o.y,px:me.x,py:me.y,suspect:discovered?.key??null})){
 if(discovered)reveal(world.events[0]);else{sound(170,.22);puff(o,6);tell('是真的'+kinds[o.kind]+'！還能調查 '+(5-misses().length)+' 次。')}
 }
}
function nearest(){
 if(zone===7&&!mask()){
  const mat=room.objs.filter(o=>o.kind==='mat'&&dist(o,me)<1.8).sort((a,b)=>dist(a,me)-dist(b,me))[0]
  if(mat)return beginTask(mat,'pray','跪拜祈福')
 }
 if(zone===ROOM&&!mask())return investigateFixture();let list=blocks().filter(o=>kinds[o.kind]&&o.id!==player).sort((a,b)=>dist(a,me)-dist(b,me));if(list.length)inspect(list[0]);else tell('這裡沒有可調查的物品。')}
function stop(){me.task=null;me.path=[];me.after=null;aim=null;follow=null;slideX=slideY=0}
const dirs=[[0,1],[1,0],[-1,0],[0,-1]]
function route(a,b,near=false,avoidTV=false){
 const s=round(a),goal=round(b),q=[s],seen=new Set([s.y*25+s.x]),occupied=new Set(blocks().map(o=>o.y*25+o.x))
 for(let i=0;i<q.length;i++){
 let n=q[i];if(dist(n,goal)<(near?1.5:.2)){
 let path=[];while(n.prev){path.unshift(coord(n.x,n.y));n=n.prev}return path}
 for(let [dx,dy] of dirs){let x=n.x+dx,y=n.y+dy,k=y*25+x;if(!inside(x,y)||seen.has(k)||occupied.has(k)||(avoidTV&&inFrontOfTV(x,y)))continue;seen.add(k);q.push({x,y,prev:n})}
 }return null
}
function go(b,fn=null,near=false){
 stop();if(me.mode!=='bot')me.mode='';let p=route(me,b,near);if(!p)return tell('這裡走不到，請試試旁邊的空地。')
 aim=b;me.path=p;me.after=fn
}
function sneak(x,y){
 if(!mask()||busy||t<maskStep)return
 const m=mask();if(Math.abs(x-m.x)+Math.abs(y-m.y)!==1)return hint('偽裝中，點上下左右相鄰的空格移動。')
 if(!open(x,y)||room.gates.some(g=>dist(g,{x,y})<1.5))return tell('這格被擋住了。')
 maskStep=t+.38;request('move',{x,y})
}
function step(a,dx,dy){
 let moved=false
 for(const [k,d] of [['x',dx],['y',dy]]){
 if(!d)continue;let b=round({...a,[k]:a[k]+d})
 if(open(b.x,b.y)||(Math.round(a.x)===b.x&&Math.round(a.y)===b.y)){a[k]=cap(a[k]+d,0, k==='x'?24:14);moved=true}
 }
 if(Math.abs(dx)>.01)a.dir=dx>0?1:-1;return moved
}
function walk(a,dt,speed){
 let b=a.path?.[0];if(!b)return false
 let d=dist(a,b),s=dt*speed;if(d<=s){a.x=b.x;a.y=b.y;a.path.shift()}else if(!step(a,(b.x-a.x)*s/d,(b.y-a.y)*s/d))a.path=[]
 return true
}
function interact(o){
 if(o.kind==='fixture')return visit(o.slot)
 if(o.kind==='door'){if(o.d===-1)mapDialog();else{if(o.d===9)unlock=true;travel(o.d)}return}
 if(o.kind==='book')return travel(8)
 if(o.kind==='tester'){
  const main=room.objs.find(v=>v.unit===o.unit&&!v.console)
  puff(main,24,[M,V,Y][o.family]);chime()
  say(me,o.model+' · '+['晶圓測試 PASS！','晶圓對位完成！','溫控檢查完成！'][o.family])
  return
 }
 if(o.kind==='chest'){crown=true;localStorage.setItem('pp.crown.'+player,'y');update();puff(me,50);chime();tell('找到隱藏寶物！獲得黃金皇冠。');return}
 if(o.kind==='arcade'){modal('街機挑戰','等按鈕變成綠色再點下去。');let start=0;let b=btn($('body'),'準備…',()=>{if(start>0){let ms=Math.round(performance.now()-start);tell('反應時間 '+ms+' ms！');chime()}else tell('太快了！再試試。');close()});setTimeout(()=>{start=performance.now();b.textContent='現在！';b.className='primary'},800+Math.random()*2000);return}
 const list=options(o.kind,zone)
 if(!list.length)return kinds[o.kind]?inspect(o):tell('請選擇附近的物品。')
 if(list.length===1&&!kinds[o.kind])return beginTask(o,list[0][1],list[0][0])
 modal(kinds[o.kind]||'工作站','使用物品不扣調查次數，移動即可結束。')
 const row=node('div','row')
 for(const [label,key] of list)btn(row,label,()=>{close();beginTask(o,key,label)},'primary')
 if(o.kind==='chair')btn(row,'騎椅子',()=>{close();ride()})
 if(kinds[o.kind])btn(row,'調查',()=>{close();inspect(o)})
}
function beginTask(o,key,label){
 const pos=anchor(o,room.objs)
 if(dist(me,pos)>1.6)return go(pos,()=>beginTask(o,key,label),true)
 if(['chair','mat','sofa'].includes(pos.kind)&&actors.some(a=>a.task?.x===pos.x&&a.task?.y===pos.y&&a.task.until>now()))return tell('這個位置有人了。')
 stop();seat=false;carry=null;me.mode='';me.walk=false
 const seated=['chair','sofa','mat'].includes(pos.kind)
 const target=o.kind==='chair'?room.objs.find(b=>b.x===o.x&&b.y===o.y-1&&['desk','pc','table'].includes(b.kind))||o:o
 const at=now()
 me.task={key,at,until:at+(seated?86400000:5500),kind:pos.kind,x:seated?pos.x:me.x,y:seated?pos.y:me.y,tx:target.x,ty:target.y}
 if(o.kind==='coffee'){boost=t+25;label='咖啡加速 25 秒！'}
 if(key==='pray'){label=pick(prayers);chime()}
 else if(key==='bell'){sound(392,.6);sound(588,.55,.2)}
 else sound(540,.08)
 if(o.kind==='box'&&zone===8)label='往右走，門在通道盡頭！'
 say(me,label,3);hint(label+' · 移動即可結束',3);update();request()
}
function ride(){
 me.task=null
 if(mask())return tell('偽裝期間不能騎椅子。')
 seat=!seat;slideX=slideY=0;stop();me.mode='';update();puff(me,10,M);hint(seat?'點地板衝刺，撞到人可以連鎖擊退！':'已下椅子')
}
function launch(a,src,power=7){
 if(peace||a===me&&fainted()||mask()&&a===me||a===carry)return
 a.task=null
 if(a.id>=14&&a!==me){if(src===me)cast('push',{to:a.id,zone});return}
 let d=dist(a,src)||1;a.physics={x:((a.x-src.x)||.13)/d*power,y:((a.y-src.y)||.4)/d*power,at:t};a.path=[];a.wait=t+1.7;a.mode='';puff(a,14);sound(145,.19)
}
function startCounter(a,target){
 a.counter={target,ready:t+1.15,end:t+3.6,repath:0}
 a.cooldown=t+9
}
function pushActor(a){
 if(!actors.includes(a)||dist(a,me)>2.35||a===carry||a.physics||mask()||peace)return
 if(a.counter)return hint('快閃開！')
 launch(a,me);shake=3;say(a,pick(['哎唷！','我的咖啡！','誰推我？']),2)
 if(a.id>=14)return
 bond(a,'push')
 const retaliate=!a.departure&&!(a.cooldown>t)&&Math.random()<cap(counterChance(a.id)-score(a.id)*.06+(a.id===5&&mood<0 ? .25 : 0),.05,.95)
 if(retaliate)startCounter(a,player)
 cast('npcPush',{npc:a.id,zone,retaliate})
}
function counterTick(a,dt){
 const c=a.counter
 const target=c.target===player?me:actors.find(v=>v.id===c.target)
 if(!target||t>=c.end||a.departure||target===me&&(peace||mask())||dist(a,target)>7){
  a.counter=null;a.path=[];a.walk=false;a.wait=t+1;return
 }
 if(!c.warned){
  say(a,a.id===11?'喵嗚！':'換我了！',1.4);puff(a,9,Y);c.warned=true
 }
 if(t<c.ready)return
 if(dist(a,target)<=1.55&&route(a,target,true)?.length===0){
  a.counter=null;a.wait=t+2;a.path=[];a.walk=false;say(a,'扯平了！',1.5)
  if(target===me&&!me.physics){
   stop();launch(me,a,7);shake=5;tell(all[a.id]+' 推了你一下！')
  }
  return
 }
 if(t>=c.repath){a.path=route(a,target)||[];c.repath=t+.28}
 a.walk=walk(a,dt,4.3)
}
function shove(){
 if(mask()||peace)return tell('偽裝或和平模式中，無法推人。')
 if(carry){let v=carry;carry=null;v.x=me.x+me.dir*.2;v.y=me.y;launch(v,me,8);return}
 let a=actors.filter(v=>!v.physics).sort((a,b)=>dist(a,me)-dist(b,me))[0]
 if(!a||dist(a,me)>2.25)return hint('先靠近人物，或點人物選「推一下」。')
 pushActor(a)
}
const kicks=new Map(),seenFX=new Map()
function effectsFrom(d){
 for(const e of d.kicks||[]){
  const key=e.by
  if((seenFX.get(key)||0)>=e.at)continue
  seenFX.set(key,e.at)
  if(e.slot){
   if(zone!==ROOM)continue
   kicks.set(e.slot,{...e,start:performance.now()})
   sound(100,.12,.18);sound(85,.15,.62)
  }
 }
}
function withActor(a,fn){
 if(mask())return tell('不能在偽裝中走向同事。')
 if(!actors.includes(a))return tell('目前找不到對方。')
 a.wait=t+12;a.interacting=t+5;a.path=[]
 if(dist(a,me)<1.9)fn();else go(a,()=>{if(actors.includes(a)&&dist(a,me)<2.35)fn();else tell('對方已經走開了。')},true)
}
function profile(i){
 if(i===player)return choosePlayer()
 let a=actors.find(v=>v.id===i)
 modal(all[i],i>=14?'辦公室同事':'辦公室 NPC · 自主行動')
 const row=node('div','row')
 function add(s,run){btn(row,s,()=>{close();if(i>=14&&a&&dist(a,me)<3&&['揮手','送禮'].includes(s))cast('gesture',{action:s,to:i,zone});run()})}
 if(i>=14){add('公開聊天',()=>chat.open(0));add('私人對談',()=>chat.open(1,i))}
 if(!a){para('目前不能跟隨或自動走向這位同事。');return}
 if(i<14){
  para('好感度 '+score(i)+' / 5　達到 2 點能問出可疑物品的種類。')
  add('詢問線索',()=>withActor(a,()=>ask(a)))
 }
 add('走向對方',()=>withActor(a,()=>say(me,'嗨！')))
 add('揮手',()=>{me.mode='wave';me.wave=t+2;say(a,'哈囉！');})
 add('送禮',()=>withActor(a,()=>{if(i<14)bond(a,'gift');puff(a,25,'#ff919d');say(a,'謝謝你的珍奶！');chat.log(names[player]+' 送了 '+all[i]+' 珍奶。')}))
 add(follow===a?'取消跟隨':'跟隨',()=>{if(mask())return tell('偽裝期間無法跟隨。');let on=follow!==a;stop();if(on){follow=a;hint('自動跟隨中，點地板停止。')}})
 add('推一下',()=>withActor(a,()=>{if(peace)return tell('和平模式中');pushActor(a)}))
 if(i<14)add('扛起來',()=>withActor(a,()=>{if(a.departure||a.counter)return tell('現在扛不起來！');if(peace)return tell('和平模式中');carry=a;hint('再按「推一下」把人拋出！',7)}))
 if(i===11)add('摸摸橘貓',()=>withActor(a,()=>{bond(a,'pet');say(a,'喵～ ♥');puff(a,22,'#fd7a9c');a.wait=t+3}))
}
function social(){
 modal('附近互動','點同事可揮手、送禮、跟隨或打鬧。')
 btn($('body'),'前往廁所與洗手間',()=>travel(ROOM))
 let g=node('div','row')
 actors.filter(a=>a.id<14).forEach(a=>btn(g,all[a.id],()=>profile(a.id)))
 names.forEach((n,i)=>{if(i!==player&&online(i))btn(g,n,()=>profile(i))})
 let l=node('div','row')
 btn(l,'原地睡覺',()=>{close();if(!mask()){stop();me.mode='sleep';say(me,'Zzz…')}})
 btn(l,'躲進紙箱',()=>{close();if(!mask()){me.mode=me.mode==='box'?'':'box';hint('臨時紙箱，走動就會離開。要離線躲藏請按偽裝。')}})
 btn(l,'坐掃地機',()=>{close();if(!mask()){ride();if(seat)me.mode='bot'}})
 btn(l,peace?'關閉和平模式':'開啟和平模式',async()=>{if(!await request('peace',{value:!peace}))return;carry=null;me.physics=null;close();hud();tell(peace?'和平模式已開啟':'已關閉和平模式')})
 btn(l,'玩家紀錄',choosePlayer);btn(l,'純聊天',()=>{close();chat.pure()})
}
function physics(a,dt){
 const v=a.physics;if(!v)return false
 if(t-v.at>.68){a.physics=null;a.z=0;return false}
 if(!step(a,v.x*dt,v.y*dt)){v.x*=-.55;v.y*=-.55}
 a.z=Math.sin(Math.PI*(t-v.at)/.68)*22
 for(let b of actors)if(b!==a&&!b.physics&&b!==carry&&dist(a,b)<.64&&t-v.at<.42&&Math.hypot(v.x,v.y)>2)launch(b,a,4)
 v.x*=Math.pow(.15,dt);v.y*=Math.pow(.15,dt);return true
}
function npcTick(a,dt){
 if(a.id>=14)return
 if(carry===a){a.x=me.x;a.y=me.y;return}
 if(physics(a,dt))return
 if(a.counter)return counterTick(a,dt)
 if(!a.departure&&lifeTick(a,dt))return
 if(!mask()&&connected()&&lead!==player&&t-a.last<1)return
 if(a.departure){
  if(!a.path.length&&!(a.retry>t)){a.path=route(a,a.departure,true,true)||route(a,a.departure,true)||[];a.retry=t+1}
  a.walk=walk(a,dt,3);return
 }
 if(a.path.length){a.walk=walk(a,dt,a.speed);return}
 a.walk=false;if(t<a.wait)return
 let cat=actors.find(n=>n.id===11),boss=actors.find(n=>n.id===6),target=space([2+Math.floor(Math.random()*21),1+Math.floor(Math.random()*13)],true)
 a.wait=t+5+Math.random()*9
 let line=''
 if(a.id===7&&cat&&!cat.departure&&!cat.counter){target=round(cat);line='橘子，剛拖好的地！';a.speed=2.1;cat.path=route(cat,space([Math.random()<.5?3:22,7]))||[];say(cat,'喵！',2)}
 if(a.id===11){line='喵～';if(zone===6)target=space([16,7])}
 if(a.id===5){line='十分鐘就好，來開個會。';for(let b of actors)if(b.id>=14&&dist(a,b)<5){b.path=route(b,a,true)||[];say(b,'又開會？',2)}}
 if(a.id===6){line='大家辛苦了！';actors.filter(b=>b.id>=14).forEach(b=>{b.path=[];b.wait=t+3;say(b,'報告快好了！',2)})}
 if(a.id===8){line='巡邏中，記得關燈。';target=space([a.x>12?3:21,7]);if(!mask()&&dist(me,a)<3){say(a,'還沒下班？快回家！',3);puff(a,6,Y)}}
 if(a.id===13){line='全體列隊！';for(let b of actors)if(b.id>=14&&dist(a,b)<6)b.path=route(b,a,true)||[]}
 if(a.id===9)line='請問茶水間怎麼走？'
 if(a.id===12){line='這台機器有點冷…';puff(a,15,V);target=space([6,4])}
 if(a.id===10)line='下一批晶圓準備好了。'

 if(mood)line=mood>0?'今天大漲，請客啦！':'嗚嗚，我的股票…'
 if(line&&wallTime<t){wallTime=t+3.8;say(a,line,3);if(a.id>=5)chat.log(all[a.id]+'：'+line)}
 a.path=route(a,target,true,true)||[]
}
function control(dt){
 if(!world||!$('shade').hidden||busy||burst||fainted())return
 let x=+(keys.has('d')||keys.has('arrowright'))-+(keys.has('a')||keys.has('arrowleft')),y=+(keys.has('s')||keys.has('arrowdown'))-+(keys.has('w')||keys.has('arrowup'))
 if(mask()){if(x||y)sneak(mask().x+x,mask().y+(x?0:y));return}
 if(physics(me,dt))return
 let speed=seat?7.5:boost>t?5:3.25
 if(x||y){
 if(me.task||me.path?.length||follow)stop();if(me.mode!=='bot')me.mode=''
 let d=Math.hypot(x,y);slideX+=(x/d*speed-slideX)*Math.min(1,dt*(seat?7:50));slideY+=(y/d*speed-slideY)*Math.min(1,dt*(seat?7:50));me.walk=step(me,slideX*dt,slideY*dt)
 }else if(seat&&Math.hypot(slideX,slideY)>.14){
 slideX*=Math.pow(.02,dt);slideY*=Math.pow(.02,dt);me.walk=step(me,slideX*dt,slideY*dt)
 }else{
 if(follow&&!actors.includes(follow))stop()
 if(follow&&dist(me,follow)>1.5&&t>mult){me.path=route(me,follow,true)||[];mult=t+.32}
 me.walk=walk(me,dt,speed);if(!me.walk){aim=null;const f=me.after;me.after=null;if(f)f()}
 }
 if(seat&&me.walk&&!peace)for(let a of actors)if(a!==carry&&!a.physics&&dist(me,a)<.8)launch(a,me,6)
 if(me.mode==='wave'&&me.wave<t)me.mode=''
}
function size(){
 width=innerWidth;height=innerHeight;dpr=Math.min(2,devicePixelRatio||1);screen.width=width*dpr;screen.height=height*dpr
}
const sx=x=>(x*32+16)*scale+ox,sy=y=>(y*32+25)*scale+oy
function tag(text,x,y,color=W,back='#211e39ed',font=13){
 ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.font='bold '+font+'px system-ui,"PingFang TC",sans-serif';let w=ctx.measureText(text).width+14,h=font+9
 x=Math.round(x-w/2);y=Math.round(y-h/2);ctx.fillStyle=back;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,6);else ctx.rect(x,y,w,h);ctx.fill();ctx.fillStyle=color;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(text,x+7,y+h/2);ctx.restore()
}
function speech(a,h){
 if(!a.text||Date.now()>=a.end)return
 let lines=a.text.match(/.{1,16}/gu)||[]
 let x=cap(sx(a.x),Math.min(115,width/2),Math.max(width-115,width/2)),y=cap(sy(a.y)-h*scale-39,lines.length*22+15,height-60)
 lines.forEach((s,i)=>tag(s,x,y-(lines.length-i-1)*21,K,'#fff8df',13))
}
function draw(){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false
 const g=ctx.createLinearGradient(0,0,0,height);g.addColorStop(0,'#373056');g.addColorStop(1,'#1c1b34');ctx.fillStyle=g;ctx.fillRect(0,0,width,height)
 scale=overview?Math.min((width-16)/832,(height-90)/610):cap(Math.max(width/820,height/595,1.44)*zoom,.58,3.6)
 if(zone===ROOM&&!overview&&width>=800&&height>=560)scale=cap(Math.min((width-16)/832,(height-156)/512)*zoom,.58,3.6)
 let cx=cam.x*32+16,cy=cam.y*32+25
 function track(s,v,a,b,lo,hi){let dst=s/2-v*scale;if((b-a)*scale<s-lo-hi||overview)return (s+lo-hi-(b+a)*scale)/2;return cap(dst,s-hi-b*scale,lo-a*scale)}
 ox=rx(track(width,cx,-16,816,8,8));oy=rx(track(height,cy-(overview||zone===ROOM?0:Math.min(75,105/scale)),-110,498,15,75))
 if(shake>0){ox+=Math.sin(t*98)*shake;shake*=.87}
 ctx.setTransform(scale*dpr,0,0,scale*dpr,ox*dpr,oy*dpr);pen(ctx);ctx.drawImage(bg,-16,-110)
 if(!world)return
 if(aim){let x=aim.x*32+16,y=aim.y*32+24;ctx.strokeStyle=M;ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(x,y,10+Math.sin(t*7),5,0,0,7);ctx.stroke();for(let p of me.path||[])r(p.x*32+15,p.y*32+23,2,2,'#e0ffcb')}
 if(zone===8){for(let i=0;i<12;i++){let tx=12*32+i*26,ty=7*32+(i%2?10:20);r(tx,ty,6,3,Math.floor(t*3)%12===i?W:M);r(tx+7,ty,2,3,M)}}
 
 if(zone===0){for(let j=0;j<45;j++){let x=(23+j*91+Math.sin(t*.75+j)*6)%800,y=(j*53+t*5)%146;r(x,y,1.6,1.6,'rgba(255,245,185,'+(.28+.22*Math.sin(t*3+j))+')')}}
 if(zone===0)board.draw(ctx)
 const depth=a=>a.task?.until>now()&&Number.isFinite(a.task.y)?a.task.y+.1:a.y
 let group=blocks().filter(o=>o.kind!=='partition').concat(actors,mask()?[]:[me]).sort((a,b)=>depth(a)-depth(b))
 for(let a of group){
 if(a.kind!=='fixture'&&(sx(a.x)<-90||sx(a.x)>width+90||sy(a.y)<-30||sy(a.y)>height+160))continue
 ctx.save();ctx.translate(rx(a.x*32+16),rx(a.y*32+25))
 if(a.kind){
 let age=(now()-a.at)/3600000,beat=(performance.now()/1000)%7
 if(age>=1&&beat<.72)ctx.translate(rx(Math.sin(beat*30)*1.6),0)
 if(age>=3&&beat<1.2)tag(age>12?'哈啾！':age>=6?'Zzz':'💧',sx(a.x),sy(a.y)-36*scale,Y)
 if(custom.has(a.kind))decor(ctx,a.kind,t)
 else if(a.kind==='fixture'){
  const mine=resting()&&wc.slot===a.slot
  const id=mine?player:occupants[a.slot],remaining=mine?Infinity:(stalls[a.slot]||0)-now()
  const kick=kicks.get(a.slot),age=kick&&kick.owner===id?(performance.now()-kick.start)/1000:Infinity
  fixture(ctx,a,remaining,id,look(id),age)
  if(id&&remaining>0)tag(all[id]||'使用中',sx(a.x),sy(a.y)-(a.slot<=4?140:70)*scale,M,K,overview?10:12)
 }
 else if(a.kind==='tester'){
  machine(a,now()/1000)
  if(!a.console)tag(a.model,sx(a.x),sy(a.y)-([67,71,77][a.family]+5)*scale,[V,'#92e8ff','#ffcc88'][a.family],K,overview?10:12)
 }
 else if(['coffee','arcade','chest'].includes(a.kind))item(a.kind,t,a.alt);else cached(a.kind,a.alt)
 if(a.kind==='door')tag(a.d<0?'電梯':areas[a.d],sx(a.x),sy(a.y)+(a.y===0&&sy(a.y)-54*scale<105?14:-54)*scale,M,'#17182eea',overview?11:13)

 if(a.key&&bubbles.has(a.key))speech({...bubbles.get(a.key),x:a.x,y:a.y},46)
 if(a===mask()){tag('你',sx(a.x),sy(a.y)-44*scale,M);speech(me,46)}
 }else{
 if(burst&&!burst.replay&&burst.id===a.id){ctx.restore();continue}
 if(a===me&&wc.slot>0&&occupied()){ctx.restore();continue}
 const fallEnd=a===me?(wc.slot<0?wc.until:0):a.fallUntil
 if(fallEnd>now()){
  accident(ctx,8-(fallEnd-now())/1000,a.id,look(a.id))
  tag(all[a.id]+' · 來不及了！',sx(a.x),sy(a.y)-52*scale,Y)
  ctx.restore();continue
 }
 if(a.faintUntil>now()){
  const left=(a.faintUntil-now())/1000,fall=Math.min(1,(3-left)*4,left*4)
  shadow(16);ctx.save();ctx.translate(-12*fall,-7*fall);ctx.rotate(fall*Math.PI/2)
  human(a.id,t,false,a.dir,false,'',look(a.id));ctx.restore()
  for(let j=0;j<3;j++){
   const angle=t*6+j*2.094,x=Math.cos(angle)*14,y=-24+Math.sin(angle)*5
   r(x-3,y,7,2,Y);r(x,y-3,2,8,Y)
  }
  tag('昏迷中 · '+Math.ceil(left)+' 秒',sx(a.x),sy(a.y)-42*scale,Y)
  ctx.restore();continue
 }
 if(a===me&&me.faintUntil+5000>now()){ctx.strokeStyle=M;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,-16,19+Math.sin(t*6),23,0,0,7);ctx.stroke()}
 if(a.id>=14&&a.task&&a.task.until>now()&&typeof a.task.key==='string'&&[a.task.x,a.task.y,a.task.tx,a.task.ty,a.task.at,a.task.until].every(Number.isFinite)&&dist(a,a.task)<2&&Math.hypot(a.task.tx-a.task.x,a.task.ty-a.task.y)<4){
  const s=a.task
  ctx.translate((s.x-a.x)*32,(s.y-a.y)*32)
  showTask(ctx,a,s,(now()-s.at)/1000,look(a.id))
  tag(all[a.id],sx(s.x),sy(s.y)-50*scale,M)
  speech({...a,x:s.x,y:s.y},55)
  ctx.restore();continue
 }
 if(a===me){ctx.fillStyle='#6dfad43b';ctx.beginPath();ctx.ellipse(0,0,16,7,0,0,7);ctx.fill();ctx.strokeStyle=M;ctx.lineWidth=1;ctx.stroke()}
 if(a.physics||a===carry){shadow();ctx.translate(0,-(a===carry?34:a.z||0));if(a.physics)ctx.rotate((t-a.physics.at)*9)}
 if(a===me&&seat){if(me.mode==='bot'){r(-15,-4,31,6,K);r(-13,-6,27,6,W);r(5,-5,4,3,M)}else item('chair');ctx.translate(0,-8)}
 if(a.mode==='box')item('box')
 else{if(a.mode==='sleep')ctx.rotate(1.1);human(a.id,t,a.walk,a.dir,a===me&&crown,a.mode,look(a.id))}
 let off=a===carry?74:a===me&&seat?50:a.id===11?22:a.id>=14?45:40
 if(!overview||a===me){tag(all[a.id],sx(a.x),sy(a.y)-off*scale-(a.z||0)*scale,a===me?M:a.id<14?Y:W,a===me?'#143e43f5':'#201e39da',width<560?11:13);speech(a,off)}
 if(a.id<14&&mood<0){for(let sign of [-1,1])r(sign*6,-22+(t*24)%15,2,5,'#89deff')}
 if(a===me&&!overview&&!crown){r(-3,-38,7,1,M);r(-2,-37,5,1,M);r(-1,-36,3,1,M)}
 }
 ctx.restore()
 }
 if(zone===ROOM)for(const [slot,e] of kicks){
  const age=(performance.now()-e.start)/1000,o=places[slot-1]
  if(age>2.2||occupants[slot]!==e.owner){kicks.delete(slot);continue}
  drawKick(ctx,e,o,age)
  tag('趕快出來！',sx(o.x),sy(o.y)-26*scale,K,'#ffdc89',15)
 }
 for(const z of undead){
  const age=(now()-strikeAt)/540
  zombie(ctx,z,t,z.j===striker&&age>=0&&age<1?age:0)
  if(dist(z,mask()||me)<4)tag('殭屍',sx(z.x),sy(z.y)-55*scale,'#ff9c94')
 }
 for(const [i,g] of shades.entries()){
  ctx.save();ctx.translate(g.x*32+16,g.y*32+25)
  human(12,t+i,false,i?1:-1)
  ctx.restore()
 }
 for(let p of fx){let d=t-p.at;r(16+p.x*32+p.dx*d,13+p.y*32+p.dy*d+99*d*d,3,3,p.col)}
 if(chest){
  ctx.save();ctx.translate(400,193+3*Math.sin(4*t));item('chest');ctx.restore()
  tag('新高寶箱',sx(12),sy(5)-22*scale,Y)
 }
 if(liveEvent?.id===12||mood>0)ambience(ctx,{event:liveEvent?.id,mood,width,height,x:sx(me.x),y:sy(me.y),t})
 if(burst){
 let u=(performance.now()-burst.atTime)/1000
 if(u<1.7){
 let x=burst.replay?(width/2-ox)/scale:burst.x*32+16,y=burst.replay?(height*.58-oy)/scale:burst.y*32+24
 ctx.save();if(burst.replay){r(-2000,-2000,5000,5000,'#1714289c');ctx.translate(x,y);item(burst.kind);ctx.translate(-x,-y)}
 ctx.translate(x,y-56*Math.sin(Math.PI*Math.min(1,u/1.15)));ctx.rotate(Math.min(1,u/1.15)*Math.PI*4);human(burst.id,t,0,1,false,'',look(burst.id));ctx.restore()
 tag(names[burst.by]+' 抓到 '+names[burst.id]+'！',width/2,height*.29,Y,'#302046',20)
 }else{let e=burst;burst=null;if(!e.replay&&$('shade').hidden)eventCard(e)}
 }
}
function rx(x){return Math.round(x)}
function tick(dt){
 syncPatrol()
 blackout()
 if(!resting()&&wc.until&&wc.until<=now()){
  const done=wc.slot>0,washed=wc.slot>6
  wc.slot=0;wc.until=0
  tell(washed?'洗手完成！':done?'沖水完成！':'清理完畢，重新出發！')
  sound(580);request()
 }
 if(occupied()){
  if(wc.slot>0&&zone===ROOM){const pos=places[wc.slot-1];cam.x+=(pos.x-cam.x)*Math.min(1,dt*8);cam.y+=(pos.y-cam.y)*Math.min(1,dt*8)}
  draw();return
 }
 let steps=Math.max(1,Math.ceil(dt/.035));for(let k=0;k<steps;k++){t+=dt/steps;control(dt/steps);if($('shade').hidden)for(const a of actors)npcTick(a,dt/steps)}
 cam.x+=(me.x-cam.x)*Math.min(1,dt*9);cam.y+=(me.y-cam.y)*Math.min(1,dt*9)
 fx=fx.filter(p=>t-p.at<p.life)
 $('helpLine').hidden=t>helpTill;draw()
}
function loop(ms){
 requestAnimationFrame(loop)
 if(ms-drawn<1000/48)return
 let dt=Math.min(.16,(ms-prev)/1000);drawn=prev=ms
 if(world&&!document.body.classList.contains('pure'))tick(dt)
}
function click(e){
 if(!world||busy||burst||occupied()||fainted())return
 let x=(e.clientX-ox)/scale,y=(e.clientY-oy)/scale,gx=Math.floor(x/32),gy=Math.floor(y/32)
 if(chest&&Math.abs(x-400)<18&&y>=153&&y<=203)return openGold()
 if(!inside(gx,gy)&&gy<-2)return
 if(mask()){if(gx===me.x&&gy===me.y)hide();else sneak(gx,gy);return}
 let o=objAt(gx,gy)
 const gate=room.objs.find(a=>a.kind==='door'&&Math.abs(a.x*32+16-x)<18&&y>=a.y*32-35&&y<=a.y*32+26);if(gate)o=gate
 if(!o&&gy<14){let below=objAt(gx,gy+1);if(below&&['door','tree','locker','shelf','book','water','arcade','fridge','board','lantern','bell','desk','pc'].includes(below.kind)&&y<=(gy+1)*32&&y>(gy+1)*32-19)o=below}
 let a=actors.find(a=>Math.abs(a.x*32+16-x)<12&&y<a.y*32+26&&y>a.y*32-7)
 if(a&&!o)return profile(a.id)
 if(!o&&zone===5)o=room.objs.find(v=>{
  if(v.kind!=='tester')return false
  const dy=v.y*32+25-y
  return Math.abs(v.x*32+16-x)<=(v.console?17:31)&&dy>=0&&dy<=(v.console?48:[71,75,81][v.family])
 })
 if(!o&&zone===0&&board.click(x,y))return
 if(zone===ROOM){const equipment=placeAt(x,y);if(equipment)return visit(equipment.slot)}
 if(zone===7&&Math.abs(x-400)<56&&y>34&&y<151&&o?.kind!=='door')o=room.objs.find(a=>a.kind==='buddha')
 if(o){const dest=anchor(o,room.objs);if(dist(dest,me)>1.6)go(dest,()=>interact(o),true);else{stop();interact(o)}}
 else if(inside(gx,gy))go({x:gx,y:gy})
}
screen.onclick=click
function lens(n){overview=false;zoom=cap(zoom*n,.5,2.4)}
screen.onwheel=e=>{e.preventDefault();lens(e.deltaY>0?.9:1.1)}
$('close').onclick=close;$('shade').onclick=e=>{if(e.target===$('shade'))close()}
$('profile').onclick=wardrobe;$('help').onclick=showHelp;$('map').onclick=$('where').onclick=mapDialog;$('records').onclick=records;$('up').onclick=()=>lens(1.2);$('down').onclick=()=>lens(1/1.2);$('center').onclick=()=>{overview=!overview;zoom=1}
$('sound').onclick=()=>{if(audio){audio.close();audio=null}else{try{audio=new(window.AudioContext||window.webkitAudioContext)();audio.resume();chime()}catch{tell('瀏覽器未提供音效')}}$('sound').innerHTML=icon(audio?'audio':'mute')}
document.addEventListener('click',e=>{
 if(fainted()&&e.target.closest?.('#hud,#scene')&&!e.target.closest('#chatBtn')){e.preventDefault();e.stopPropagation()}
 if(occupied()&&e.target.closest?.('#hud,#scene')&&!e.target.closest('#chatBtn,#wcBtn')){e.preventDefault();e.stopPropagation()}
},true)
const actions=[hide,nearest,shove,ride,social]
actions.forEach((fn,i)=>$('act'+i).onclick=()=>{if(world&&!busy)fn()})
addEventListener('keydown',e=>{
 if(resting()&&e.key==='Escape'&&!e.repeat&&!/INPUT|TEXTAREA/.test(e.target.tagName)&&$('shade').hidden){exitWC();return}
 if(fainted()||occupied()||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return
 const k=e.key.toLowerCase()
 if(k==='escape'){if(!$('shade').hidden)close();else chat.fold();return}
 if(/INPUT|TEXTAREA/.test(e.target.tagName)||!$('shade').hidden||!world)return
 if(['w','a','s','d','arrowup','arrowright','arrowleft','arrowdown'].includes(k)){e.preventDefault();keys.add(k);return}
 if(e.repeat)return
 let i='qefrz'.indexOf(k);if(i>=0)actions[i]()
 if(k==='enter'&&e.target.tagName==='BUTTON')return
 if(k==='m'||k==='enter'||k==='1'){e.preventDefault();chat.open(k==='m'?2:0)}
 if(['2','3','6'].includes(k)){let a=actors.filter(a=>a.id>=14).sort((a,b)=>dist(a,me)-dist(b,me))[0];if(a){profile(a.id);[...$('body').querySelectorAll('button')].find(b=>b.textContent===(({2:'送禮',3:'揮手',6:'跟隨'})[k]))?.click()}}
})
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());addEventListener('resize',size)
size();$('hud').style.visibility='hidden';hint('正在載入…');tag('PP00 GATHER　·　正在開啟辦公室',width/2,height/2,M)
async function init(){
 if(!await request()){$('hud').style.visibility='hidden';modal('無法讀取存檔','請確認登入狀態和網路連線，再重新開啟。');btn($('body'),'重新登入',()=>location.reload(),'primary');return}
 const needsSave=chosen!==undefined&&Number(chosen)!==look(player)
 const saved=!needsSave||await request('style',{look:Number(chosen)})
 $('hud').style.visibility='';crown=localStorage.getItem('pp.crown.'+player)==='y'
 if(resting()){const o=places[wc.slot-1];enter(ROOM,{x:o.x,y:o.y+1})}else enter(mask()?.room||0,mask());hint(mask()?'點「解除偽裝」可恢復人形。':'點地板移動，點物品調查，按 Q 偽裝。',10)
 if(!saved)hint('造型未儲存，請點左上頭像重新套用。',12)
 else if(mask()&&chosen!==undefined)hint('造型已保留，解除偽裝後就會顯示。',10)
 let last=world.events.find(e=>e.id===player)
 if(!occupied()&&!mask()&&last&&localStorage.getItem('seen'+player)!==String(last.found)){localStorage.setItem('seen'+player,String(last.found));eventCard(last,true)}
 chat.log('已進入 PP00 躲貓貓辦公室。')
 if(story&&story.found!==last?.found&&localStorage.getItem('seen'+player)!==String(story.found)){localStorage.setItem('seen'+player,String(story.found));report()}
 if(mask()&&$('shade').hidden)report()
 if(location.hash==='#style'&&$('shade').hidden)wardrobe()
 addEventListener('hashchange',()=>{if(location.hash==='#style')wardrobe()})
 requestAnimationFrame(loop);setInterval(()=>{if(!document.hidden)hud()},1000)
 let lastSync=0
 function sync(){lastSync=Date.now();request()}
 setInterval(()=>{if(!document.hidden||Date.now()-lastSync>=15000)sync()},4000)
 document.addEventListener('visibilitychange',sync)
 addEventListener('online',sync)
 addEventListener('pageshow',sync)
 addEventListener('pagehide',()=>{if(!leaving)leave()})
}
init()
