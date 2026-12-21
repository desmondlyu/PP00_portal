(()=>{
const $=id=>document.getElementById(id),el=(tag,txt)=>{let d=document.createElement(tag);d.textContent=txt;return d};
let cp=true,groups=[],lots={},counts={},messages={},drafts={};
const aside=document.querySelector('aside');
const today=new Date();
$('end-date').value=new Date(today-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
$('expand').onclick=()=>setSetupOpen($('steps').hidden);
function setSetupOpen(open){
 $('steps').hidden=!open;
 $('expand').setAttribute('aria-expanded',String(open));
 $('expand').textContent=open?'收合說明 ⌃':'設定與下載 ⌄';
}
let connectedBefore=false;
window.showYieldConnection=(ok,text)=>{
 const panel=$('setup');
 const secure=location.protocol==='https:';
 const login=/登入|權限/.test(text);
 let mode=ok?'ok':login?'login':'offline';
 let message=text;
 if(!secure){
   mode=ok?'ok':'direct';
   $('expand').hidden=true;
   if(ok) message='已連線，可擷取 CP／FT 資料。';
 }else if(ok){
   message='擷取資料期間請保持代理程式視窗開啟。';
 }else if(text==='需啟動 proxy.bat'){
   mode=connectedBefore?'error':'offline';
   message=connectedBefore?'連線中斷。請確認公司內網連線，若代理程式視窗已關閉，請重新執行 proxy.bat。':'尚未連線。請確認公司內網連線並啟動代理程式，才能擷取 CP／FT 資料。';
 }else if(!login){
   mode='error';
 }
 if(ok)connectedBefore=true;
 if(panel.dataset.mode!==mode){
   setSetupOpen(secure&&!ok);
   panel.dataset.mode=mode;
   $('setup-title').textContent=!secure?'VSC 連線狀態':ok?'代理程式已連線':'代理程式設定與下載';
   panel.querySelector('.signal').textContent=ok?'✓':'!';
 }
 if($('status').textContent!==message)$('status').textContent=message;
};
initCP();initFT();
function update(){
 const ready=!$('export-btn').disabled;
 $('empty').hidden=ready;
 $('results').hidden=!ready;
 $('hint').textContent=cp?'輸入批號，選擇日期與站點，再按「擷取資料」查看良率與前五大失敗測項。':'輸入批號與日期，必要時先匯入 MSS Excel 對應測項，再按「擷取資料」。';
 if(ready) refresh();else {groups=[];$('info').textContent=''}
}
function refresh(){
 groups=cp?groupsCP().map(g=>({name:g.groupKey,y:g.yieldStats?.avg,items:g.top5.map(x=>[x.param,x.avg])})):groupsFT().map(g=>({name:g.LOT_ID+' · '+g.STAGE,y:parseFloat(g.YIELD),items:g.topItems.map(x=>[x.name,x.value])}));
 groups=groups.filter(g=>Number.isFinite(g.y));
 document.querySelector('.charts').hidden=!groups.length;
 if(!groups.length){$('info').textContent='無有效良率資料';return}
 const byStep=$('cp-summary-by-step').classList.contains('active');
 $('info').textContent=groups.length+(cp?(byStep?' 個站點':' 個批號'):' 組測試結果');
 $('trend').textContent=cp?(byStep?'各站平均良率':'各批平均良率'):'各批成品良率';
 $('low').textContent='最低 '+Math.min(...groups.map(g=>g.y)).toFixed(2)+'%';
 $('pick').replaceChildren(...groups.map((g,i)=>new Option(g.name,i)));
 $('pick').selectedIndex=groups.findIndex(g=>g.y===Math.min(...groups.map(x=>x.y)));
 draw()
}
function byStation(){return $('cp-summary-by-step').classList.contains('active')}
function draw(){
 if(!groups.length||$('results').hidden)return;
 let idx=$('pick').selectedIndex,g=groups[idx]||groups[0];
 $('bars').replaceChildren(...g.items.slice(0,5).map(([name,v],i)=>{
 let d=el('div',''),track=el('div',''),bar=el('i','');bar.style.width=(100*v/(g.items[0][1]||1))+'%';track.append(bar);
 let label=el('span',name);label.title=name;d.append(label,track,el('b',v.toFixed(3)+'%'));return d
 }));
 let plot=$('plot'),canvas=plot.firstElementChild,ctx=canvas.getContext('2d'),n=groups.length;
 plot.style.minWidth=(Math.min(15000,n*(cp?(byStation()?46:100):130))+48)+'px';
 const w=plot.clientWidth,h=200,min=Math.floor(Math.min(...groups.map(g=>g.y))-.35),max=Math.ceil(Math.max(...groups.map(g=>g.y))+.15);
 canvas.width=w*2;canvas.height=h*2;ctx.scale(2,2);ctx.font='11px Arial';ctx.fillStyle='#62788d';ctx.strokeStyle='#e5edf5';
 for(let i=0;i<=4;i++){let y=18+35*i;ctx.fillText(+(max-i*(max-min)/4).toFixed(2)+'%',1,y+4);ctx.beginPath();ctx.moveTo(43,y);ctx.lineTo(w,y);ctx.stroke()}
 $('points').replaceChildren();
 let x=i=>43+(w-43)*(i+.5)/n,y=i=>18+140*(max-groups[i].y)/(max-min);
 ctx.beginPath();groups.forEach((g,i)=>ctx.lineTo(x(i),y(i)));ctx.lineWidth=2.6;ctx.strokeStyle='#2270df';ctx.stroke();
 let fill=ctx.createLinearGradient(0,0,0,160);fill.addColorStop(0,'#438ef43d');fill.addColorStop(1,'#438ef403');ctx.lineTo(x(n-1),158);ctx.lineTo(x(0),158);ctx.fillStyle=fill;ctx.fill();
 groups.forEach((g,i)=>{let b=el('button',g.name);b.style.left=x(i)+'px';b.style.width=(w-43)/n+'px';b.classList.toggle('selected',idx===i);b.append(el('strong',g.y.toFixed(2)+'%'));b.lastChild.style.top=y(i)-22+'px';b.onclick=()=>{$('pick').selectedIndex=i;draw()};$('points').append(b)})
}
function toggle(isCP){
 counts[cp]=$('data-count-msg').innerText;
 messages[cp]=$('status-msg').innerText;
 drafts[cp]=$('json-paste-area').value;
 lots[cp]=$('lot-input').value;cp=isCP;$('lot-input').value=lots[cp]||'';
 $('cp').classList.toggle('active',cp);$('ft').classList.toggle('active',!cp);$('modes').hidden=!cp;
 $('cp-steps-section').hidden=!cp;$('ft-mss-section').style.display=cp?'none':'block';
 $('title').textContent=(cp?'CP':'FT')+' 良率總覽';$('detail').textContent=cp?'晶圓明細':'成品明細與前十大失敗測項';
 $('data-count-msg').innerText=counts[cp]||'';
 $('status-msg').innerText=messages[cp]||'';
 $('json-paste-area').value=drafts[cp]||'';(cp?switchTabCP:switchTabFT)();

 update()
}
$('cp').onclick=()=>toggle(true);$('ft').onclick=()=>toggle(false);
$('export-btn').onclick=()=> (cp?onExportCP:onExportFT)();

$('go').onclick=async()=>{
 const buttons=['go','cp','ft','process','export-btn','mss-file'].map($);
 const disabled=$('export-btn').disabled;
 buttons.forEach(b=>b.disabled=true);
 $('status-msg').textContent='';
 try{await (cp?onFetchCP:onFetchFT)()}
 finally{
 const status=$('status-msg').innerText;
 buttons.forEach(b=>b.disabled=false);
 $('export-btn').disabled=(!status||status.startsWith('TOKEN'))?disabled:$('table-view').style.display==='none';
 update();
 if(status==='SUCCESS')aside.classList.remove('open')
 }
};
$('process').onclick=()=>{(cp?onProcessFailsafeCP:onProcessFailsafeFT)();update()};
$('pick').onchange=draw;
$('modes').onclick=refresh;
new ResizeObserver(draw).observe($('plot').parentElement);
new MutationObserver(()=>{if(!cp&&$('status-msg').innerText==='MSS LOADED')update()}).observe($('status-msg'),{childList:true});
const filter=el('button','查詢條件');document.querySelector('.heading').append(filter);
filter.onclick=()=>{aside.classList.toggle('open');if(aside.classList.contains('open'))aside.scrollIntoView()};
$('start').onclick=()=>{aside.classList.add('open');$('lot-input').focus()};
switchTabCP();update();
})();