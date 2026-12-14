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
export function market({modal,para,btn,now}){
 let current,failed=false,loading=false,checked=-Infinity,active=false
 async function refresh(){
  if(loading)return
  loading=true
  try{
   const response=await fetch(new URL('../static/data/taiex.json',import.meta.url),{cache:'no-store',signal:AbortSignal.timeout(8000)})
   if(!response.ok)throw Error()
   current=quote(await response.json());failed=false
  }catch{failed=true}
  finally{checked=now();loading=false}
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
 return {
  get data(){return current},
  update(visible){
   active=visible
   if(active&&!document.hidden&&now()-checked>=(failed?60000:300000))refresh()
  },
  show,
  click(x,y){
   if(!active||x<tv.x||x>tv.x+tv.w||y<tv.y||y>tv.y+tv.h)return false
   show();return true
  },
  draw(ctx){
   if(!active)return
   ctx.save()
   ctx.translate(tv.x,tv.y)
   const box=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
   function line(text,x,y,font,color,maxWidth=148){
    ctx.font=font;ctx.fillStyle=color;ctx.fillText(text,x,y,maxWidth)
   }
   // Pixel-art pedestal, speaker grille and recessed screen.
   box(30,94,108,6,'#25193950')
   box(41,90,82,7,'#261f40');box(45,89,74,4,'#8888b3')
   box(69,78,26,14,'#242039');box(73,78,18,12,'#555679')
   box(2,3,164,80,'#1f183958')
   box(0,2,164,76,'#17162d');box(2,0,160,81,'#17162d')
   box(3,2,158,76,'#55577c');box(4,2,156,1,'#b7bfec')
   box(5,4,154,69,'#0a1227');box(7,6,150,65,'#101c34')
   box(7,6,150,15,'#203558')
   box(11,11,4,4,failed?'#ffbb62':'#6cffce')
   ctx.textBaseline='alphabetic';ctx.textAlign='left'
   line('台股加權指數',19,17,'bold 9px sans-serif','#f2f6ff',58)
   ctx.textAlign='right'
   line(current?.stamp.slice(5)||'TAIEX',152,17,'bold 9px monospace','#a8d6ff',70)
   ctx.textAlign='center'
   const color=current?.color||'#d1dbf6'
   line(current?.value||(failed?'行情暫缺':'讀取中'),82,47,'bold 25px monospace',color,142)
   line(failed?'更新失敗 · 點此重試':current?.change||'TAIEX',82,64,'bold 11px monospace',failed?'#ffce7e':color)
   for(let x=10;x<155;x+=3)if(x<60||x>104)box(x,75,2,2,'#20213c')
   line('P P 0 0',82,78,'bold 6px monospace','#ebebff')
   box(155,75,3,2,'#70ffd3')
   ctx.restore()
  }
 }
}
// Office world coordinates shared by rendering and hit testing.
const tv={x:318,y:68,w:164,h:81}
