import assert from 'node:assert/strict'
import {rooms} from '../hideout/world.js'
import {pen} from '../hideout/art.js?v=55'
let depth=0
const labels=[]
const ctx=new Proxy({save(){depth++},restore(){depth--},fillText(s){labels.push(s)},fillRect(...args){assert(args.every(Number.isFinite))}},{get:(o,k)=>o[k]??(()=>{})})
pen(ctx)
import {ROOM,places,fixture,placeAt,roomFloor,accident} from '../hideout/restroom.js'
assert(rooms[0].gates.some(o=>o.d===ROOM))
assert(!rooms[0].objs.some(o=>['wc','fixture'].includes(o.kind)))
assert.deepEqual(rooms[ROOM].objs.filter(o=>o.kind==='fixture').map(o=>o.type),
 ['馬桶','馬桶','馬桶','馬桶','小便斗','小便斗','洗手台','洗手台'])
roomFloor(ctx)
for(const o of places){
 assert(!rooms[ROOM].objs.some(a=>a.y===o.y+1&&a.x===o.x))
 assert.equal(placeAt(o.x*32+16,o.y*32+25-(o.slot<=4?55:18)),o)
 fixture(ctx,o,0)
 for(let ms=o.slot>=7?3000:8000;ms>0;ms-=100){
  fixture(ctx,o,ms,14,1)
  assert.equal(depth,0)
 }
}
for(let i=0;i<=160;i++){
 accident(ctx,i/20,14,i%30)
 assert.equal(depth,0)
}
for(const s of ['空閒','使用中 8s','小便斗','洗手台','3s'])assert(labels.some(l=>l.includes(s)))
console.log('PASS restroom layout, touch targets, occupancy, animations and fall/recovery')
