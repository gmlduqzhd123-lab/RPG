// Each investigation reveals observations before the answer choices.
function caseFile(no,task,sites,clues,choices,question,hint){
 const q=qlist[no-1]
 q.survey={task,sites:sites.split('|'),clues:clues.split('|')}
 q.options=choices.split('|');q.task=question;q.hint=hint
}
caseFile(6,'세 곳을 조사해서 지도에 쓸 재료를 찾아요.',
 '부엌|빵 선반|벽난로',
 '소금으로 그은 선은 빗물에 녹아 사라졌어요.|설탕으로 쓴 글은 빵과 같은 색이라 안 보여요.|숯으로 그린 까만 고양이는 물을 뿌려도 남아 있어요.',
 '소금|설탕|숯','젖어도 글씨가 남았던 재료는 무엇일까요?','벽난로에 남은 검은 조각을 살펴봐요.')
caseFile(16,'세 갈래 길에서 보리와 여우의 흔적을 찾아요.',
 '왼쪽 길|가운데 길|오른쪽 길',
 '작은 깃털 옆에 다람쥐가 도토리를 묻고 있어요.|여우 발자국은 있지만 옆에는 꽃잎만 쌓였어요.|여우 발자국 한가운데에 초록 깃털이 꽂혀 있어요.',
 '왼쪽 길|가운데 길|오른쪽 길','보리와 여우가 모두 지나간 길은 어디일까요?','깃털은 보리가, 발자국은 여우가 남겼어요. 두 흔적이 겹친 곳을 골라요.')
caseFile(26,'비늘 세 조각을 살펴보고 숨은 글자를 찾아요.',
 '머리 비늘|몸통 비늘|꼬리 비늘',
 '머리에는 ‘문’이 새겨져 있어요.|몸통에는 ‘은’이 보여요.|꼬리에는 ‘숨’이 있어요. “거울 속에선 꼬리가 먼저야!”',
 '숨은 문|문은 숨|은빛 문','꼬리부터 머리까지 글자를 차례로 읽어 봐요.','꼬리, 몸통, 머리 순서로 한 글자씩 읽어요.')
qlist[25].intro='해파리 등대의 빛을 받은 물고기가 몸을 뒤집어요. 유리 비늘마다 글자가 하나씩 숨어 있어요.'
caseFile(38,'세 상자를 흔들어 귀마개 속에 넣을 재료를 찾아요.',
 '나무 상자|유리 상자|쇠 상자',
 '포슬포슬한 흰 뭉치가 가득해요. 흔들어도 조용해요.|동그란 구슬이 데굴데굴, 딱딱! 소리를 내요.|얇은 쇳조각들이 서로 부딪치며 쨍쨍 울려요.',
 '나무 상자|유리 상자|쇠 상자','부드럽고 소리가 나지 않는 양털이 든 상자는요?','조용하고 폭신한 상자를 찾아요.')
caseFile(44,'세 열쇠를 꺼내 색깔과 이의 개수를 확인해요.',
 '해 열쇠|달 열쇠|별 열쇠',
 '해 열쇠는 금색이에요. 이가 세 개예요.|달 열쇠는 은색이에요. 이가 세 개예요.|별 열쇠는 은색이에요. 이가 두 개예요.',
 '해 열쇠|달 열쇠|별 열쇠','은색이고 이가 세 개인 열쇠는요?','달빛을 닮은 열쇠를 자세히 살펴봐요.')
const trailActions=[
 ['방패로 빗방울을 막고','지팡이 끝에 불을 켜고','종이를 살살 말리며'],
 ['검으로 긴 풀을 젖히고','바람으로 낙엽을 날리고','풀잎에 맺힌 이슬을 걷으며'],
 ['방패에 빛을 반사해','작은 빛을 띄워','물고기를 안심시키며'],
 ['두 팔로 상자를 들고','상자를 공중에 띄워','천을 깔고 조심스럽게'],
 ['갑옷에 열쇠를 비춰','마법으로 열쇠를 키워','손수건으로 열쇠를 닦아']
]
function inspect(s,i){
 const r=s.run,q=current(s)
 if(!q.survey?.sites[i]||r.phase!=='go')return
 if(!r.clues)r.clues=[]
 if(!r.clues.includes(i))r.clues.push(i)
 r.msg=''
}
function detective(s){
 const r=s.run,q=current(s),sc=q.survey,clues=r.clues||[]
 if(!sc)return ''
 const before=clues.length<3
 const actions=sc.sites.map((name,i)=>btn('inspect:'+i,(clues.includes(i)?'✓ ':'')+name,'action '+(clues.includes(i)?'got':''),clues.includes(i)?'disabled':'')).join('')
 const notes=clues.map(i=>`<li><strong>${sc.sites[i]}</strong> ${sc.clues[i]}</li>`).join('')
 return `<div class="survey">${before?`<div class="row mission"><strong>${sc.task}</strong><span class="score pic">${clues.length} / 3</span></div>
 <p class="approach">${jobs[s.job].name} · ${trailActions[q.region][s.job]} 조사해요.</p>
 <div class="options find">${actions}</div>`:''}
 ${notes?`<ul class="notes">${notes}</ul>`:''}</div>`
}
