(()=>{
const $=id=>document.getElementById(id);
const icons={refresh:'M20 10a8 8 0 1 0-1 7M20 4v6h-6',chart:'M4 4v16h17M9 15v-5m5 5V5m5 10v-3',down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',time:'M3 5h18v14H3zM3 10h18M9 5v14m3-2h4m-1-4h3',find:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.2'};
document.querySelectorAll('[data-i]').forEach(i=>i.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[i.dataset.i]+'"/></svg>');
let group='',night=false;
function node(parent,cls,label='',tag='div'){let el=document.createElement(tag);el.className=cls;el.textContent=label;parent.append(el);return el}
function render(){
 const date=formatDate(selectedDate),data=appointments[date]||{};
 $('date').textContent=(selectedDate.getMonth()+1)+' 月 '+selectedDate.getDate()+' 日';
 node($('date'),'dow','星期'+'日一二三四五六'[selectedDate.getDay()],'span');
 $('currentMonth').textContent=currentDate.getFullYear()+' 年 '+(currentDate.getMonth()+1)+' 月';
 document.querySelectorAll('.calendar-day:not(.other-month)').forEach(day=>day.classList.toggle('chosen',currentDate.getMonth()===selectedDate.getMonth()&&currentDate.getFullYear()===selectedDate.getFullYear()&&+day.querySelector('.day-number').textContent===selectedDate.getDate()));
 if(!document.body.classList.contains('timeline'))return;
 const all=['',...new Set(TESTERS.map(getTesterGroup))];$('series').replaceChildren();
 for(const key of all){
 const b=node($('series'),key===group?'picked':'',key.replace('*','')||'全部機台','button');
 node(b,'num',TESTERS.filter(t=>!key||getTesterGroup(t)===key).length,'span');
 b.onclick=()=>{group=key;render();if(innerWidth<=768)$('menuCloseBtn').click()};
 }
 const board=$('board');board.replaceChildren();
 const start=night?24:0;
 const tables=TESTERS.filter(t=>(!group||getTesterGroup(t)===group)&&t.toLowerCase().includes($('search').value.trim().toLowerCase()));
 const head=node(board,'line times');node(head,'name','機台名稱 ('+tables.length+')');
 const hours=node(head,'hours');
 for(let i=0;i<12;i++)node(hours,'',WORK_HOURS[start+i*2].slice(0,2)+':00','span');
 if(!tables.length)node(board,'tip','查無符合的機台');
 for(const t of tables){
 const row=node(board,'line'),name=node(row,'name',t,'button');
 name.title='新增預約 · '+t;name.onclick=()=>openAppointmentModal(t,date);
 const lane=node(row,'lane');
 for(let i=start;i<start+24;i++){
 const b=node(lane,'slot','','button');if(i===47){b.disabled=true;b.title='沒有可選的結束時間';continue;}b.title=t+' · '+WORK_HOURS[i];b.setAttribute('aria-label',b.title);
 b.onclick=()=>{openAppointmentModal(t,date);$('modalStartTime').value=WORK_HOURS[i];$('modalStartTime').dispatchEvent(new Event('change'))};
 }
 for(const a of data[t]||[]){
 const ix=v=>(parseTimeToMinutes(v)-480+1440)%1440/30;
 const l=Math.max(ix(a.start)-start,0),r=Math.min(ix(a.end)-start,24);
 if(r<=l)continue;
 const e=node(lane,'event'+(a.computer===computerName?' own':''),'','button');
 e.style.left='calc('+l/24*100+'% + 2px)';e.style.width='calc('+(r-l)/24*100+'% - 4px)';
 e.title=a.name+' · '+a.unit+'　'+a.start+' – '+a.end;
 node(e,'who',a.name,'strong');node(e,'unit',a.unit,'span');node(e,'when',a.start+' – '+a.end,'small');
 e.onclick=()=>openAppointmentModal(t,date);
 }
 }
}
$('shift').onclick=()=>{night=!night;$('shift').classList.toggle('night',night);document.querySelector('#schedule > .tip').lastChild.textContent=night?'凌晨時段屬於所選日期，單筆預約不可跨午夜。':'點選空白時段新增預約，點選色塊查看預約資訊。';$('shift').textContent=night?'20:00 – 08:00':'08:00 – 20:00';render()};
$('shift').title='切換白天或夜間時段';
$('search').oninput=render;
$('timeBtn').onclick=()=>{document.body.classList.add('timeline');render()};
for(const id of ['cardViewBtn','floorViewBtn'])$(id).addEventListener('click',()=>document.body.classList.remove('timeline'));
document.addEventListener('DOMContentLoaded',()=>{
 new MutationObserver(render).observe($('calendarGrid'),{childList:true});
 render();
});
})();
