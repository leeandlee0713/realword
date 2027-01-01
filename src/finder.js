import {rad} from './space.js'
import {streetGrid} from './boulevard.js'

const shortName=s=>(s||'').toLowerCase().normalize('NFC').replace(/\s/g,'').replace(/경기도|수원시|권선구|금곡동(?=금곡로)|[.\s,·\-()Ⅰ]/g,'')
const aliases={
  '서수원칠보체육관':'수원KT소닉붐아레나 KT농구장', '금곡동 행정복지센터':'주민센터 동사무소',
  '호매실119안전센터':'소방서 소방차', '호매실지구대':'경찰서 파출소','홈플러스 서수원점':'홈플 마트',
  '써브웨이':'서브웨이 SUBWAY', 'KFC':'케이에프씨', '이디야커피':'EDIYA COFFEE',
  '아리테호텔':'아리테호텔타워 ARITE', '다비치안경':'DAVICH'
}
export const roadview=({x,z})=>'https://map.kakao.com/link/roadview/'+(37.274-z/111000).toFixed(6)+','+(126.95+x/88600).toFixed(6)
export function facadePosition(d,barriers){
  if(d.task!=='enter')return [d.name,d.x,d.z,d.yaw||0]
  const u=Math.sin(d.angle),v=Math.cos(d.angle)
  let dist=0
  for(let n=.23;n<=4.21;n+=.23){
    if(barriers.check(d.x+n*u,d.z+n*v,.522))break
    dist=n
  }
  return [d.name,d.x+dist*u,d.z+dist*v,-d.angle/rad]
}

// Hand-framed street viewpoints complement door-level fast travel.
// All aim angles are derived from world coordinates, with no Street View
// imagery, remote viewer or API key in the game.
const shot=(name,u,v,targetU,targetV,height)=>{
  const [x,,z]=streetGrid.point(u,0,v),[a,,b]=streetGrid.point(targetU,0,targetV)
  return [name,x,z,Math.atan2(a-x,z-b)/rad,-Math.atan2(height,Math.hypot(x-a,z-b))]
}
export const viewpoints={
  royal:shot('로얄팰리스 1차',202.22,124.42,197,82,15.58),
  happy:shot('해피라움',252.9,126.26,258.5,87,13.31),
  sejong:shot('세종타운721',270.72,89.51,261,133,12.93),
  fire:shot('호매실119안전센터',121.12,93.13,127,130,3.974),
  hotel:shot('아리테호텔타워',121.47,122.28,125,83,11.18),
  boulevard:shot('금곡로 사거리',169.15,125.3,239,90,4.78),
  home:shot('홈플러스 서수원점',504.27,94.14,526.11,130,12.82),
  hall:shot('금곡동 행정복지센터',162.25,202.92,143.26,203.69,6.152),
}
export const sceneKeys={'금곡로196번길 20':'hall','금곡로 201':'royal','금곡로 205':'happy','금곡로 204':'sejong','금곡로 194':'fire','금곡로 193':'hotel','금곡로 236':'home','금곡로 202':'boulevard'}

export function createIndex(data,doors,plans){
  const rows=[],byBuilding=new Map()
  for(const door of doors){
    const list=byBuilding.get(door.building)||[]
    list.push(door)
    byBuilding.set(door.building,list)
  }
  function add(d,title,sub,keywords='',priority=2,code=''){
    const primary=shortName(title),address=shortName(d.address),aka=shortName(keywords+' '+(aliases[title]||''))
    rows.push({d,title,sub,primary,address,aka,search:primary+address+aka,priority,code})
  }
  for(const [i,list] of byBuilding){
    const [,type,levels,name,,address,estate]=data.buildings[i]
    const plan=plans.buildings[i]
    const main=list.find(d=>d.face===plan.main&&d.sign?.style==='lobby')||list.find(d=>d.face===plan.main)||list[0]
    const scene=sceneKeys[address]
    const isShop=!!plan.info
    const building=type==='apt'?main.name.replace(/ 로비$/,''):name||address
    if(building&&building!=='상가'&&building!=='어린이집'){
      add(main,building,[address!==building?address:'',levels+'층',isShop?'건물 앞':''].filter(Boolean).join(' · '),estate,scene?0:1,scene)
    }
    if(isShop){
      const displayed=new Set([building])
      for(const d of list){
        if(displayed.has(d.name))continue
        displayed.add(d.name)
        add(d,d.name,[address,'점포 입구'].filter(Boolean).join(' · '),[name,d.sign?.title].join(' '),2,scene)
      }
      for(const band of plan.bands){
        const title=band.sign.name
        if(displayed.has(title))continue
        displayed.add(title)
        add(main,title,address+' · '+band.floor+'층 간판 · 건물 앞',name,3,scene)
      }
    }
  }
  data.bus.forEach(([x,z,u,v,name],i)=>add({x,z,id:'bus'+i,task:'bus',kind:'bus',name,yaw:Math.atan2(v,u)/rad},name.replaceAll('.',' · '),'버스 정류장'+(name.startsWith('금곡동행정')?(u<0?' · 02914':' · 02913'):''),'버스정류장'+(name.startsWith('금곡동행정')?(u<0?'02914':'02913'):''),4))
  return (text,from,max=30)=>{
    const key=shortName(text)
    if(!key)return []
    const items=[]
    for(const item of rows){
      if(!item.search.includes(key))continue
      const rank=(item.primary===key?0:item.address===key?1:item.primary.startsWith(key)?2:item.primary.includes(key)?3:4)*8+item.priority
      const distance=Math.hypot(item.d.x-from.x,item.d.z-from.z)
      items.push({...item,distance,rank})
    }
    return items.sort((a,b)=>a.rank-b.rank||a.distance-b.distance).slice(0,max)
  }
}

