const form=document.getElementById('entry'), unit=document.getElementById('unit')
for(const label of GATHER_CONFIG.units)unit.add(new Option(label,label))
const client=new GatherProfileClient(GATHER_CONFIG.supabaseUrl+'/functions/v1/gather-season2',{storage:sessionStorage})
let loggedIn=false
window.logoutAndLeaveOffice=async()=>{
 if(!loggedIn)return
 try{await window.leaveGather?.();await client.send('logout')}finally{client.clear();loggedIn=false}
}
form.onsubmit=async e=>{
 e.preventDefault()
 const btn=form.querySelector('button')
 btn.disabled=true
 try{
  await client.recover()
  const data=await client.send('enter',{name:form.elements.nick.value.trim(),unit:unit.value,pin:form.elements.pin.value,avatarId:'office_1',connection:crypto.randomUUID()})
  if(!data.token)throw Error('登入失敗')
  loggedIn=true
  form.reset()
  await import('./engine.js?v=55')
 }catch(err){document.getElementById('error').textContent=err.message;btn.disabled=false}
}

import {styles,clothes} from './characters.js'
import {pen,human,stage} from './art.js?v=55'
const byId=id=>document.getElementById(id)
let face=0,wear=0,pose=1,custom=false
function choices(id,labels,select){
 return labels.map((s,i)=>{
  const b=document.createElement('button')
  b.type='button';b.textContent=s;b.setAttribute('aria-label',s)
  if(id==='faces'){
   const cv=document.createElement('canvas')
   cv.width=cv.height=40;cv.className='px';b.prepend(cv)
  }
  b.onclick=()=>{select(i);refresh()}
  byId(id).append(b)
  return b
 })
}
const faces=choices('faces',styles,i=>{face=i;custom=true})
const outfits=choices('wear',clothes,i=>{wear=i;custom=true})
const poses=choices('poses',['站立','走路','揮手'],i=>{pose=i})
byId('saved').onclick=()=>{custom=false;wear=face=0;refresh()}
function refresh(){
 const mark=(b,state)=>b.setAttribute('aria-pressed',String(state))
 faces.forEach((b,i)=>{
  const c=b.firstChild.getContext('2d')
  pen(c);c.setTransform(1,0,0,1,20,36);c.clearRect(-20,-36,40,40)
  human(0,0,0,1,false,'',i+10*wear)
  mark(b,custom&&i===face)
 })
 outfits.forEach((b,i)=>mark(b,custom&&i===wear))
 poses.forEach((b,i)=>mark(b,i===pose))
 mark(byId('saved'),!custom)
 if(custom)form.dataset.look=String(face+wear*10)
 else delete form.dataset.look
 byId('outfit').textContent=custom?styles[face]+' · '+clothes[wear]:'沿用存檔'
 byId('choice').textContent=custom?'登入後套用這套造型。':'圖為新玩家預設造型。點下方人物可換裝。'
}
refresh()
const preview=byId('preview')
function draw(ms){
 if(!preview.isConnected)return
 stage(preview,face+wear*10,ms/1000,pose,false)
 requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
