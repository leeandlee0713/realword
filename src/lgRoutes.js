import {Track,clamp,rad} from './space.js'
import {lanePoints,smoothLane} from './lanePath.js'

export const cx=-1049.82,cz=-5.98
export const ringPoint=(r,a)=>[cx+Math.cos(a*rad)*r,cz+Math.sin(a*rad)*r]
const arc=(r,a,b)=>Array.from({length:Math.ceil(Math.abs(b-a)/14)+1},(_,i)=>ringPoint(r,a+(b-a)*i/Math.ceil(Math.abs(b-a)/14)))

// Geumgok-ro is split into separate OSM ways at the circle. Join them
// here, in metres, after offsetting to the right of the direction of travel.
// The branch at the apartment gates has a different approach and exit.
export function villageRoutes(roads){
  const main=roads.filter(([n,w])=>n==='금곡로'&&w>18)
  const south=main.find(r=>r[3].at(-1)[0]<-1030)
  const east=main.find(r=>Math.abs(r[3][0][0]+1008.6)<1)
  const west=roads.find(([n])=>n==='금곡로37번길')
  if(!south||!east||!west)return null
  const W=west[3],S=south[3],E=east[3]
  function link(s,lane){
    const branch=s>0?lane===0:lane===2
    const outer=s>0?lane===2:lane===1
    const offset=branch?1.72:outer?8.11:3.873
    const start=branch?W.slice(0,-3):S
    const from=lanePoints(new Track(start),s*offset)
    const to=lanePoints(new Track(E),s*((lane+.5)*east[1]/6))
    let curve
    if(s>0){
      const exitCurve=[[-1040.21,1.454],[-1036.98,-5.574],[-1032.683,-11.78],[-1026.11,-15.553],[-1018.332,-16.734]]
      const exit=lanePoints(new Track(exitCurve),lane*3.456)
      if(branch)curve=[[-1097.33,-24.23],[-1083.73,-10.84],[-1072.93,-4.88],[-1065.42,.642],...arc(12.253,128,51),...exit]
      else if(outer)curve=[[-1038.53,19.43],[-1036.871,10.963],...exit]
      else curve=[[-1042.42,21.56],[-1041.225,11.688],...exit]
    }else{
      if(branch)curve=[[-1080.85,-28.42],[-1064.66,-23.506],[-1054.71,-24.899],[-1045.2,-25.74],[-1030.74,-27.349]]
      else if(outer)curve=[[-1055.32,18.437],[-1058.136,10.142],...arc(15.985,135,261),[-1036.62,-22.824],[-1024.36,-24.049]]
      else curve=[[-1051.545,21.33],[-1053.11,11.162],...arc(12.436,140,264),[-1036.34,-19.728],[-1024.43,-20.454]]
    }
    const track=smoothLane([...from,...curve,...to])
    const a=track.project(...from.at(-1)),b=track.project(...to[0])
    const westBound=s<0
    const horizon=westBound?track.length:0
    const entrance=westBound?horizon-b:a
    const exit=westBound?horizon-a:b
    // Two southbound exits cross the path of eastbound cars arriving from
    // the village gate. Keep the stop line upstream of the complete swept
    // area of a turning bus, including its rear overhang at the shelter.
    const junction=westBound?!branch:branch
    const at=junction?track.project(-1064.26,.17):0
    const merge=junction?{at:westBound?horizon-at:at,entering:!westBound}:null
    return {track,p:[...start,...E],outer,branch,entrance,exit,merge}
  }
  return {south,east,link}
}
export function speedOnBend(link,d,s,cruise){
  if(!link)return cruise
  const approach=link.entrance-d,after=d-link.exit
  const remainder=(s>0?approach:after)>0?(link.branch?6.84:8.33):cruise
  const mix=clamp((Math.max(approach,after)-2)/25,0,1)
  return 5.433+mix*(remainder-5.433)
}

