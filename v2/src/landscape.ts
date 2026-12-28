import {ink,hq,art,sheet,vistaDraw} from './ink'
import {character} from './actors'
import {pets,tasks} from './data'
import {settings} from './storage'
import {Adventure} from './game'
import {garden} from './bloom'
export const calm=()=>settings.calm??matchMedia('(prefers-reduced-motion: reduce)').matches
export function loop(el:HTMLElement,paint:(t:number)=>void,rate=55){
 let last=-100
 function step(ms:number){
  if(!el.isConnected)return
  if(ms-last>=rate&&!document.hidden){paint(ms/1000);last=ms}
  requestAnimationFrame(step)
 }
 paint(0)
 if(!calm())requestAnimationFrame(step)
}
export function tools(a:HTMLCanvasElement){
 const c=a.getContext('2d')!,brush=ink(c)
 const r=(x:number,y:number,w:number,h:number,p:string)=>brush.rect(x,y,w,h,Math.min(2,Math.abs(w)*.25,Math.abs(h)*.25),p)
 const d=(x:number,y:number,w:number,h:number,p:string)=>brush.oval(x,y,Math.abs(w),Math.abs(h),p)
 const star=(x:number,y:number,size=1,p='#fff6b4')=>brush.star(x,y,size+1.1,p,'',4)
 return {c,r,d,star}
}
export const pins=[[17,70],[16,24],[50,26],[49,70],[82,70],[83,24]]
export function atlas(canvas:HTMLCanvasElement,s?:Adventure){
 const w=420,h=244,c=hq(canvas,w,h),fixed=sheet(w*3,h*3),m=hq(fixed,w,h)
 const {oval,line,star,wash}=ink(m)
 const locations=pins.map(([x,y])=>[w*x/100,h*y/100-5])
 const draw=()=>{
  m.fillStyle=wash(0,h,'#12284b','#376589','#163e61')
  m.fillRect(0,0,w,h);m.globalAlpha=.22;vistaDraw(m,2,0,0,w,h);m.globalAlpha=1
  for(let i=0;i<92;i++)star((i*967)%w,(i*199)%h,i%2?1:2,'#fff5b684','',4)
  const route=new Path2D()
  for(const [x,y] of locations)route.lineTo(x,y)
  m.setLineDash([1,6]);m.strokeStyle='#ffe299';m.lineWidth=2.8;m.stroke(route);m.setLineDash([])
  for(const [i,[x,y]] of locations.entries()){
   const locked=s&&!s.visited.some(z=>Math.floor(z/5)===i)
   oval(x,y+2,48,39,'#0b22489a')
   oval(x,y,46,36,'#224561','#ffda7f',1.8)
   m.save();m.beginPath();m.ellipse(x,y,44,34,0,0,Math.PI*2);m.clip()
   m.globalAlpha=locked?.52:1;vistaDraw(m,i,x-44,y-34,88,68);m.restore()
   star(x-38,y-21,6,'#fffddc','#c48b42',4)
   if(locked)line(x-15,y,x+15,y,'#fff6',1)
  }
 }
 draw()
 const pic=art('views')
 function frame(t:number){
  c.drawImage(fixed,0,0,w,h)
  if(!s)return
  const [x,y]=locations[Math.floor(s.zone/5)]
  c.drawImage(character('hero',s.job,Math.floor(t*3)%4,0,s.gear),x-47,y-38+Math.sin(t*3),51,51)
 }
 if(!pic){
  const redraw=()=>{if(canvas.isConnected){draw();frame(0)}}
  const img=new Image();img.onload=redraw;img.src='./art/views.webp'
 }
 loop(canvas,frame,140)
}
export function drawMemory(el:HTMLCanvasElement,s:Adventure,i:number){
 const [z,q]=garden(s).first[i+1],ch=Math.max(0,Math.floor(z/5))
 const c=hq(el,300,78),{star,oval,wash}=ink(c)
 vistaDraw(c,ch,0,0,300,78)
 c.fillStyle=wash(39,78,'#13354500','#193758a6');c.fillRect(0,39,300,39)
 for(let j=0;j<6;j++)star(220+j*11,42+Math.sin(j)*9,2.5,'#fffbc2','',4)
 for(const x of [137,185])oval(x,68,15,3.5,'#14243369')
 c.drawImage(character('hero',s.job,1,0,[...s.gear,garden(s).outfit]),110,16,54,54)
 c.drawImage(character(tasks[q]?'npc':pets[s.pet]?.key||'cat',tasks[q]?.npc||0,0,1),162,22,46,46)
}
