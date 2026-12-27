// Shared drawing primitives and characters from our original game, with a new title.
// Original hand-pixelled characters and UI glyphs
const colors={
 k:'#17152c',j:'#322541',z:'#2f3356',m:'#565981',n:'#838bb5',s:'#becfec',w:'#fff9e8',W:'#ffffff',
 g:'#924524',o:'#db7c2e',y:'#ffbd39',l:'#ffe777',i:'#fff6bb',u:'#773644',r:'#bf2a3d',R:'#fa4a43',p:'#ff9470',
 h:'#733a32',b:'#aa5539',t:'#df8753',a:'#ffc28c',f:'#ffe3b2',x:'#fd8983',
 V:'#42216a',v:'#6632ad',P:'#9752e6',L:'#c888ff',d:'#6146be',e:'#a9efff',B:'#3282ee',c:'#3bdbff',
 D:'#125258',G:'#12836c',q:'#24bc81',E:'#65e799',F:'#beffb3',H:'#b6e560'
}
function brush(canvas,width,height){
 canvas.width=width; canvas.height=height
 const c=canvas.getContext('2d'); c.imageSmoothingEnabled=false
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function disk(x,y,rx,ry,col){
  for(let i=-ry;i<=ry;i++){const dx=Math.round(rx*Math.sqrt(Math.max(0,1-i*i/((ry+.35)**2))));rect(x-dx,y+i,2*dx+1,1,col)}
 }
 function draw(sprite,x=0,y=0,pal=colors){
  const rows=Array.isArray(sprite)?sprite:sprite.trim().split(/\s+/)
  rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(pal[row[i]])rect(x+i,y+j,1,1,pal[row[i]])})
 }
 const plus=(x,y,r,col)=>{rect(x-r,y,2*r+1,1,col);rect(x,y-r,1,2*r+1,col);if(r>2)rect(x-1,y-1,3,3,col)}
 return {c,rect,disk,draw,plus}
}
const heads=[
`
...kkkkkk
..kuRRRRrkk
.kuRppRRRRrk
.krRkkkrrRRk
.krk..kkrRrk
.kk..kkogggkkk
....kmsnyyynsmkk
...kmmnswyyswwwsk
..kmnnswwlyyswwssk
..kmnsswwlyyswsssk
.kmnmmmnslyynsnnnmk
.kmnnsssslyyssssssk
.kmnsswwwwlwwwwwwwk
.kmmnzkkkkkkkkkkzzk
.kmmnzkkiikkkkiikzk
.kmnnzkkyykkkkyykzk
..kmsnzkkkkkkkkkzkk
..kmnsnmsnmsnmsnmk
...kkmnmsnmsnmsmk
.....kkmmnnnmmkk
`,
`
..........kkkkkk
........kkPLLLPPkk
.......kPLLPvvvVPPk
......kPLPvvVkkkVVk
.....kPLPvvvVk..kk
....kPLPvvvvVPk
....kPPvvvvlvVPk
...kPLvvvvlilvPk
...kVgggggglgggVk
..kVoyyyyyyyyyyoVk
.kvPLLLLLLLLLLLLLPvk
kPLPPPPPPPPPPPPPPPPvk
.kVVVVVVVVVVVVVVVVVk
..kkhbtttthaaffabkk
...kbbthaaffffffabk
...khbhaffkfffkfabk
...khhxaafkfffkfxxk
..khbhtaaxxffffxaaak
..khbthhaaaaaaaaabk
...kkhbhkkbbbbkkhk
`,
`
..........kk
........kkqEk
.......kGEFEk
.......kqEEGk.kkk
........kGqkkqEEk
.......kkGqGqGGk
.....kkqEEEFEkk
....kqEFFFEEEqqkk
...kqEFEEEEEEqqGk
..kqEEEEqqqEqEEqGk
..kqEGiiwwwwiiiGGk
.kqEGiwyylllylyiGGk
.kGGiyyllyyoyyylGGk
.kDGilyyoyafffoyyGk
.kDGiyyoaffffffaoGk
.kDGiolaafkfffkfiyk
.kGDyyoaafkfffkfoyk
.kGGyyoaaxxffffxayk
..kDoyygaaaaaaaoyyk
...kkyygkkbbbbkoyk
`
]
const bodies=[
`
..kkkuuuuuurrkk
.kmskrRRppRRRukkk
kmssnkrRRRRrrkssnk
knsssmkrrrrkmswwsk
kmmnnnsooyonsnsnmkk
.kzmmsnmsnsnsnmmzk
kmsnkmmmmnmmmkkmmnk
kmnmkgggylygghksnmk
.kkkmnnngogmnnkkkk
...knssnkkknssnmk
..kmnnmk..kmmnnnk
..kzzzzk..kzzzzzk
..kkkkkk..kkkkkkk
`,
`
...kVVVkkkVVVkk
..kPLLPPllllPPPk
.kPLPvvgicigvvPPk
.kPPvVvvgygvvVvPPk
kLPvvVvvoyovvvVvPk
kPPvVvvvoyovvVVPvk
kyygVvvvoyovvVgyyk
kaakVvvvoyovvvVkaak
.kkvPvvvoyovvvPvkk
.kvPPvvylllyvvPPvk
.koyyyyoVVVoyyyyok
..kkkhhk...khhkkk
...kkkkk...kkkkk
`,
`
..koyGDDkkkDDGokk
..kyyoqEEEFEqoyyk
.kooywwqoyoqwwyogk
.kGkgiwqiiiEGwikGk
kiwGiwwEoyoEGwwGwik
kiwGiwqqwwiqqiwGwik
kyyGiqEqwwiGEqigyyk
kaakqEqGwwiGqEqkaak
.kkqEEqiwwiiqEqqkk
.kGEEqyiwwiiyqEEGk
.koyyoiiiiwwioyyok
..kkkhhk...khhkkk
...kkkkk...kkkkk
`
]
const weapons=[
`
.kk
.kwk
.kswk
.knswk
..knswk
...knswk
....knswk
.....knswk..k
......knswkkok
.......knkyyk
.......kklyk
......kyykoak
.....kookkaak
......kk.kkhgk
...........kok
............k
`,
`
......k
.....kck
....kcek
...kcWecBk
..kocceBok
..kyBccByk
..kolBBlyok
...koyyyok
....kogok
....kyyk
....kok
...kyyk
...kok
...kyk
..kok
..kyk
..kok
.kyk
.kok
.kk
`,
`
........kk
...kk..kEk
...kqkkqk
..kkkllkk
.kliywiyik
.kwiiyiwlk
..kliyilk
..koiiyok
.kEqkyyGqk
.kqqkyGEEk
..kkoykkk
...kyk
...kok
...kyk
..kok
..kyk
..kok
.kyk
.kok
.kk
`]
function hero(canvas,job){
 const {draw}=brush(canvas,40,36)
 if(job===0)draw(`
............kkk
..kkkk...kkkRRrk
.kuRrrkkkrRRprrk
krRRRRRppRRrrrk
.kkkrrRRRRrukk
..kRrruuukk
.krukk
.kk`,2,19)
 draw(bodies[job],job===0?10:10,20)
 draw(heads[job],job===1?8:9,1)
 if(job===0){
  draw(weapons[0],0,14)
  draw(`
....kkk
.kkklyykkk
kyylrrryyyk
kylrRRRroyk
kyrrRlRrryk
kyrRlllrryk
kyrRrlrruyk
.kyrrlruyk
.kyrrruuyk
..kyruuyk
...kyoyk
....kyk
.....k`,24,22)
 }else{
  draw(weapons[job],27,12)
  draw('kaak kttk .kk',26,26)
 }
}
const glyphs={
 heart:'..rr...rr. .rRRr.rRRr rRpRRRRRRR rRRRRRRRRr rRRRRRRRrr .rRRRRRrr. ..rRRRrr.. ...rRrr... ....rr....',
 coin:'...oooo... .ooyllloo. .oyyyiyyo. oyllgoyyyo oyligoyyyo oyllgoyyyo oyyygoyyyo .oyloyyyo. .ooyyyooo. ...oooo...',
 star:'....yy.... ....ly.... ...yily... yyylillyyy .ylllllly. ..oyyyyo.. ..ylllyy.. .oyyyyyyo. .yo....oy.',
 bell:'....oy.... ...oyyo... ..oylllo.. ..oyilyo.. ..oyilyo.. ..oyllyo.. .oyyyyyyo. olllllllly ....oo....',
 sword:'........ww .......wsw ......wsn. .....wsn.. .y..wsn... .oywsn.... ..oyn..... ..hoy..... .hb.oy.... oh........',
 shield:'....yy.... ..yyssyy.. yysweessyy ysweeeessy yseccccsny .yscccsny. .ysBBBsny. ..ynBBny.. ...ynny... ....yy....',
 hat:'....sss... ..sswwwn.. .snsswwwn. .snssnswn. .nsnnnnnn. swwwwwwwwn snnnnnnnmn sn......mn sn..sn..mn .n..sn..m.',
 body:'ysn....nsy wwsnyynsww snssssssns .nswwsssn. .nsnnnnsm. .nsnssnsm. .msnnnnnm. .oyyylyyo. .nnsnnnnm. .nnn..nnm.',
 boot:'...ooyyyyo ...gboootb ...gbtbtbb ...gbbtbbh ...goyyyyb ..goootbhh .gttbtbbhb gbbtbbbbhh gggggggggg',
 ring:'....ec.... ...ecBc... ..oyccyo.. .yylboyyo. oyb....oyb oy.....oyb oyb....oyb .oyb..oyo. ..oyyyyo.. ...boob...',
 pot:'...oooo... ...ybyb... ...ssss... ...w..n... ..ws..sn.. .ssRppRsn. sspRRRRRsn swRRRRrrsn .snnnnnns. ..ssssss..',
 bag:'...ooo.... ..ohhbo... .oyyyyyo.. oytyyytyo. ottoootto. obbblybbo. ooyyylyoo. obbhhbbbo. obtyyybbo. .ggggggg..',
 map:'.ll..oo.ll iylyyylily illyyylily ilcllycily ilclcccilr ilcllycirl ilcllyclly illyyyclly illyyyoily ll..oo..oo',
 shop:'.RRwwRRww. .RRwwRRww. RRwwRRwwRR rrssrrssrr .g......g. .g..yy..g. .g.oyyo.g. yyyyyyyyyy .tbtbbtbt. .bbbbbbbb.',
 book:'..yyyyyyy. .ollllllo. otiiwyiio. obbbbbbbb. obyybbbbo. obylllybo. obbbbbbbo. obyybbbbo. obbbbbbbo. gooooooog.',
 home:'....ll.... ...ylll... ..yllyly.. .ylyyylyy. ylllyyylyy .iwiiiiio. .iwibboio. .iwibbobo. .iiibbbio.',
 help:'..iiiiii.. .ii....ii. .ii....ii. ......iii. .....ii... ....ii.... ....ii.... .......... ....ii.... ....ii....',
 on:'....i..... ...ii..i.. ..iii...i. iiiii.i..i iiiii..i.i iiiii..i.i iiiii.i..i ..iii...i. ...ii..i.. ....i.....',
 off:'....i..... ...ii..... ..iii..... iiiii.i..i iiiii..ii. iiiii..ii. iiiii.i..i ..iii..... ...ii..... ....i.....',
 check:'.........i ........ii .......ii. ......ii.. i....ii... ii..ii.... .iiii..... ..ii......',
 arrow:'..kk...... ..kkk..... ...kkk.... ....kkk... .....kkk.. ....kkk... ...kkk.... ..kkk..... ..kk......',
 spark:'....ll.... ....ll.... ...yllo... ..yllilo.. ylliiiilly ylliiiilly ..oliily.. ...olly... ....ll.... ....oo....',
 bulb:'...llll... ..liiwll.. .liiwwill. .liiiiiil. .yllllily. ..oyyyyo.. ...oyyo... ...ssss... ....nn....'
}
function seeded(seed){
 let v=seed
 return n=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return n?v%Math.floor(n):v/4294967296}
}
const palettes=[
 ['#3784d9','#69bcf3','#b4e9f6','#fff1c6','#c3dcfb','#fcffef','#92cceb','#629dd7','#487eaf','#377f92','#205f75','#14445e','#1f364f','#3c866b','#73ac56','#bcda5d','#17425a','#276c58','#80c94d'],
 ['#388eae','#59bec2','#b3ecc0','#fff3ad','#c1ebc3','#fffcdc','#8ad9c7','#55b2a8','#348688','#297a72','#1d5f5e','#145464','#162f49','#278168','#5ca953','#cbdf50','#124056','#267660','#9ed849'],
 ['#6254c4','#9475d9','#f19cbc','#ffde94','#f4b2cb','#ffe1cb','#ba93cd','#827ecc','#5e68ad','#495d9c','#394881','#2a3870','#262248','#456492','#8b7fa8','#ffc28a','#2b305b','#4d5b9a','#ec9f9a'],
 ['#484ab2','#767de1','#b9c6fc','#ffe7e9','#cadbff','#fffbf4','#a9bef5','#748add','#5862b4','#505592','#383976','#2b2b66','#201f4b','#5369a6','#afbee6','#f5fcff','#263362','#494c92','#d3dafa'],
 ['#121842','#28337e','#6158b6','#f492a5','#7260b0','#a49bd4','#8d73bf','#4e4c9f','#373679','#363379','#252960','#202153','#161535','#374083','#796ac4','#f6b8ce','#201947','#363176','#a58ae8']]
