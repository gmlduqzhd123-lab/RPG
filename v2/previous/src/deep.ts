// Each line is spoken as the action takes place. Numbers refer to the five books.
export type Beat={id:number,x:number,y:number,kind:string,label:string,line:string}
const spot=(x:number,y:number,kind:string,label:string,id:number,line:string):Beat=>({x,y,kind,label,id,line})
const beat=(id:number,line:string)=>spot(0,0,'','',id,line)
export const deep:Beat[][]=[
 [
  spot(305,336,'pearl','첫 말방울',538,'보글보글! 물속에서 작은 방울이 솟아올라요.'),
  spot(467,263,'pearl','빛나는 말방울',517,'반들반들 윤이 나는 진주가 보여요.'),
  spot(693,362,'calf','아기 고래',537,'후루룩! 고래가 말방울을 들이마셨어요.')
 ],
 [
  spot(784,300,'hoop','첫 고리',160,'둥근 고리 모양의 물길로 쏙!'),
  spot(653,222,'hoop','두 번째 고리',480,'꼬리가 물을 차자 물보라가 튀어요!'),
  spot(513,332,'hoop','세 번째 고리',934,'신속하다! 벌써 반을 지났어요.'),
  spot(358,406,'hoop','네 번째 고리',826,'거꾸로 한 바퀴 돌아요!'),
  spot(180,298,'hoop','마지막 고리',482,'너른바다가 눈앞에 펼쳐져요!')
 ],
 [
  spot(243,312,'net','그물코',620,'촘촘한 그물에 새끼 거북이 걸렸어요.'),
  spot(426,396,'net','굵은 밧줄',601,'굵은 밧줄도 싹둑! 조금만 더 힘내요.'),
  spot(569,258,'net','남은 끈',838,'마지막 끈을 끊자 거북이 헤엄쳐 나와요!')
 ],
 [
  beat(633,'갑자기 가시복의 몸이 부풀어요!'),beat(602,'두꺼운 가시가 하나씩 빠져요.'),beat(660,'드디어 자유를 찾은 가시복이 길을 열어 줘요.')
 ],
 [
  spot(223,266,'spout','물기둥',825,'물기둥이 바위를 산산이 부숴요!'),
  spot(420,367,'spout','쌍둥이 물기둥',356,'한 번에 바위가 둘! 일석이조예요.'),
  spot(583,270,'spout','마지막 물기둥',840,'막힌 산호 길을 뚫었어요!')
 ],
 [
  beat(948,'가오리가 물방울을 여러 갈래로 분산시켜요!'),beat(949,'한쪽으로 기운 가오리가 균형을 찾아요.'),beat(843,'모래가 가라앉고 물이 맑아졌어요.')
 ],
 [
  spot(210,358,'fish','첫 빛물고기',902,'어둠 속 길잡이가 되어 물고기를 이끌어요.'),
  spot(371,243,'beacon','빈 등불',846,'물고기가 자리를 잡자 앞길이 밝아져요.'),
  spot(543,393,'fish','둘째 빛물고기',801,'가까이 다가가니 지느러미를 흔들어요.'),
  spot(680,249,'beacon','큰 등불',630,'흐리던 집들이 뚜렷하게 보여요.')
 ],
 [
  beat(382,'먹물이 가득해 어디가 어딘지 오리무중이에요!'),beat(945,'먹빛 물방울이 둥글게 확산돼요.'),beat(955,'우릴 향한 문어의 신뢰가 싹텄어요.')
 ],
 [
  spot(216,325,'starfish','작은 별',502,'꼬마 고래의 등에 잔별이 반짝여요.'),
  spot(336,208,'starfish','분홍 별',495,'아롱다롱 고운 무늬가 생겨요.'),
  spot(473,295,'starfish','푸른 별',542,'알록달록 별빛이 꼬리를 따라와요!'),
  spot(373,421,'starfish','금빛 별',191,'티끌 모아 태산! 작은 빛이 모여 바다를 밝혀요.'),
  spot(600,362,'starfish','큰 별',643,'함께 힘을 모아 어미 고래에게 가요!')
 ],
 [
  beat(973,'바다를 홀로 지키느라 어깨가 무거웠대요.'),
  beat(974,'이제 어깨를 나란히 하고 같이 헤엄쳐요.'),
  beat(956,'작은 거북과 고래의 우정이 검은 물살을 밀어내요.'),
  beat(960,'먹구름이 걷히고 바다에 평화가 찾아왔어요.')
 ]
]
export const seaBoss:Record<number,number>={33:24,35:25,37:26,39:27}
export const seaWords=deep.flatMap(list=>list.map(a=>a.id))
export const swimRace=(q:number)=>q===31||q===38
export const raceTime=(q:number)=>q===31?10:9
export const deepSites=(id:number)=>[30,31,32,34,36,38].filter(q=>Math.floor(q/2)===id)
export const waveNames=['가시 부채','겹물결','먹물 소용돌이','큰 너울']
// Predictable paths, independent of frame rate. One stream always aims at the diver.
export function volley(n:number,turn:number){
 const pattern=n===27?turn%3:n-24
 const speeds=n===27?107:90
 const rays:{angle:number,speed:number,bend:number,delay:number}[]=[]
 function add(angle:number,bend=0,delay=0){rays.push({angle,speed:speeds,bend,delay})}
 if(pattern===0){for(let i=-2;i<=2;i++)add(i*.43)}
 else if(pattern===1){for(let i=0;i<2;i++)for(let j=-1;j<2;j++)add(j*.53+(i?.23:0),0,i*.52)}
 else{for(let i=0;i<8;i++)add(i*Math.PI/4,i%2?.58:-.58);add(0)}
 return rays
}
