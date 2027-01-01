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
const look=(name,x,z,tx,tz,height)=>[name,x,z,Math.atan2(tx-x,z-tz)/rad,-Math.atan2(height,Math.hypot(x-tx,z-tz))]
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
  home:shot('홈플러스 서수원점',562.81,96.72,523.6,130.1,15.94),
  hall:shot('금곡동 행정복지센터',162.25,202.92,143.26,203.69,6.152),
  chilbo:look('칠보프라자',-731.48,10.14,-761.65,15.79,10.88),
  bank:look('우성메디피아',-706.35,-41.38,-703.16,-6.67,9.76),
  moa:look('모아미래도 2단지',-780.72,-10.59,-806.18,-65.29,19.63),
  shops:look('금곡로102번길',-743.91,116.37,-766.41,68.41,5.074),
  village:look('LG빌리지 종합상가',-1048.03,12.743,-1092.55,21.12,9.68),
  circle:look('금곡로 회전교차로',-1047.6,21.07,-1049.89,-7.85,4.832),
  church:look('상촌성당',-1043.41,83.34,-1082.33,77.87,9.013),
  arena:look('수원 KT 소닉붐 아레나',-235.69,-277.61,-188.52,-268.87,10.63),
  plaza:look('칠보체육관 남쪽 광장',-175.847,-197.56,-160.12,-229.26,6.28),
}
export const sceneKeys={'서수원로577번길 171':'arena','금곡로102번길 15':'shops','금곡로102번길 20':'shops','금곡로102번길 29':'shops','금곡로102번길 30':'shops','금곡로 100':'chilbo','금곡로 106':'bank','금곡로196번길 20':'hall','금곡로 201':'royal','금곡로 205':'happy','금곡로 204':'sejong','금곡로 194':'fire','금곡로 193':'hotel','금곡로 236':'home','금곡로 202':'boulevard'}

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
    const scene=plan.form==='lg'?'village':name==='상촌성당'?'church':name==='모아미래도 2단지 동쪽 상가'||estate?.includes('모아미래도')&&name==='205'?'moa':sceneKeys[address]
    const isShop=!!plan.info
    const building=type==='apt'?main.name.replace(/ 로비$/,''):name||address
    if(building&&building!=='상가'&&building!=='어린이집'){
      add(main,building,[address!==building?address:'',levels+'층',isShop?'건물 앞':''].filter(Boolean).join(' · '),estate,scene?0:1,scene)
    }
    if(type==='arena'&&list.length>1)add(list[1],'칠보체육관 남쪽 광장',address+' · 출입구','라온매점 체육관 남문',2,'plaza')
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
      const rank=(item.primary===key?0:item.address===key?1:item.primary.startsWith(key)?2:item.primary.includes(key)?3:4)*8+item.priority+(item.d.task==='bus'&&!key.includes('정류장')&&!/^[0-9]/.test(key)?11:0)
      const distance=Math.hypot(item.d.x-from.x,item.d.z-from.z)
      items.push({...item,distance,rank})
    }
    return items.sort((a,b)=>a.rank-b.rank||a.distance-b.distance).slice(0,max)
  }
}