function paintLand(canvas,r,cover=false,night=false){
 const W=400,H=108
 const {rect:R,disk:D,plus:star,c}=brush(canvas,W,H)
 const rnd=seeded(1163+r*93)
 const pal=palettes[r]
 const [top,sky,glow,haze,cc,cw,far,peak,shade,woods,pine1,pine2,black,leaf,lit,sun,ground1,ground2,grass]=pal
 const bg=c.createLinearGradient(0,0,0,84)
 ;[top,sky,glow,haze].forEach((v,i)=>bg.addColorStop([0,.38,.78,1][i],v))
 R(0,0,W,H,bg)
 if(r>=2&&!cover){
  for(let n=0;n<89;n++){
   const x=rnd(W),y=rnd(60)
   c.globalAlpha=.25+rnd()*.72
   if(n<11)star(x,y,1,cw);else R(x,y,1,1,cw)
  }
  c.globalAlpha=1;D(259,23,12,12,'#fff5d6')
  if(r===4)D(255,20,11,11,'#36428b')
 }
 function cloud(x,y,a){
  for(let i=0;i<2;i++){
   const col=i?cw:cc
   let tx=x+i*2,ty=y-3*i
   R(tx-a,ty,2*a,3,col)
   for(let [mx,sz] of [[-.78,.15],[-.5,.31],[-.24,.39],[0,.66],[.31,.4],[.51,.31],[.78,.15]]){
    const w=Math.round(a*sz*.59)
    D(Math.round(tx+mx*a),ty-Math.floor(w*.4),w+1,Math.round(w*.93),col)
   }
   R(tx-a+5,ty+4,a*1.5,1,col)
   R(tx-a-7,ty+2,9,1,col)
  }
 }
 c.globalAlpha=r===4?.36:.92
 for(const [x,y,w] of [[8,18,22],[68,33,35],[18,39,51],[112,22,12],[144,12,11],[211,7,11],[257,16,16],[291,31,27],[342,40,42],[388,19,34],[166,60,53],[235,55,33],[80,57,40]])cloud(x,y,w)
 c.globalAlpha=1
 // Folds and lit faces of distant peaks
 function ridge(x,y,w,colA,colB,snow){
  const edge=w/Math.max(1,84-y)
  let seam=0
  for(let h=0;h<85-y;h++){
   const dx=Math.floor(h*edge)+rnd(3), split=Math.floor(h*edge*.42)+seam
   seam=Math.max(-3,Math.min(3,seam+rnd(3)-1))
   R(x-dx,y+h,dx*2+1,1,colA)
   R(x+split,y+h,dx-split+1,1,colB)
   if(h>5&&h%3!==1)R(x-dx*.55,y+h,dx*.22,1,colB)
   if(snow&&h<snow+2){
    for(let j=-dx;j<=dx;j++)if(h<Math.round(snow+1.9*Math.sin(j*.66)-Math.abs(j*.18)))R(x+j,y+h,1,1,j<split?cw:cc)
   }
  }
 }
 ;[[-2,36],[42,46],[88,36],[114,50],[154,40],[202,52],[244,40],[274,42],[356,35],[402,42]].forEach(([x,y])=>ridge(x,y-(r===3?15:0),57,far,peak,r===3?14:7))
 ;[[7,48],[60,46],[125,53],[172,60],[250,50],[329,51],[394,34]].forEach(([x,y])=>ridge(x,y-(r===3?8:0),51,peak,shade,r===3?11:0))
 function trees(x,y,w,base,col,b=1){
  for(let j=0;j<w;j+=b){
   const top=y+Math.round(4*Math.sin((j+x)*.064))+rnd(4)
   R(x+j,top,b,Math.max(base-top,1),col)
   if(!rnd(3))R(x+j,top-2,b,3,col)
  }
 }
 trees(0,69,400,108,woods)
 function wall(x,y,w,h){
  const stone=r>=3?'#ccc0ec':'#f9e2bb',side=r>=3?'#8377cb':'#ad99a1'
  R(x-1,y,w+2,h,shade);R(x,y,w,h,stone)
  R(x+Math.floor(w*.61),y,Math.ceil(w*.39),h,side)
  R(x,y+1,w,1,'#bb8877')
  for(let i=0;i<w*h/21;i++)R(x+rnd(w-1),y+rnd(h),2,1,rnd(2)?'#fff8d4':side)
  for(let j=0;j<w;j+=4){R(x+j,y-2,2,3,stone);R(x+j+2,y-2,1,3,side)}
  for(let u=0;u<Math.floor(h/9);u++)for(let j=0;j<Math.floor(w/5);j++){
   let xx=x+2+5*j, yy=y+3+8*u
   R(xx,yy,1,4,shade)
   if(r>=2)R(xx,yy+1,1,2,'#fff19f')
  }
 }
 function turret(x,y,w,height,roof,flag=false){
  let d=Math.floor(w/2),xx=x-d
  wall(xx,y,w,height)
  R(xx-1,y,w+2,1,'#fcf3ce')
  R(xx-1,y-1,w+2,1,'#61344a')
  for(let j=0;j<roof;j++){
   let a=Math.floor((j/roof)**1.32*(d+2))
   R(x-a,y-roof+j,1+a*2,1,r===4?'#4a409c':'#932942')
   R(x-a,y-roof+j,a+1,1,r===4?'#9a83f9':'#ed4c43')
   if(a>=2)R(x-a,y-roof+j,1,1,r===4?'#ffdf90':'#ffac67')
  }
  R(x,y-roof-3,1,4,'#72485d');R(x,y-roof-3,1,1,'#ffe46d')
  if(flag){R(x+1,y-roof-3,5,3,'#f3483f');R(x+6,y-roof-2,4,3,'#bf3547');R(x+9,y-roof-1,3,1,'#ff5b4d')}
 }
 function castle(x,y){
  for(let j=0;j<38;j++){let w=28+Math.round(6*Math.sqrt(j)+rnd(5));R(x-w,y+j,w*2,1,pine2);R(x-w+1,y+j,w/2,1,woods)}
  turret(x+8,y-37,7,31,12)
  turret(x-8,y-26,7,20,12)
  turret(x+1,y-39,11,28,17,true)
  turret(x+14,y-26,9,23,12,true)
  wall(x-17,y-18,35,18)
  turret(x-19,y-23,7,24,12,true)
  turret(x-9,y-15,9,16,11)
  turret(x+22,y-17,7,18,10)
  wall(x-23,y-7,48,8)
  turret(x+10,y-13,7,14,10)
  D(x+1,y-4,3,4,'#594665');R(x-2,y-4,7,6,'#594665')
  R(x-23,y+1,47,1,lit)
  for(let i=0;i<10;i++)R(x-32+rnd(70),y+1+rnd(6),2,7+rnd(7),woods)
 }
 if(r===0||r===4)castle(cover?315:r===4?181:172,74)
 if(r===2){turret(171,46,10,34,13,true);R(165,52,12,6,'#b54459');R(165,65,12,6,'#b54459');R(167,47,8,4,'#fff782')}
 function pine(x,y,h,col,bright){
  R(x-1,y-h,2,h,col)
  for(let j=0;j<4;j++){
   let step=Math.max(3,Math.floor(h/4)), a=Math.floor(y-h+j*h/6)
   for(let k=1;k<=step+2;k++){
    const w=Math.floor((k/step)*(.10+.024*j)*h)
    R(x-w,a+k,2*w+1,1,col)
    if(bright&&k<step)R(x-w,a+k,Math.max(1,w*.62),1,bright)
   }
  }
 }
 for(let j=0;j<138;j++){
  let x=rnd(W),y=78+rnd(8)
  if(cover?x>261&&x<346:(r===0||r===4||r===2)&&x>146&&x<207)continue
  pine(x,y,6+rnd(r===1?38:16),rnd(2)?woods:pine1)
 }
 // The river and broken reflections
 R(0,81,W,26,r===2?'#706ed0':r===4?'#5851a8':'#5bbade')
 for(let j=0;j<164;j++)R(rnd(W),81+rnd(23),1+rnd(11),1,[cc,cw,peak,woods][rnd(4)])
 for(let side of [-1,1]){
  let at=side<0?0:399
  for(let i=0;i<201;i++){
   const x=at-side*i, y=Math.round(65+30*(i/184)+Math.sin(i*.071)*2)+rnd(2)
   R(x,y,1,108-y,leaf)
   R(x,y,1,4,lit);R(x,y,1,1,sun)
   if(i%7===0)pine(x,y+3,Math.floor((1-i/204)*23)+rnd(6),pine2,pine1)
  }
 }
 function house(x,y,w){
  let a=w>>1
  R(x-a,y-w,w,w,'#f9cf88');R(x+1,y-w,a,w,'#c88664')
  R(x-1,y-4,3,4,black)
  for(let k=0;k<=a+1;k++){R(x-k,y-w+k-4,k*2+1,1,'#a53646');R(x-k,y-w+k-4,k+1,1,'#ef5840')}
  R(x+a-2,y-w-4,1,4,'#78495c')
 }
 if(r===0){house(100,79,9);house(86,78,13);house(71,78,9);house(118,83,8)}
 if(r===3){R(78,66,25,14,black);R(77,64,27,3,'#87597a');R(79,66,3,14,'#b98074');R(99,66,3,14,'#b98074');R(83,70,2,3,'#ffbb63')}
 for(let side of [-1,1]){
  for(let i=0;i<17;i++){
   let x=rnd(63);if(side===1)x=399-x
   pine(x,92,14+rnd(24),pine2,leaf)
  }
  for(let [xx,h] of [[51,36],[38,53],[21,43],[9,77],[0,86]])pine(side<0?xx:399-xx,93,h+(r===1?13:0)+rnd(9),black,pine2)
 }
 function bush(x,y,s){
  D(x,y,s,s,ground1)
  D(x,y-s*.2,Math.round(s*.97),Math.floor(s*.69),ground2)
  for(let j=0;j<20;j++){
   let dx=rnd(2*s)-s,dy=-Math.floor(Math.sqrt(s*s-dx*dx))
   D(x+dx,y+dy+rnd(4),2,1,rnd(3)?leaf:lit)
  }
 }
 for(let j=0;j<47;j++){let x=rnd(110);bush(j%2?x:399-x,93+rnd(7),4+rnd(9))}
 for(let x=0;x<W;x++){
  let y=(cover?97:91)+Math.floor(2*Math.sin(x*.068)+2*Math.cos(x*.018))
  R(x,y,1,H-y,ground1);R(x,y,1,rnd(4)+4,ground2);R(x,y,1,rnd(4)+1,grass)
  if(!rnd(2))R(x,y-rnd(3),1,3,grass)
  if(!rnd(3))R(x,y,1,1,sun)
  if(!rnd(8)){let a=y-rnd(6)-1;R(x,a,1,y-a+1,leaf);star(x,a,1,['#fff2b0','#ffaf43','#ff7594','#fffbde'][rnd(4)]);R(x,a,1,1,'#ffd153')}
 }
 if(cover){
  for(let x=0;x<W;x++)R(x,103+rnd(5),1,5,black)
 }
 for(let [x,y] of [[94,19],[86,15],[104,12],[271,23],[281,19],[52,37]]){
  R(x-2,y,2,1,pine2);R(x,y+1,1,1,pine2);R(x+1,y,2,1,pine2)
 }
}

