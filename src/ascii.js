// Literal monospace ASCII cards, separate from the landscape layer
const drawings={
 cat:String.raw`
  /\___/\
 ( o   o )
 (   ^   )  )
  |  ~  |  /
 (__)_(__)/
`,
 bread:String.raw`
    )  )  )
   .-------.
  / / / / / \
 (___________)
  '---------'
`,
 bridge:String.raw`
 |           |
 |\_________/|
 |=|=|=|=|=|=|
 |           |
 ~~~ ~~~ ~~~ ~
`,
 blob:String.raw`
      .--.
   .-'    '-.
  /  o    o  \
 (     --     )
  '----------'
`,
 well:String.raw`
     /^^^\
   /_______\
    |--O--|
    |  U  |
   [_|_|_|_]
   [|_|_|_|]
`,
 map:String.raw`
  __    ____
 /  \__/   /
/ X..   . /
\   :../  \
 \___/\___/
`,
 lamp:String.raw`
   .---.
  /_____\
   | * |
   |(*)|
  '-----'
     |
`,
 bat:String.raw`
 .-._     _.-.
 /    \^/    \
 |/\/ o o \/\\
     \_v_/
      ^ ^
`,
 mill:String.raw`
  \\    //
   \\  //
  ---()---
   //[]\\
  //|  |\\
  __|__|__
`,
 owl:String.raw`
  /\_____ /\
 ( (o) (o) )
  \   V   /
  /|_____|\ 
   \_____/
    ^^ ^^
`,
 mush:String.raw`
    .-----.
  .' o  O  '.
 ( O .--. o  )
  '-|o  o|--'
    | __ |
    '----'
`,
 fox:String.raw`
  /\     /\
 /  '---'  \
 \  o   o  /
  '.  Y  .'  /|
  / '---' \_/ /
  (_)___(_)__/
`,
 thorn:String.raw`
  \/   ,   \/
  /\_ /|\ _/\
     (o o)
  ><--\_/--><
    \_| |_/
`,
 boat:String.raw`
      |>
     /|\
    / | \
   /__|__\
  \_______/
 ~~ ~~~ ~~~
`,
 crab:String.raw`
  (\/)   (\/)
   \\ o o //
   /-------\
  =|   ^   |=
  /'-------'\
 / /       \ \
`,
 fish:String.raw`
     _/|_
   .'    '.  /|
  / o   )) \/ |
  \     )) /\ |
   '.___.'   \|
`,
 book:String.raw`
  ____  ____
 /___ \/ ___\
 | -- || -- |
 | -- || -- |
 |____||____|
      \/
`,
 shell:String.raw`
   .------.
  /\\ || //\
 (  \\||//  )
  \  (oo)  /
   '-.__.-'
`,
 mine:String.raw`
    /\/\/\
   /______\
  / |    | \
 /  |_|__|  \
    /====\
   /======\
`,
 anvil:String.raw`
      ___
     |___|
   *   | *
===========
  \_____/
   /___\
`,
 rock:String.raw`
    ______
   /_____/\
  | o  o | |
 [|  __  |/]
  /______\
  [_]  [_]
`,
 box:String.raw`
   _________
  /_______/|
  |===@===||
  |   |   |/
  '-------'
`,
 castle:String.raw`
      |>
     /_\
 |~| | | |~|
 | |_| |_| |
 |   ___   |
 |__|   |__|
`,
 armor:String.raw`
    _____
   /__|__\
   |=====|
    \|||/
  /|__V__|\
 [_|_____|_]
`,
 key:String.raw`
   __
  /  \______
 ( () ____  |
  \__/   |_|'
`,
 bell:String.raw`
      o
    /---\
   |     |
  /       \
 '---------'
     (_)
`,
 dragon:String.raw`
  /\_/\    /|
 < o o >  /_|
  \_^_/  /  |
  /   \_/__/
 (     )  /)
  ^^ ^^~~-'
`,
 win:String.raw`
    *   *
  .-------.
  |   *   |
  |===#===|
  |   |   |
  '-------'
`,
 camp:String.raw`
   (   )  )
    ) (  (
   (  ( ) )
    \_V__/
   ==/ \==
`
}
function artBox(key,reverse,caption){
 const label={cat:'고양이',bread:'갓 구운 빵',bridge:'다리',blob:'말랑이',well:'우물',map:'지도',lamp:'등불',bat:'박쥐',mill:'풍차',owl:'부엉이',mush:'버섯',fox:'여우',thorn:'가시덩굴',boat:'돛단배',crab:'게',fish:'물고기',book:'책',shell:'조개',mine:'광산',anvil:'망치',rock:'바위',box:'상자',castle:'성',armor:'갑옷',key:'열쇠',bell:'종',dragon:'용',win:'보물 상자',camp:'모닥불'}
 const rows=drawings[key].trimEnd().split(String.fromCharCode(10)).slice(1).map(x=>x.trimEnd())
 const w=Math.max(...rows.map(x=>x.length))
 const text=rows.map(row=>row.padEnd(w).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')).join(String.fromCharCode(10))
 return `<div class="glyphbox${reverse?' beast':''}"><pre role="img" aria-label="${label[key]} 문자 그림">${text}</pre>${caption?`<div class="foename">${caption}</div>`:''}</div>`
}
