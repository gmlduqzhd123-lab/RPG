import {build} from 'esbuild'
import {readFileSync as read,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
const bundle=await build({entryPoints:['src/main.ts'],bundle:true,platform:'browser',format:'iife',target:'es2020',minify:true,write:false,legalComments:'inline',charset:'utf8'})
const license=read('node_modules/phaser/LICENSE.md','utf8')
const source=read('screen.html','utf8')
 .replace('<!--STYLE-->',()=>'<style>'+read('src/ui.css','utf8')+'</style>')
 .replace('<!--PROGRAM-->',()=>'<script>/*\n'+license+'\n*/\n'+bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>')
mkdirSync('dist',{recursive:true})
writeFileSync('dist/index.html',source)
console.log('Standalone game ready',Buffer.byteLength(source))
