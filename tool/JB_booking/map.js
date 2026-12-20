(()=>{
const by=id=>document.getElementById(id),view=by('viewport'),canvas=by('floorPlanCanvas'),pick=by('machine'),list=by('directory'),reserve=by('reserve');
let zoom=1,x=0,y=0,base=1,pointers=new Map(),drag=false,initial,buttons=[];
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function draw(){
 const scale=base*zoom,dx=view.clientWidth-canvas.offsetWidth*scale,dy=view.clientHeight-canvas.offsetHeight*scale;
 x=dx>0?dx/2:clamp(x,dx,0);y=dy>0?dy/2:clamp(y,dy,0);
 canvas.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
 view.classList.toggle('compact',scale<.82);
 view.style.setProperty('--size',Math.min(46,Math.max(20,14/scale))+'px');
 by('ratio').textContent=Math.round(zoom*100)+'%';
 by('less').disabled=zoom<=1;by('more').disabled=zoom>=6;
}
function fit(){
 if(!view.clientWidth)return;
 const maxH=innerWidth<=768?Math.max(225,innerHeight*.51):Math.max(340,innerHeight-318);
 base=Math.min(view.clientWidth/canvas.offsetWidth,maxH/canvas.offsetHeight);
 view.style.height=Math.ceil(base*canvas.offsetHeight)+'px';zoom=1;x=y=0;draw();
}
function change(z,cx=view.clientWidth/2,cy=view.clientHeight/2){
 const factor=clamp(z,1,6)/zoom;x=cx-(cx-x)*factor;y=cy-(cy-y)*factor;zoom*=factor;draw()
}
function highlight(b){
 pick.value=b?.dataset.floorTester||'';reserve.disabled=!b;
 buttons.forEach((t,i)=>{t.classList.toggle('focused',t===b);list.children[i]?.classList.toggle('sel',t===b)})
}
function locate(b){
 highlight(b);if(!b)return fit();
 zoom=clamp(1.08/base,1.6,6);
 x=view.clientWidth/2-(b.offsetLeft+b.offsetWidth/2)*zoom*base;
 y=view.clientHeight/2-(b.offsetTop+b.offsetHeight/2)*zoom*base;draw();
 if(innerWidth<=768)by('floorPlanView').scrollIntoView({block:'start',behavior:'smooth'});
}
function setup(){
 buttons=Array.from(canvas.querySelectorAll('[data-floor-tester]'));
 list.replaceChildren();pick.replaceChildren(new Option('選擇機台定位',''));
 buttons.forEach((b,i)=>{
 const id=b.dataset.floorTester,k=String(i+1).padStart(2,'0');
 b.dataset.key=k;b.setAttribute('aria-label',k+' '+id);b.title=id;
 pick.add(new Option(k+'  '+id,id));
 const row=document.createElement('button'),badge=document.createElement('b'),status=document.createElement('small');
 badge.textContent=k;badge.classList.toggle('used',b.classList.contains('has-booking'));
 status.textContent=b.querySelector('.tester-block-status').textContent;
 row.append(badge,id,status);row.onclick=()=>locate(b);list.append(row);
 });
 highlight(null);fit();
}
pick.onchange=()=>locate(buttons.find(b=>b.dataset.floorTester===pick.value));
reserve.onclick=()=>{const b=buttons.find(b=>b.dataset.floorTester===pick.value);if(b)openAppointmentModal(pick.value,formatDate(selectedDate))};
by('fit').onclick=()=>{highlight(null);fit()};by('less').onclick=()=>change(zoom/1.55);by('more').onclick=()=>change(zoom*1.55);
function state(){
 const [a,b=a]=pointers.values(),rect=view.getBoundingClientRect();
 return {cx:(a.x+b.x)/2-rect.left,cy:(a.y+b.y)/2-rect.top,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x,y,zoom}
}
view.onpointerdown=e=>{
 if(e.button!==0)return;
 if(!pointers.size)drag=false;else drag=true;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});initial=state();
 (e.target.closest('.tester-block')||view).setPointerCapture(e.pointerId);
};
view.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 const a=state(),o=initial;
 if(!drag&&Math.hypot(a.cx-o.cx,a.cy-o.cy)<5)return;
 drag=true;zoom=clamp(o.zoom*a.d/o.d,1,6);
 x=a.cx-(o.cx-o.x)*zoom/o.zoom;y=a.cy-(o.cy-o.y)*zoom/o.zoom;draw();
};
view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{if(pointers.delete(e.pointerId)&&pointers.size)initial=state()};
view.addEventListener('click',e=>{
 if(drag&&e.detail){e.stopPropagation();return}
 const b=e.target.closest('.tester-block');
 if(!b)return;
 if(view.classList.contains('compact')){e.stopPropagation();locate(b)}else highlight(b);
},true);
new MutationObserver(setup).observe(canvas,{childList:true});
new ResizeObserver(fit).observe(canvas);
new ResizeObserver(fit).observe(by('floorPlanView'));
let lastWidth=innerWidth;window.addEventListener('resize',()=>{if(innerWidth!==lastWidth||innerWidth>768){lastWidth=innerWidth;fit()}});
document.addEventListener('DOMContentLoaded',()=>{if(innerWidth<=768)by('floorViewBtn').click();setup()});
})();
