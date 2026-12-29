import {build} from 'esbuild'
import {readdirSync,cpSync,readFileSync as read,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const threeLicense=read('node_modules/three/LICENSE','utf8')
const license=read('node_modules/phaser/LICENSE.md','utf8')
for (const path of ['previous/','v30/','v31/','v32/','v33/','v34/','v35/','v36/','v37/','v38/','v39/','v40/','v41/','v42/','']) {
 const bundle=await build({entryPoints:[path+'src/main.ts'],bundle:true,platform:'browser',format:'iife',target:'es2020',minify:true,write:false,legalComments:'inline',charset:'utf8'})
 const source=read(path+'screen.html','utf8')
 .replace('<!--STYLE-->',()=>'<style>'+read(path+'src/ui.css','utf8')+(path==='previous/'?'':'\n'+read(path+'src/spring.css','utf8'))+(path==='v32/'||path==='v33/'||path==='v34/'||path==='v35/'||path==='v36/'||path==='v37/'||path==='v38/'||path==='v39/'||path==='v40/'||path==='v41/'||path==='v42/'||!path?'\n'+read(path+'src/trail.css','utf8'):'')+(path==='v33/'||path==='v34/'||path==='v35/'||path==='v36/'||path==='v37/'||path==='v38/'||path==='v39/'||path==='v40/'||path==='v41/'||path==='v42/'||!path?'\n'+read(path+'src/leap.css','utf8'):'')+(path==='v34/'||path==='v35/'||path==='v36/'||path==='v37/'||path==='v38/'||path==='v39/'||path==='v40/'||path==='v41/'||path==='v42/'||!path?'\n'+read(path+'src/sound.css','utf8'):'')+(path==='v35/'||path==='v36/'||path==='v37/'||path==='v38/'||path==='v39/'||path==='v40/'||path==='v41/'||path==='v42/'||!path?'\n'+read(path+'src/fable.css','utf8'):'')+(path==='v36/'||path==='v37/'||path==='v38/'||path==='v39/'||path==='v40/'||path==='v41/'||path==='v42/'||!path?'\n'+read(path+'src/intent.css','utf8'):'')+(path==='v37/'||path==='v38/'||path==='v39/'||path==='v40/'||path==='v41/'||path==='v42/'||!path?'\n'+read(path+'src/company.css','utf8'):'')+(path==='v38/'||path==='v39/'||path==='v40/'||path==='v41/'||path==='v42/'||!path?'\n'+read(path+'src/hollow.css','utf8'):'')+(path==='v39/'||path==='v40/'||path==='v41/'||path==='v42/'||!path?'\n'+read(path+'src/town.css','utf8'):'')+(path==='v40/'||path==='v41/'||path==='v42/'||!path?'\n'+read(path+'src/voice.css','utf8'):'')+(path&&path!=='v41/'&&path!=='v42/'?'':'\n'+read(path+'src/village.css','utf8'))+'</style>')
 .replace('<!--PROGRAM-->',()=>'<script>/*\n'+license+(path&&path!=='v42/'?'':'\n'+threeLicense)+'\n*/\n'+bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>')
 const dir='dist/'+path
 mkdirSync(dir,{recursive:true})
 writeFileSync(dir+'index.html',source)
 console.log(dir,Buffer.byteLength(source),createHash('sha256').update(source).digest('hex'))
}
// Keep the installation and classroom sharing helpers with their original edition.
cpSync('public','dist',{recursive:true})
cpSync('v32/public','dist/v32',{recursive:true})
// 3.2's sibling link is relative to the site root. Leave the archived document intact.
mkdirSync('dist/v32/v31',{recursive:true})
writeFileSync('dist/v32/v31/index.html','<!doctype html><html lang="ko"><meta charset="utf-8"><title>우리말 원정대 3.1</title><script>location.replace("../../v31/")</script><a href="../../v31/">3.1판 열기</a></html>')
cpSync('v33/public','dist/v33',{recursive:true})
mkdirSync('dist/v33/v32',{recursive:true})
writeFileSync('dist/v33/v32/index.html','<!doctype html><html lang="ko"><meta charset="utf-8"><title>우리말 원정대 3.2</title><script>location.replace("../../v32/")</script><a href="../../v32/">3.2판 열기</a></html>')
// Load one local resource at a time, including on file: where fetch is unavailable.
mkdirSync('dist/sounds',{recursive:true})
for(const file of readdirSync('audio')){
 if(!/^[a-z]+\.mp3$/.test(file))continue
 const key=file.slice(0,-4)
 writeFileSync('dist/sounds/'+key+'.js','globalThis.urimalClip("'+key+'","'+read('audio/'+file).toString('base64')+'");\n')
}
cpSync('v34/public','dist/v34',{recursive:true})
mkdirSync('dist/v34/v33',{recursive:true})
writeFileSync('dist/v34/v33/index.html','<!doctype html><html lang="ko"><meta charset="utf-8"><title>우리말 원정대 3.3</title><script>location.replace("../../v33/")</script><a href="../../v33/">3.3판 열기</a></html>')
cpSync('dist/sounds','dist/v34/sounds',{recursive:true})
cpSync('v35/public','dist/v35',{recursive:true})
mkdirSync('dist/v35/v34',{recursive:true})
writeFileSync('dist/v35/v34/index.html','<!doctype html><html lang="ko"><meta charset="utf-8"><title>우리말 원정대 3.4</title><script>location.replace("../../v34/")</script><a href="../../v34/">3.4판 열기</a></html>')
cpSync('dist/sounds','dist/v35/sounds',{recursive:true})
cpSync('v36/public','dist/v36',{recursive:true})
mkdirSync('dist/v36/v35',{recursive:true})
writeFileSync('dist/v36/v35/index.html','<!doctype html><html lang="ko"><meta charset="utf-8"><title>우리말 원정대 3.5</title><script>location.replace("../../v35/")</script><a href="../../v35/">3.5판 열기</a></html>')
cpSync('dist/sounds','dist/v36/sounds',{recursive:true})
cpSync('v37/public','dist/v37',{recursive:true})
mkdirSync('dist/v37/v36',{recursive:true})
writeFileSync('dist/v37/v36/index.html','<!doctype html><html lang="ko"><meta charset="utf-8"><title>우리말 원정대 3.6</title><script>location.replace("../../v36/")</script><a href="../../v36/">3.6판 열기</a></html>')
cpSync('dist/sounds','dist/v37/sounds',{recursive:true})
cpSync('v38/public','dist/v38',{recursive:true})
mkdirSync('dist/v38/v37',{recursive:true})
writeFileSync('dist/v38/v37/index.html','<!doctype html><html lang="ko"><meta charset="utf-8"><title>우리말 원정대 3.7</title><script>location.replace("../../v37/")</script><a href="../../v37/">3.7판 열기</a></html>')
cpSync('dist/sounds','dist/v38/sounds',{recursive:true})
cpSync('v39/public','dist/v39',{recursive:true})
mkdirSync('dist/v39/v38',{recursive:true})
writeFileSync('dist/v39/v38/index.html','<!doctype html><html lang="ko"><meta charset="utf-8"><title>우리말 원정대 3.8</title><script>location.replace("../../v38/")</script><a href="../../v38/">3.8판 열기</a></html>')
cpSync('dist/sounds','dist/v39/sounds',{recursive:true})
cpSync('v40/public','dist/v40',{recursive:true})
mkdirSync('dist/v40/v39',{recursive:true})
writeFileSync('dist/v40/v39/index.html','<!doctype html><html lang="ko"><meta charset="utf-8"><title>우리말 원정대 3.8</title><script>location.replace("../../v39/")</script><a href="../../v39/">3.9판 열기</a></html>')
cpSync('dist/sounds','dist/v40/sounds',{recursive:true})
cpSync('v41/public','dist/v41',{recursive:true})
mkdirSync('dist/v41/v40',{recursive:true})
writeFileSync('dist/v41/v40/index.html','<!doctype html><html lang="ko"><meta charset="utf-8"><title>우리말 원정대 4.0</title><script>location.replace("../../v40/")</script><a href="../../v40/">4.0판 열기</a></html>')
cpSync('dist/sounds','dist/v41/sounds',{recursive:true})
cpSync('v42/public','dist/v42',{recursive:true})
mkdirSync('dist/v42/v41',{recursive:true})
writeFileSync('dist/v42/v41/index.html','<!doctype html><html lang="ko"><meta charset="utf-8"><title>우리말 원정대 4.1.2</title><script>location.replace("../../v41/")</script><a href="../../v41/">4.1.2판 열기</a></html>')
cpSync('dist/sounds','dist/v42/sounds',{recursive:true})
// Intermediate releases share artwork and sounds and unlock the next part of the world in sequence.
const legends=JSON.parse('['+read('src/edition.ts','utf8').split('releases=[')[1].split(']')[0].replaceAll("'",'"')+']')
const current=read('dist/index.html','utf8')
for(let n=43;n<50;n++){
 const path='dist/v'+n+'/'
 mkdirSync(path,{recursive:true})
 const page=current.replace('<html lang="ko"','<html data-edition="'+n+'" lang="ko"').replace('<head>','<head><base href="../">').replace('5.0 · 우리말이 살아나는 세계','4.'+(n%10)+' · '+legends[n-43])
 writeFileSync(path+'index.html',page)
}
