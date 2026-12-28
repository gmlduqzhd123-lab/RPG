export type Brush=CanvasRenderingContext2D
export type Paint=string|CanvasGradient
export const tau=Math.PI*2
export function sheet(w:number,h=w){
 const el=document.createElement('canvas');el.width=w;el.height=h
 return el
}
export function hq(el:HTMLCanvasElement,w:number,h:number,scale=3){
 if(el.width!==w*scale||el.height!==h*scale){el.width=w*scale;el.height=h*scale}
 const c=el.getContext('2d')!
 c.setTransform(scale,0,0,scale,0,0)
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.lineJoin=c.lineCap='round'
 return c
}
export function ink(c:Brush){
 c.lineJoin=c.lineCap='round'
 function draw(p:Path2D,fill:Paint,stroke:Paint='',width=.7){
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke&&width>0){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
 }
 function path(data:string,fill:Paint='',stroke:Paint='',width=.7){draw(new Path2D(data),fill,stroke,width)}
 function oval(x:number,y:number,rx:number,ry:number,color:Paint,stroke:Paint='',w=.7,angle=0){
  const p=new Path2D();p.ellipse(x,y,rx,ry,angle,0,tau);draw(p,color,stroke,w)
 }
 function rect(x:number,y:number,w:number,h:number,r:number,color:Paint,stroke:Paint='',weight=.7){
  const p=new Path2D();p.roundRect(x,y,w,h,r);draw(p,color,stroke,weight)
 }
 function line(x:number,y:number,u:number,v:number,color:Paint,width=.7){
  const p=new Path2D();p.moveTo(x,y);p.lineTo(u,v);draw(p,'',color,width)
 }
 function wash(y:number,end:number,...colors:string[]){
  const g=c.createLinearGradient(0,y,0,end)
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
 }
 function star(x:number,y:number,r:number,color:Paint,edge:Paint='',n=5){
  const p=new Path2D()
  for(let i=0;i<2*n;i++){
   const a=i*Math.PI/n-Math.PI/2,d=i%2?r*(n===4?.33:.52):r
   p.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)
  }
  p.closePath();draw(p,color,edge,r*.12)
 }
 function flower(x:number,y:number,r:number,color:Paint='#fffdeb',edge:Paint=''){
  for(let i=0;i<5;i++){
   const a=tau*i/5-Math.PI/2
   oval(x+Math.cos(a)*r*.56,y+Math.sin(a)*r*.56,r*.5,r*.34,color,edge,.09*r,a)
  }
  oval(x,y,r*.32,r*.32,'#ffb730','#c9732d',.07*r)
 }
 return {path,oval,rect,line,wash,star,flower}
}
type Art='views'|'props'|'pets'|'foes'|'soils'
const images=new Map<Art,HTMLImageElement>()
export function art(k:Art){
 let pic=images.get(k)
 if(!pic){
  pic=new Image()
  pic.src='./art/'+k+'.webp';images.set(k,pic)
 }
 return pic.complete&&pic.naturalWidth?pic:null
}
export function prepareArt(){
 for(const k of ['props','pets','views','foes','soils'] as const)art(k)
}
export function vistaDraw(c:Brush,zone:number,x:number,y:number,w:number,h:number){
 const pic=art('views')
 if(!pic)return false
 const sw=pic.naturalWidth/2,sh=pic.naturalHeight/3,r=Math.max(w/(sw-6),h/(sh-6))
 c.drawImage(pic,(zone%2+.5)*sw-w/r/2,(Math.floor(zone/2)+.5)*sh-h/r/2,w/r,h/r,x,y,w,h)
 return true
}
/** Make mirrored repeating paint swatches so paths have no straight seams. */
export function swatch(c:Brush,id:number,side:number){
 const pic=art('soils')
 if(!pic)return null
 const cell=pic.naturalWidth/2,half=side*2,tile=sheet(half*2),p=tile.getContext('2d')!
 for(const i of [-1,1])for(const j of [-1,1]){
  p.setTransform(i,0,0,j,half,half)
  p.drawImage(pic,(id%2)*cell+3,Math.floor(id/2)*cell+3,cell-6,cell-6,0,0,half,half)
 }
 const pattern=c.createPattern(tile,'repeat')
 pattern?.setTransform(new DOMMatrix().scale(.5))
 return pattern
}
