import assert from 'node:assert/strict'
const clients=[],received=[]
let id,last
const mock={
 createClient:()=>({channel:()=>({
  on(_type,_options,cb){clients.push(cb);return this},
  subscribe(cb){cb('SUBSCRIBED');return this},
  async send(packet){last=structuredClone(packet);await Promise.all(clients.map(fn=>fn(structuredClone(packet))));return 'ok'}
 })})
}
Object.assign(globalThis,{sessionStorage:{getItem:()=>''},GATHER_CONFIG:{},window:{supabase:mock},supabase:mock,
 fetch:async()=>({ok:true,json:async()=>({self:id,people:[14,15,16].map(i=>({id:i,online:true,pair:(i+id).toString(16).repeat(32)}))})})})
const api=[]
for(const n of [14,15,16]){
 id=n;const link=await import('../hideout/link.js?test='+id)
 await link.rpc({})
 link.receive(p=>received.push([n,p.s]))
 api.push(link)
}
await api[0].send(1,15,'只給第二位同事')
assert(!JSON.stringify(last).includes('只給第二位同事'))
assert.deepEqual(received,[[15,'只給第二位同事']])
await api[1].send(0,-1,'公開測試')
assert.deepEqual(received.slice(1),[[14,'公開測試'],[16,'公開測試']])
console.log('PASS broadcast + private message with three mock clients')
await api[0].send(2,-1,'這盆花會講話','example-prop')
assert.equal(last.payload.from,undefined)
assert.equal(last.payload.prop,'example-prop')
