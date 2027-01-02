// The covered drive of 세인트폴프라자 (금곡로197번길 78), kept apart from its
// drawing (saintPaul.js) so that the walker's barriers (space.js) can leave
// it open without loading the building. Lengths along the east wall are
// measured from the south-east corner of the outline, depths in from that
// wall. They were taken from two slanting road views, one from each end of
// the wall, and hold to about half a metre.

// How far the stone face of the building stands out from its outline.
export const FACE=.21
// The way in for cars at the east end of the south wall: how far in from
// the east wall its west jamb stands, how wide it is and the underside of
// the stone over it.
export const DRIVE={deep:4.51,wide:3.9,head:3.1}
// The ground floor along the east side stands open on one granite column:
// 'south' is how far the corner pier runs along the east wall, 'column' and
// 'door' are the column and the steel door, 'end' is where the wall closes
// and 'head' the underside of the floor above.
export const PILOTI={south:.6,column:[8.6,9.3],door:[15,16.1],end:20.6,head:3.45}
// The fenced yard of the supply cabinets before the first bay: from where
// to where along the east wall and how far out from the outline.
export const plazaYard={from:-.2,to:7.2,out:2.8,height:1.2}

// What stands on the ground for a walker, as [outline, height]: the
// building without its drive, the corner pier, the column, the low wall
// north of the column and the fenced yard. p is the outline of the
// building; its second side is the east wall.
export function plazaStanding(p){
  const [x,z]=p[1],[a,b]=p[2],l=Math.hypot(a-x,b-z),u=(a-x)/l,v=(b-z)/l
  // Which side of the wall is indoors follows from the way the outline runs.
  let area=0
  p.forEach(([c,d],i)=>{const [e,g]=p[(i+1)%p.length];area+=c*g-e*d})
  const turn=area<0?1:-1
  // s metres along the east wall and d metres in from it.
  const at=(s,d)=>[x+u*s+turn*v*d,z+v*s-turn*u*d]
  const box=(s0,s1,d0,d1)=>[at(s0,d0),at(s1,d0),at(s1,d1),at(s0,d1)]
  const {south,column,end}=PILOTI,{deep,wide}=DRIVE,{from,to,out,height}=plazaYard
  return [
    [[p[0],at(0,deep),at(end,deep),at(end,0),...p.slice(2)],100],
    [box(-FACE,south,-FACE,deep-wide),100],
    [box(...column,-FACE,column[1]-column[0]-FACE),100],
    [box(column[1],end,-FACE,0),1],
    [box(from,to,-out,0),height],
  ]
}
