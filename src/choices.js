import {forSale,serviceType} from './specialties.js'
import {goods} from './places.js'
import {conversation,speak,intentLabel} from './society.js'
import {places} from './motion.js'
import {books,edible,won,info} from './notebook.js'
const $=id=>document.getElementById(id)
const el=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const spot=([name,x,z,yaw])=>({name,x,z,yaw})
const requested=['계절 엽서','소금빵','생수','프리지어','삼각김밥','주머니 수첩','생수','아메리카노']
const favorite=[5,0,4,7,2,1,3,6]
const askWhy=['저수지 풍경을 편지로 보내고 싶어요.','갓 구운 빵을 먹고 싶었는데 줄을 놓쳤어요.','연습을 좀 오래 했더니 목이 마르네요.','창가가 허전해서 꽃을 좀 놓으려고요.','점심을 못 먹고 나왔어요.','오늘 읽은 문장을 적어 두려고요.','달리고 나면 목이 너무 말라요.','오늘은 커피 한 잔을 못 마셨네요.']
const particle=(name,pair)=>name+pair[Number((name.charCodeAt(name.length-1)-44032)%28===0)]
const kinds={bakery:'빵집',cafe:'카페',grocery:'편의점',health:'생활용품',flower:'꽃집',wear:'옷 가게',diner:'식당',books:'서점',mart:'마트',arena:'체육관',center:'주민센터',school:'도서실',public:'안내소',apt:'아파트',house:'현관'}
const keys=['가위','바위','보']
const dialog=()=>$('interaction')

