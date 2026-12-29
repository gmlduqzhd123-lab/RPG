import {ink,sheet,hq} from './ink'
const cache=new Map<string,HTMLCanvasElement>()
export function artIcon(name:string,accent='',id=0){
 const key=[name,accent,id].join('/')
 if(cache.has(key))return cache.get(key)!
 const a=sheet(144),c=hq(a,24,24,6),{path,rect,star,oval,flower,wash,line}=ink(c)
 const dark='#402c45',brown='#995021',pale='#fff8d7',gold=wash(2,22,'#ffffbf','#ffce47','#f4802c'),ice=wash(3,21,'#cbffff','#48d7ff','#5271dd'),gem=accent||'#7aeaff'
 const edge=1.35,stroke=(d:string,color:string|CanvasGradient=pale,w=2.65)=>path(d,'',color,w)
 switch(name){
 case 'heart':path('M12 21 C-8 8 5 -2 12 7 C19 -2 32 8 12 21Z',wash(2,20,'#ffb7ac','#ff4664','#bb2758'),dark,1.3);break
 case 'coin':
  oval(12,12,10,10,gold,brown,1.15);oval(12,12,7,7,'#fa9721',pale,.93);star(12,12,6,pale,'#e47e23',4);break
 case 'bell':path('M3 17 C9 12 2 5 12 4 C22 5 15 12 21 17Z',gold,brown,edge);oval(12,20,2.2,2.2,gold,brown);oval(12,3,1.8,1.8,gold,brown);break
 case 'sword':path('M7 13 L16 3 L22 2 L21 8 L11 17Z',ice,dark,edge);line(10,14,20,4,'white',1.4);line(8,16,3,21,dark,4);line(8,16,3,21,'#cc5736',2.1);path('M3 10 L6 10 L14 18 L14 21 L10 20 L4 14Z',gold,brown,1);oval(9,15,2.1,2.1,gem,brown);break
 case 'bow':path('M3 3 Q14 12 3 21 L3 3 M3 12 H21 M17 8 L21 12 L17 16','',gold,2.5);break
 case 'shield':path('M3 5 L12 2 L21 5 Q22 17 12 22 Q2 17 3 5Z',ice,gold,2.2);star(12,11,6.9,pale,brown,4);break
 case 'hat':path('M3 18 Q1 3 12 3 Q23 3 21 18 L18 21 L15 14 L9 14 L6 21Z',ice,dark,1.2);stroke('M3 15 L12 10 L21 15',gold,2);star(12,7,5.7,gem,dark,4);break
 case 'body':path('M2 9 L4 4 L8 3 Q12 9 16 3 L20 4 L22 9 L18 12 L19 21 H5 L6 12Z',gem,dark,1.2);line(6,16,18,16,brown,3);star(12,14,5,gold,brown,4);break
 case 'boot':path('M9 4 L21 5 L19 20 Q11 23 3 21 Q1 14 9 13Z','#b56441',dark,edge);line(9,5,21,5,gem,4);star(14,12,4,gold,brown);break
 case 'ring':oval(12,14,7.5,7.5,'',gold,4);path('M5 5 L8 2 H16 L19 5 L12 11Z',gem,brown,1);break
 case 'pot':rect(9,2,6,8,2,'#df9962',brown,1);oval(12,14,8,8,'#fff1f3',dark,1.4);path('M5 12 Q9 16 19 12 C21 23 3 23 5 12Z',accent||'#ff5074');line(9,16,9,14,'#fff',1.9);break
 case 'bag':path('M8 7 Q6 1 12 2 Q18 1 16 7','',gold,2);rect(3,6,18,16,5,'#c06736',dark,edge);rect(3,5,18,9,3,'#feb958',brown,edge);rect(9,11,6,6,2,gold,brown);break
 case 'map':path('M2 5 L8 2 L16 5 L22 2 V19 L16 22 L8 19 L2 22Z',wash(3,20,'#fff0ad','#fcc665'),brown,1);stroke('M8 3 V19 M16 6 V21','#ac602b',1);stroke('M5 16 Q9 5 12 12 T19 7','#299379',2);oval(18,8,3,3,'#eb4340',brown);break
 case 'shop':case 'home':rect(4,9,16,12,1,'#ffd679',dark,1.3);rect(10,13,5,8,1,'#9d5534');path('M1 11 L12 2 L23 11Z',name==='shop'?'#fc6759':ice,dark,1.3);break
 case 'book':path('M2 5 Q7 3 12 6 Q17 3 22 5 V20 Q16 18 12 21 Q8 18 2 20Z',pale,'#dd9135',1.6);line(12,6,12,20,brown,1);stroke('M5 9 H9 M5 13 H9 M15 10 H19 M15 14 H19','#b8794a',1.4);break
 case 'help':oval(12,12,10,10,'',pale,2);stroke('M8.5 9 C9 2 21 7 13 12 L12 14');oval(12,17.6,1.4,1.4,pale);break
 case 'off':case 'on':path('M2 9 H6 L12 4 V20 L6 15 H2Z',pale);stroke(name==='off'?'M16 9 L22 15 M22 9 L16 15':'M15 8 Q19 12 15 16 M18 5 Q25 12 18 19',pale,2);break
 case 'check':stroke('M3 12 L9 18 L21 5','#97ffbb',3.6);break
 case 'arrow':stroke('M5 12 H19 M13 5 L20 12 L13 19',dark,3);break
 case 'hand':path('M7 12 V4 Q9 0 11 4 V10 Q13 7 15 10 Q18 9 18 12 Q24 10 19 21 H8 L2 13 Q1 9 7 12Z',gold,brown,1);break
 case 'pin':path('M12 22 C-14 -4 38 -4 12 22Z',gold,brown,1);oval(12,10,3.2,3.2,'#88364b');break
 case 'open':stroke('M3 9 V3 H9 M15 3 H21 V9 M21 15 V21 H15 M9 21 H3 V15');break
 case 'auto':stroke('M4 8 A9 9 0 1 1 3 15 M4 3 V9 H10');break
 case 'menu':stroke('M3 5 H21 M3 12 H21 M3 19 H21');break
 case 'close':stroke('M5 5 L19 19 M5 19 L19 5');break
 case 'flower':flower(12,12,10,pale,'#fd8465');break
 case 'paw':oval(12,16,7,5,gold,brown);for(const [x,y] of [[4,10],[9,5],[15,5],[20,10]])oval(x,y,2.4,3.2,gold,brown);break
 case 'bolt':path('M13 1 L3 14 H10 L8 23 L21 9 H14 L17 1Z',gold,brown,1);break
 case 'bulb':oval(12,10,8,8,gold,brown,1);line(10,20,14,20,pale,3);star(12,10,6,pale,'',4);break
 default:star(12,12,11,gold,brown,name==='star'?5:4);star(11,10,4,pale,'',4)
 }
 if(accent){star(19,5,3.5,accent,dark,4);for(let i=0;i<7;i++)if((id+1)&(1<<i))oval(3+i*3,22,1,1,accent,dark,.36)}
 cache.set(key,a);return a
}
