import {swings} from './swing.js'
import {edges} from './mesh.js'
import {arenaGates} from './arena.js'
import {directory} from './directory.js'
import {shops} from './art.js'
import {random} from './space.js'

export function shopId(i,k,j){
  return (i*19+k*3+j*5)%shops.length
}
export const entrance=(len,id)=>id%3===0?0:Math.min(len*.242,Math.max(0,len*.5-1.88))*(id%4===3?1:-1)
export const types=['bakery','cafe','grocery','health','flower','wear','diner','books']
// The storefront and the accessible room share a shopkeeper.
export const uniform=d=>({flower:12,cafe:15,bakery:13,books:14,wear:15,diner:13,grocery:14,health:15,mart:14})[d.kind]||3
export const labels={apt:'아파트 로비',house:'주택 현관',public:'동네 안내소',school:'학교 도서실',mart:'식품관',arena:'서수원칠보체육관',center:'금곡동 행정복지센터'}
export function doorsFor(map,barriers){
  const result=[],plans=directory(map)
  const extra=[]
  let serial=0
  function door(i,frame,x,name,kind,num,face,side=1.45,sign=null){
    const [a,,b]=frame.point(x,0,side)
    const f=frame
    if(a<map.extent[0]||b<map.extent[1]||a>map.extent[2]||b>map.extent[3])return false
    if(barriers.check(a,b,.42))return false
    const d={id:'d'+i+'_'+(serial++),building:i,kind,shop:num,face,name,x:a,z:b,side,angle:Math.atan2(-f.v,f.u),task:'enter',radius:kind==='arena'||kind==='center'?7.9:5.65}
    d.address=map.buildings[i][5]||''
    d.sign=sign
    if(kind==='arena')d.arena=plans.street
    d.district=map.buildings[i][6]||''
    result.push(d)
    return true
  }
  for(const [i,[p,type,l,n]] of map.buildings.entries()){
    const plan=plans.buildings[i]
    const facades=plan.faces.filter(Boolean)
    const prev=result.length,base=serial
    if(type==='shop'&&plan.info){
      for(const {f,k,bays} of facades){
        for(const bay of bays){
          const {id,sign,w,x,service}=bay
          const kind=service?'public':types[shops[id][4]]
          const offset=x+entrance(w,id)
          // Keep the sliding door aligned even on narrow alleys.
          if(!door(i,f,offset,sign.name,kind,id,k,1.45,sign)){
            door(i,f,offset,sign.name,kind,id,k,.86,sign)
          }
        }
      }
    }else if(type==='shop'){
      for(const {f,w,k} of facades){
        if(w<=4.7)continue
        const count=Math.max(1,Math.round(w/7)),len=w/count
        for(let j=0;j<count;j++){
          const s=shopId(i,k,j)
          const x=-w*.5+len*(j+.5)+entrance(len,s)
          const kind=types[shops[s][4]]
          door(i,f,x,shops[s][0],kind,s,k)
        }
      }
    }else if(plan.civic){
      for(const [k,fraction,side] of plan.civic){
        const {f,w}=plan.faces[k]
        door(i,f,w*fraction,n,type,-1,k,side,plan.identity)
      }
    }else if(type==='arena'){
      const [main,plaza]=arenaGates(p)
      door(i,main,0,n,'arena',-1,0,1.87,plans.street.sonic)
      // Keep the existing door IDs stable for journal entries.
      extra.push(()=>door(i,plaza,0,n,'arena',-1,1,1.89,plans.street.sonic))
    }else{
      const estate=map.buildings[i][6]
      const name=type==='apt'?[estate,/^\d+$/.test(n)?n+'동':n,'로비'].filter(Boolean).join(' '):n||labels[type]||'안내 데스크'
      const main=plan.entrances
      for(const {f,w,k} of main){
        door(i,f,0,name,type,-1,k,2.4,plan.identity)
      }
    }
    if(prev===result.length){
      for(const {f,w,k} of facades)if(door(i,f,0,n||'공동 현관',type==='shop'?'public':type,-1,k,1.35,plan.identity))break
    }
    // Reserve previous procedural door slots for existing diary saves.
    if(plan.info?.previousCount)serial=Math.max(serial,base+plan.info.previousCount)
  }
  for(const add of extra)add()
  return result
}

export const goods={
  bakery:[['소금빵',1800,'버터와 굵은소금이 올려진 갓 구운 빵이에요.'],['밤식빵',4200,'달콤한 밤 조각이 듬뿍 들어 있어요.'],['크루아상',3000,'얇은 결이 바삭하게 부서져요.']],
  cafe:[['아메리카노',2500,'한 모금 마시면 달리기 속도가 잠시 빨라져요.'],['카페라떼',3400,'따뜻한 우유와 고소한 에스프레소가 어울려요.'],['레몬에이드',3800,'상큼한 레몬을 띄운 음료예요.']],
  grocery:[['생수',700,'산책길에 들고 다니기 좋아요.'],['삼각김밥',1300,'한 손에 쏙 들어오는 간식이에요.'],['귤 한 봉지',3200,'향긋한 귤을 이웃에게 선물해 보세요.']],
  health:[['손수건',1600,'고운 체크무늬가 있는 손수건입니다.'],['핫팩',900,'추운 날 이웃에게 선물하기 좋아요.']],
  flower:[['프리지어',2100,'밝은 노란색 꽃다발이에요.'],['작은 화분',3500,'볕을 좋아하는 다육식물이에요.']],
  wear:[['남색 모자',4200,'가방에서 골라 착용할 수 있어요.'],['초록 모자',4200,'가방에서 골라 착용할 수 있어요.']],
  diner:[['잔치국수',5200,'멸치 육수와 얇은 면을 담은 한 그릇이에요.'],['김밥',3200,'참기름 냄새가 고소해요.'],['손만두',3900,'따뜻할 때 먹으면 더 맛있어요.']],
  books:[['금곡 산책 지도',1200,'동네의 산책 코스를 모은 책이에요.'],['계절 엽서',900,'금곡천을 그린 작은 엽서입니다.'],['주머니 수첩',1500,'산책 중에 떠오른 생각을 적기 좋아요.']],
}
goods.mart=goods.grocery
export function vicinity(doors,map){
  const items=[...doors]
  if(map.elevated?.length)items.push(...swings)
  map.objects.forEach(([t,x,z,u,v],i)=>{
    if(t===3)items.push({id:'bench'+i,x,z,kind:'bench',angle:Math.atan2(v,-u),task:'sit',name:'벤치',radius:2.35})
    if(t===2 || t===0)items.push({id:'tree'+i,x,z,kind:'tree',task:'tree',name:t===2?'벚나무':'가로수',radius:1.88})
  })
  map.bus.forEach(([x,z,u,v,n],i)=>items.push({id:'bus'+i,x,z,kind:'bus',angle:Math.atan2(v,-u),task:'bus',name:n+' 정류장',radius:4.15}))
  const cells=new Map()
  for(const o of items){
    const key=Math.floor(o.x/32)*1000+Math.floor(o.z/32)
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(o)
  }
  return (x,z,r)=>{
    const near=[]
    for(let i=Math.floor((x-r)/32);i<=Math.floor((x+r)/32);i++){
      for(let j=Math.floor((z-r)/32);j<=Math.floor((z+r)/32);j++){
        for(const o of cells.get(i*1000+j)||[]){
          const d=(o.x-x)**2+(o.z-z)**2
          if(d<r*r)near.push(o)
        }
      }
    }
    return near
  }
}

