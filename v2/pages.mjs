// 제작한 dist를 GitHub Pages가 게시하는 저장소의 urimal 폴더로 옮긴다.
import {cpSync,rmSync} from 'node:fs'
rmSync('../urimal',{recursive:true,force:true})
cpSync('dist','../urimal',{recursive:true})
