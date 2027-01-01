// The same dictionaries used by the runtime painters, with pre-encoded
// sRGB pixels and an unmodified alpha channel. All assets work over file://.
import {atlas} from './mesh.js'
import manifest from '../data/atlas.json' with {type:'json'}
import {Texture} from 'three'
export function bakedTextures(){
  Object.assign(atlas,manifest.rects)
  const banks=globalThis.realwordBanks
  delete globalThis.realwordBanks
  return ['surfaces','stores','signs','boards'].map(async key=>{
    const image=banks?.[key]
    if(!image)throw Error('Missing texture bank '+key)
    await image.decode()
    const texture=new Texture(image)
    texture.needsUpdate=true
    texture.flipY=false
    texture.anisotropy=4
    return texture
  })
}
