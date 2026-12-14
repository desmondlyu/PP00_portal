import {send,online} from './link.js?v=49'
export function setupChat({$,node,btn,names,tell,say,sound,me,profile,here,hidden,touch}){
 const ui=$('chat'),input=$('input'),hint=$('hint'),form=$('form'),dest=$('to'),pick=$('suggest'),log=$('log'),tabs=[...$('modes').children],only=$('only'),float=$('float'),pureBtn=$('pure'),notice=$('notice'),handle=$('drag')
 let items=[],mode=0,target=-1,last=-9999,unread=0,gen=0,list=[],idx=0,privateTimer,pip=null,notify=false,drag
 const host=window.top||window,home=ui.parentNode||document.body
 const N=host.Notification,notifyBtn=$('notify'),pref='pp.gather.notify'
 notify=N?.permission==='granted'&&localStorage.getItem(pref)!=='off'
 const label=()=>notifyBtn.textContent=notify?'通知開':'通知'
 label()
 let title,missed=0
 function resetTitle(){if(missed){host.document.title=title;missed=0}}
 host.addEventListener?.('focus',resetTitle)
 addEventListener('pagehide',()=>{resetTitle();pip?.close()})
 function alertMessage(k,from,s){
  if((!document.hidden&&host.document.hasFocus())||pip?.document.hasFocus())return
  if(!missed)title=host.document.title
  host.document.title='('+ ++missed +') '+title
  if(!notify)return
  try{
   const note=new N('PP00 · '+names[from],{body:k===1?'收到私人訊息':s})
   note.onclick=()=>{host.focus();open(k,k===1?from:-1);note.close()}
  }catch{hint.textContent='此瀏覽器無法顯示系統通知，請查看分頁標題。'}
 }
 const who=()=>me.id
 const getTime=()=>new Date().toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit',hour12:false})
 function render(){
 log.replaceChildren()
 let lines=items.filter(m=>m.k!==3||!only.checked&&!pip&&!ui.classList.contains('float'))
 if(!lines.length)node('small','','對談保留 20 則，動態 10 則。重新整理會清空。',log)
 lines.forEach(m=>{
 const row=node('div',m.k===3?'system':m.k===1?'dm':'','',log);node('time','',m.time,row)
 if(m.k!==3){
 let id=m.from===who()?m.to:m.from
 btn(row,(m.k===1?(m.from===who()?'密語給 ':'私訊來自 '):'')+names[m.k===1?id:m.from],()=>{if(m.k===1||pip)open(1,id);else{fold();profile(m.from)}})
 }
 row.append(document.createTextNode(m.s))
 })
 log.scrollTop=log.scrollHeight
 }
 function add(k,from,s,to=-1){
 items.push({k,from,s,to,time:getTime()})
 let same=v=>(v.k===3)===(k===3)
 if(items.filter(same).length>(k===3?10:20))items.splice(items.findIndex(same),1)
 if(!ui.hidden)render()
 if(k!==3&&from!==who()){
 if(ui.hidden)$('unread').textContent=String(++unread)
 alertMessage(k,from,s)
 if(k===1){
 clearTimeout(privateTimer);notice.hidden=false;notice.replaceChildren()
 node('b','','私訊 · '+names[from],notice);node('p','',s,notice);const row=node('div','row','',notice)
 btn(row,'直接回覆',()=>{notice.hidden=true;open(1,from)},'primary');btn(row,'關閉',()=>notice.hidden=true)
 privateTimer=setTimeout(()=>notice.hidden=true,8500);sound(680)
 }
 }
 }
 function choose(i){input.value=input.value.replace(/(?:^|\s)@[^@\s]*$/u,'').trim();set(1,i);input.focus()}
 function suggest(q=''){
 pick.replaceChildren();pick.hidden=false;idx=0
 list=names.map((n,i)=>i).filter(i=>online(i)&&i!==who()&&names[i].toLowerCase().includes(q.toLowerCase()))
 list.forEach((i,j)=>btn(pick,names[i],()=>choose(i),j===0?'on':''))
 if(!list.length)pick.textContent='找不到這位同事'
 }
 function set(k,i=-1){
 mode=k;target=k===1?i:-1;tabs.forEach((b,j)=>b.classList.toggle('on',j===k))
 pick.hidden=true;list=[];dest.replaceChildren();dest.hidden=k!==1
 if(k===1){if(i>=0&&i!==who()){dest.textContent='私訊給 '+names[i]+'　';btn(dest,'取消',()=>set(0))}else{target=-1;dest.textContent='選擇同事';suggest()}}
 input.placeholder=['輸入對談，@ 選同事','輸入私人訊息','角色頭頂碎念'][k]
 hint.textContent=k===1?'只有指定對象可以閱讀。':k===2?hidden(who())?'碎念會出現在物品上方 20 秒，可能暴露位置。':'頭頂顯示 20 秒，不會寫入聊天紀錄。':'公開訊息會傳給辦公室所有線上同事'
 }
 function open(k,i){touch();ui.hidden=false;unread=0;$('unread').textContent='';if(k!==undefined)set(k,i);render();if(pip)pip.focus();if(k!==undefined)input.focus()}
 function pure(on=true){
 if(pip){const w=pip;restore();w.close()};ui.classList.remove('float');ui.removeAttribute('style');float.textContent='浮動'
 document.body.classList.toggle('pure',on);ui.classList.toggle('pure',on);pureBtn.textContent=on?'回遊戲':'純聊天';open()
 }
 function fold(){if(ui.classList.contains('pure'))pure(false);if(pip){const w=pip;restore();w.close()};ui.hidden=true;input.blur()}
 function clear(){items=[];gen++;me.text='';notice.hidden=true;unread=0;$('unread').textContent='';render()}
 function restore(){pip=null;home.append(ui);ui.classList.remove('float');ui.removeAttribute('style');float.textContent='浮動';render()}
 float.onclick=async()=>{
 if(pip){const w=pip;restore();w.close();return}
 if(ui.classList.contains('float')){restore();return}
 if(ui.classList.contains('pure'))pure(false)
 let win
 try{win=await host.documentPictureInPicture?.requestWindow({width:390,height:500})}catch{}
 if(!win&&host.matchMedia('(pointer:fine)').matches)win=host.open('','_blank','popup,width=390,height=500')
 if(win)try{
  pip=win
  document.querySelectorAll('style,link[rel="stylesheet"]').forEach(a=>{
   const copy=a.cloneNode(true);if(a.href)copy.href=a.href;win.document.head.append(copy)
  })
  const style=win.document.createElement('style')
  style.textContent='#chat{inset:0;width:100%;height:100%;max-height:100%;border-radius:0;overflow:auto}'
  win.document.head.append(style);win.document.body.append(ui);win.document.title='PP00 對談'
  win.addEventListener('pagehide',()=>{if(pip===win)restore()},{once:true})
  float.textContent='還原';render();input.focus();return
 }catch{restore();win.close()}
 ui.classList.add('float');float.textContent='還原';hint.textContent='頁內浮窗，可拖曳標題移動。';render()
 }
 handle.onpointerdown=e=>{if(!ui.classList.contains('float')||e.target.closest('button'))return;let b=ui.getBoundingClientRect();drag=[e.clientX-b.x,e.clientY-b.y];handle.setPointerCapture(e.pointerId)}
 handle.onpointermove=e=>{if(!drag)return;ui.style.left=Math.max(0,Math.min(innerWidth-ui.offsetWidth,e.clientX-drag[0]))+'px';ui.style.top=Math.max(0,Math.min(innerHeight-ui.offsetHeight,e.clientY-drag[1]))+'px';ui.style.bottom='auto'}
 handle.onpointerup=handle.onpointercancel=()=>drag=null
 $('chatBtn').onclick=()=>ui.hidden?open():fold();$('fold').onclick=fold;pureBtn.onclick=()=>pure(!ui.classList.contains('pure'))
 $('erase').onclick=()=>{clear();hint.textContent='已清空對話與動態。'}
 notifyBtn.onclick=async()=>{
  if(!N){hint.textContent='此瀏覽器不支援系統通知，請查看分頁標題。';return}
  try{
   notify=!notify&&(N.permission==='granted'||await N.requestPermission()==='granted')
   localStorage.setItem(pref,notify?'on':'off')
   hint.textContent=notify?'背景通知已開啟。':N.permission==='denied'?'請在瀏覽器網站設定允許通知。':'目前使用頁內提醒。'
  }catch{notify=false;hint.textContent='無法啟用系統通知。'}
  label()
 }
 only.onchange=render;tabs.forEach((a,k)=>a.onclick=()=>{set(k);input.focus()})
 input.oninput=()=>{const m=input.value.match(/(?:^|\s)@([^@\s]*)$/u);if(m)suggest(m[1]);else{list=[];pick.hidden=true}}
 input.onkeydown=e=>{
 if(e.isComposing||!list.length)return
 if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();idx=(idx+(e.key==='ArrowUp'?-1:1)+list.length)%list.length;[...pick.children].forEach((b,i)=>b.classList.toggle('on',i===idx))}
 if(['Enter','Tab'].includes(e.key)){e.preventDefault();choose(list[idx])}
 }
 form.onsubmit=async e=>{
 e.preventDefault();let s=input.value.trim();if(!s)return
 if(s.startsWith('@')){
 let m=s.match(/^@([^\s@]+)(?:\s+([\s\S]*))?$/u),i=m?names.findIndex((n,i)=>online(i)&&n?.split(' · ')[0].toLowerCase()===m[1].toLowerCase()):-1
 if(i<0||i===who()||names.filter((n,j)=>online(j)&&n.split(' · ')[0].toLowerCase()===m?.[1].toLowerCase()).length!==1){hint.textContent='找不到唯一對象，請從清單選擇同事。';return}
 set(1,i);s=(m[2]||'').trim();input.value=s;if(!s)return
 }
 if(mode===1&&(target<0||target===who())){hint.textContent='請先指定私訊對象。';return}
 if(mode!==2&&performance.now()-last<900){hint.textContent='傳送太快，草稿已保留。';return}
 if(input.disabled)return
 const k=mode,to=target
 input.disabled=true
 try{
  await send(k,to,s,hidden(who())?.key)
  if(k===2){say(me,s,20);if(!pip)fold()}
  else {last=performance.now();add(k,who(),s,to)}
  input.value='';list=[];pick.hidden=true;hint.textContent='已送出'
 }catch(err){hint.textContent=(err.message||'未確認送出')+'，草稿已保留。'}
 finally{input.disabled=false;if(!ui.hidden)input.focus()}
 }
 set(0)
 return {open,fold,pure,add,log:s=>add(3,-1,s),switchTo:i=>{fold();clear();input.value='';last=-9999;set(0)}}
}
