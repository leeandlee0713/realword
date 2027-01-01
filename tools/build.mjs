import {build} from 'esbuild'
import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises'
await mkdir('docs',{recursive:true})
await build({entryPoints:['src/main.js'],bundle:true,outfile:'docs/walk.js',format:'iife',target:'es2020',minify:true,legalComments:'eof',loader:{'.webp':'dataurl'}})
await copyFile('src/index.html','docs/index.html')
await copyFile('src/ui.css','docs/walk.css')
await writeFile('docs/.nojekyll','')
const licenses=await Promise.all(['three','cannon-es'].map(async name=>name+'\n\n'+await readFile('node_modules/'+name+'/LICENSE','utf8')))
await writeFile('docs/NOTICE.txt','Map data © OpenStreetMap contributors, ODbL 1.0\nhttps://www.openstreetmap.org/copyright\nhttps://opendatacommons.org/licenses/odbl/1-0/\nhttps://github.com/leeandlee0713/realword/tree/main/data\n\n'+licenses.join('\n\n'))

