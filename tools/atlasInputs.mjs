// Update the baked textures when drawings, names, source pictures or shelf
// layouts change. Lighting and motion edits do not invalidate these images.
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
export const files=['surfaces','stores','signs','boards']
export async function signature(){
  const hash=createHash('sha256')
  const paths=['src/art.js','src/retailArt.js','src/localArt.js','src/boardArt.js','src/trace.js','src/lettering.js','src/survey.js','src/directory.js','src/frontages.js',
    'src/westEnd.js','src/specialties.js','src/places.js','data/geumgok.json',
    ...['materials','interiors','street','cafes','flowers','goods','shelves','roster'].map(s=>'data/'+s+'.webp')]
  for(const path of paths){
    const input=await readFile(path)
    hash.update(path)
    if(path.endsWith('.js'))hash.update(input.toString().replaceAll('\r\n','\n'))
    else if(path.endsWith('.json'))hash.update(JSON.stringify(JSON.parse(input)))
    else hash.update(input)
  }
  return hash.digest('hex')
}
export async function fresh(){
  try{
    const manifest=JSON.parse(await readFile('data/atlas.json','utf8'))
    if(manifest.source!==await signature())return false
    for(const f of files){
      const buf=await readFile('data/'+f+'.webp')
      if(createHash('sha256').update(buf).digest('hex')!==manifest.digests[f])return false
    }
    return true
  }catch{return false}
}
