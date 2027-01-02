import {counters,specialty} from './specialties.js'
import {boulevard} from './frontages.js'
import {podia} from './westEnd.js'
import {shops} from './art.js'
import {edges,boards,named} from './mesh.js'
import {boardShape,attached,boardStyles} from './survey.js'

const cache=new WeakMap()
const servicePalette=['304256','363335','2d4b47','393c47','523c30']
const code=s=>[...s].reduce((a,b)=>a+b.charCodeAt(0),0)
// One physical floor plan for the street, door triggers, map and rooms.
// Shop names are not part of a modulo sequence on surveyed streets.
export function directory(map){
  if(cache.has(map))return cache.get(map)
  const panels=new Map()
  function panel(name,background='284050',ink='fff9ed',second='',title=name,style='',size=1){
    const id=[name,background,ink,second,title,style].join('|')
    let v=panels.get(id)
    if(!v){
      const bg='#'+background,fg='#'+ink
      v={key:'local'+panels.size,name,title,bg,fg,second,style,size,tint:parseInt(background,16)}
      panels.set(id,v)
      // A board redrawn from the road view is kept on the fine page.
      const shape=boardStyles.includes(style)&&boardShape[name]
      if(shape){v.hd=shape;boards.set(v.key,shape[0]/shape[1]);named.set(name,v.key)}
    }else v.size=Math.max(size,v.size)
    return v
  }
  const menus=new Map(counters.map(([id,,,title,items])=>{
    const board=panel('menu-'+id,'362928','fff1da','',title,'menu',3)
    board.items=items
    return [id,board]
  }))
  const buildings=map.buildings.map(([p,type,l,name,h,address,estate])=>{
    const info=type==='shop'?(podia[name]||boulevard[address]):undefined
    const faces=[],label=estate||name
    const main=info?.main??(type==='mart'?0:type==='center'?0:undefined)
    let longest=0
    edges(p,(f,w,k)=>{
      const bays=[],gaps=[],list=info?.sides[k]||[]
      longest=Math.max(w,longest)
      const weight=list.reduce((s,a)=>s+(a[4]||7),0)
      let x=-w*.5
      for(const [name,id,bg,fg,width=7,second,title,style] of list){
        const n=w*width/weight
        // A nameless entry is frontage with no door or sign of its own.
        if(!name){
          const sign=title?panel(title,bg||'f4f6f8',fg||'1c5fb4'):null
          if(sign)sign.parts=(attached[title]||[]).map(part=>panel(part,'f4f6f8','1c1d1f'))
          gaps.push({x:x+n*.5,w:n,kind:style||'vacant',planter:second==='planter',sign})
          x+=n;continue
        }
        // A long fascia shows its print at full size, so it needs the larger tile.
        const ground=style==='galbi'||n>11||main===k&&['palace','sejong','happy','medical','blue','cinema','hotel','chilbo','woosung','biz','lg'].includes(info.form)
        const fill=bg||(id<0?servicePalette[code(name)%5]:shops[id][2].slice(1))
        const ink=fg||(id<0||bg?'fff9ed':shops[id][3].slice(1))
        const sign=panel(name,fill,ink,second,title,style,ground?2:1)
        sign.parts=(attached[name]||[]).map(part=>panel(part,fill,ink))
        const counter=specialty(name)
        if(counter&&[0,1,5,6].includes(shops[id]?.[4]))sign.menu=menus.get(counter[0])
        bays.push({id:id<0?7:id,service:id<0,sign,x:x+n*.5,w:n})
        x+=n
      }
      faces[k]={bays,gaps,f,w,k}
    })
    const bands=(info?.bands||[]).map(([floor,left,width,name,bg,ink,second,scale=.373,face=main,rise])=>({
      floor,left:left*.01,width:width*.01,scale,face,rise,
      sign:panel(name,bg,ink,second,name,scale>.5&&info.advertised!==false?'poster':'strip',info.form==='happy'||info.form==='palace'?2:1)
    }))
    // Boards a surveyed building hangs by itself: banners, notices, letters
    // on the wall. They are not tenants, so the finder does not list them.
    const hung=(info?.boards||[]).map(board=>panel(board,'f4f6f8','1c1d1f'))
    const identity=label&&label!==address&&!/^\d+$/.test(label)?
      panel(label,type==='apt'?'e4e2dc':'38424a',type==='apt'?'344b60':'fffaea','',''+label,type==='apt'?'estate':'title',type==='apt'?1:0):null
    const plate=address?panel(address,'134687','ffffff',address.split(' ')[0],address.split(' ')[1],'address',-1):null
    const civic={
      '금곡로 194':[[2,.299,1.93]],
      '금곡로 236':[[0,-.414,2.35],[7,.27,2.3],[1,-.39,2.43]],
      '금곡로196번길 20':[[0,.223,-3.586]],
      '금곡로 190':[[1,.03,1.96]],
      '금곡로196번길 10':[[0,-.28,1.76]],
    }[address]
    // A block on the edge of the map can have both long walls outside
    // the walking area. In that case build a real lobby on the short wall.
    const inside=face=>{
      if(!map.extent||type!=='apt')return true
      const [x,,z]=face.f.point(0,0,2.4),[west,north,east,south]=map.extent
      return x>=west&&x<=east&&z>=north&&z<=south
    }
    const candidates=faces.filter(face=>face&&face.w>=5).sort((a,b)=>b.w-a.w)
    const schoolFaces={'칠보중학교':[11,7],'칠보중학교 체육관':[1,2],'수원칠보고등학교':[0,17],
      '수원중촌초등학교':[10,5],'수원금곡초등학교':[2,0],'수원가온초등학교':[9,0],
      '상촌초등학교':[2,8],'상촌중학교':[1,11],'상촌중학교 신관':[1,4]}[name]
    const entrances=schoolFaces?schoolFaces.map(i=>faces[i]):candidates.filter(inside).slice(0,2)
    if(!entrances.length)entrances.push(...candidates.slice(0,2))
    const schoolTitle=type==='school'&&name?panel(name,'000000','ffffff','',[...name].join(' '),'cut',2):null
    const schoolBadge=type==='school'&&name?panel(name,'f3efe8','234571','',name,'school',2):null
    const star=label?.includes('서희')&&name==='521'?panel('STARHILLS','424a4f','e8dec3','','STARHILLS','star',3):null
    const gangnam=estate==='강남아파트'?{
      badge:panel('강남','000000','ffffff','','강  남','cut',1),
      name:panel('GANGNAM','000000','ffffff','','GANGNAM','cut',2)
    }:null
    return {faces,entrances,info,main,form:info?.form,bands,hung,identity,plate,longest,civic,star,gangnam,schoolTitle,schoolBadge}
  })
  const street={}
  function add(key,...data){street[key]=panel(...data)}
  add('sejong','세종타운721','cbcaca','434546','','세  종  타  운   7 2 1','title',2)
  add('hotel','아리테호텔타워','4d5259','fff6df','','아리테호텔타워','title',2)
  add('prime','로얄프라임호텔','3c3835','f5dcad','','ROYAL PRIME HOTEL','title',2)
  add('palace','로얄팰리스 1차','35353a','f5f1ed','','ROYAL  PALACE   1차','title',2)
  add('fire','호매실119안전센터','e8e9e7','163a81','수원남부소방서','호매실119안전센터','fire',2)
  add('fireEmblem','119','c1201d','fff8ea','경기도소방','119','badge')
  add('station','호매실119안전센터','faf7ee','24355a','수원남부소방서')
  add('fireLane','소방차 전용','636465','e6b53e','','소    방    차    전    용','paint')
  add('accessible','전용주차','236991','fcfbf6','','♿','access')
  add('garage','삼인자동차공업사','f3f6f5','31548e','자 동 차 정 비')
  add('engine','119','a72422','ffebbc','경 기 소 방')
  add('coach','7800','18191a','ffdf57','','7800    사당역','stop')
  add('coachSide','7800','f6f6ed','bd172a','','경기직행    7800','stop')
  add('coachLogo','R BUS','1c252c','fffcfa','','R BUS','stop')
  add('coachBack','호매실동 방면','18191a','ffb144','','7800    호매실동','stop')
  add('greenBack','능실마을 방면','18191a','ffcf68','','13-4   능실마을','stop')
  add('route13','13-1','131a19','ffcf65','','13-1    남부차고지','stop')
  add('routeEnd','13-1','131a19','ffcf65','','13-1    강남아파트','stop')
  add('routeSide','13-1','f4f4e7','05655b','','13-1   수원남부  ↔  금곡동강남아파트','stop')
  add('northStop','금곡동강남아파트','297675','fffef5','02377   종점 방면','금곡동강남아파트','stop',2)
  add('southStop','금곡동강남아파트','297675','fffef5','02836   삼익3차아파트 방면','금곡동강남아파트','stop',2)
  add('northBus','금곡동강남아파트','eff1ea','1d4449','13    13-1    62-1    9    99',undefined,'routes',2)
  add('samikNorth','삼익3차아파트','297675','fffef5','02376   금곡동강남아파트 방면','삼익3차아파트','stop',2)
  add('samikSouth','삼익3차아파트','297675','fffef5','02036   홈플러스서수원점 방면','삼익3차아파트','stop',2)
  add('gangnam','강남아파트','565a55','faf1db','','강  남  아  파  트','title',2)
  add('guard','강남아파트 경비실','274680','fff9eb','','강남아파트 경비실','title')
  add('access','서수원로','165599','f5f7fa','Seosuwon-ro','603   서수원로   609','title')
  add('shopGangnam','강남분식','972526','fff5e9','김밥  ·  떡볶이','강남분식','title',2)
  add('eastbound','02913','20323a','f9f8eb','홈플러스서수원점 방면','02913','stop')
  add('westbound','02914','20323a','f9f8eb','가온마을4단지 방면','02914','stop')
  add('police','호매실지구대','163e72','fffbdd','경 기 남 부 경 찰','호매실지구대','title',2)
  add('center','금곡동 행정복지센터','50565c','f0dab7','','금곡동 행정복지센터','title',2)
  add('child','시립금곡동어린이집','464d55','fff9e9','','시립금곡동어린이집','daycare',1)
  add('welcome','민원실','184455','fffbec','','민원실     ｜     종합안내','title')
  add('citizens','휴먼시티 수원','e3e5e4','315a94','','휴먼시티 수원','city',1)
  add('visitors','민원인 전용 주차장','eaeae2','294274','외부 차량 주차 금지','민원인 전용 주차장')
  add('parkChild','어린이보호구역','000000','f6f6f6','','어린이 보호구역','slow')
  add('flag','태극기','f8f9f8','233039','','태극기','flag',2)
  add('youth','칠보청소년문화의집','f0e7d5','355464')
  add('home','홈플러스 서수원점','f3eeec','d31b2e','','Homeplus','home',2)
  add('homeEntry','홈플러스','b21a2a','fffdfa','','홈플러스 서수원점','title',2)
  add('rest','매장 입구','f6f5ed','383638','','매  장  입  구','title')
  add('ramp','주차장','303a46','ffffff','','P      주 차 장     ↑','stop')
  add('sonic','수원 KT 소닉붐 아레나','1c252c','f5f5ee','SUWON    kt    SONICBOOM','수원 KT 소닉붐 아레나','arena',2)
  add('arenaType','수원 KT 소닉붐 아레나','000000','ffffff','','수원 KT 소닉붐 아레나','cut',2)
  add('arenaHall','서수원칠보체육관','000000','ffffff','','서수원칠보체육관','cut',2)
  add('sonicHome','수원 KT 소닉붐','0e1019','ffffff','B A S K E T B A L L','SUWON','support',2)
  add('teamA','서수원 농구단 A','291c23','f0e4dc','','','rosterA',2)
  add('teamB','서수원 농구단 B','291c23','f0e4dc','','','rosterB',2)
  add('kiosk','무인 발권기','1c1d21','f6f4e8','TICKET BOX','무인 발권기','ticket',2)
  add('raon','라온매점','eca539','201b18','','라 온 매 점','title',2)
  add('sportDoor','입장 게이트','a32335','f7f1e8','서수원칠보체육관','Gate F','gate',2)
  add('practice','자유투 연습','191920','fffaf3','FREE  THROWS','자유투 연습','stop')
  add('shotCount','자유투 기록','12131d','fffede','FREE  THROWS','성공          시도','stop',2)
  add('parking','주차장','274d7d','f6f6f2','PARKING','P    주차장 입구')
  add('exit','출 차','26313e','e1e0dc','EXIT')
  add('underground','호매실지하차도','13594c','f1faf6','Homaesil Underpass')
  add('work','공사중','f1eee3','423a37','보행자 통로   →','공 사 중')
  add('train','신분당선','f9faf4','34538c','광교 ~ 호매실','신분당선 건설공사')
  add('bus','금곡동행정복지센터','2a3038','fbf7eb','호매실지구대',undefined,'stop',2)
  add('busList','수원시 버스노선','e6e8e6','1d4449','13-4    19    99    7800    9100',undefined,'routes',2)
  add('creek','금곡천','155450','ffffff','Geumgokcheon')
  add('lake','금곡저수지','5d4028','fff2da','Geumgok Reservoir')
  add('park','어울림공원','4a513f','eff3e9','Eoullim Park')
  add('space','우주선공원','325f57','fffaed','수원특례시  ·  권선구','우주선공원','title',2)
  add('turf','칠보인조잔디구장','134b45','fffef6','SUWON  ·  CHILBO','칠보인조잔디구장','title',2)
  add('outdoor','야외농구장','245451','faf7ee','서수원칠보체육관','야외 농구장','title',2)
  add('badminton','배드민턴장','1f5451','fff8e6','서수원칠보체육관','배드민턴장','title',2)
  add('gates','게이트볼장','365845','fff8e6','서수원칠보체육관','게이트볼장','title',2)
  add('camera','CCTV 작동중','ffbe2c','302f2d','불법주정차 단속','CCTV 작동중')
  add('nurim','누림공원','435d46','fafaea','Nurim Park')
  add('walking','금곡천 산책로','704831','ffeddf','보행자 우선    •    천천히')
  add('chilbo','칠보산','325e3b','eef4de','Chilbosan')
  add('sauna','LG 사우나','1b2a44','f3f0e7','','사우나','sauna',2)
  add('lg','LG빌리지 종합상가','c8acaa','373a3d','','LG빌리지 종합상가','lg',3)
  add('woori','우리은행','102b5d','fcffff','금곡동지점','우리은행','woori',2)
  add('church','천주교 상촌성당','7b473b','fff7e3','SANGCHON','천주교 상촌성당','title',2)
  add('round','회전교차로','156cad','fefefe','','회전교차로','round')
  add('school30','30','000000','fcfff7','','30','slow30')
  add('limit30','제한속도 30','f2f3ee','251f1f','','30','speed',2)
  add('schoolSign','어린이보호구역','ffc52a','292627','SCHOOL  ZONE','어린이보호구역','child',2)
  add('safeSchool','어린이보호구역','fcd355','382d1c','','어린이 보호구역')
  add('safeEnglish','SCHOOL ZONE','ffe77d','322b24','','SCHOOL  ZONE')
  add('caution','천천히','ffe147','332f29','어린이가 걷고 있어요','천 천 히')
  add('gateLane','학생 통학로','fbf9e7','354447','학교 앞 서행해 주세요','안전한 통학로')
  add('kids','병설유치원','f1d056','3c453b','','병설유치원','title')
  add('junction','금곡로140번길','13588a','f6ffff','Geumgok-ro 140beon-gil','금곡로140번길')
  add('chilbo8','칠보마을 8단지','d6d2bd','4e4740','CHILBO  VILLAGE','칠보마을  8단지')
  add('busSchool','칠보고교 · 칠보중 · 중촌초교','25313c','fcfbf2','Geumgok-ro','칠보고교 · 칠보중 · 중촌초교','stop',2)
  add('mural','칠보길 벽화','8cc7cd','e7eeca','','','mural',2)
  const result={buildings,panels:[...panels.values()],street}
  cache.set(map,result)
  return result
}
export function heightOf([,type,l,,h]){
  const approx=type==='school'?l*3.68:type==='shop'?l*3.48+1.24:l*(type==='apt'?2.91:3.25)
  return Math.max(type==='shop'?4.65:type==='apt'?3.31:3.35,h||approx)
}

