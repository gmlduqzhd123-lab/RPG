// Sounds follow the actual action. Times are relative to the shared audio clock.
export interface Instrument {
 sample:(index:number,volume:number,speed?:number,after?:number)=>void
 sweep:(from:number,to:number,length:number,volume:number,after?:number,noiseWidth?:number,attack?:number)=>void
}
function times(n:number,step:number,fn:(t:number,i:number)=>void){
 for(let i=0;i<n;i++)fn(i*step,i)
}
export function cue(v:Instrument,k:string){
 const {sample:p,sweep:f}=v
 const r=.94+Math.random()*.12
 switch(k){
  case 'tap':f(630,335,.068,.065);break
  case 'close':f(380,190,.11,.073);break
  case 'talk':f(300,668,.13,.09);f(780,606,.088,.058,.085);break
  case 'turn':p(7,.46,1.15);f(1700,5600,.21,.16,0,.65,.059);break
  case 'bag':p(10,.5,.71);p(3,.31,1.2,.088);break
  case 'chest':p(4,.63,.82);p(3,.66,1.05,.17);f(950,2220,.45,.067,.18);break
  case 'coin':p(3,.58,r);f(2140,1660,.135,.049);break
  case 'dress':p(8,.43,.85);p(4,.38,1.55,.14);break
  case 'route':f(220,880,.36,.06);p(0,.44,.8);break
  case 'map':p(7,.47,.65);p(8,.31,.85,.07);break
  case 'plant':p(9,.44);f(230,1140,.34,.067,.051);break
  case 'friend':f(540,920,.16,.057);f(940,610,.24,.05,.145);break
  case 'snack':p(8,.66,.95);p(10,.49,.87,.14);break
  case 'jump':f(246,870,.21,.086);f(1400,3000,.21,.09,0,1);break
  case 'land':p(1,.32,1.25);f(180,65,.092,.084);break
  case 'soft':p(10,.083,.93*r);break
  case 'foot0':p(10,.18,r);break
  case 'foot1':p(7,.17,.79*r);f(400,190,.095,.026);break
  case 'foot2':f(800,200,.115,.081,0,.55);break
  case 'foot3':f(400,880,.14,.032);f(900,610,.17,.09,0,.85);break
  case 'foot4':p(1,.145,1.42*r);break
  case 'foot5':p(9,.2,.77*r);break
  case 'roll':p(0,.57,.72);p(8,.32,.75,.11);break
  case 'swing':p(0,.78,1.05*r);f(2600,340,.171,.17,0,.85);break
  case 'bolt':f(1200,242,.27,.082);f(1900,2700,.16,.1,0,2);break
  case 'ray':f(502,1210,.255,.08);f(1440,630,.27,.051,.05);break
  case 'high':p(0,.62,1.4);f(1800,130,.26,.08);break
  case 'spin':p(0,.8,.83);p(0,.61,1.19,.132);p(3,.45,.8,.18);break
  case 'meteor':f(1330,97,.36,.135);p(5,.73,1.12,.24);f(450,80,.4,.55,.22,.75);break
  case 'sun':f(440,1400,.49,.097);p(3,.35,1.1,.1);p(3,.38,1.37,.23);break
  case 'ring':p(3,.64,.68);f(770,759,1.03,.102);f(1553,1538,.86,.058);break
  case 'parry':p(4,.75,1.15);p(3,.53,.65,.044);break
  case 'shield':f(338,888,.41,.093);p(0,.54,.61);break
  case 'thunder':p(5,.56,.78);f(880,96,.47,.53,0,.47);p(1,.48,.8,.203);break
  case 'letter':p(7,.56,.97);p(3,.47,1.43,.15);break
  case 'surge':f(210,1350,.84,.28,.02,.56,.18);f(720,1500,.23,.064,.23);break
  case 'fan':p(0,.52,1.24);p(7,.42,.96,.055);break
  case 'fire':f(440,2800,.39,.22,0,1);p(10,.6,1.4);p(8,.42,1.8,.15);break
  case 'dodge':f(2200,620,.46,.15,0,1.4,.059);f(610,1510,.41,.054,.06);break
  case 'rebound':f(300,1660,.16,.112);p(3,.46,1.34,.05);break
  case 'strike':p(1,.63,1.1*r);f(200,58,.15,.125);break
  case 'burst':f(1100,175,.16,.095);f(3600,430,.22,.29,0,1.55);break
  case 'glow':p(3,.4,1.45*r);f(670,350,.23,.093);break
  case 'combo':p(4,.49,1.2);f(970,2200,.14,.062);break
  case 'heal':f(359,755,.36,.061);f(730,1330,.35,.035,.089);break
  case 'hurt':f(279,76,.27,.146);p(1,.58,.69);break
  case 'rest':p(0,.52,.52);f(540,160,.54,.085);break
  case 'heart':p(11,.43,.79);p(11,.29,.94,.2);break
  case 'warning':p(11,.56,1.16);break
  case 'challenge':p(11,.76,.84);p(11,.51,.99,.17);p(11,.68,.78,.42);break
  case 'victory':p(12,.78);break
  case 'quest':p(13,.87);break
  case 'level':p(14,.82);break
  case 'chapter':p(15,.85);break
  case 'bird':times(3,.16,(t,i)=>f(2350+i*160,3600-i*410,.15,.042,t));break
  case 'drop':f(780,1570,.17,.08);f(593,1210,.19,.054,.4);break
  case 'wing':times(3,.23,t=>p(0,.29,.51,t));break
  case 'bubble':times(5,.162,(t,i)=>f(210+i*78,540+i*130,.13,.077,t));break
  case 'stall':p(1,.5,1.5);p(3,.3,1,.29);break
  case 'frost':f(880,3800,1.67,.145,0,1.73,.52);p(9,.32,.7,.78);break
  case 'throw':p(0,.51,1.28);p(9,.46,1.08,.22);break
  case 'sled':p(9,.36,.71);f(755,2900,.42,.14,0,.8);break
  case 'kick':p(1,.54,1.37);f(198,487,.174,.076);break
  case 'splash':p(6,.52,.74);f(840,3200,.31,.26,0,.68,.045);f(330,978,.126,.071,.07);break
  case 'miss':f(403,297,.15,.062);break
  case 'win':p(3,.45,1.1);f(680,1245,.24,.074);break
  case 'ping':f(820,1630,.194,.073);break
 }
}

