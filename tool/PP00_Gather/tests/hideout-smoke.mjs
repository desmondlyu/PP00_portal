import assert from 'node:assert/strict'
const no=()=>{},elements=new Map(),frames=[]
const ctx=new Proxy({measureText:()=>({width:20}),createRadialGradient:()=>({addColorStop:no}),createLinearGradient:()=>({addColorStop:no})},{get:(obj,k)=>obj[k]??no})
function el(){return {hidden:true,remove:no,classList:{contains:()=>false,add:no,remove:no,toggle:no},style:{},children:[],getContext:()=>ctx,append(v){v.parent=this;this.children.push(v)},replaceChildren(){this.children=[]},focus:no,setAttribute:no,addEventListener:no,querySelectorAll:()=>[],contains:()=>true}}
const $=id=>{if(!elements.has(id)){let v=el();v.children=[el(),el(),el()];v.firstChild=v.children[0];elements.set(id,v)}return elements.get(id)}
const d={t:Date.now(),rev:0,self:14,fees:[],xp:0,props:[{room:0,x:14,y:7,key:'sample',kind:'plant',at:Date.now()}],people:[14,15,16].map(i=>({id:i,name:'Test'+i,look:i,online:true,pose:i===16?null:{x:i-2,y:7,room:0}})),events:[]}
Object.assign(globalThis,{sessionStorage:{getItem:no},addEventListener:no,window:{},location:{hash:''},devicePixelRatio:1,innerWidth:390,innerHeight:844,Image:class{},setInterval:no,requestAnimationFrame:fn=>frames.push(fn),GATHER_CONFIG:{},localStorage:{getItem:no,setItem:no},document:{getElementById:$,createElement:el,body:el(),addEventListener:no,querySelector:no,createTextNode:el},fetch:async(_,opt)=>{
 const {a}=JSON.parse(opt.body)
 if(a.op==='style'){d.people[0].look=a.look;d.rev++}
 if(a.op==='hide'){d.mine={...a,id:14,at:Date.now()};d.rev++}
 if(a.op==='unhide'){d.mine=null;d.rev++}
 return {ok:true,json:async()=>structuredClone(d)}
}})
const form=$('entry')
form.dataset={}
$('unit').add=no
Object.assign(globalThis,{Option:class{},GatherProfileClient:class{async recover(){} async send(op,data){assert.equal(op,'enter');assert.equal(data.unit,'PP32');return {token:'mock'}}},GATHER_CONFIG:{units:['PP32']}})
for(const id of ['faces','wear','poses'])$(id).children=[]
document.createElement=()=>({...el(),prepend(v){this.firstChild=v}})
await import('../hideout/entry.js')
assert.equal($('faces').children.length,10)
assert.equal($('wear').children.length,3)
assert.equal(form.dataset.look,undefined)
for(let f=0;f<10;f++)for(let w=0;w<3;w++){
 $('faces').children[f].onclick()
 $('wear').children[w].onclick()
 assert.equal(form.dataset.look,String(f+w*10))
}
$('saved').onclick()
assert.equal(form.dataset.look,undefined)
$('faces').children[9].onclick()
$('wear').children[2].onclick()
frames.length=0
form.elements={nick:{value:'Test14'},pin:{value:'mock00'}}
$('unit').value='PP32'
form.querySelector=()=>el()
form.reset=no
await form.onsubmit({preventDefault:no})
const wait=()=>new Promise(r=>setImmediate(r))
await wait()
assert.equal(d.people[0].look,29)
assert.equal($('nick').textContent,'Test14')
for(let i=1;i<200;i++)frames.shift()(i*40)
$('act0').onclick()
const button=(e,s)=>e.textContent===s?e:e.children.map(v=>button(v,s)).find(Boolean)
await button($('body'),'辦公椅').parent.onclick()
assert.equal($('act0').children[1].textContent,'解除偽裝')
button($('body'),'解除偽裝').onclick()
await button($('body'),'確認解除').onclick()
assert.equal($('act0').children[1].textContent,'偽裝')
console.log('PASS engine with mocked DOM, canvas & RPC')
