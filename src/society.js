import {spans,landOnSpan,walkSpan,spanTrip} from './overpass.js'
import {pedestrianSignal} from './signals.js'
import {Navigation} from './navigation.js'
import {random,Track,TAU,angleDiff,clamp,distance,lerp} from './space.js'
import {places} from './motion.js'
import {cycle} from './gait.js'
const given='지민 지안 지우 윤서 하린 준호 태윤 민서 현주 소윤 도윤 가온 민준 수빈 민경 정민 지훈 동현 태호 이현 서우 예슬 정우 지은 정호 소리 서준 은호 단비 찬영 하늘 소영 민수 시은 다솔 수현 현수 정윤 지석 민지 한별 정훈 승우 재희 수아 주혁 지후 경호 현정 연우 선우 채원 은정 혜원 준서 다원 동욱 정아 승현 서연 주원 우진 미정 상우 서진 유진'.split(' ')
const family='김이박최정한장임유홍나오고문배강서양조권강조송진신류'
const hobbies=[
 ['사진 찍기','저수지에 하늘이 비칠 때가 제일 예뻐요.','저는 여기서 그림자를 찍고 있어요.'],
 ['빵집 찾기','빵은 갓 나왔을 때 먹어야죠.','어디서 고소한 냄새 안 나요?'],
 ['농구','칠보체육관에서 자유투 연습하다 왔어요.','요즘은 쉬는 날마다 공을 던져요.'],
 ['화초 키우기','봄이 오면 꽃집에 제일 먼저 들러요.','오늘 분갈이할 화분이 좀 있어요.'],
 ['산책','멀리 안 가도 물소리 들을 데가 많아요.','저는 일부러 먼 길로 돌아가요.'],
 ['독서','서점에 가면 늘 시간이 금방 가요.','가방에 읽던 책을 넣고 나왔어요.'],
 ['달리기','금곡천 다리 두 개를 지나면 숨이 차요.','뛰고 나면 물 한 병이 제일 반가워요.'],
 ['커피','동네에 단골 카페가 세 군데나 있어요.','오후엔 항상 커피 향을 따라 걷게 돼요.']
]
const choose=(list,r)=>list[Math.floor(r()*list.length)]
const goals={walk:'산책 중',jog:'달리는 중',shop:'가게로 가는 중',seat:'쉬러 가는 중',rest:'잠시 쉬는 중',bus:'버스를 기다리는 중',chat:'이야기 중',wait:'길을 살피는 중',browse:'구경하는 중',pal:'함께 걷는 중',meet:'인사하는 중',staff:'근무 중',worry:'주변을 살피는 중',visit:'둘러보는 중'}
export const intentLabel=a=>a.role||goals[a.mode]||'산책 중'
const dist=(a,b)=>a.rise||b.rise?Math.hypot(a.x-b.x,a.z-b.z,(a.rise||0)-(b.rise||0)):distance(a.x,a.z,b.x,b.z)
const point=(x,z,name='')=>({x,z,name})
const nearestPlace=a=>places.reduce((best,p)=>Math.hypot(a.x-p[1],a.z-p[2])<Math.hypot(a.x-best[1],a.z-best[2])?p:best,places[0])
export function citizen(id,x,z,skin,r=Math.random,role=''){
  const name=family[(id*43+Math.floor(id/given.length))%family.length]+given[(id*13)%given.length]
  return {id,name,role,x,z,k:skin,yaw:r()*TAU,rate:1.04+r()*.61,scale:.88+r()*.137,
    phase:r()*TAU,effort:0,move:0,mode:role?'staff':'walk',pose:0,hobby:Math.floor(r()*hobbies.length),
    social:r(),energy:r(),hunger:r(),pace:r(),curiosity:r(),path:[],decide:r()*1.5,
    friends:0,visits:0,chatCount:0,letter:0,said:'',speakUntil:0,quiet:0,gaze:0,
    task:'talk',radius:3.7,wrong:0,origin:point(x,z),cellar:0}
}
// Keep the old gesture while the hand falls, then raise it into the next
// pose. The fractional half of the gait channel carries the eased blend.
// Sitting and lifting a physical object have an exact contact frame.
export function gesture(a,dt){
  const next=a.pose||0
  let current=a.armPose??0, t=a.armTime??0
  if([2,4].includes(next)||[2,4].includes(current)){
    current=next;t=1
  }else{
    if(current!==next){
      t=Math.max(0,t-dt*4.85)
      if(!t)current=next
    }
    if(current===next)t=current?Math.min(1,t+dt*(current===3?2.34:3.72)):0
  }
  a.armPose=current;a.armTime=t
  return current?current+(1-t)*.5:0
}
export function speak(a,s,t,sec=3.45){
  a.said=s;a.speakUntil=t+sec;a.quiet=t+sec+5
}
// These are replies to a question or a deliberate greeting, never
// proximity messages. A worker's job influences both their words and pose.
const onShift={
  flower:['프리지어가 오늘 아침에 들어왔어요.','꽃다발 포장할 리본을 고르는 중이에요.','은은한 향을 좋아하시면 프리지어는 어떠세요?'],
  cafe:['지금 원두를 새로 갈고 있어요.','라떼는 우유 거품을 조금 도톰하게 올려 드려요.','창가 쪽 자리가 햇빛이 참 잘 들어요.'],
  bakery:['소금빵이 방금 나왔어요.','다음 판에 구울 빵을 준비하고 있어요.','식빵에 밤을 듬뿍 넣어 뒀어요.'],
  diner:['따끈한 국수 한 그릇 어떠세요?','육수에 거품이 올라와서 걷어 내던 참이에요.','손만두는 주문 들어오면 바로 쪄 드려요.'],
  books:['금곡천 엽서가 새로 들어왔어요.','주머니 수첩이랑 엽서를 정리하고 있었어요.','산책 지도에 쉬어 갈 곳도 표시해 뒀어요.'],
  wear:['모자는 편하게 써 보셔도 돼요.','오늘 들어온 모자를 정리하고 있어요.','초록 모자를 찾는 분이 요즘 많네요.'],
  health:['손수건이랑 핫팩은 앞쪽에 있어요.','방금 들어온 생활용품을 정리하고 있어요.','추운 날엔 핫팩을 많이 찾으세요.'],
  grocery:['오늘 귤이 꽤 달아요.','음료 냉장고에 물을 더 채워 넣으려고요.','주먹밥 찾으시면 계산대에서 골라 보세요.'],
  school:['반납하실 책이 있으세요?','새로 들어온 책에 번호를 붙이고 있어요.','잠깐 읽을 짧은 글을 빌려 드려요.'],
  arena:['자유투 연습하러 오셨나요?','골대 아래에 굴러간 공을 찾고 있어요.','슛은 골대를 바라보고 멈춘 다음에 던져 보세요.'],
  center:['어떤 일로 오셨어요?','동네 소식을 정리하고 있었어요.','근처에 가 볼 만한 곳을 안내해 드릴게요.'],
  public:['궁금한 게 있으세요?','지역 안내문을 정리하는 중이에요.','동네 소식을 보고 가세요.'],
  apt:['무엇을 도와드릴까요?','우편함을 정리하던 중이에요.','맡긴 우편물이 있는지 확인해 보세요.']
}
onShift.mart=onShift.grocery
onShift.house=onShift.apt
export function conversation(a,life,topic='hello'){
  const name=nearestPlace(life.room?.door||a)[0],t=life.time,r=life.rng
  const interest=hobbies[a.hobby]
  const sky=[
    ['오늘은 그늘 쪽으로 걸으려고요.','이 햇살이면 사진이 잘 나오겠어요.','낮에 보니까 거리가 더 넓어 보여요.'],
    ['이제 해가 기울기 시작하네요.','금곡천 쪽에서 노을 보셨어요?','해 지기 전에 한 바퀴 더 걸으려고요.'],
    ['가게 불빛이 참 따뜻하죠?','밤에는 간판이 길잡이가 돼요.','가로등이 켜질 때가 특히 좋아요.'],
    ['어깨에 눈이 쌓였네요.','따뜻한 데서 잠깐 쉬었다 갈까 봐요.','눈이 오니까 발자국 소리도 달라요.'],
    ['벌써 가로등이 하나둘 켜지네요.','지금쯤 금곡천에 가면 물에 불빛이 비쳐요.','해가 지고 나면 이 길이 한결 한산해져요.']
  ][t]
  const aim=a.target?.name
  const guest=a.role==='손님'||a.role==='방문객'
  const work=a.role&&!guest&&onShift[life.room?.door.kind]
  const plan=work?work[1]:guest&&a.sitting?'잠깐 앉아서 쉬고 있어요. 조금 있다가 나가려고요.':guest?choose(['잠깐 들렀어요. 천천히 둘러보려고요.','여기 구경하고 한 바퀴 더 걸으려고요.',interest[1]],r)
    :life.pal===a?'천천히 가세요. 저도 따라갈게요.'
    :a.mode==='rest'?'여기 앉아서 잠깐 숨을 돌리고 있었어요.'
    :a.mode==='chat'?'방금 동네 친구를 만났어요.'
    :a.mode==='bus'?'버스가 오나 보고 있었어요.'
    :a.mode==='jog'?'오늘은 조금 더 달려보려고요.'
    :a.mode==='shop'&&aim?aim+'에 들르려던 길이에요.'
    :a.energy<.32?'다리가 좀 뻐근해서 벤치를 찾고 있어요.'
    :a.hunger>.65?'슬슬 출출하네요. 근처에 맛있는 집이 있던데요.'
    :interest[2]
  if(topic==='about')return '저는 '+a.name+'입니다. '+choose([interest[1],interest[2]],r)+' '+planIfNew(plan,interest)
  if(topic==='weather')return choose(sky,r)+' '+choose([interest[1],plan],r)
  if(topic==='plans')return plan+' '+choose(sky,r)
  if(topic==='where')return '여기서 가까운 곳은 '+name+' 쪽이에요. '+interest[1]
  if(a.witness>life.now-16)return '좀 전에는 많이 놀랐어요. 괜찮으세요? 잠깐 쉬었다 가세요.'
  if(a.bump!==undefined&&life.now-a.bump<7)return '저는 괜찮아요. 많이 놀라셨죠?'
  const hi=a.visits>1?(a.gift?'또 뵙네요! 저번에 주신 '+a.gift+', 정말 고마웠어요.':choose(['아까 만났던 분이네요!','또 뵈니 반가워요.','다시 오셨네요.'],r))
    :a.role==='점원'?'어서 오세요.':choose(['안녕하세요!','반가워요.','네, 안녕하세요.','좋은 하루 보내고 계세요?'],r)
  if(work)return hi+' '+choose(a.visits>1?work.slice(1):[work[0],work[2]],r)
  if(guest)return hi+' '+choose([plan,interest[1],interest[2]],r)
  return hi+' '+choose([plan,interest[1],choose(sky,r),plan],r)
}
function planIfNew(p,h){return h.includes(p)?'':p}
export class Society{
  constructor(map,barriers,near,nav=new Navigation(map)){
    this.barriers=barriers;this.near=near
    this.waitSignal=pedestrianSignal(map)
    this.nav=nav;this.now=0;this.time=0;this.pal=null;this.active=[];this.residents=[]
    this.rng=random((Math.random()*4294967295)>>>0)
    this.room=null;this.last=-20;this.lastChatter=-4;this.locals=new Map();this.workers=new Map()
    const seed=random(46221)
    let i=0
    for(const p of map.walks){
      const track=new Track(p)
      const count=Math.floor(track.length/(track.length>500?24:43)+seed())
      for(let j=0;j<count;j++){
        const [x,z,u,v]=track.at((j+.09+seed()*.82)*track.length/count,(seed()-.5)*1.32)
        const a=citizen(++i,x,z,1+Math.floor(seed()*11),this.rng)
        a.yaw=Math.atan2(u,v)+(seed()>.5?Math.PI:0)
        // An offset path can cross a road or clip a building corner. Seed
        // residents on walkable ground, never in a live lane or a hedge.
        if(!this.nav.walkable(x,z)||barriers.check(x,z,.332))continue
        this.residents.push(a)
      }
    }
    if(barriers.spans)for(const s of spans)for(const side of [-1,1]){
      const z=(s.last*.18+this.rng()*24)*side
      const [x,b]=s.at(s.mid(z)+.62*side,z)
      const a=citizen(++i,x,b,1+Math.floor(this.rng()*15),this.rng)
      landOnSpan(a)
      a.toward=-side;a.mode='walk';a.decide=0
      this.residents.push(a)
    }
    for(const [x,z,k] of [[216.8,6.38,3],[225.7,1.94,5],[204.6,13.59,8],[-183,-202,9],[-532,-80,11],[181.6,112.9,6]]){
      const a=citizen(++i,x,z,k,this.rng)
      a.decide=3+this.rng()*6;a.mode='browse';a.yaw=-1
      this.residents.push(a)
    }
  }
  worker(door,k){
    if(!this.workers.has(door.id)){
      const serial=Number(door.id.split('_').pop())
      const a=citizen(10001+serial*5,.06,-6.46,k,random(7811+serial*361),'점원')
      a.scale=.966+.03*Math.sin(a.id)
      this.workers.set(door.id,a)
    }
    return this.workers.get(door.id)
  }
  takeSeat(a,o){
    a.sitting=o;a.wantSeat=null;a.pay=false;a.path=[];a.pose=2
    a.lookAt=null;a.x=o.x;a.z=o.z;a.yaw=o.angle;a.move=0
    a.decide=this.now+8+this.rng()*16
  }
  guest(a,player,dt){
    const r=this.rng,now=this.now
    const s=Math.sign(a.origin.x)||1
    const chairs=this.room.actions.filter(o=>o.task==='sit'&&Math.sign(o.x)===s)
    if(a.sitting){
      a.pose=2;a.hunger=Math.max(0,a.hunger-dt*.052);a.energy=Math.min(1,a.energy+dt*.067)
      if(a.decide>now||a.frozenUntil>now)return
      const aisle=point(a.x-s*.855,a.z)
      if(dist(aisle,player)<.84||this.active.some(q=>q!==a&&dist(aisle,q)<.71)){
        a.decide=now+1;return
      }
      a.x=aisle.x;a.z=aisle.z;a.pose=0;a.sitting=null
      a.lastSeat=now
    }
    a.hunger=Math.min(1,a.hunger+dt*.009)
    a.energy=Math.max(0,a.energy-dt*.008)
    if(a.wantSeat&&!a.path.length){
      const o=a.wantSeat
      a.wantSeat=null
      if(o!==this.seat&&dist(player,o)>.88&&dist(a,o)<1.18&&!this.active.some(q=>q!==a&&q.sitting?.id===o.id)){
        this.takeSeat(a,o);return
      }
      a.decide=now
    }
    if(a.decide<=now&&!a.path.length){
      const x=s*(1.12+r()*.55)
      const browsing=this.room.actions.filter(o=>o.task==='browse'&&Math.sign(o.x)===s)
      const target=choose(browsing,r)
      const seat=choose(chairs.filter(o=>o!==this.seat&&dist(o,player)>1.1&&!this.active.some(q=>q.sitting?.id===o.id||q.wantSeat?.id===o.id)),r)
      a.pose=0
      a.pay=false;a.decide=now+5+r()*9
      if(seat&&now-(a.lastSeat??-20)>11&&r()<.23+.37*a.hunger+.38*(1-a.energy)){
        a.wantSeat=seat
        a.path=[[x,a.z],[x,seat.z],[seat.x-.78*s,seat.z]]
        a.lookAt=seat
        return
      }
      const checkout=r()<(.16+a.hunger*.22)
      const z=checkout?-3.98:target?target.z+(r()-.5)*.58:-2.84+r()*8.28
      a.path=[[x,a.z],[x,z]]
      if(checkout)a.path.push([s*.83,z])
      a.lookAt=checkout?this.active[0]:target||point(x+s*3,z)
      a.pay=checkout
    }
    if(!a.path.length){
      if(!a.lookAt)a.lookAt=point(a.x+s*3,a.z)
      a.pose=a.pay?3:a.curiosity>.29?6:0
    }
  }
  enter(room){
    this.room=room
    if(!this.locals.has(room.door.id)){
      const serial=Number(room.door.id.split('_').pop())
      const actors=room.staff.map(([x,z,k,role],i)=>role==='점원'?this.worker(room.door,k):citizen(10001+i+serial*5,x,z,k,this.rng,role))
      for(const a of actors){a.yaw=a.role==='손님'?Math.PI*.62:0;a.mode='staff';a.decide=this.now+1; a.pose=0}
      // A meal already in progress keeps its chair and pose when revisiting.
      const available=room.actions.filter(o=>o.task==='sit'&&o.x<0)
      if(actors[1]&&available.length)this.takeSeat(actors[1],choose(available,this.rng))
      this.locals.set(room.door.id,actors)
    }
    const local=this.locals.get(room.door.id)
    this.active=local.slice()
    for(const a of this.active)if(a.wantSeat)a.wantSeat=room.actions.find(o=>o.id===a.wantSeat.id)
    // Keep the identity of someone we watched walk into this shop. Leave
    // their outdoors navigation state intact while using room coordinates.
    const visitors=this.residents.filter(q=>q.cellar&&q.target===room.door&&q.returnAt>this.now)
    for(const [i,q] of visitors.slice(0,3).entries()){
      const x=i%2?-.85:.85,z=1.1-i*2.19
      this.active.push({...q,x,z,fromStreet:q,origin:point(x,z),cellar:0,enterAt:0,
        role:'손님',mode:'visit',decide:this.now+.74,yaw:Math.PI,lookAt:null,pose:0,path:[],said:''})
    }
    if(this.pal){this.pal.home={x:this.pal.x,z:this.pal.z,span:this.pal.span,rise:this.pal.rise};this.pal.rise=0;this.pal.span=null;this.pal.x=-1.35;this.pal.z=3.36;this.active=[...this.active,this.pal]}
  }
  leave(){
    for(const q of this.active)if(q.fromStreet){
      const {friends,visits,gift,favor,chatCount,hobby}=q
      Object.assign(q.fromStreet,{friends,visits,gift,favor,chatCount,hobby})
    }
    this.room=null;this.last=-20
    if(this.pal?.home){Object.assign(this.pal,this.pal.home);delete this.pal.home;this.pal.path=[]}
    this.active=[]
  }
  follow(a){
    if(this.pal){
      if(this.pal.home){
        Object.assign(this.pal,this.pal.home);delete this.pal.home
        this.active=this.active.filter(q=>q!==this.pal)
      }
      this.pal.decide=0;this.pal.mode='walk';this.pal.path=[]
    }
    this.pal=a
    if(a){a.pose=0;a.mode='pal';a.path=[];a.decide=0;a.enterAt=0;a.cellar=0}
  }
  react(x,z){
    for(const a of this.active){
      if(distance(x,z,a.x,a.z)>17)continue
      a.mode='worry';a.pose=0;a.path=[];a.decide=this.now+3+this.rng()*5
      a.lookAt=point(x,z);a.witness=this.now
      if(distance(x,z,a.x,a.z)<8&&this.now-(this.warning??-5)>4){speak(a,choose(['괜찮으세요?','여기 좀 봐주세요!','조심하세요!','많이 놀랐죠?'],this.rng),this.now);this.warning=this.now}
    }
  }
  choose(a,player){
    const r=this.rng,now=this.now
    if(a===this.pal){
      a.mode='pal';a.pose=0;a.decide=now+.76
      a.lookAt=player
      const d=dist(a,player)
      if(player.span){
        if(a.span!==player.span&&d>4.2){
          const s=player.span,[u,v]=s.local(player.x,player.z)
          ;[a.x,a.z]=s.at(s.mid(v)+.57,clamp(v-(Math.sign(player.vz)||1)*1.77,1-s.last,s.last-1))
          landOnSpan(a)
        }
        if(d>1.95)a.path=[[player.x,player.z]]
        else a.path=[]
        return
      }
      if(a.span){
        if(!a.path.length){a.toward=Math.sign(a.span.local(player.x,player.z)[1])||1;spanTrip(a,r)}
        return
      }
      if(d>35){
        const target=this.barriers.safe(player.x-Math.cos(player.yaw)*1.8,player.z-Math.sin(player.yaw)*1.8)
        if(target){[a.x,a.z]=target}
      }
      if(d>2.4) a.path=this.nav.route(a.x,a.z,player.x-Math.sin(player.yaw)*1.2,player.z+Math.cos(player.yaw)*1.2)
      else a.path=[]
      return
    }
    a.pose=0;a.lookAt=null
    if(this.barriers.spans&&(a.span||now>(a.lastSpan||0)+12)&&spanTrip(a,r,!a.span)){
      a.mode=a.energy>.5&&r()<.22?'jog':'walk'
      a.decide=now+113;a.lastSpan=now
      return
    }
    const close=this.near(a.x,a.z,47)
    const choice=[]
    const add=(score,mode,dest)=>choice.push({score:score+r()*.46,mode,dest})
    const select=filter=>choose(close.filter(filter),r)
    const seat=select(o=>o.task==='sit'&&o!==this.seat&&!this.active.some(q=>q.target===o&&q!==a))
    const shop=select(o=>o.task==='enter'&&o.shop>=0&&o!==a.target&&!this.active.some(q=>q!==a&&q.target===o&&(q.cellar||q.mode==='shop')))
    const bus=select(o=>o.task==='bus')
    const pal=choose(this.active.filter(q=>q!==a && q!==this.pal && dist(a,q)<3.81 && q.mode==='walk' && !q.cellar),r)
    if(seat)add((1-a.energy)*1.3+.06,'seat',seat)
    if(shop)add(a.hunger*.77+a.curiosity*.34+(this.time===3?.38:0),'shop',shop)
    if(bus)add(.3+a.pace*.46,'bus',bus)
    if(pal&&a.social>.21)add(a.social*1.3,'chat',pal)
    if(a.energy>.58)add(a.pace*.6+.23,'jog')
    add(.51,'walk')
    if(a.energy<.25)add(.93,'rest')
    const winner=choice.sort((a,b)=>b.score-a.score)[0]
    a.mode=winner.mode;a.path=[];a.target=winner.dest
    if(a.mode==='rest'){
      a.decide=now+4+r()*6;a.lookAt=point(a.x+r()-.5,a.z+r()-.5);a.pose=r()<.56?3:0
      return
    }
    if(a.mode==='chat'){
      a.lookAt=pal;pal.lookAt=a;pal.mode='chat';pal.path=[]
      a.social=pal.social=0;a.decide=pal.decide=now+5+r()*6
      a.pose=1
      // Neighbours talk to each other rather than addressing a passing player.
      const topic=Math.floor(r()*4)
      const pair=[
        ['씨, 오늘도 여기서 뵙네요.','그러게요. 저수지 쪽으로 가시게요?'],
        ['씨, 빵집 아직 열었어요?','방금 따끈한 빵이 나오던데요.'],
        ['씨, 어제 농구 재밌었어요.','이번 주말에도 체육관에서 봬요.'],
        ['씨, 커피 한잔 어때요?','아침부터 한 잔 생각났어요. 좋아요.']
      ][topic]
      if(now-this.lastChatter>17&&this.rng()<.38){
        this.lastChatter=now
        speak(a,pal.name+' '+pair[0],now,2.71)
        pal.reply=now+2.63;pal.answer=pair[1];pal.partner=a
      }
      pal.pose=0
      return
    }
    let dest=winner.dest
    if(!dest){
      for(let i=0;i<23;i++){
        const ang=a.yaw+(r()-.5)*(i>9?TAU:Math.PI)
        const step=11+r()*34
        const x=a.x+step*Math.sin(ang),z=a.z+step*Math.cos(ang)
        if(this.nav.walkable(x,z)&&!this.barriers.check(x,z,.42)){
          dest={x,z};break
        }
      }
    }
    if(dest)a.path=this.nav.route(a.x,a.z,dest.x,dest.z)
    a.decide=now+(a.path.length?64:.65+r()*2)
    if(!a.path.length)a.yaw+=r()*2-1
  }
  arrive(a){
    const r=this.rng,now=this.now
    a.decide=now+r()*.8
    if(a===this.pal)return
    if(a.mode==='shop'){
      a.mode='browse';a.pose=a.curiosity>.22?6:0
      a.yaw=a.target.angle+Math.PI;a.hunger=.03;a.curiosity=.05
      a.decide=now+5+r()*9
      if(r()>.35&&dist(a,a.target)<1.06){
        a.enterAt=now+.49
        a.returnAt=now+12+r()*23+a.curiosity*8
        a.decide=a.returnAt+1.45
      }
    }else if(a.mode==='seat'){
      a.mode='rest';a.pose=2;a.yaw=a.target.angle;a.x=a.target.x;a.z=a.target.z
      a.decide=now+7+r()*11
    }else if(a.mode==='bus'){
      a.pose=r()>.5?3:0;a.yaw=a.target.angle;a.decide=now+6+r()*14
    }else if(r()<.25){a.mode='wait';a.decide=now+1+r()*3}
  }
  update(player,dt,now,time,vehicles=[]){
    this.now=now;this.time=time
    const r=this.rng
    if(!this.room && now-this.last>.77){
      this.last=now
      this.active=this.residents.filter(a=>a===this.pal||dist(a,player)<91)
      this.active.sort((a,b)=>dist(a,player)-dist(b,player))
      if(this.active.length>66)this.active.length=66
      if(this.pal&&!this.active.includes(this.pal))this.active.push(this.pal)
    }
    let planned=0
    const walls=this.room?.collision||this.barriers
    for(const a of this.active){
      if(player.observer&&a===this.pal)continue
      const d=dist(player,a)
      if(d>.92)a.contact=false
      if(a.touched){
        const ball=a.touched.kind==='ball'
        if((a.reactUntil||0)<now){
          a.lookAt=player
          if(a.pose!==2){a.frozenUntil=now+1.3;a.pose=1}
          a.reactUntil=now+3.1
          const light=a.touched.strength<2.4
          speak(a,choose(light?(ball?['공이 여기로 굴러왔네요.','저한테 패스한 거예요?','공이 발밑에 있어요.']:['상자가 발에 걸릴 뻔했어요.','이 상자, 여기 두셔도 돼요?']):['앗, 깜짝이야!','조금만 살살 던져 주세요.','여기 사람 있어요!'],r),now)
        }
        a.touched=null
      }
      if(a.enterAt && now>=a.enterAt && a!==this.pal){
        if(now<a.returnAt){a.cellar=1;continue}
        a.cellar=0;a.enterAt=0;a.yaw+=Math.PI
      }
      if(a.reply&&now>a.reply){
        a.reply=0
        if(a.mode==='chat'&&a.partner?.mode==='chat'&&dist(a,a.partner)<4.2)speak(a,a.answer,now,2.85)
      }
      if(this.room){
        if(a===this.pal){
          a.path=d>2.65?[[player.x,player.z]]:[];a.lookAt=player
        }else if(a.role==='손님'||a.role==='방문객'){
          this.guest(a,player,dt)
        }else if(a.role==='점원'){
          const visitor=this.active.find(b=>b.role==='손님'&&b.pay&&!b.path.length)
          if(a.decide<now){
            const side=r()-.5
            const x=visitor?visitor.x:side*(this.room.door.kind==='cafe'?3.75:2.68)
            a.path=Math.abs(a.x-x)>.35?[[x,-6.49]]:[]
            a.decide=now+2.6+r()*6.1
            a.duty=visitor?5:choose([5,5,0,6],r)
            a.lookAt=visitor||point(x+side*.91,-5.28)
          }
          a.pose=a.path.length?0:(a.duty||0)
        }else{
          a.lookAt=point(Math.sin(now*.64+a.id)*1.6,a.origin.z+2)
          if(a.decide<now){a.pose=choose([0,3,0,0],r);a.decide=now+2+r()*4}
        }
      }else{
        a.social=clamp(a.social+dt*.013,0,1)
        a.hunger=clamp(a.hunger+dt*.006,0,1)
        a.energy=clamp(a.energy+dt*(a.mode==='rest'?.145:a.mode==='jog'?-.034:-.005),0,1)
        if(a.decide<now&&planned<2&&(a.frozenUntil||0)<now){this.choose(a,player);planned++}
      }
      const frozen=now<(a.frozenUntil||0)
      if(frozen){a.lookAt=player;if(a.pose!==2)a.pose=1}
      else{
        if(a.lookAt===player&&a!==this.pal)a.lookAt=null
        if(a.pose===1&&(a.mode!=='chat'||a.decide-now<4))a.pose=0
      }
      const oldX=a.x,oldZ=a.z
      let dir=a.yaw
      if(a.path.length&&!frozen){
        const [xx,zz]=a.path[0],dx=xx-a.x,dz=zz-a.z
        const len=Math.hypot(dx,dz)
        if(len<.33){
          a.path.shift()
          if(!a.path.length&&!this.room)this.arrive(a)
        }else{
          const speed=a===this.pal?Math.min(5.87,.8+Math.max(0,d-1)*1.14):a.mode==='jog'?2.94:a.rate
          let vx=dx/len,vz=dz/len
          if(d<1.82){
            const front=(player.x-a.x)*vx+(player.z-a.z)*vz
            if(front>0){
              const side=(player.x-a.x)*vz-(player.z-a.z)*vx
              const move=(side>0?-1:1)*Math.max(0,1-Math.abs(side))*1.34
              vx+=vz*move;vz-=dx/len*move
            }
          }
          if(!this.room&&this.cat&&!player.observer){
            const cat=this.cat,cx=cat.x-a.x,cz=cat.z-a.z
            const ahead=cx*vx+cz*vz
            if(ahead>0&&ahead<1.69){
              const gap=cx*vz-cz*vx
              const evade=(gap>0?-1:1)*Math.max(0,.88-Math.abs(gap))*(1.71-ahead)
              vx+=vz*evade;vz-=dx/len*evade
            }
          }
          for(const b of this.active){
            if(b===a||b.cellar||Math.abs(b.x-a.x)>1.02||Math.abs(b.z-a.z)>1.02)continue
            const sep=dist(a,b)
            if(sep>0&&sep<1.03){vx+=(a.x-b.x)*(1.03-sep)*1.7/sep;vz+=(a.z-b.z)*(1.03-sep)*1.7/sep}
          }
          dir=Math.atan2(vx,vz)
          const waiting=!a.span&&!this.room&&this.waitSignal(a.x,a.z,vx,vz,now)
          if(waiting)dir+=Math.sin(now*2.17+a.id)*.422
          const halt=waiting||!a.span&&!this.room&&vehicles.some(car=>Math.hypot(car.x-a.x,car.z-a.z)<8 && (a.x-car.x)*car.dx+(a.z-car.z)*car.dz>0 && Math.abs((a.x-car.x)*car.dz-(a.z-car.z)*car.dx)<2.48)
          const step=halt?0:Math.min(speed*dt,len)
          const tx=Math.sin(dir)*step,tz=Math.cos(dir)*step
          const onLink=!this.room&&this.barriers.spans&&(a.span||a.toward||a===this.pal&&player.span)&&walkSpan(a,tx,tz,.274)
          if(onLink){
            ;[a.x,a.z]=onLink
            if(!a.span){a.lastSpan=now;a.toward=0}
          }
          else if(d<33||this.room)[a.x,a.z]=walls.slide(a.x,a.z,tx,tz,.248)
          else{a.x+=tx;a.z+=tz}
          if(!halt&&dist(a,point(oldX,oldZ))<dt*.23)a.wrong+=dt
          else a.wrong=0
          if(a.wrong>2.1){a.path=[];a.decide=now;a.wrong=0}
        }
      }else if(a.lookAt)dir=Math.atan2(a.lookAt.x-a.x,a.lookAt.z-a.z)

      if(a.mode==='rest'&&a.pose===2)dir=a.target.angle
      if(a.sitting)dir=a.sitting.angle
      a.yaw+=angleDiff(a.yaw,dir)*(1-Math.exp(-dt*6.7))
      const moved=Math.hypot(a.x-oldX,a.z-oldZ)
      a.move=lerp(a.move,Math.min(1,moved/Math.max(.001,dt)*.69),1-Math.exp(-dt*11))
      a.effort=lerp(a.effort,moved>dt*2.2?1:0,1-Math.exp(-dt*7))
      a.phase+=cycle(Math.min(.37,moved),a.move,a.effort,a.scale)
      a.renderPose=gesture(a,dt)
      if(d<1.3&&player.vulnerable!==false&&player.pose!==2&&!(player.lift>.57)){
        const dx=player.x-a.x,dz=player.z-a.z,range=Math.hypot(dx,dz)
        const min=.277+.294*a.scale
        if(range<min&&range>1e-5){
          const nx=dx/range,nz=dz/range
          const speed=((a.x-oldX)*nx+(a.z-oldZ)*nz)/Math.max(.005,dt)-(player.vx||0)*nx-(player.vz||0)*nz
          const overlap=min-range+.003
          ;[player.x,player.z]=(player.span&&walkSpan(player,nx*overlap,nz*overlap))||walls.slide(player.x,player.z,nx*overlap,nz*overlap)
          if(a.pose!==2&&!a.role&&speed>.2)[a.x,a.z]=(a.span&&walkSpan(a,-nx*.094,-nz*.094,.274))||walls.slide(a.x,a.z,-nx*.094,-nz*.094,.248)
          const fresh=!a.contact
          a.contact=true
          if(fresh&&speed>.6&&now>(a.bumpUntil||0)&&now>(this.bumpUntil||0)){
            a.bumpUntil=now+12;this.bumpUntil=now+3.6
            a.frozenUntil=now+.86;a.lookAt=player
            a.bump=now
            const words=speed>3.5?['앗! 뛰어오셔서 깜짝 놀랐어요.','어휴, 괜찮으세요?','천천히 가셔도 돼요.']:['아, 죄송해요.','아이고, 먼저 가세요.','앗, 괜찮으세요?','잠깐만요. 지나갈게요.']
            speak(a,choose(words,r),now,2.16)
          }
        }
      }
    }
    return this.active
  }
}