function logo(canvas){
 const {rect:R,c}=brush(canvas,264,50)
 const glyph=document.createElement('canvas')
 const {rect:q,c:g}=brush(glyph,264,50)
 let ox=0
 const line=(x,y,w,h)=>q(ox+x*2,6+y*2,w*2,h*2,'white')
 const b=()=>{line(0,0,2,8);line(6,0,2,8);line(2,2,4,2);line(2,6,4,2)}
 const v=()=>line(12,0,2,9)
 const oo=(x,y,w,h)=>{line(x+1,y,w-2,2);line(x,y+1,2,h-2);line(x+1,y+h-2,w-2,2);line(x+w-2,y+1,2,h-2)}
 const jj=(x,y,w)=>{line(x,y,w,2);line(x+(w>>1)-1,y+2,2,1);for(let i=0;i<3;i++){line(x+(w>>1)-3-i,y+3+i,3,1);line(x+(w>>1)+i,y+3+i,3,1)}}
 ox=25;oo(2,0,10,8);line(0,9,14,2);line(6,11,2,5)
 ox=61;line(0,1,9,2);line(7,3,2,4);line(0,7,9,2);line(0,9,2,4);line(2,12,7,2);line(12,0,2,16)
 ox=97;line(0,0,9,2);line(0,2,2,4);line(7,2,2,4);line(0,6,9,2);line(11,0,2,9);line(13,3,2,2)
 line(2,9,11,2);line(11,11,2,1);line(2,12,11,1.5);line(2,13.5,2,1);line(2,14.5,11,1.5)
 ox=137;oo(1,0,8,6);line(0,7,10,2);line(5,9,2,3);line(9,10,4,1.5);line(12,0,2,13);line(2,12,2,4);line(4,14,10,2)
 ox=173;jj(0,1,9);v();line(8,3,4,2);oo(3,9,10,7)
 ox=209;line(0,2,7,2);line(0,4,2,9);line(2,11,5,2);line(8,0,2,16);line(12,0,2,16);line(10,6,2,2)
 const mask=g.getImageData(0,0,264,50).data
 let spots=[]
 for(let i=0;i<mask.length;i+=4)if(mask[i+3])spots.push([i/4%264,Math.floor(i/(264*4))])
 const coat=(radius,y,col)=>{for(let [xx,yy] of spots)R(xx-radius,yy+y-radius,radius*2+1,radius*2+1,col)}
 coat(4,4,'#142442');coat(4,0,'#142442');coat(2,4,'#49283d');coat(1,3,'#b36432');coat(1,0,'#713e2b')
 for(const [x,y] of spots)R(x,y,1,1,!mask[((y-1)*264+x)*4+3]?'#ffffff':!mask[((y+1)*264+x)*4+3]?'#f39c35':y<18?'#fffbdc':y<24?'#fff2a5':y<31?'#ffdf69':'#ffc345')
 function glint(x,y,s){
  for(let j=-s;j<=s;j++){
   let a=Math.floor(s*.75*(1-Math.pow(Math.abs(j/s),.39)))
   R(x-a-1,y+j,2*a+3,1,'#283059')
   R(x-a,y+j,2*a+1,1,'#ffb225')
   R(x-a,y+j,a+1,1,'#ffec74')
   if(a>1)R(x-a+1,y+j,a+1,1,'#fffbe4')
  }
 }
 glint(12,22,12);glint(251,24,12);glint(239,9,5);glint(7,37,5)
}

export {colors,brush,heads,bodies,weapons,hero,glyphs,paintLand,logo}
