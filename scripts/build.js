/* Builds the standalone game with Node.js. No runtime dependencies. */
const fs=require('node:fs')
const path=require('node:path')
const project=path.resolve(__dirname,'..')
const source=name=>fs.readFileSync(path.join(project,'src',name),'utf8').replace(/\r\n/g,'\n')
const css=['cover','play','panels'].map(name=>source(name+'.css')).join('\n')
const js=['chapters','sprites','landscape','logo','ascii','engine','trails','view','play','panels','events']
 .map(name=>source(name+'.js')).join('\n')
const fragment=source('game.html')+'<style>\n'+css+'</style>\n<script>\n(()=>{\n"use strict";\n'+js+'\n})();\n</script>\n'
const html=source('shell.html').replace('<!--GAME-->',()=>fragment)
const target=path.join(project,'index.html')
if(process.argv.includes('--check')){
 const current=fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n')
 require('node:assert/strict').ok(current===html,'Run node scripts/build.js to update index.html')
 console.log('index.html matches the sources')
}else{
 fs.writeFileSync(target,html,'utf8')
 console.log('Updated index.html')
}
