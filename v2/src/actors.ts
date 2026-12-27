import {brush,hero,colors,glyphs,heads,bodies,weapons} from './pixels.js'
import {newCanvas,Can} from './terrain'
import {mobs} from './data'
const shapes:Record<string,string>={
 cat:`
 ..kk........kk...
 .kbyk......kybk..
 .kbyykkkkkkyybk..
 .kbyybyyybyyybk..
 kbtyyyyyyyytbbk..
 ktyfffffffffytk..
 kyffkkfffkkffyk..
 kffxkkfffkkxffk.k
 .kfffffrfffffk.kyk
 ..kkffhhhffkk..kyk
 ...kRRRylRRk..ktk
 ...kytffffyk.kbk.
 ..kkybffffykkbk..
 ..kfkkfkkfkkfk...
 ...kk.kk.kk.k....
 `,
 rabbit:`
 ...kk...kk....
 ..kwfk.kfwk...
 ..kwxk.kxwk...
 ..kwxk.kxwk...
 ..kwwkkkwwk...
 .kwwwwwwwwwk..
 kwwkwwwwwkwwk.
 kwwkwwwwwkwwk.
 kwxpwwrwwpxwk.
 .kwwwwwwwwwk..
 ..kkqgglgkk...
 ...kwfwwfwkkk.
 ..kffkwwkffkk.
 ...kk.kk.kk...
 `,
 bird:`
 ....kk.k.....
 ...kqkkqk....
 ...kqHEqkk...
 ..kqqEEFEGk..
 .kqEFFFFFEGk.
 .kqFkFFFkFqk.
 .kqFkFyFkFqk.
 .kGEFFoFFEGk.
 kGqEwFFFwEqGk
 kGGqEFFFqGGGk
 .kkGGqqGGGkk.
 ..kykkkkkyk..
 ...k.....k...
 `,
 bread:`
 ....kkkkkk....
 ..kkyyiyyykk..
 .kylwwyllyyyk.
 koytlyylttyyok
 koykkyyykkyyok
 koxkkyyykkxxok
 .koyyyrryyyok.
 ..kgoooooogk..
 ...kkkkkkkk...
 ...kbk..kbk...
 ..kkk....kkk..
 `,
 sheep:`
 ....kkkkkk....
 ..kkwwwwwwkk..
 .kwwwwwwwwwwk.
 kwwwfwwwwfwwwk
 kwfwwwwwwwwfwk
 kbbkhtttthkbbk
 .kkkakttkakkk.
 ..kwakkbkaak..
 .kwwfttttfwwk.
 .kwwwwffwwwwk.
 ..kffffffffk..
 ...khk..khk...
 ...kkk..kkk...
 `,
 slime:`
 .........kkk........
 ........kaaak.......
 .......kaaaabk......
 ....kkkaaccbaakk....
 ...kacccwwcccaabk...
 ..kaccwwwcccccaaak..
 .kaccwwccccccccaabk.
 .kacccccccccccccabk.
 kacczzcccccczzccaabk
 kacczzcccccczzccaabk
 kaczwwzcccczwwzccabk
 kabccccczzccccccaabk
 kbaaaacccccccaaaabbk
 .kbbaaaaaaaaaabbbbk.
 ..kkbbbbbbbbbbbkkk..
 ....kkkkkkkkkkk.....
 `,
 shroom:`
 ......kkkkkk......
 ....kkaccccbkk....
 ...kaaaawwcaabk...
 ..kaccawwwwaabbk..
 .kaccaaawwaaaabk..
 .kawwaaaaacawaabk.
 kawwwaacaaaawwwabk
 kaawaaaaaaaaawwabk
 kbbbaaaaaaaabbbbbk
 .kkkkkkkkkkkkkkkk.
 ....kifffffifk....
 ....kiffkffkfk....
 ....kfxxfffxxk....
 ...kfffttttffk....
 ...khkkhhkkhhk....
 ....kk....kk......
 `,
 bat:`
 .kk...............kk.
 .kak.............kak.
 kabkk...k...k...kkbak
 kacabkkkakkkaakkkacabk
 .kcaaakaaaaaaakaaack.
 .kabakaccaaaccakabak.
 .kbbkakkiaaaikkakbbk.
 ..kkkakizaazaizakkk..
 .....kbbwwbwwbbk.....
 ......kbbbbbbbk......
 .......kkkkkkk.......
 `,
 crab:`
 .kk..k..........k..kk.
 kackkak........kakkcak
 kaccaak..kk..kk.kaaccak
 .kabbk..kwk.kwk..kbbak.
 ..kkaakkaakkkaakkaakk..
 ....kaccaaaaaaacck.....
 .kkkackkiaaaikkaakkk...
 kaakaaazzaaazzaaakaak..
 .kkkabbbaaaaaabbbkkk...
 .kk.kbbbbbbbbbbbk.kk...
 kak..kkkkkkkkkkk..kak..
 kk...kk.......kk...kk..
 `,
 rock:`
 .......kk........
 .....kkcckk......
 ...kkacwaabkk....
 ..kacccabbbbbk...
 ..kabbbaaabbak...
 ..kaazzyyzzaak...
 ..kabbkaakbbbk...
 .kkbaaaabaabakk..
 kacbkkbbbbkkback.
 kaccbkaacckbaack
 kabbkkaccakkbbbk
 .kkkbbbbbbbbkkk.
 ...kbbkkkkbbk...
 ..kaabk..kbaak..
 ..kkkk....kkkk..
 `
}
export const tiny:Record<string,string>={
 ...glyphs,
 paw:'..kk..kk.. .kllkkllk. .kylkkyyk. k.kk..kk.k lyk.kk.kyl lykyllykyl .kyyyylyk. .kyyyyyyk. .kyyyyyyk. ..kk..kk..',
 close:'.......... .ii....ii. .iii..iii. ..iiiiii.. ...iiii... ...iiii... ..iiiiii.. .iii..iii. .ii....ii. ..........',
 bolt:'.....ylll. ....ylll.. ...ylll... ..ylll.... .ylllllll. .....yll.. ....yll... ...yll.... ..yll..... .yl.......',
 pin:'...yyyy... ..ylylyy.. .yly..iyy. .yl....ly. .yyl..lyy. ..yyyyyy.. ...yyyy... ....yy.... ....yy.... ..........',
 auto:'....i..... ..iiiiii.. .ii....ii. ii..ii..ii ii.i..i.ii ii.i..i.ii ii..ii..ii .ii....ii. ..iiiiii.. ....i.....',
 open:'.......... .ii....ii. .i......i. .i......i. .......... .......... .i......i. .i......i. .ii....ii. ..........',
 menu:'.......... .......... iiiiiiiiii iiiiiiiiii .......... iiiiiiiiii iiiiiiiiii .......... iiiiiiiiii iiiiiiiiii',
 home:glyphs.home,
 flower:'....pp.... ...pRRp... .ppRRRRpp. pRRyllyRRp pRRyllyRRp .ppRRRRpp. ...pRRp..E .E..pp..EE .qE.GG.Eq. ..qqGGqq..',
 hand:'....ll.... ....ly.... ....lyll.. ....lylyll yyl.lylyly .lyyllllyy ..ylllllyy ..ylllllyy ...yyyyyy. ...tttttt.',
}
const cache:Record<string,Can>={}
export function character(key:string,n=0,frame=0,dir=0,equip=[0,-1,10,-1,-1]){
 const hash=[key,n,frame,dir,key==='hero'?equip.join():''].join('.')
 if(cache[hash])return cache[hash]
 const can=newCanvas(48,48)
 const {c,rect:r,draw,disk:d}=brush(can,48,48)
 const pal:any={...colors}
 if(dir===1){c.translate(48,0);c.scale(-1,1)}
 if(key==='hero'){
  const temp=newCanvas(40,36);hero(temp,n)
  const body=brush2(temp)
  const kit=['#94bddb','#9ae162','#65e9ff','#e694ff','#ffcf49']
  if(equip[2]>10){
   body.fillStyle=kit[equip[2]%5];body.fillRect(15,21,10,2)
   body.fillStyle='#fffab4';body.fillRect(19,21,2,3)
  }
  if(dir===2){
   const cc=['#8c98b9','#7744ba','#3cad75'][n],dd=['#556085','#482785','#157763'][n]
   body.fillStyle=dd;body.fillRect(12,14,16,5)
   body.fillStyle=cc;body.fillRect(13,14,14,4)
   body.fillStyle=dd;body.fillRect(16,16,7,2)
   body.fillStyle=['#a22739','#4a2473','#11795e'][n];body.fillRect(13,22,14,9)
   body.fillStyle=kit[Math.max(0,equip[2]%5)];body.fillRect(19,24,2,5);body.fillRect(17,26,6,1)
  }
  if(dir===1||dir===3){
   body.clearRect(12,13,4,5);body.fillStyle=['#8794b5','#753923','#14856b'][n];body.fillRect(12,13,4,6)
  }
  if(equip[1]>=0){body.fillStyle=kit[equip[1]%5];body.fillRect(14,11,12,2);body.fillStyle='#fff8bb';body.fillRect(19,10,2,3)}
  if(equip[0]>0){
   body.fillStyle=kit[equip[0]%5]
   if(n===0){for(let j=0;j<9;j++)body.fillRect(1+j,15+j,2,2)}
   else body.fillRect(31,14,3,4)
   body.fillStyle='#fff9b4';body.fillRect(n?32:3,n?15:16,1,2)
  }
  if(equip[3]>=0){body.fillStyle=kit[equip[3]%5];body.fillRect(13,30,5,2);body.fillRect(22,30,5,2)}
  if(equip[4]>=0){body.fillStyle=kit[equip[4]%5];body.fillRect(12,25,3,3)}
  const y=11-(frame%2)
  c.drawImage(temp,0,0,40,30,4,y,40,30)
  c.drawImage(temp,0,30,20,6,4,41-(frame===1?2:0),20,6)
  c.drawImage(temp,20,30,20,6,24,41-(frame===3?2:0),20,6)
 }else if(key==='npc'&&n!==0){
  const hair=['h','b','y','m','h','V','n','u','s','b'][n]
  const shade=['h','o','t','z','b','P','m','r','n','h'][n]
  const cloth=['G','w','R','B','m','P','q','s','o','G'][n]
  Object.assign(pal,{H:pal[hair],A:pal[shade],C:pal[cloth]})
  draw(`
 ....kkkkkkkk....
 ...kAAHHHHHHkk..
 ..kAHHHHHHHHHk..
 .kAHHAHHHHHHHHk.
 .kAHHAHHAAHHHHk.
 .kAHffaaafHaHHk.
 .kAHaffffffaAHk.
 .kAHffkfffkfAHk.
 .kHaxxkfffkxxHk.
 .kHHtaafffaatHk.
 .kHHHtaaaaathHk.
 ...kkChaaahCkk..
 ..kCCCwyywCCCk..
 .kCCkCCwwCCkCCk.
 .kwfkCCyyCCkfwk.
 .kafkCCCCCckfak.
 ..kkkCyyyyCkkk..
 ...kCCCCCCCCk...
 ...kkkkkkkkkk...
 ....khhk.khhk...
 ....kkkk.kkkk...
 `,16,26,pal)
  if(n===1||n===6)draw('..kkk.kkkk.kkk.. .kwwwkwwwwkwwwk. kwwwwwwwwwwwwwwk .kwwwwwwwwwwwwk. ..knssssssssnk.. ..kkkkkkkkkkkk..',16,22,pal)
  if(n===2||n===3||n===8){d(24,27,7,4,'#653040');d(24,26,6,4,'#ffbd4c');r(13,28,22,3,'#874537');r(13,28,22,1,'#fff185')}
  if(n===7)draw('....kkkkkk.... ..kmnssssnmk.. .kmsswyywssmk. .kmnnnllnnnmk. kmmnnnnnnnnmmk kssssssssssssk',17,24)
  if(n===4||n===8)draw('k.fwwwwwwf.k kffffhhffffk .kfwwwwwwfk. ..kffwwffk.. ...kffffk... ....kkkk....',18,35)
  if(n===9)draw('.kkk.kkk. kgkgkgkgk .kkk.kkk.',21,32)
  if(n===5)draw('.p.p. ppylp .pRp.',16,27)
 }else{
  const mob=key==='mob'?mobs[n]:null
  const type=mob?.shape||(key==='npc'?'cat':key),rows=shapes[type].trim().split(/\s+/)
  if(mob){
   const tint=[['#68c848','#359558','#c5f151'],['#ea5347','#a62c49','#ff9067'],['#f36741','#bb3950','#ffb14e'],['#3fbfe2','#4056bd','#8bf9ff'],['#8e63bc','#433d8e','#d4a7ef'],['#e18442','#853e42','#ffc05c'],['#b04d93','#5a3369','#ff7bd5'],['#7059af','#413887','#80ecfc'],['#9e63ec','#5934a7','#e6a2ff']][n]
   pal.a=tint[0];pal.b=tint[1];pal.c=tint[2]
  }
  const x=24-Math.floor(Math.max(...rows.map(x=>x.length))/2),y=47-rows.length-frame%2
  draw(rows,x,y,pal)
  if(n===8&&key==='mob')draw('y..l..y yylylyy .lyyly. .yyyyy.',20,y-3)
  if((frame===1||frame===3)&&['cat','rabbit','sheep','bread'].includes(type))r(21+(frame===3?6:0),46,3,1,colors.k)
 }
 cache[hash]=can
 return can
}
function brush2(temp:Can){return temp.getContext('2d')!}
export function artIcon(name:string){
 if(cache[name])return cache[name]
 const a=newCanvas(10,10);brush(a,10,10).draw(tiny[name]||tiny.spark)
 cache[name]=a;return a
}
const uri:Record<string,string>={}
export function picture(key:string,job=-1,cls=''){
 const uid=key+job
 const u=uri[uid]??=(job<0?artIcon(key):character(key,job)).toDataURL()
 return `<img class="sprite ${cls}" src="${u}" alt="" draggable="false">`
}
