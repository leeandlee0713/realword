// A local developer page, built in memory by node tools/bake.mjs.
import map from '../data/geumgok.json'
import {makeAtlas} from '../src/art.js'
import {makeRetailAtlas} from '../src/retailArt.js'
import {makeDirectoryAtlas,makeBoardAtlas} from '../src/localArt.js'
import {atlas} from '../src/mesh.js'
const item=document.querySelector('output')
async function send(name,body){
  const r=await fetch('/'+name,{method:'POST',body})
  if(!r.ok)throw Error('Could not write '+name+' ('+r.status+')')
}
async function bake(){
  document.querySelector('button').disabled=true
  const stages=[['surfaces',makeAtlas,.852],['stores',makeRetailAtlas,.839],['signs',makeDirectoryAtlas,1],['boards',makeBoardAtlas,.93]]
  const done=[]
  for(const [key,draw,q] of stages){
    item.textContent=done.join('\n')+'\n'+key+' 준비 중'
    const tex=await draw(map)
    const canvas=tex.image
    const value=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',q))
    if(!value||value.type!=='image/webp')throw Error('WebP encoding unavailable')
    await send(key,value)
    done.push(key+' '+canvas.width+' × '+canvas.height+'   '+value.size.toLocaleString()+' bytes')
    tex.dispose()
    canvas.width=canvas.height=2
  }
  await send('manifest',JSON.stringify(atlas))
  item.textContent=done.join('\n')+'\n완료 · '+Object.keys(atlas).length+'개 영역'
}
document.querySelector('button').onclick=()=>bake().catch(e=>{item.textContent=e.stack})
