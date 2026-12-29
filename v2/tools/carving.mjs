// Offline import of the private single-mesh Tripo H3.5 export. No account data goes into the asset.
// node v2/tools/carving.mjs source.glb v2/public/forms/knight.js 8500
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {dirname} from 'node:path'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {MeshoptSimplifier as opt} from 'meshoptimizer'

import {basename} from 'node:path'
const [, ,file,out,size]=process.argv
const id=basename(out,'.js')
assert(/^[a-z0-9]+$/.test(id))
const target=Number(size||7500)
const raw=readFileSync(file)
assert.equal(raw.toString('ascii',0,4),'glTF')
assert.equal(raw.readUInt32LE(4),2)
assert.equal(raw.readUInt32LE(8),raw.length)
const end=20+raw.readUInt32LE(12)
const data=JSON.parse(raw.toString('utf8',20,end))
assert.equal(data.meshes.length,1)
assert.equal(data.meshes[0].primitives.length,1)
assert(!data.buffers[0].uri&&!data.nodes[0].matrix)
const primitive=data.meshes[0].primitives[0]
function view(i){
 const b=data.bufferViews[i],offset=(b.byteOffset||0)+end+8
 assert.equal(b.buffer,0);assert(!b.byteStride);assert(offset+b.byteLength<=raw.length)
 return raw.subarray(offset,offset+b.byteLength)
}
function array(id,type,n){
 const a=data.accessors[id],buf=view(a.bufferView)
 assert.equal(a.componentType,type===Float32Array?5126:5125)
 return new type(buf.buffer,buf.byteOffset+(a.byteOffset||0),n*a.count)
}
const pos=array(primitive.attributes.POSITION,Float32Array,3),uv=array(primitive.attributes.TEXCOORD_0,Float32Array,2),index=array(primitive.indices,Uint32Array,1)
const ref=data.materials[primitive.material].pbrMetallicRoughness.baseColorTexture.index
const jpg=await sharp(view(data.images[data.textures[ref].source].bufferView)).resize({width:target>=8500?640:512}).jpeg({quality:85,mozjpeg:true}).toBuffer()
await opt.ready
const [faces,err]=opt.simplifyWithAttributes(index,pos,3,uv,2,[.35,.35],null,target*3,.07,['Prune'])
const [remap,count]=opt.compactMesh(faces)
console.log({initial:index.length/3,triangles:faces.length/3,count,err})
assert(count<65535&&faces.length>0&&faces.length<=200000)
const packed=new Int16Array(count*5)
for(let i=0;i<remap.length;i++){
 const j=remap[i]
 if(j>=count)continue
 for(let k=0;k<5;k++){
  const a=k<3?pos[i*3+k]:uv[i*2+k-3]
  assert(Number.isFinite(a)&&Math.abs(a)<1.001)
  packed[j*5+k]=Math.round(a*32000)
 }
}
const encode=a=>Buffer.from(a.buffer).toString('base64')
mkdirSync(dirname(out),{recursive:true})
writeFileSync(out,'globalThis.urimalForm('+JSON.stringify(id)+','+JSON.stringify({xyzuv:encode(packed),index:encode(new Uint16Array(faces)),albedo:jpg.toString('base64')})+')\n')
