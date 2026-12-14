import assert from 'node:assert/strict'
import {patrol,gateFor,counterChance} from '../hideout/patrol.js'
import {rooms} from '../hideout/world.js'
import {quote} from '../hideout/market.js'
const ids=Array.from({length:9},(_,i)=>5+i)
for(let ms=0;ms<3600000;ms+=1000){
 const floors=rooms.flatMap(room=>ids.filter(id=>patrol(id,ms).room===room.i))
 assert.deepEqual(floors.sort((a,b)=>a-b),ids)
}
for(const id of ids){
 assert(counterChance(id)>0&&counterChance(id)<1)
 for(let i=1;i<25;i++){
  const boundary=i*90000-(id-5)*10000
  const a=patrol(id,boundary-1),b=patrol(id,boundary)
  assert.notEqual(a.room,b.room)
  assert.equal(a.next,b.room)
  assert.equal(a.room,b.from)
  assert(gateFor(rooms[a.room],a.next))
  assert(gateFor(rooms[b.room],b.from))
 }
}
assert(counterChance(8)>counterChance(9))
assert.equal(counterChance(14),0)
const q={date:'2026/12/14',time:'13:33:00',hasData:true,value:37028.17,change:213.78,percent:.58}
assert.equal(quote(q).value,'37,028.17')
assert.match(quote(q).change,/▲ 213.78 \(\+0.58%\)/)
assert.match(quote({...q,change:-5,percent:-.01}).change,/▼ 5.00 \(-0.01%\)/)
assert.throws(()=>quote({...q,hasData:false}))
console.log('PASS unique NPC floors, door transitions, counter probabilities and TAIEX formatting')
