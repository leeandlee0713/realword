import {fences} from './sports.js'
import {borders} from './campus.js'
import {diagonals} from './signals.js'
import {cx,cz,ringPoint} from './lgRoutes.js'
import {clamp} from './space.js'
// Metre grid with a preference for paths, then pavements, then open ground.
// Buildings, unbridged water and larger fixtures are never traversable.
export class Navigation{
  constructor(map){
    const [l,t,r,b]=map.extent,w=r-l+1,h=b-t+1
    Object.assign(this,{l,t,w,h})
    const c=document.createElement('canvas')
    c.width=w;c.height=h
    const g=c.getContext('2d',{willReadFrequently:true})
    g.translate(.5-l,.5-t)
    g.fillStyle='#888';g.fillRect(l-1,t-1,w+1,h+1)
    g.lineCap=g.lineJoin='round'
    function draw(p,color,width=0){
      g.beginPath()
      for(const [x,z] of p)g.lineTo(x,z)
      if(width){g.strokeStyle=color;g.lineWidth=width;g.stroke()}
      else{g.fillStyle=color;g.fill()}
    }
    for(const p of map.paths)draw(p,'#fff',3.55)
    for(const [n,w,s,p] of map.roads)draw(p,'#eee',w+2*s)
    for(const [n,w,s,p] of map.roads)draw(p,w>11?'#000':w>6?'#333':'#666',w+.3)
    // The ring, both splitter islands and the flares are traffic space.
    // Crossing stripes are reinstated below, after masking the two legs.
    if(l<cx&&r>cx&&t<cz&&b>cz){
      draw(Array.from({length:32},(_,i)=>ringPoint(18.78,i*11.25)),'#000')
      draw([[-1059,5],[-1036,5],[-1036.76,37],[-1058.271,37]],'#000')
      draw([[-1040,-26],[-1007,-29],[-1007,-8.39],[-1034,-4]],'#000')
    }
    for(const [x,z,u,v,w] of map.cross)draw([[x-v*(w/2+1),z+u*(w/2+1)],[x+v*(w/2+1),z-u*(w/2+1)]],'#fff',3.8)
    for(const p of diagonals)draw(p,'#fff',3.51)
    for(const p of map.bridges)draw(p,'#fff',3.49)
    if(map.elevated?.length)for(const p of borders)draw(p,'#000',1.422)
    if(map.elevated?.length)for(const {f,w} of fences){
      const a=w*.5*f.u,b=w*.5*f.v
      draw([[f.x-a,f.z-b],[f.x+a,f.z+b]],'#000',1.34)
    }
    for(const [p] of map.buildings){draw(p,'#000');draw([...p,p[0]],'#000',1.96)}
    for(const p of map.banks){draw(p,'#000');draw([...p,p[0]],'#000',1.33)}
    g.fillStyle='#000'
    for(const [,x,z] of map.objects)g.fillRect(x-.65,z-.65,1.3,1.3)
    for(const [x,z] of map.forest)g.fillRect(x-.65,z-.65,1.3,1.3)
    this.grid=new Uint8Array(w*h)
    const pix=g.getImageData(0,0,w,h).data
    for(let i=0;i<w*h;i++){
      const b=pix[4*i]
      this.grid[i]=b<35?0:b<80?96:b<119?24:b<181?15:b<245?9:8
    }
    c.width=c.height=1
  }
  index(x,z){
    return clamp(Math.round(x-this.l),0,this.w-1)+this.w*clamp(Math.round(z-this.t),0,this.h-1)
  }
  coord(id){return [id%this.w+this.l,Math.floor(id/this.w)+this.t]}
  walkable(x,z){const v=this.grid[this.index(x,z)];return v>0&&v<=9}
  route(ax,az,bx,bz){
    const w=this.w,start=this.index(ax,az)
    let goal=this.index(bx,bz)
    if(!this.grid[goal]){
      const [x,z]=this.coord(goal)
      for(const jump of [1,2,3]){
        for(const off of [1,-1,w,-w,w+1,w-1,-w+1,-w-1]){
          if(this.grid[goal+off*jump]){goal+=off*jump;break}
        }
        if(this.grid[goal])break
      }
    }
    const parents=new Map(),cost=new Map([[start,0]])
    const [x,z]=this.coord(goal),heap=[]
    function push(v){
      let i=heap.length
      while(i){
        const j=(i-1)>>1
        if(heap[j][0]<=v[0])break
        heap[i]=heap[j];i=j
      }
      heap[i]=v
    }
    function pop(){
      const result=heap[0],last=heap.pop()
      if(heap.length){
        let i=0
        while(true){
          let j=i*2+1
          if(j>=heap.length)break
          if(j+1<heap.length && heap[j+1][0]<heap[j][0])j++
          if(last[0]<=heap[j][0])break
          heap[i]=heap[j];i=j
        }
        heap[i]=last
      }
      return result
    }
    const shifts=[1,-1,w,-w,w+1,w-1,-w+1,-w-1]
    push([0,start,0])
    for(let n=0;heap.length&&n<2400;n++){
      const [,i,d]=pop()
      if(i===goal){
        let id=i,prev=0
        const path=[]
        while(id!==start){
          const last=parents.get(id)
          if(prev!==id-last)path.push(this.coord(id))
          prev=id-last;id=last
        }
        return path.reverse()
      }
      if(d>cost.get(i))continue
      const u=i%w
      for(let k=0;k<8;k++){
        const j=i+shifts[k],c=this.grid[j]
        if(!c||Math.abs(j%w-u)>1)continue
        if(k>=4&&(!this.grid[i+(j%w-u)]||!this.grid[j-(j%w-u)]))continue
        const dist=d+c*.125*(k<4?1:1.4142)
        if(cost.has(j)&&cost.get(j)<=dist)continue
        const dx=Math.abs(j%w+this.l-x),dz=Math.abs(Math.floor(j/w)+this.t-z)
        cost.set(j,dist);parents.set(j,i)
        push([dist+1.14*(Math.max(dx,dz)+.4142*Math.min(dx,dz)),j,dist])
      }
    }
    return []
  }
}
