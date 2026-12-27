import {build} from 'esbuild'
import {cpSync,readFileSync as read,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const license=read('node_modules/phaser/LICENSE.md','utf8')
for (const path of ['previous/','v30/','v31/','v32/','']) {
 const bundle=await build({entryPoints:[path+'src/main.ts'],bundle:true,platform:'browser',format:'iife',target:'es2020',minify:true,write:false,legalComments:'inline',charset:'utf8'})
 const source=read(path+'screen.html','utf8')
 .replace('<!--STYLE-->',()=>'<style>'+read(path+'src/ui.css','utf8')+(path==='previous/'?'':'\n'+read(path+'src/spring.css','utf8'))+(path==='v32/'||!path?'\n'+read(path+'src/trail.css','utf8'):'')+(path?'':'\n'+read('src/leap.css','utf8'))+'</style>')
 .replace('<!--PROGRAM-->',()=>'<script>/*\n'+license+'\n*/\n'+bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>')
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
