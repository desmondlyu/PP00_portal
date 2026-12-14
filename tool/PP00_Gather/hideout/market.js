const number=n=>Number.isFinite(n)?n.toLocaleString('zh-TW',{minimumFractionDigits:2,maximumFractionDigits:2}):'—'
export function quote(d){
 if(!d?.hasData||![d.value,d.change,d.percent].every(Number.isFinite)||!d.date)throw Error('行情尚未更新')
 const up=d.change>0,down=d.change<0
 const arrow=up?'▲':down?'▼':'—'
 return {date:d.date,percent:d.percent,record:d.recordClose?.date===d.date&&d.recordClose?.newHigh===true,value:number(d.value),change:arrow+' '+number(Math.abs(d.change))+' ('+(up?'+':'')+number(d.percent)+'%)',
  stamp:d.date+' '+(d.time||'').slice(0,5),color:up?'#ff989e':down?'#64f0af':'#f2e6c6',
  detail:'開盤 '+number(d.open)+'　昨收 '+number(d.yesterdayClose)+'\n最高 '+number(d.high)+'　最低 '+number(d.low),
  status:d.statusText||'臺灣證券交易所'}
}
export function market({button,modal,para,btn,now}){
 let current,failed=false,loading=false,checked=-Infinity,active=false,wall=false
 function render(){
  button.textContent=current?'加權 '+current.value+'  '+current.change+' · '+current.stamp.slice(5)+(failed?' ⚠':''):'台股加權指數 · '+(failed?'點此重試':'讀取中')
  button.style.color=current?.color||'#ffeac0'
 }
 async function refresh(){
  if(loading)return
  loading=true
  try{
   const response=await fetch(new URL('../static/data/taiex.json',import.meta.url),{cache:'no-store',signal:AbortSignal.timeout(8000)})
   if(!response.ok)throw Error()
   current=quote(await response.json());failed=false
  }catch{failed=true}
  finally{checked=now();loading=false;render()}
 }
 function show(){
  const body=modal('台股加權指數',current?.stamp||'尚無行情資料')
  if(current){
   const value=para(current.value+'　'+current.change)
   value.style.color=current.color;value.style.fontWeight='bold'
   para(current.detail).style.whiteSpace='pre-line'
   para(current.status+' · 依 GitHub Actions 更新')
  }
  if(failed)para(current?'更新失敗，顯示上次取得的行情。':'暫時無法取得行情。')
  const retry=btn(body,'重新讀取',async()=>{retry.disabled=true;await refresh();if(retry.isConnected&&!body.closest('[hidden]'))show()})
 }
 button.onclick=show
 render()
 return {
  get data(){return current},
  update(visible){
   active=visible;button.hidden=!active
   if(active&&!document.hidden&&now()-checked>=(failed?60000:300000))refresh()
  },
  click(x,y){
   if(!wall||!active||x<300||x>500||y< -101||y> -43)return false
   show();return true
  },
  draw(ctx,visible){
   wall=active&&visible
   if(!wall)return
   ctx.save()
   ctx.fillStyle='#211c37';ctx.fillRect(300,-101,200,58)
   ctx.fillStyle='#142039';ctx.fillRect(303,-98,194,52)
   ctx.textAlign='center';ctx.font='bold 9px sans-serif';ctx.fillStyle='#a9dffc'
   ctx.fillText('TAIEX  ·  台股加權指數   '+(current?.stamp.slice(5)||''),400,-87)
   ctx.fillStyle=current?.color||'#fff';ctx.font='bold 18px monospace'
   ctx.fillText(current?.value||'—',400,-68)
   ctx.font='bold 10px monospace';ctx.fillText(failed?'更新失敗 · 點此查看':current?.change||'讀取中',400,-53)
   ctx.restore()
  }
 }
}
