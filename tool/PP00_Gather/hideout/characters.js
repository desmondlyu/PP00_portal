// Sprite index is independent from the player slot and from NPC IDs.
export const styles=['電音耳機','珊瑚馬尾','理工方框','蜜糖丸子','街頭棒帽','銀髮紳士','莓果雙辮','深海捲髮','薄荷短髮','午夜貓耳']
export const clothes=['上班日','休閒帽 T','運動外套']
const palettes=[
 ['403456','7256db','b59aff','ffdcaf','ffb47d'],
 ['a64645','ec575f','ffd699','ffe2c3','ffb696'],
 ['313451','176485','73dfe6','f5c18d','d9906b'],
 ['79414b','ff9735','ffe973','ffddb3','f3a57c'],
 ['263d49','368552','b8eb68','c9855c','a6634e'],
 ['9994be','414568','e1e8ff','ffddae','efa779'],
 ['a53868','8a4077','ff9bb7','edb689','d8876c'],
 ['2a486c','3657ae','7ac4fa','ae6a4f','824133'],
 ['258787','227178','88ffcb','ffe4c6','ffa983'],
 ['493364','7952a1','ef94ef','ffd7b2','ef9f7e']
].map(p=>p.map(v=>'#'+v))
export function character(code,t,walk,mode,crown,box,r,dot){
 const n=code%10,suit=Math.floor(code/10)
 const [hair,coat,light,skin,shade]=palettes[n],ink='#26213f',white='#fff5dc',gold='#ffce56'
 const step=walk?Math.round(Math.sin(t*12)*2):0
 const sides=[-1,1]
 // Hair behind the head and shoulders
 if(n===1){box(-13,-26,6,12,hair);box(-15,-22,5,10,hair);r(-14,-20,2,6,'#d26952');r(-11,-26,4,3,gold)}
 if(n===6||n===9){box(-9,-24,18,15,hair);if(n===6)for(const d of sides){box(d*10-2,-23,5,9,hair);box(d*11-2,-16,4,7,hair);r(d*11-2,-13,5,2,gold)}}
 if(n===3){box(-10,-33,8,6,hair);r(-9,-32,4,2,'#bc6460');r(-10,-29,7,2,light)}
 for(const d of sides){
  let x=d*4-2,y=-7+step*d
  box(x,y,4,6,ink);r(x,y+1,4,2,suit===2?coat:'#494463');r(x,y+4,5,2,suit?white:light);r(x,y+4,2,1,coat)
 }
 if(suit===1)box(-8,-16,17,6,coat)
 box(-6,-15,13,10,coat)
 r(-6,-8,13,3,'#21194149')
 if(!suit){
  r(-3,-14,7,2,white);r(-2,-12,5,2,white);r(-1,-10,3,4,white);r(0,-13,2,5,n===0?gold:light)
  r(4,-11,3,4,white);r(4,-11,3,1,light);r(5,-9,1,1,ink)
 }else if(suit===1){
  r(-5,-14,11,7,light);r(-5,-9,11,4,light);r(-3,-14,1,4,ink);r(3,-14,1,4,ink);r(-3,-8,7,2,coat);r(-2,-8,5,1,light)
 }else{
  r(-6,-12,13,3,light);r(0,-14,1,10,ink);r(1,-14,1,10,white);r(-6,-6,13,1,light);r(4,-12,2,2,ink)
 }
 for(const d of sides){const wave=mode==='wave'&&d===1,x=wave?11:d*8-1,y=wave?-19:-13-d*step
  box(x,y,3,7,suit===1?light:coat);r(x,y+(wave?2:4),3,1,suit===2?white:ink);r(x,y+(wave?0:5),3,3,skin)
  if(wave){r(8,-13,4,2,coat);r(11,-21,3,3,skin);r(10,-20,1,2,skin);dot(15,-25+Math.sin(t*6),gold)}
 }
 box(-9,-28,18,12,hair);box(-7,-30,14,16,hair)
 r(-8,-24,17,8,shade);r(-6,-24,15,9,skin);r(-5,-15,12,1,shade)
 r(-9,-27,3,9,hair);r(8,-27,2,7,hair)
 if(n===2||n===5){r(-7,-26,5,4,hair);r(-5,-26,6,2,hair);r(5,-26,4,4,hair);r(-6,-29,10,2,'#ffffff44');r(-4,-31,9,2,hair)}
 else if(n===7){for(const [x,y] of [[-10,-28],[-8,-31],[-4,-32],[1,-31],[5,-29]]){box(x,y,5,5,hair);r(x+1,y,3,1,'#5c7ba1')}r(-9,-27,17,4,hair)}
 else if(n===8){r(-9,-27,18,4,hair);r(-9,-23,3,8,hair);r(8,-23,2,9,hair);r(-7,-29,6,2,light);r(-4,-24,7,2,hair);r(-5,-24,3,3,hair);r(6,-25,3,1,gold)}
 else{r(-8,-28,17,5,hair);r(-6,-31,12,5,hair);r(-6,-29,8,2,'#ffffff30');r(1,-25,3,3,hair);r(-4,-25,3,4,hair)}
 for(const x of [-3,5]){r(x,-21,2,Math.sin(t*1.65+n)>.994?1:4,ink);r(x-1,-17,3,1,'#ee787a')}
 if(n===2||n===5){for(const x of [-5,3]){box(x,-22,5,4,n===2?'#354561':skin);r(x,-22,3,1,n===2?light:white);r(x+2,-21,2,3,ink)}r(0,-21,4,1,ink)}
 if(n===5){r(-5,-16,11,2,hair);r(-2,-15,5,1,white)}
 if(n===0){box(-11,-23,4,7,light);r(-10,-22,2,5,'#5befcc');r(-10,-28,2,6,coat);r(-7,-31,13,2,light);r(-8,-16,6,1,ink)}
 if(n===3){dot(-7,-24,gold);r(-7,-24,1,1,white);r(8,-18,2,2,gold)}
 if(n===4){box(-9,-30,18,6,coat);r(-6,-32,12,3,coat);box(-2,-26,15,2,light);r(2,-30,3,3,white);r(-7,-30,2,5,light)}
 if(n===6){for(const x of [-10,8]){r(x,-26,4,3,light);r(x+1,-27,2,5,light);r(x+1,-25,2,1,white)}}
 if(n===9){for(const d of sides){for(let j=0;j<6;j++){let x=d===1?8-j:-9;r(x,-34+j,j+2,1,ink);if(j>=2)r(x+1,-34+j,j,1,light)}box(d*10-1,-24,3,7,coat);r(d*10,-23,2,4,light)}}
 if(crown){box(-7,-35,15,5,gold);for(const x of [-7,-1,5])r(x,-38,3,5,gold);dot(0,-33,'#ff7499')}
}