export class Choices{
  constructor(control){
    this.c=control
    this.n=control.note
    this.life=control.life
    this.rounds=new Map()
  }
  menu(title,subtitle,body,actions){
    const c=this.c
    c.unlock();c.resetKeys()
    $('skyMenu').hidden=true;$('time').setAttribute('aria-expanded','false')
    $('subject').textContent=title
    $('speaker').textContent=subtitle
    $('speech').textContent=body
    const list=$('choices')
    list.replaceChildren()
    for(const [i,[name,fn,hint,disabled]] of actions.filter(Boolean).entries()){
      const b=document.createElement('button')
      if(i<9)b.append(el('kbd',i+1))
      b.append(el('span',name))
      if(hint)b.append(el('small',hint))
      b.disabled=!!disabled
      b.onclick=()=>{if(!b.disabled)fn()}
      list.append(b)
    }
    if(!dialog().open)dialog().showModal()
    dialog().querySelector('.scroll').scrollTop=0
    dialog().querySelector('.close').focus({preventScroll:true})
  }
  select(i){$('choices').children[i]?.click()}
  get cash(){return '산책 지갑  ·  '+won(this.n.cash)}
  get door(){return this.c.room?.door}
  done(msg){this.c.close();this.c.toast(msg)}
  bag(){
    const c=this.c,n=this.n,items=Object.keys(n.items),ph=c.ph
    const nearby=this.door?'지금은 '+this.door.name+' 안에 있어요.':'가까운 상점과 시설을 찾아가거나 이웃에게 선물해 보세요.'
    const line=c.pending?'이웃의 부탁  ·  '+c.pending.a.name+'에게 '+c.pending.item+' 전달하기':nearby
    const status=c.boostEnd>this.life.now?'\n활력 유지 중  ·  '+Math.ceil(c.boostEnd-this.life.now)+'초':''
    const record='\n산책 도장 '+n.stamps.length+'개  ·  농구 '+n.baskets+'골'
    this.menu('내 가방',this.cash,line+status+record,[
      c.pending&&['부탁 확인',()=>this.errand(c.pending.a,true),c.pending.item],
      ['가게와 시설 찾기',()=>this.directory(),'길 안내'],
      this.door&&[this.door.name+' 이용하기',()=>this.service(),'실내'],
      [ph.held?'들고 있는 '+ph.held.name+' 던지기':'농구공 꺼내기',()=>{c.close();c.ball()},'B'],
      ph.held&&['살짝 내려놓기',()=>{c.close();c.jump()},'Space'],
      this.life.pal&&['함께 걷기 마치기',()=>this.part(),this.life.pal.name],
      ['소지품 열기',()=>this.items(),items.length+'종'+(n.book?' · 대출 도서':'')],
      ['산책 기록',()=>this.journal(),'도장과 이웃'],
      ['동네 지도',()=>c.showMap(),'M'],
      !this.door&&c.cat&&['길고양이 찾기',()=>c.guide(c.cat.center),'길 안내']
    ])
  }
  directory(){
    const c=this.c,pt=c.room?c.back:c.player,types=new Map()
    for(const door of c.doors){
      if(!types.has(door.kind)||dist(door,pt)<dist(types.get(door.kind),pt))types.set(door.kind,door)
    }
    const list=[...types.values()].sort((a,b)=>dist(a,pt)-dist(b,pt))
    const nearby=c.near(pt.x,pt.z,450).filter(o=>o.task==='bus'||o.task==='sit').sort((a,b)=>dist(a,pt)-dist(b,pt))
    for(const key of ['bus','sit']){
      const q=nearby.find(o=>o.task===key)
      if(q)list.push(q)
    }
    this.menu('가게와 시설',this.cash,'종류별로 가장 가까운 곳을 표시했어요. 장소를 고르면 입구까지 방향과 거리를 볼 수 있어요.',[
      ...list.map(d=>[(kinds[d.kind]?kinds[d.kind]+'  ·  ':'')+d.name,()=>this.route(d),Math.round(dist(d,pt))+'m']),
      ['가방으로',()=>this.bag()]
    ])
  }
  route(d,back=()=>this.directory()){
    const c=this.c
    this.menu(d.name,d.address||kinds[d.kind]||'금곡동 산책',d.task==='enter'?'입구에서 E를 누르거나 화면의 들어가기 버튼을 눌러 보세요.':'이곳을 산책 목적지로 정할까요?',[
      ['방향 안내 받기',()=>c.guide(d),'걸어서 이동'],
      ['바로 이동',()=>{c.goal=d;c.toGoal()},'지도 이동'],
      ['돌아가기',back]
    ])
  }
  journal(){
    const n=this.n,met=Object.values(n.memories).filter(v=>v.visits>0).length
    const txt='만난 이웃 '+met+'명  ·  선물을 받은 이웃 '+Object.values(n.memories).filter(v=>v.gift).length+'명\n농구 '+n.baskets+'골  ·  이번에 걸은 거리 '+Math.round(this.c.player.travel)+'m\n\n추천 산책지에서 도장을 모아 보세요. 장소마다 처음 한 번씩 산책비를 받을 수 있어요.'
    const p=this.c.room?this.c.back:this.c.player
    this.menu('산책 기록',this.cash,txt,[
      ...places.map((place,i)=>{
        const d=spot(place),owned=n.stamps.includes(i),here=dist(p,d)<36
        return [place[0],()=>{
          if(!owned&&here){n.stamp(i,1500);this.journal()}
          else this.route(d,()=>this.journal())
        },owned?'도장 ✓':here?'도장 받기 +1,500원':Math.ceil(dist(p,d))+'m']
      }),['가방으로',()=>this.bag()]
    ])
  }
  items(){
    const n=this.n
    this.menu('소지품',this.cash,n.book?'대출 중인 도서가 한 권 있어요.':'음식은 먹거나 선물할 수 있어요. 모자는 골라서 써 보세요.',[
      n.book&&[n.book,()=>this.read(n.book),'대출 도서'],
      ...Object.keys(n.items).map(name=>[name,()=>this.item(name),n.items[name]+'개']),
      n.hat!==0&&['원래 모자로 바꾸기',()=>this.hat(0),'주황색'],
      ['가방으로',()=>this.bag()]
    ])
  }
  hat(k){
    this.n.hat=this.c.player.hat=k
    this.n.save();this.done(['주황색','남색','초록색'][k]+' 모자를 썼어요')
  }
  item(name){
    const q=info(name),c=this.c
    const a=this.life.active.find(a=>!a.cellar&&dist(a,c.player)<3.7)
    this.menu(name,'내 가방  ·  '+this.n.items[name]+'개',q.note,[
      edible(q.kind)&&['지금 먹기',()=>this.eat(name),'30초간 이동 속도 증가'],
      q.kind==='wear'&&['모자 쓰기',()=>this.hat(name==='남색 모자'?1:2)],
      name==='금곡 산책 지도'&&['산책지 둘러보기',()=>c.showMap()],
      a&&['가까운 이웃에게 선물하기',()=>this.give(a,name),a.name],
      ['소지품으로',()=>this.items()]
    ])
  }
  eat(name){
    if(!this.n.take(name))return this.items()
    this.c.boostEnd=Math.max(this.life.now,this.c.boostEnd)+30
    this.done(name+'  ·  30초 동안 더 빨리 걸을 수 있어요')
  }
  service(){
    const kind=this.door.kind
    if(goods[kind])this.shop()
    else if(kind==='arena')this.basket()
    else if(kind==='apt'||kind==='house')this.mail()
    else if(kind==='school')this.library()
    else this.info()
  }
  shop(note){
    const n=this.n,d=this.door?.kind==='arena'?{kind:'grocery',name:'라온매점'}:this.door
    if(!d||!goods[d.kind])return
    this.menu(d.name,this.cash,note||'게임 속 상품과 가격이에요. 결제한 물건은 가방에 들어갑니다.',[
      ...forSale(d,goods).map(([item,cost,txt])=>[item,()=>this.menu(item,d.name+'  ·  '+this.cash,txt,[
        ['구매하기',()=>{
          const error=n.buy(item)
          if(error)return this.shop(error)
          const staff=this.life.active.find(a=>a.role==='점원')
          if(staff){staff.pose=1;speak(staff,'고맙습니다. 좋은 하루 보내세요!',this.life.now)}
          this.menu(item+' 구매 완료',this.cash,'가방에 담았어요. 같은 물건을 '+n.items[item]+'개 갖고 있어요.',[
            edible(info(item).kind)&&['지금 먹기',()=>this.eat(item)],
            info(item).kind==='wear'&&['바로 쓰기',()=>this.hat(item==='남색 모자'?1:2)],
            ['다른 상품 보기',()=>this.shop()],['가방 열기',()=>this.items()],['계속 둘러보기',()=>this.c.close()]
          ])
        },won(cost)],
        ['상품 목록',()=>this.shop()]
      ]),won(cost)]),
      ['소지품 보기',()=>this.items()],
      ['둘러보기',()=>this.c.close()]
    ])
  }
  library(){
    const n=this.n
    this.menu('도서실',this.door.name,n.book?'읽고 싶은 다른 책이 있다면 먼저 반납해 주세요.':'산책하며 읽을 짧은 글을 한 편 빌릴 수 있어요.',[
      n.book&&[n.book,()=>this.read(n.book),'읽기'],
      n.book&&['반납하기',()=>{n.book=null;n.save();this.library()}],
      ...Object.keys(books).filter(s=>s!==n.book).map(s=>[s,()=>{n.book=s;n.save();this.read(s)},'대출',!!n.book])
    ])
  }
  read(name){this.menu(name,'금곡동 도서실',books[name],[['가방으로',()=>this.bag()],['책 덮기',()=>this.c.close()]])}
  mail(){
    const n=this.n,id=this.door.building,picked=n.picked.includes(id)
    this.menu('공용 우편함',this.door.name,picked?'동네 소식지를 이미 받았어요.':'이번 호에는 금곡천을 그린 기념 엽서가 들어 있어요. 이웃에게 선물해 보세요.',[
      !picked&&['무료 엽서 받기',()=>{n.picked.push(id);n.items['계절 엽서']=Math.min(99,(n.items['계절 엽서']||0)+1);n.save();this.done('가방에 계절 엽서를 넣었어요')}],
      ['동네 소식 읽기',()=>this.info()],['가방 열기',()=>this.bag()]
    ])
  }
  play(counter=0){
    const d=this.door
    const symbols=['은행잎','버스','고양이','농구공']
    const pattern=Array.from({length:Math.min(8,3+counter)},()=>Math.floor(Math.random()*symbols.length))
    const attempt=(step=0)=>{
      if(step===pattern.length){
        const award=counter===2&&this.n.stamp('arcade-'+d.building,800)
        return this.menu('성공!',d.name,award?'세 판을 맞혀 산책비 800원을 받았어요.':'이번 판의 순서를 모두 맞혔어요.',[
          ['다음 판',()=>this.play(counter+1)],['일어나기',()=>this.c.close()]
        ])
      }
      this.menu('순서 맞히기',d.name+'  ·  '+(counter+1)+'판',pattern.map((v,k)=>step<=k?'○':symbols[v]).join('   →   '),symbols.map((s,i)=>[s,()=>{
        if(pattern[step]===i)return attempt(step+1)
        this.menu('한 칸이 달라요',d.name,'정답은 '+pattern.map(v=>symbols[v]).join(' → ')+' 순서였어요.',[
          ['다시 도전',()=>this.play(counter)],['그만하기',()=>this.c.close()]
        ])
      }]))
    }
    this.menu('순서 맞히기',d.name+'  ·  '+(counter+1)+'판','순서를 기억한 뒤 같은 순서로 눌러 보세요.\n\n'+pattern.map(v=>symbols[v]).join(' → '),[
      ['준비됐어요',()=>attempt()],['그만하기',()=>this.c.close()]
    ])
  }
  addressList(test,title,body){
    const c=this.c,p=c.back||c.player,ids=new Set()
    const doors=c.doors.filter(test).sort((a,b)=>dist(a,p)-dist(b,p)).filter(d=>{
      const id=d.district||d.name
      if(ids.has(id))return false
      ids.add(id);return true
    })
    this.menu(title,this.door.name,body,[
      ...doors.slice(0,6).map(d=>[d.name,()=>this.route(d,()=>this.info()),Math.round(dist(d,p))+'m']),
      ['지도 열기',()=>c.showMap()]
    ])
  }
  info(){
    const d=this.door
    if(!d)return
    const service=serviceType(d.name)
    if(d.kind==='public'&&d.shop>=0){
      if(service==='arcade')return this.play()
      if(service==='gym')return this.menu('운동 기구',d.name,'덤벨 선반 앞에서 가벼운 동작을 해 보세요.',[
        ['가볍게 몸 풀기',()=>{this.c.boostEnd=this.life.now+60;this.done('몸을 풀었어요. 1분 동안 더 빨리 움직여요.')}],
        ['칠보체육관 가는 길',()=>this.route(this.c.doors.find(p=>p.kind==='arena'))]
      ])
      if(service==='photo')return this.menu('기념사진',d.name,'P로 화면을 정리하고 구도를 잡은 뒤 Enter로 사진을 저장할 수 있어요.',[
        ['사진 모드 켜기',()=>this.c.setPhoto(true)],['촬영 위치 다시 잡기',()=>this.c.close()]
      ])
      if(service==='realty')return this.addressList(o=>o.district,'가까운 아파트','아파트를 고르면 산책 지도로 연결해 드려요. 단지마다 가장 가까운 동을 표시했어요.')
      if(service==='mobile')return this.menu('위치 안내',d.name,'동네 지도에서 주소와 상호를 찾을 수 있어요.',[
        ['동네 지도 열기',()=>this.c.showMap()],['가까운 곳 추천받기',()=>this.directory()]
      ])
      if(service==='salon')return this.menu('거울 앞에서',d.name,'모자를 바꿔 보거나 근처 옷 가게로 가 볼까요?',[
        ...['주황색','남색','초록색'].map((name,k)=>[name+' 모자 써 보기',()=>{this.c.player.hat=k;this.done('가게를 나갈 때까지 '+name+' 모자를 써 봅니다.')}]),
        ['원래대로',()=>this.hat(this.n.hat)]
      ])
      if(this.c.doors.some(o=>o.building===d.building&&o.name!==d.name))return this.addressList(o=>o.building===d.building&&o.name!==d.name,'건물 안내',d.address+'에서 함께 이용할 수 있는 가게입니다.')
    }
    if(d.name==='호매실119안전센터'||d.name==='호매실지구대'||d.kind==='center'){
      const fire=d.name==='호매실119안전센터',station=d.name==='호매실지구대'
      const question=fire?['소방차 차고 오른편 현관은 어떤 색이었나요?','빨간색','보라색','초록색']:
        station?['지구대 옆에 나란히 서 있는 건물은 어디일까요?','호매실119안전센터','서수원칠보체육관','홈플러스 서수원점']:
        ['행정복지센터 가까이 흐르는 하천은 어디일까요?','금곡천','황구지천','서호천']
      const quiz=()=>{
        const start=Math.floor(Math.random()*3)
        this.menu('금곡동 관찰 퀴즈',d.name,question[0],Array.from({length:3},(_,i)=>{
          const k=(start+i)%3
          return [question[k+1],()=>{
            if(k!==0)return this.done('다시 한 번 주변을 둘러보세요.')
            const award=this.n.stamp('quiz-'+d.building,700)
            this.done(award?'정답이에요! 산책비 700원을 받았어요.':'정답이에요. 이곳의 도장은 이미 모았어요.')
          }]
        }))
      }
      return this.menu('방문 안내',d.name,d.address+'  ·  '+(fire?'차고 왼쪽과 오른쪽에 소방차가 한 대씩 서 있어요.':station?'금곡로를 따라 동쪽으로 가면 소방서와 상가가 보여요.':'다리 건너 금곡천 산책로를 걸어 보세요.'),[
        ['관찰 퀴즈 풀기',quiz],['동네 공공시설 찾기',()=>this.addressList(o=>o!==d&&['arena','center','school'].includes(o.kind)||o!==d&&/119|지구대|청소년/.test(o.name),'주변 시설','원하는 곳을 골라 길을 확인하세요.')],
        ['산책 기록 보기',()=>this.journal()]
      ])
    }
    this.menu('동네 소식',this.door.name,['햇살 좋은 오후예요. 금곡천을 따라 수변공원까지 걸어 보세요.','어울림공원 쪽으로 천천히 걸어가면 저녁빛을 볼 수 있어요.','늦은 산책이라면 가로등이 켜진 금곡로를 따라가 보세요.','오늘은 눈이 내려요. 칠보체육관에서 농구를 해 보면 어떨까요?','가로등이 하나둘 켜졌어요. 금곡천 산책길을 따라 걸어 보세요.'][this.life.time],[
      ['추천 산책지와 도장',()=>this.journal()],
      ['서수원칠보체육관 찾기',()=>this.route(this.c.doors.find(d=>d.kind==='arena'))],
      ['가게와 시설 찾기',()=>this.directory()]
    ])
  }
  basket(){
    const c=this.c
    this.menu('자유투 연습','서수원칠보체육관  ·  '+c.ph.shots+'회 시도 중 '+c.ph.score+'골','골대를 바라보고 멈춰 서서 E로 공을 던져 보세요. B를 누르면 멀리 굴러간 공도 다시 손에 쥡니다. 움직이거나 뛰면서 던지면 공의 궤적이 바뀌어요.',[
      ['자유투 위치로',()=>{c.close();c.stand();c.player.go(0,-7.2,0);c.player.pitch=-.055;c.ph.ball()}],
      ['지금 위치에서 공 들기',()=>{c.close();c.stand();c.ph.ball()}],
      ['기록 보기',()=>this.journal()]
    ])
  }
  bus(o){
    const c=this.c
    const stops=c.map.bus.map(([x,z,u,v,name],i)=>({x,z,name,id:'bus'+i})).filter(p=>p.id!==o.id).sort((a,b)=>dist(a,o)-dist(b,o))
    this.menu('버스 정류장',o.name,'가상 동네버스예요. 내릴 정류장을 고르면 그곳으로 이동합니다.',stops.map(s=>[s.name,()=>c.travel([s.name+' 도착',s.x,s.z]),Math.round(dist(o,s))+'m']))
  }
  part(){
    const a=this.life.pal
    if(!a)return this.c.close()
    speak(a,'같이 걸으니 좋았어요. 또 만나요!',this.life.now)
    this.life.follow(null)
    this.done(particle(a.name,'과와')+' 산책을 마쳤어요')
  }
  talk(a,message){
    const l=this.life,c=this.c
    if(!message){
      this.n.recall(a)
      a.visits++;this.n.remember(a)
    }
    a.frozenUntil=l.now+1.7
    a.lookAt=c.player;a.quiet=l.now+6
    a.speakUntil=0
    const relation=a.friends>=3?'친한 이웃':a.friends?'아는 사이':a.visits>1?'다시 만난 이웃':'첫 만남'
    const employee=a.role&&!['손님','방문객'].includes(a.role)
    this.menu(a.name,intentLabel(a)+'  ·  '+relation,message||conversation(a,l),[
      employee&&['여기서 할 수 있는 일',()=>this.service(),this.door?.name],
      ['이야기 나누기',()=>this.topics(a)],
      ['근처에 갈 만한 곳 물어보기',()=>this.suggest(a)],
      l.pal===a?['함께 걷기 마치기',()=>this.part()]:!a.role&&!c.room&&['같이 산책하자고 하기',()=>{
        l.follow(a);a.friends++;this.n.remember(a);speak(a,'좋아요! 어디부터 가 볼까요?',l.now)
        this.done(particle(a.name,'과와')+' 함께 걸어요')
      }],
      ['선물 건네기',()=>this.gifts(a),Object.keys(this.n.items).length+'종'],
      !a.favor&&['필요한 것 물어보기',()=>this.errand(a)],
      ['가위바위보 하기',()=>this.game(a)],
      ['인사하고 헤어지기',()=>{speak(a,a===l.pal?'그럼 계속 걸어요!':'다음에 또 만나요!',l.now);c.close()}]
    ])
  }
  topics(a,answer){
    const l=this.life,reply=topic=>{
      a.chatCount++
      if(a.chatCount%3===0){a.friends++;this.n.remember(a)}
      this.topics(a,conversation(a,l,topic))
    }
    this.menu(a.name,'대화  ·  '+intentLabel(a),answer||'네, 뭘 물어보려고 하셨어요?',[
      [a.role&&!['손님','방문객'].includes(a.role)?'어떤 일 하고 계세요?':a.role?'무얼 보러 오셨어요?':'어디 가는 길이에요?',()=>reply('plans')],
      ['취미가 뭐예요?',()=>reply('about')],
      ['오늘 날씨 어때요?',()=>reply('weather')],
      ['이 근처에 자주 오세요?',()=>reply('where')],
      ['다른 이야기',()=>this.talk(a,a.friends?'같이 이야기하니 좋네요!':'더 궁금한 게 있으세요?')]
    ])
  }
  suggest(a){
    const p=places[favorite[a.hobby]],d=spot(p)
    this.menu(a.name,'이웃의 추천',conversation(a,this.life,'about')+' 저는 '+d.name+' 쪽을 추천해요.',[
      ['목적지로 지정',()=>this.c.guide(d),d.name],
      ['이야기 계속하기',()=>this.talk(a,'또 어디가 궁금하세요?')]
    ])
  }
  gifts(a){
    const items=Object.keys(this.n.items)
    this.menu('선물 고르기',a.name,items.length?'어떤 물건을 건넬까요?':'아직 선물할 물건이 없어요. 가까운 가게를 찾아볼 수 있어요.',[
      ...items.map(name=>[name,()=>this.give(a,name),this.n.items[name]+'개']),
      ['가까운 가게 찾기',()=>this.directory()],['대화로 돌아가기',()=>this.talk(a,'마음만으로도 고마워요.')]
    ])
  }
  give(a,name,errand=false){
    if(!this.n.take(name))return this.gifts(a)
    this.c.player.hat=this.n.hat
    const match=name===requested[a.hobby]
    if(this.c.pending?.a===a&&match)errand=true
    if(errand&&match&&!a.favor){
      a.favor=true
      this.c.pending=null
      this.c.goal=null;this.c.player.goal=null
      this.n.cash+=info(name).cost+2200
    }
    a.gift=name;a.friends+=match?3:1
    if(edible(info(name).kind))a.hunger=0
    this.n.remember(a)
    speak(a,'고마워요!',this.life.now)
    const msg=errand?'덕분에 살았어요. 물건값에 심부름값 2,200원을 더해서 드릴게요.':match?'어떻게 아셨어요? 마침 '+name+' 생각이 간절했는데! 정말 고마워요.':name+' 선물이라니! 다음엔 제가 챙겨 드릴게요.'
    this.talk(a,msg)
  }
  errand(a,remote=false){
    const c=this.c,item=requested[a.hobby]
    const p=c.room?c.back:c.player
    const shop=c.doors.filter(d=>forSale(d,goods)?.some(([name])=>name===item)).sort((a,b)=>dist(a,p)-dist(b,p))[0]
    const job=c.pending,active=job?.a===a
    if(job&&!active){
      this.menu('진행 중인 부탁',a.name,'먼저 '+job.a.name+'에게 '+particle(job.item,'을를')+' 전해 주세요.',[['부탁 확인',()=>this.errand(job.a,true)],['닫기',()=>c.close()]])
      return
    }
    const accept=()=>{c.pending={a,item,door:this.door}}
    this.menu(a.name,'이웃의 부탁  ·  '+item,askWhy[a.hobby]+' 혹시 '+item+' 하나만 구해 주실 수 있나요? 값은 제가 드릴게요.',[
      !remote&&this.n.items[item]&&[item+' 건네기',()=>this.give(a,item,true),'물건값 + 2,200원'],
      !active&&['부탁 들어주기',()=>{accept();this.done('부탁을 받았어요. 가방에서 진행 상황을 확인하세요.')}],
      shop&&[item+' 파는 곳 찾기',()=>{if(!active)accept();this.route(shop,()=>this.bag())},shop.name],
      remote&&job&&[a.name+' 찾기',()=>{
        if(job.door){
          if(job.door===this.door){c.close();c.toast('같은 건물에 있어요. 가까이 다가가 말을 걸어 보세요.')}
          else this.route(job.door,()=>this.bag())
        }else if(!c.room&&dist(a,p)<4)this.talk(a,'찾으셨어요?')
        else if(a===this.life.pal&&c.room){c.close();c.toast('같이 들어온 이웃에게 말을 걸어 보세요.')}
        else c.guide(a)
      }],
      active&&['부탁 그만두기',()=>{c.pending=null;if(c.goal===a)c.guide(null);this.done('부탁을 취소했어요')}],
      ['닫기',()=>c.close()]
    ])
  }
  game(a,result){
    const state=this.rounds.get(a.id)||{last:-1,win:0,lose:0,turns:0}
    this.rounds.set(a.id,state)
    const choose=mine=>{
      const r=this.life.rng
      const other=state.last>=0&&r()<a.curiosity*.55?(state.last+1)%3:Math.floor(3*r())
      const out=(mine-other+3)%3
      state.last=mine;state.turns++
      if(out===1)state.win++
      if(out===2)state.lose++
      if(state.turns===1){a.friends++;this.n.remember(a)}
      this.game(a,'나는 '+keys[mine]+', '+particle(a.name,'은는')+' '+keys[other]+'! '+['비겼어요. 한 번 더 할까요?','이겼어요! “한 수 배웠어요.”','졌어요. “이번에는 제가 이겼네요!”'][out])
    }
    this.menu('가위바위보',a.name+'  ·  '+state.win+'승 '+state.lose+'패',result||'가위, 바위, 보! 동시에 하나씩 내는 거예요.',[
      ...keys.map((s,i)=>[s,()=>choose(i)]),['그만하기',()=>this.talk(a,'재밌었어요. 다음에 또 해요!')]
    ])
  }
}

