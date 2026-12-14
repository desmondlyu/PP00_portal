import assert from 'node:assert/strict'
const received=[],mail=[],api=[]
let id
Object.assign(globalThis,{sessionStorage:{getItem:()=>String(id)},GATHER_CONFIG:{},window:{},document:{hidden:false},
 fetch:async(_,options)=>{
 const {session_token,a}=JSON.parse(options.body),sender=Number(session_token)
 if(a.op==='chat'){
  mail.push({sender,recipient:a.to,seq:mail.length+1,iv:a.iv,cipher:a.cipher})
  return {ok:true,json:async()=>({accepted:true})}
 }
 const people=[14,15,16].map(i=>({id:i,online:true,pair:(i+sender).toString(16).repeat(32)}))
 return {ok:true,json:async()=>({self:sender,people,chatKey:'af'.repeat(32),cursor:mail.length,
  mail:mail.filter(m=>m.seq>a.after&&m.sender!==sender&&(m.recipient==null||m.recipient===sender))})}
}})
for(const n of [14,15,16]){
 id=n;const link=await import('../hideout/link.js?test='+id)
 await link.deliver(await link.rpc({}))
 link.receive(p=>received.push([n,p.s]))
 api.push(link)
}
async function sync(){
 for(const link of api){
  const snapshot=await link.rpc({})
  await link.deliver(snapshot)
  await link.deliver(snapshot)
 }
}
await api[0].send(1,15,'只給第二位同事')
assert(!JSON.stringify(mail).includes('只給第二位同事'))
assert.deepEqual((await api[2].rpc({})).mail,[])
await sync()
assert.deepEqual(received,[[15,'只給第二位同事']])
document.hidden=true
await api[1].send(0,-1,'公開測試')
await sync()
assert.deepEqual(received.slice(1),[[14,'公開測試'],[16,'公開測試']])
await assert.rejects(api[0].send(2,-1,'碎念','example-prop'))
assert.equal(mail.length,2)
console.log('PASS three clients without WebSocket, private delivery, background public chat, deduplication')
