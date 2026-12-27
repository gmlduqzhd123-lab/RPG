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
function icon(type,sz=20){return `<canvas data-glyph="${type}" width="10" height="10" style="width:${sz}px;height:${sz}px" aria-hidden="true"></canvas>`}
function drawIcon(node){
 const t=node.dataset.glyph
 brush(node,10,10).draw(glyphs[t]||glyphs.spark)
}
