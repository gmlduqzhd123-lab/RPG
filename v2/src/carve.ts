import {SkinnedMesh,BoxGeometry,BufferAttribute,BufferGeometry,Color,CylinderGeometry,DoubleSide,Group,IcosahedronGeometry,Matrix4,Mesh,MeshLambertMaterial,Object3D,Quaternion,SphereGeometry,TorusGeometry,Vector3} from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// World units follow the existing village plan. X is east, Y is up, Z is south.
// Bake small hand-carved shapes into one coloured mesh per moving part.
const forms=new Map<string,BufferGeometry>()
const yAxis=new Vector3(0,1,0)
function shape(key:string,make:()=>BufferGeometry){
 let g=forms.get(key)
 if(!g){
  const raw=make()
  g=raw.index?raw.toNonIndexed():raw
  forms.set(key,g)
 }
 return g
}
export const group=(parent:Object3D,x=0,y=0,z=0)=>{
 const node=new Group();node.position.set(x,y,z);parent.add(node);return node
}
export const paint=()=>new MeshLambertMaterial({vertexColors:true,side:DoubleSide})
export class Carver{
 private pos:number[]=[]
 private tint:number[]=[]
 private norm:number[]=[]
 private matrix=new Matrix4()
 private center=new Vector3()
 private q=new Quaternion()
 private size=new Vector3()
 private tmp=new Vector3()
 private color=new Color()
 private put(raw:BufferGeometry,col:string,x:number,y:number,z:number,w:number,h:number,d:number,rotation?:Quaternion){
  this.center.set(x,y,z);this.size.set(w,h,d);this.color.set(col)
  const q=rotation||this.q.identity()
  this.matrix.compose(this.center,q,this.size)
  const p=raw.attributes.position,n=raw.attributes.normal,v=this.tmp
  const {r,g,b}=this.color
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(this.matrix)
   this.pos.push(v.x,v.y,v.z)
   v.fromBufferAttribute(n,i).divide(this.size).normalize().applyQuaternion(q)
   this.norm.push(v.x,v.y,v.z)
   const l=.94+.06*v.y
   this.tint.push(r*l,g*l,b*l)
  }
 }
 box(col:string,x:number,y:number,z:number,w:number,h:number,d:number,round=false,tilt=0){
  this.put(round?shape('soft',()=>new RoundedBoxGeometry(1,1,1,1,.115)):shape('box',()=>new BoxGeometry()),col,x,y,z,w,h,d,
   tilt?this.q.setFromAxisAngle(new Vector3(0,0,1),tilt):undefined)
 }
 ball(col:string,x:number,y:number,z:number,w:number,h=w,d=w,smooth=0){
  this.put(shape('ball'+smooth,()=>smooth?new SphereGeometry(1,smooth===1?10:18,smooth===1?7:12):new IcosahedronGeometry(1,0)),col,x,y,z,w,h,d)
 }
 cone(col:string,x:number,y:number,z:number,base:number,top:number,h:number,sides=10){
  const ratio=Math.round(top/base*100)/100
  this.put(shape('cone'+ratio+':'+sides,()=>new CylinderGeometry(ratio,1,1,sides)),col,x,y,z,base,h,base)
 }
 post(col:string,x:number,y:number,z:number,X:number,Y:number,Z:number,r:number,top=r){
  const axis=new Vector3(X-x,Y-y,Z-z),len=axis.length()
  if(len<.001)return
  const ratio=Math.round(top/r*100)/100
  this.put(shape('post'+ratio,()=>new CylinderGeometry(ratio,1,1,7)),col,(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,r,this.q.setFromUnitVectors(yAxis,axis.normalize()))
 }
 ring(col:string,x:number,y:number,z:number,r:number,t:number,flat=false){
  const ratio=Math.round(t/r*100)/100
  this.put(shape('torus'+ratio,()=>new TorusGeometry(1,ratio,6,22)),col,x,y,z,r,r,r,
   flat?this.q.setFromAxisAngle(new Vector3(1,0,0),Math.PI/2):undefined)
 }
 tri(col:string,a:number[],b:number[],c:number[]){
  const u=new Vector3().fromArray(a),v=new Vector3().fromArray(b).sub(u)
  v.cross(new Vector3().fromArray(c).sub(u)).normalize()
  if(v.y<0)v.negate()
  this.color.set(col)
  for(const p of [a,b,c]){
   this.pos.push(...p);this.norm.push(v.x,v.y,v.z)
   this.tint.push(this.color.r,this.color.g,this.color.b)
  }
 }
 finish(parent:Object3D,material:MeshLambertMaterial){
  const geo=new BufferGeometry()
  geo.setAttribute('position',new BufferAttribute(new Float32Array(this.pos),3))
  geo.setAttribute('normal',new BufferAttribute(new Float32Array(this.norm),3))
  geo.setAttribute('color',new BufferAttribute(Uint8Array.from(this.tint,v=>Math.min(255,Math.round(v*255))),3,true))
  const mesh=new Mesh(geo,material)
  parent.add(mesh)
  this.pos=[];this.tint=[];this.norm=[]
  return mesh
 }
}
export function freeMesh(root:Object3D){
 root.traverse(o=>{if(o instanceof Mesh){if(o instanceof SkinnedMesh)o.skeleton.dispose();if(o.userData.sharedShape)o.material.dispose();else o.geometry.dispose()}})
 root.removeFromParent()
}
export const tau=Math.PI*2
export function seed(n:number){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
