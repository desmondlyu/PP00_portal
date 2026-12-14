// Each ID owns one itinerary. Time comes from the server, not the frame counter.
// Zone 0 is the elevator hub. Other transitions use the room's own doors.
const routes=[
 [3,0,2,0], [2,0,3,0], [1,0,6,0,7,0],
 [0,7,0,3,0,6], [0,1,4,0,2], [5,0,1,0,5,0],
 [6,0,1,4,0,5,9,0], [8,9,0,5,0,2], [4,0,7,0,6,0]
]
export function patrol(id,ms){
 const path=routes[id-5],duration=90000
 const elapsed=ms+(id-5)*10000
 const leg=Math.floor(elapsed/duration)
 const at=n=>path[(leg+n+path.length)%path.length]
 return {leg,room:at(0),from:at(-1),next:at(1),left:duration-elapsed%duration}
}
export function gateFor(room,destination){
 return room.gates.find(g=>g.d===destination)||room.gates.find(g=>g.d===-1)||room.gates[0]
}
export function counterChance(id){
 return [0.45,0.40,0.55,0.80,0.20,0.35,0.60,0.50,0.75][id-5]??0
}
