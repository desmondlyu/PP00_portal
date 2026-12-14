const form=document.getElementById('entry'), unit=document.getElementById('unit')
for(const label of GATHER_CONFIG.units)unit.add(new Option(label,label))
const client=new GatherProfileClient(GATHER_CONFIG.supabaseUrl+'/functions/v1/gather-season2',{storage:sessionStorage})
form.onsubmit=async e=>{
 e.preventDefault()
 const btn=form.querySelector('button')
 btn.disabled=true
 try{
  await client.recover()
  const data=await client.send('enter',{name:form.elements.nick.value.trim(),unit:unit.value,pin:form.elements.pin.value,avatarId:'office_1',connection:crypto.randomUUID()})
  if(!data.token)throw Error('登入失敗')
  form.reset()
  await import('./engine.js')
 }catch(err){document.getElementById('error').textContent=err.message;btn.disabled=false}
}
