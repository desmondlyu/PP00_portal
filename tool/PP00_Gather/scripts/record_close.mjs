// Carry the prior record through intraday quotes. Recompute on same-day corrections.
export function recordClose(previous,next){
 const final=q=>q?.hasData&&Number.isFinite(q.value)&&/收盤/.test(q.statusText)
 const old=previous?.recordClose
 const baseline=old??(final(previous)?{date:previous.date,value:previous.value,prior:null}:null)
 if(!final(next))return baseline
 const prior=baseline?.date===next.date?baseline.prior:baseline?.value??null
 return {date:next.date,prior,value:Math.max(prior??0,next.value),newHigh:prior!==null&&next.value>prior}
}
