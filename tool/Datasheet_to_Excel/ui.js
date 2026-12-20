import {viewData,viewRows} from './assets/index-B3T-q8Zr.js'
const $=id=>document.getElementById(id), picker=$('picker'),form=$('upload-form'),table=$('spec-table'),status=$('status'),specs=document.querySelector('[data-tab=specs]')
let compact=true,previous
const node=(tag,txt,cls='')=>{let n=document.createElement(tag);n.textContent=txt;n.className=cls;return n}
$('open').onclick=()=>{
 picker.showModal()
}
$('dismiss').onclick=()=>picker.close()
form.addEventListener('submit',()=>{if(picker.open){picker.close()}specs.click()},true)
$('clear-session').addEventListener('click',()=>{picker.close();sync()})
$('layout').onclick=()=>{compact=!compact;paint()}
function sync(){
 const d=viewData()
 $('title').textContent=d?(d.compared?'規格比對':'規格預覽'):'匯入規格書'
 $('open').disabled=document.body.classList.contains('busy')
 $('notice').textContent=document.body.classList.contains('busy')?$('progress').textContent:''
 $('stats').hidden=!d
 if(previous===d&&$('stats').children.length)return
 previous=d
 const data=d?.rows||[], all=[['','全部規格','≡'],['changed','變更','↔'],['added','新增','＋'],['removed','移除','−'],['unchanged','未變更','＝']]
 if(data.some(r=>r._status==='review'))all.push(['review','待確認','?'])
 if(!d?.compared)all.splice(1)
 $('stats').replaceChildren()
 for(const [key,label,icon] of all){
 const count=key?data.filter(r=>r._status===key).length:data.length
 const btn=node('button','',key||'total');btn.dataset.state=key;btn.append(node('i',icon),node('span',label),node('strong',d?count:'–'))
 btn.onclick=()=>{specs.click();status.value=key;status.dispatchEvent(new Event('change'))}
 $('stats').append(btn)
 }
 document.querySelector('[data-tab=review]').textContent='待核對原表'+(d?' ('+d.review.length+')':'')
}
function paint(){
 sync()
 for(const btn of $('stats').children)btn.setAttribute('aria-pressed',String(btn.dataset.state===status.value))
 $('layout').textContent=compact?'完整欄位':'精簡欄位'
 $('layout').setAttribute('aria-pressed',String(!compact))
 table.classList.toggle('compact',compact)
 table.querySelectorAll('.brief').forEach(n=>n.remove())
 if(!compact||!table.tHead.rows.length)return
 for(const label of ['比對狀態','規格項目','類型','Min','Typ','Max','單位','變更說明（舊 → 新）',''])table.tHead.rows[0].append(node('th',label,'brief'))
 const rows=viewRows()
 Array.from(table.tBodies[0].rows).forEach((tr,i)=>{
 const r=rows[i];if(!r){tr.cells[0].classList.add('none');return}
 const add=(v,cl='')=>{let t=node('td',v??'','brief '+cl);tr.append(t);return t}
 add('').append(tr.cells[0].firstChild.cloneNode(true))
 const id=add('','code');id.append(node('b',r.symbol||r._opcode||r.parameter||'—'),node('small',[r.symbol||r._opcode?r.parameter:'',r.condition].filter(Boolean).join(' · ')))
 if(r.unit)id.append(node('small',r.unit,'miniUnit'));add(r['spec type'],'kind')
 for(const name of ['min','typ','max'])add(r[name]===''||r[name]==null?'—':r[name],r._changes?.[name]?'highlight':'')
 add(r.unit||'—','unit')
 const info=add('','diff')
 if(r._status==='changed'){
 for(const [key,v] of Object.entries(r._changes||{})){
 const line=node('div','');line.append(node('small',key.toUpperCase()),node('span',v.old===''?'空白':v.old),node('em','→'),node('b',v.new===''?'空白':v.new));info.append(line)
 }
 }else info.textContent=({added:'新版新增',removed:'僅見於舊版',review:'請核對配對',unchanged:'—'})[r._status]||'—'
 add('›','arrow')
 })
}
new MutationObserver(paint).observe(table.tBodies[0],{childList:true})
const changes=new MutationObserver(sync)
changes.observe($('progress'),{childList:true})
changes.observe(document.body,{attributes:true,attributeFilter:['class']})
changes.observe($('row-count'),{childList:true})
$('cancel').addEventListener('click',()=>{$('notice').textContent='已取消解析'})
$('notice').after($('cancel'))
sync()
picker.showModal()
