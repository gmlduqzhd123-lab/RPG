import {BufferGeometry,BufferAttribute,TextureLoader,MeshLambertMaterial,DoubleSide,SRGBColorSpace,Mesh,Group,Vector3} from 'three'

type Pack={xyzuv:string,index:string,albedo:string}
type Form={geo:BufferGeometry,mat:MeshLambertMaterial,width:number,height:number,depth:number}
const shapes=new Map<string,Form>(),asked=new Set<string>()
export let formRevision=0
export const available=(name:string)=>shapes.has(name)
export const cast=['knight','mage','healer']
export const landmarks=['straw','moon','sky','sea','market','snow']
export const monsters=['gulp','heron','dragon','whale','king','winter']
export const partners=['mori','rabbit','bird','otter','squirrel','hatchling','cub','owlet']
export const forms=[...cast,...landmarks,...monsters,...partners,'boy','girl','elder','slime','shroom','crab','bat','rock','bud','drumlord','frost','puff','puffer','ray','octopus']
export function need(name:string){
 if(!forms.includes(name)||asked.has(name)||typeof document==='undefined')return
 asked.add(name)
 const s=document.createElement('script')
 s.src='./forms/'+name+'.js'
 s.async=true
 s.onload=()=>s.remove()
 s.onerror=()=>{s.remove();setTimeout(()=>asked.delete(name),20000)}
 document.head.appendChild(s)
}
const bytes=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
export function unpack(data:Pack){
 const packed=new Int16Array(bytes(data.xyzuv).buffer),n=packed.length/5
 const pos=new Float32Array(n*3),uv=new Float32Array(n*2)
 for(let i=0;i<n;i++){
  for(let k=0;k<3;k++)pos[i*3+k]=packed[i*5+k]/32000
  uv[i*2]=packed[i*5+3]/32000;uv[i*2+1]=packed[i*5+4]/32000
 }
 const geo=new BufferGeometry()
 geo.setIndex(new BufferAttribute(new Uint16Array(bytes(data.index).buffer),1))
 geo.setAttribute('position',new BufferAttribute(pos,3));geo.setAttribute('uv',new BufferAttribute(uv,2))
 geo.computeVertexNormals();geo.computeBoundingBox()
 const size=geo.boundingBox!.getSize(new Vector3())
 return {geo,size}
}
// The sky pavilion includes a flat sky behind it. Close the roof at its ridge
// by reflecting the front half. Interpolate normals and UVs where a face crosses the cut.
function pavilion(geo:BufferGeometry){
 const {position:p,normal:n,uv:t}=geo.attributes,faces=geo.index!
 const xyz:number[]=[],norm:number[]=[],uv:number[]=[]
 function point(j:number){
  const i=faces.getX(j)
  return [p.getX(i),p.getY(i),p.getZ(i)+.025,n.getX(i),n.getY(i),n.getZ(i),t.getX(i),t.getY(i)]
 }
 for(let j=0;j<faces.count;j+=3){
  const poly:number[][]=[]
  for(let k=0;k<3;k++){
   const a=point(j+k),b=point(j+(k+1)%3)
   if(a[2]>=0)poly.push(a)
   if((a[2]>=0)!==(b[2]>=0)){
    const u=a[2]/(a[2]-b[2])
    poly.push(a.map((x,i)=>x+(b[i]-x)*u))
   }
  }
  for(let k=2;k<poly.length;k++)for(const side of [1,-1]){
   for(const i of side>0?[0,k-1,k]:[0,k,k-1]){
    const v=poly[i]
    xyz.push(v[0],v[1],v[2]*side);norm.push(v[3],v[4],v[5]*side);uv.push(v[6],v[7])
   }
  }
 }
 geo.setIndex(null)
 for(const [key,buf,dim] of [['position',xyz,3],['uv',uv,2],['normal',norm,3]] as const)
  geo.setAttribute(key,new BufferAttribute(new Float32Array(buf),dim))
 geo.computeBoundingBox()
}
function register(name:string,data:Pack){
 if(!forms.includes(name)||shapes.has(name))return
 const {geo,size}=unpack(data)
 if(name==='sky'){pavilion(geo);geo.boundingBox!.getSize(size)}
 if(name==='mori'){
  const v=geo.attributes.position,tri=geo.index!,keep:number[]=[]
  for(let j=0;j<tri.count;j+=3){
   const i=tri.getX(j)
   if(v.getY(i)<.183&&(v.getX(i)<-.177||v.getZ(i)>.204))continue
   keep.push(i,tri.getX(j+1),tri.getX(j+2))
  }
  geo.setIndex(keep);geo.translate(-.109,-.012,0)
 }
 const map=new TextureLoader().load('data:image/jpeg;base64,'+data.albedo,()=>{
  const mat=new MeshLambertMaterial({map,side:DoubleSide})
  shapes.set(name,{geo,mat,width:size.x,depth:size.z,height:size.y});formRevision++
 })
 map.flipY=false;map.colorSpace=SRGBColorSpace;map.anisotropy=4
}
Object.assign(globalThis,{urimalForm:register})
export function model(root:Group,name:string,size:number,tint='#ffffff',wide=false){
 const form=shapes.get(name)
 if(!form)return
 const mat=form.mat.clone();mat.color.set(tint)
 const mesh=new Mesh(form.geo,mat)
 mesh.userData.sharedShape=true
 mesh.scale.setScalar(size/(wide?form.width:form.height))
 root.add(mesh)
 return mesh
}
export const source=(k:string)=>shapes.get(k)
