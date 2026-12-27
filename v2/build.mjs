import {build} from 'esbuild'
import {cpSync,readFileSync as read,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const license=read('node_modules/phaser/LICENSE.md','utf8')
for (const path of ['previous/','v30/','v31/','']) {
 const bundle=await build({entryPoints:[path+'src/main.ts'],bundle:true,platform:'browser',format:'iife',target:'es2020',minify:true,write:false,legalComments:'inline',charset:'utf8'})
 const source=read(path+'screen.html','utf8')
 .replace('<!--STYLE-->',()=>'<style>'+read(path+'src/ui.css','utf8')+(path==='previous/'?'':'\n'+read(path+'src/spring.css','utf8'))+(path?'':'\n'+read('src/trail.css','utf8'))+'</style>')
 .replace('<!--PROGRAM-->',()=>'<script>/*\n'+license+'\n*/\n'+bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>')
 const dir='dist/'+path
 mkdirSync(dir,{recursive:true})
 writeFileSync(dir+'index.html',source)
 console.log(dir,Buffer.byteLength(source),createHash('sha256').update(source).digest('hex'))
}
// 설치, 접속 안내, 공유 그림 파일을 놀이 옆에 둔다.
cpSync('public','dist',{recursive:true})
