import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises'
await mkdir('docs',{recursive:true})
await build({entryPoints:['src/main.js'],bundle:true,outfile:'docs/walk.js',format:'iife',target:'es2020',minify:true,legalComments:'eof',loader:{'.webp':'dataurl'}})
await copyFile('src/ui.css','docs/walk.css')
// Give each build its own asset URLs so a returning visitor doesn't get
// an earlier script with the latest page out of an HTTP cache.
let html=await readFile('src/index.html','utf8')
for(const file of ['walk.css','walk.js']){
  const tag=createHash('sha256').update(await readFile('docs/'+file)).digest('hex').slice(0,12)
  html=html.replace('./'+file+'"','./'+file+'?v='+tag+'"')
}
await writeFile('docs/index.html',html)
await writeFile('docs/.nojekyll','')
const licenses=await Promise.all(['three','cannon-es'].map(async name=>name+'\n\n'+await readFile('node_modules/'+name+'/LICENSE','utf8')))
await writeFile('docs/NOTICE.txt','Map data © OpenStreetMap contributors, ODbL 1.0\nhttps://www.openstreetmap.org/copyright\nhttps://opendatacommons.org/licenses/odbl/1-0/\nhttps://github.com/leeandlee0713/realword/tree/main/data\n\n'+licenses.join('\n\n'))