// Numbered by the book, so choosing another meaning cannot reveal an answer.
export function wordCue(v:Instrument,no:number){
 const {sample:p,sweep:f}=v
 const grain=(n:number,d:number,pitch:number,span:number,gain:number)=>times(n,d,(t,i)=>f(pitch*(1+(i*13%7)*.14),pitch*.5,span,gain,t,.88,.025))
 const steps=(n:number,d:number,index:number,gain:number,rate:number)=>times(n,d,(t,i)=>{
  p(index,gain,rate+(i%2)*.085,t);f(178+i%2*59,68,.112,gain*.089,t)
 })
 const water=(n:number,d:number,pitch:number)=>times(n,d,(t,i)=>f(pitch*(1+i*7%13*.09),pitch*2.38,.112,.073,t))
 const air=(n:number,d:number,pitch:number,gain:number)=>times(n,d,t=>f(pitch,pitch*2.7,d*.99,gain,t,.8,d*.34))
 const pair=(a:number,b:number,d:number,power=.088)=>times(2,d+.15,t=>f(a,b,d,power,t,0,.031))
 switch(no){
  case 511:grain(23,.055,3400,.28,.19);grain(15,.083,1350,.13,.13);break
  case 512:grain(12,.112,4400,.2,.073);break
  case 513:air(2,.71,550,.18);break
  case 514:air(2,.64,1480,.36);pair(501,1115,.51,.027);break
  case 515:f(155,45,1.62,.69,0,.66,.31);p(5,.8,.68,.28);p(5,.71,.885,.82);break
  case 516:p(3,.72,1.29);p(3,.67,1.54,.39);break
  case 517:pair(1390,428,.31,.061);air(2,.46,1710,.13);break
  case 518:grain(16,.085,1633,.23,.096);water(23,.06,580);break
  case 519:air(2,.73,340,.41);grain(15,.09,830,.32,.26);break
  case 520:times(2,.6,t=>{p(6,.7,.66,t);f(1340,3900,.51,.34,t,.75,.041);f(200,630,.23,.17,t)});break
  case 521:times(2,.54,t=>{f(221,914,.25,.14,t);p(1,.32,1.4,t+.31)});break
  case 522:steps(3,.48,9,.44,.57);break
  case 523:times(4,.31,(t,i)=>f(i%2?280:440,137,.23,.135,t));break
  case 524:steps(4,.31,1,.31,1.46);break
  case 525:steps(3,.48,1,.73,.96);break
  case 526:steps(7,.148,10,.51,1.2);break
  case 527:steps(4,.33,10,.21,.86);break
  case 528:steps(2,.5,5,.78,.87);break
  case 529:times(2,.58,t=>{p(11,.85,.86,t);p(11,.57,1.05,t+.17)});break
  case 530:[0,.21,.49,.65,.84,.98,1.13].forEach(t=>p(11,.52,1.2,t));break
  case 531:pair(358,882,.34);break
  case 532:times(6,.109,(t,i)=>f(720+i*55,465+i*39,.136,.092,t));break
  case 533:pair(490,238,.551,.079);air(2,.7,440,.12);break
  case 534:air(2,.36,1770,.25);break
  case 535:steps(2,.49,8,.85,.93);p(10,.67,1.23,.122);p(9,.55,1.2,.627);break
  case 536:steps(5,.24,10,.37,.6);pair(188,131,.36,.054);break
  case 537:air(1,.79,666,.24);water(12,.057,433);break
  case 538:water(11,.119,199);water(7,.195,266);break
  case 539:grain(31,.041,4710,.14,.155);steps(6,.212,9,.26,1.31);break
  case 540:air(3,.48,1850,.142);break
  case 541:times(3,.34,(t,i)=>f(180+i*131,480+i*188,.37,.09,t));break
  case 542:times(4,.264,(t,i)=>p(3,.56,.76+(i*5%7)*.112,t));break
  case 543:steps(5,.22,9,.57,1.05);air(1,1.1,650,.12);break
  case 544:air(2,.68,220,.31);steps(2,.68,9,.28,.71);break
  case 545:times(2,.54,t=>{f(165,489,.21,.124,t);f(467,160,.275,.134,t+.097)});break
  case 546:steps(3,.28,4,.74,1.13);break
  case 547:times(2,.62,t=>{f(367,1020,.58,.147,t,5,.16);f(670,327,.51,.065,t,0,.11);grainCreak(t)});break
  case 548:times(4,.36,(t,i)=>p(4,.62,i%2?1.4:.84,t));break
  case 549:times(4,.27,(t,i)=>{p(7,.51,1.17+i%2*.21,t);f(2360,5120,.19,.15,t,1,.07)});break
  case 550:times(5,.26,(t,i)=>p(i%2?10:8,.58,.65+i*.075,t));break
  case 551:air(5,.258,1210,.12);break
  case 552:times(6,.17,(t,i)=>f(1620+i%3*380,3400-(i%2)*2100,.172,.078,t));break
  case 553:grain(18,.07,644,.31,.19);times(6,.16,t=>p(1,.23,1.14,t));break
  case 554:pair(428,149,.44,.078);steps(2,.59,11,.32,.9);break
  case 555:air(2,.77,520,.179);break
  case 556:air(2,.76,195,.39);pair(96,157,.64,.076);break
  case 557:times(4,.295,(t,i)=>p(0,.46,i%2?.83:1.3,t));break
  case 558:times(2,.382,t=>p(0,.41,1.83,t));break
  case 559:[0,.31,.49,1.03].forEach(t=>p(10,.46,.71,t));break
  case 560:steps(9,.133,1,.36,1.27);times(3,.415,t=>p(8,.5,.98,t));break
 }
 function grainCreak(t:number){times(9,.049,(d,i)=>f(400+i*51,580,.1,.056,d+t))}
}
