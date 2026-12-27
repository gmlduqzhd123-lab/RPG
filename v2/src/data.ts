import data from './words.json'

export const topics=['맞춤법과 받침','헷갈리는 낱말','띄어쓰기','표준어와 외래어','관용 표현과 속담','맞춤법과 어미','한자어와 동음이의어','높임말과 인사','사자성어','교과 어휘','우리말과 이름','소리와 모양','띄어쓰기 심화','반대말과 비슷한 말','자연스러운 문장','속담과 관용 표현','발음과 외래어','맞춤법 점검','다듬은 말','심화 어휘','관용구·속담·사자성어']
const cut=[50,100,135,170,200,260,320,355,400,460,510,560,600,660,710,760,800,860,910,960,1000]
// The one-based index is the original material number. Equal spellings can teach different senses.
export const words=data.list.map(([page,word,meaning,example,answer,...wrong],i)=>({
 id:String(i+1),no:i+1,page,vol:Math.floor(i/200)+1,topic:cut.findIndex(n=>i<n),word,meaning,example,answer,wrong
}))
export const story=[[527,550],[540,87],[557,305],[521,545],[195,618],[518,164],[959,696],[622,454],[967,63],[530,999]].map(pair=>pair.map(n=>n-1))
export const cues=['사뿐사뿐','모락모락','두리번두리번','폴짝폴짝','돌다리도 두들겨 보고 건너라','졸졸','질서','용감하다','귀를 기울이다','조마조마']
export const catalog={version:data.key,label:data.label}
export const jobs=[
 {name:'전사',ability:'회전 베기',style:'가까이에서 검을 휘둘러요',tip:'주변을 크게 베고 2초 동안 피해를 막아요.',hp:118,atk:15,reach:57,cool:.46,hex:'#fd8a5c'},
 {name:'마법사',ability:'별똥별',style:'멀리서 마법을 발사해요',tip:'적이 모인 자리에 별똥별이 터져요.',hp:84,atk:18,reach:158,cool:.59,hex:'#bca0ff'},
 {name:'힐러',ability:'햇살 정원',style:'빛으로 공격하며 회복해요',tip:'체력을 35% 채우고 주위의 적에게 빛을 쏴요.',hp:99,atk:13,reach:132,cool:.51,hex:'#86f5af'}
]
export const pets=[
 {name:'모리',key:'cat',desc:'70걸음 안의 전리품을 모아 줘요.',need:1},
 {name:'토리',key:'rabbit',desc:'빠르게 달리고 공격을 더 자주 해요.',need:4},
 {name:'초롱',key:'bird',desc:'5초마다 체력의 5%를 채워 줘요.',need:6}
]
export const areas=['종달새 마을','민들레 들판','졸졸 개울','노을 풍차 언덕','메아리 동굴']
export const themes=['#aee064','#d8e575','#9eecd4','#ffce7c','#cbacf9']
export const minQuest=[0,2,4,6,8]
export const npcNames=['모리','보리','솔아','로하','다리 장인 단비','초롱지기 별이','풍차지기 루','기사 새봄','길잡이 돌돌','책방지기 담이']
export const greetings=[
 '종에서 낱말이 달아났다냥! 발자국을 따라가 보자.',
 '꿀빵 한 조각이면 힘이 불끈! 마을에서는 천천히 쉬어 가렴.',
 '우리 양들이 모여서 자는 모습 좀 봐. 솜구름 같지?',
 '어떤 장비가 어울릴까? 모험에 필요한 걸 골라 봐.',
 '여울 위에 다리를 놓는 건 내 일이야. 빠진 판자가 없나 늘 살펴야 해.',
 '반딧불이는 빛으로 친구에게 인사해. 작은 불빛을 따라가 봐.',
 '풍차가 빙글빙글! 바람이 제일 먼저 찾아오는 언덕이야.',
 '적이 뛰어오르면 빨간 원 바깥으로 피하는 거야. 나도 연습 중이야!',
 '바위벽에 대고 “안녕” 하면 누가 대답할까? 바로 네 목소리야.',
 '모은 낱말을 꺼내 볼래? 낯선 말은 한 번 더 연습해 보렴.'
]
export type Task={title:string,zone:number,npc:number,goal:string,what:string,intro:string,outro:string,count:number,reward:number}
const quest=(title:string,zone:number,npc:number,goal:string,what:string,intro:string,outro:string,count:number,reward:number):Task=>({title,zone,npc,goal,what,intro,outro,count,reward})
export const tasks=[
 quest('덤불 속 꼬리',0,0,'모리에게 사뿐사뿐 다가가기','모리','잎 사이에 꼬리가 보여요. 고양이가 놀라지 않게 사뿐사뿐 걸어요.','내 이름은 모리야! 커다란 말랑이가 소리 종을 꿀꺽 삼켰어. 흩어진 낱말을 모아 종을 되찾자냥!',1,1),
 quest('달아난 아침 빵',0,1,'달아나는 빵 잡기','빵','갓 구운 빵에서 김이 모락모락! 빵이 오븐에서 튀어나와 마을을 뛰어다녀요.','마지막 빵을 잡았네! 들판에도 소란이 일었어. 양치기 솔아를 찾아봐.',3,6),
 quest('길 잃은 양 떼',1,2,'양을 모아 솔아에게 데려가기','양','두리번두리번, 들판에 양 세 마리가 흩어졌어요. 가까이 가서 부르면 따라와요.','세 마리 다 무사하구나. 그런데 저쪽 풀밭이 들썩여. 말랑이들을 덮은 안개를 걷어 줘!',3,16),
 quest('통통 튀는 풀밭',1,7,'들판의 몬스터 물리치기','몬스터','폴짝폴짝 뛰는 몬스터가 빨간 원을 노려요. 재빨리 벗어나서 공격해요.','풀밭이 조용해졌어. 토끼 토리가 너를 따라가고 싶대. 개울에서 단비를 만나 봐.',4,2),
 quest('흔들리는 다리',2,4,'널빤지를 모아 다리 고치기','널빤지','돌다리도 두들겨 보고 건너라! 널빤지가 빠졌어요. 왼쪽 강가에서 찾아 다리를 튼튼하게 만들어요.','이제 다리를 건널 수 있어. 물을 따라가다 보면 반딧불이가 있는 풀숲이 나올 거야.',3,11),
 quest('빛을 따라 졸졸',2,5,'건너편의 반딧불이 모으기','반딧불이','졸졸 흐르는 물소리를 따라 다리를 건너요. 빛나는 반딧불이를 찾아요.','초롱새가 깨어났어! 함께 다니면 상처를 돌봐 줄 거야. 저 언덕 풍차는 왜 멈췄지?',4,21),
 quest('멈춰 버린 풍차',3,6,'날개 스위치를 1 → 2 → 3으로 켜기','스위치','순서가 뒤섞였어요. 질서를 되찾아 줘요. 풍차 앞의 번호를 보고 차례대로 스위치를 켜요.','풍차가 바람을 타고 돌아가! 저 아래 동굴을 가린 안개도 흩어졌어.',3,7),
 quest('기사의 첫 임무',3,7,'언덕의 몬스터 물리치기','몬스터','“정말 용감하다!” 기사가 앞장섰어요. 함께 길을 막은 안개를 걷어 내요.','네가 옆에 있어서 큰 힘이 됐어. 동굴 열쇠를 줄게. 그 안에는 목소리를 따라 하는 돌이 있어.',4,3),
 quest('돌이 들려준 대답',4,8,'메아리 수정을 순서대로 울리기','수정','귀를 기울이자 “해, 달, 별” 소리가 들려요. 같은 순서로 수정을 울려요.','안쪽에서 딸꾹질 소리가 들려! 꿀꺽이 몸을 감싼 보라색 안개를 걷어 내 줘.',3,13),
 quest('종을 삼킨 꿀꺽이',4,0,'거대 말랑이 꿀꺽이 구하기','꿀꺽이','소리 종을 삼킨 꿀꺽이가 아플까 봐 조마조마해요. 빨간 원과 작은 말랑이를 조심해요!','딸꾹… 댕! 소리 종이 다시 울려. 마을의 소리나무에 낱말 꽃이 활짝 피었어. 네가 해냈다냥!',1,4)
]
export const kinds=['무기','모자','옷','신발','반지','간식']
export const symbols=['sword','hat','body','boot','ring','pot']
export const tiers=['초보','고급','희귀','영웅','전설']
export const tierColors=['#e3e0d5','#82edab','#77d8ff','#dba3ff','#ffcf55']
export const items=[
 '나무 연습봉','민들레 장검','바람의 창','메아리 지팡이','새벽의 성검',
 '밀짚모자','꿀빵 두건','바람깃 투구','요정의 화관','종달새 왕관',
 '누빈 조끼','강물 망토','나뭇잎 옷','수정 갑옷','무지개 갑옷',
 '여행용 신발','토끼 장화','물결 구두','바람 장화','하늘 신발',
 '풀잎 반지','반딧불 반지','달빛 반지','소리 반지','햇살 반지',
 '빨간 사과','따끈한 꿀빵','산딸기 주스','구름 푸딩','달빛 케이크'
].map((name,id)=>{
 const slot=Math.floor(id/5),tier=id%5
 const value=[[1,4,8,13,19],[5,12,20,30,42],[1,3,5,7,10],[3,8,12,17,25],[6,12,22,32,45],[24,45,75,110,190]][slot][tier]
 const desc=['공격력 +','최대 체력 +','받는 피해 −','이동 속도 +','기술 위력 +','체력 회복 +'][slot]+value+(slot===4?'%':'')
 return {id,name,slot,tier,value,desc,cost:slot===5?[4,7,10,14,20][tier]:[8,18,32,52,75][tier]}
})
export const mobs=[
 {name:'이슬 말랑이',shape:'slime',tint:0,hp:37,atk:11,speed:24,reach:34,xp:8},
 {name:'통통버섯',shape:'shroom',tint:1,hp:50,atk:14,speed:28,reach:39,xp:10},
 {name:'돌돌 집게',shape:'crab',tint:2,hp:70,atk:17,speed:32,reach:40,xp:12},
 {name:'물방울 정령',shape:'slime',tint:3,hp:62,atk:16,speed:35,reach:51,xp:11},
 {name:'바람 박쥐',shape:'bat',tint:4,hp:88,atk:21,speed:48,reach:45,xp:14},
 {name:'호박 골렘',shape:'rock',tint:5,hp:121,atk:23,speed:27,reach:53,xp:16},
 {name:'그늘 날개',shape:'bat',tint:6,hp:104,atk:24,speed:44,reach:53,xp:17},
 {name:'수정 골렘',shape:'rock',tint:7,hp:137,atk:26,speed:32,reach:56,xp:19},
 {name:'거대 말랑이 꿀꺽이',shape:'slime',tint:8,hp:1050,atk:32,speed:36,reach:68,xp:100}
]
