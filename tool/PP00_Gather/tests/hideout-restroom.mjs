import assert from 'node:assert/strict'
import {rooms} from '../hideout/world.js'
import {pen} from '../hideout/art.js?v=55'
import {door,insideStall,accident} from '../hideout/restroom.js'
const stalls=rooms.flatMap(room=>room.objs.filter(o=>o.kind==='wc'))
assert.deepEqual(stalls.map(o=>[o.slot,o.x,o.y]),[[1,5,0],[2,6,0]])
let depth=0
const labels=[]
const ctx=new Proxy({save(){depth++},restore(){depth--},fillText(s){labels.push(s)},fillRect(...args){assert(args.every(Number.isFinite))}},{get:(o,k)=>o[k]??(()=>{})})
pen(ctx)
door(ctx,1,0)
door(ctx,2,7300)
for(let i=0;i<=160;i++){
 insideStall(ctx,i/20,390,800,2,14,i%30,1)
 accident(ctx,i/20,14,i%30)
 assert.equal(depth,0)
}
for(const s of ['空','8s','關門上鎖','請稍候…','沖水中！'])assert(labels.includes(s))
console.log('PASS two doors, occupancy, private animation and fall/recovery frames')
