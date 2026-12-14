import assert from 'node:assert/strict'
import {schedule,climate,events} from '../hideout/life.js'
import {recordClose} from '../scripts/record_close.mjs'
const ids=new Set()
for(let i=0;i<97;i++){
 const t=i*300000
 ids.add(schedule(t).event.id)
 assert.equal(schedule(t).event,schedule(t+99999).event)
 assert.equal(schedule(t+100000).event,null)
 assert.equal(schedule(t+299999).left,1)
}
assert.equal(ids.size,events.length)
const q={date:'2026/12/14',hasData:true,value:100,statusText:'TWSE 官方收盤資料'}
const mid={...q,date:'2026/12/15',statusText:'盤中',value:150}
const ref=recordClose(q,mid)
assert.equal(ref.value,100)
const next={...q,date:mid.date,value:120}
next.recordClose=recordClose({...mid,recordClose:ref},next)
assert.equal(next.recordClose.newHigh,true)
assert.equal(recordClose(next,{...next,value:98}).newHigh,false)
const ms=Date.parse('2026-12-15T13:35:00+08:00')
for(const percent of [2.01,2,-2,-2.01]){
 const result=climate({date:next.date,percent,record:true},ms)
 assert.equal(result.mood,Math.abs(percent)>2?Math.sign(percent):0)
 assert(result.chest)
}
assert.deepEqual(climate({date:q.date,percent:3,record:true},ms),{mood:0,chest:false})
console.log('PASS event scheduling, market thresholds, record close, corrections, expiry')
