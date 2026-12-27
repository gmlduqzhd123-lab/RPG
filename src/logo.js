function logo(canvas){
 const {rect:R,c}=brush(canvas,228,50)
 const glyph=document.createElement('canvas')
 const {rect:q,c:g}=brush(glyph,228,50)
 let ox=0
 const line=(x,y,w,h)=>q(ox+x*2,6+y*2,w*2,h*2,'white')
 const b=()=>{line(0,0,2,8);line(6,0,2,8);line(2,2,4,2);line(2,6,4,2)}
 const v=()=>line(12,0,2,9)
 const oo=(x,y,w,h)=>{line(x+1,y,w-2,2);line(x,y+1,2,h-2);line(x+1,y+h-2,w-2,2);line(x+w-2,y+1,2,h-2)}
 const jj=(x,y,w)=>{line(x,y,w,2);line(x+(w>>1)-1,y+2,2,1);for(let i=0;i<3;i++){line(x+(w>>1)-3-i,y+3+i,3,1);line(x+(w>>1)+i,y+3+i,3,1)}}
 ox=25;b();v();line(9,2,3,2);line(9,5,3,2)
 line(2,9,12,2);line(12,11,2,1);line(2,12,12,1.5);line(2,13.5,2,1);line(2,14.5,12,1.5)
 ox=61;b();v();line(6,9,4,1.5);line(2,11,12,1.5);line(7,12,2,1.5)
 for(let i=0;i<3;i++){line(5-i*1.5,13+i,3,1);line(8+i*1.5,13+i,3,1)}
 ox=101;oo(1,0,8,6);line(0,7,10,2);line(5,9,2,3);line(9,10,4,1.5);line(12,0,2,13);line(2,12,2,4);line(4,14,10,2)
 ox=137;jj(0,1,9);v();line(8,3,4,2);oo(3,9,10,7)
 ox=173;line(0,2,7,2);line(0,4,2,9);line(2,11,5,2);line(8,0,2,16);line(12,0,2,16);line(10,6,2,2)
 const mask=g.getImageData(0,0,228,50).data
 let spots=[]
 for(let i=0;i<mask.length;i+=4)if(mask[i+3])spots.push([i/4%228,Math.floor(i/912)])
 const coat=(radius,y,col)=>{for(let [xx,yy] of spots)R(xx-radius,yy+y-radius,radius*2+1,radius*2+1,col)}
 coat(4,4,'#142442');coat(4,0,'#142442');coat(2,4,'#49283d');coat(1,3,'#b36432');coat(1,0,'#713e2b')
 for(const [x,y] of spots)R(x,y,1,1,!mask[((y-1)*228+x)*4+3]?'#ffffff':!mask[((y+1)*228+x)*4+3]?'#f39c35':y<18?'#fffbdc':y<24?'#fff2a5':y<31?'#ffdf69':'#ffc345')
 function glint(x,y,s){
  for(let j=-s;j<=s;j++){
   let a=Math.floor(s*.75*(1-Math.pow(Math.abs(j/s),.39)))
   R(x-a-1,y+j,2*a+3,1,'#283059')
   R(x-a,y+j,2*a+1,1,'#ffb225')
   R(x-a,y+j,a+1,1,'#ffec74')
   if(a>1)R(x-a+1,y+j,a+1,1,'#fffbe4')
  }
 }
 glint(12,22,12);glint(215,24,12);glint(203,9,5);glint(7,37,5)
}
function cardArt(canvas,index){
 const {rect:R,disk:D,plus:P,c}=brush(canvas,110,65)
 const [bg,mid,glow,stars,base]=[['#41243f','#983f50','#f89750','#ffcf7a','#321e35'],['#2b2559','#6741a4','#b280f6','#ecd4ff','#261c45'],['#103943','#197772','#6cce88','#d1ff9e','#132f37']][index]
 const gd=c.createRadialGradient(55,42,6,55,39,59);gd.addColorStop(0,glow);gd.addColorStop(.56,mid);gd.addColorStop(1,bg);R(0,0,110,65,gd)
 const rand=seeded(43223+index)
 c.globalAlpha=.56
 for(let i=0;i<88;i++){
  let x=rand(109),y=rand(60)
  if(i%11===1)P(x,y,1,stars);else R(x,y,1,1,i%3?glow:stars)
 }
 c.globalAlpha=1
 for(let k=0;k<2;k++){
  for(let x=0;x<110;x++){
   let y=56+Math.floor(Math.sin(x*.09+index)*2-Math.abs(x-55)*.19)+k*6+rand(2)
   R(x,y,1,65-y,k===0?bg:base)
   if(!rand(5)){let size=4+rand(7);for(let i=0;i<size;i++){let a=Math.floor(i/4);R(x-a,y-size+i,a*2+1,1,k===0?bg:base)}}
  }
 }
 R(0,59,110,6,base)
 D(55,58,30,3,mid);D(55,58,25,2,bg);D(55,58,19,2,base)
 for(let [x,y] of [[22,26],[80,18],[85,42],[28,42]]){P(x+rand(6)-3,y+rand(6),rand(2)+1,stars)}
}
