import {counters} from './specialties.js'
import {goods} from './places.js'

export const won=n=>Math.floor(n).toLocaleString('ko-KR')+'원'
export const books={
  '물가의 저녁':'해가 건물 뒤로 넘어갔다. 금곡천 난간에 걸린 붉은 빛은 다리 밑에 한 박자 더 머물렀다. 산책을 마친 이웃이 돌아서며 말했다. “내일은 반대쪽으로 걸어 볼까?”',
  '작은 꽃집 일기':'아침 첫 손님은 꽃을 고르는 데 오래 걸렸다. 이름을 묻자 “창가에 놓고 매일 이름을 불러 주려고요”라며, 프리지어 한 다발을 안고 돌아갔다.',
  '마지막 자유투':'공이 림을 두 번 굴렀다. 체육관 안은 조용했다. 그물 스치는 소리가 나자 우리는 누가 이겼는지도 잊고 동시에 소리를 질렀다.'
}
const catalog=new Map()
for(const [kind,items] of Object.entries(goods))for(const [name,cost,note] of items)catalog.set(name,{name,cost,note,kind})
for(const [,,kind,,items] of counters)for(const [name,cost,note] of items)catalog.set(name,{name,cost,note,kind})
for(const [name,note] of Object.entries(books))catalog.set(name,{name,note,cost:0,kind:'library'})
export const info=name=>catalog.get(name)
export const edible=kind=>['cafe','bakery','diner','grocery','mart'].includes(kind)
const storageKey='realword.geumgok.v1'
export class Notebook{
  constructor(store){
    this.store=store
    this.cash=30000;this.items={};this.hat=0;this.book=null
    this.memories={};this.stamps=[];this.picked=[];this.baskets=0
    try{
      const saved=JSON.parse(store?.getItem(storageKey)||'{}')
      if(Number.isSafeInteger(saved.cash)&&saved.cash>=0)this.cash=saved.cash
      for(const [name,n] of Object.entries(saved.items||{})){
        if(catalog.has(name)&&Number.isInteger(n)&&n>0&&n<=99)this.items[name]=n
      }
      if([1,2].includes(saved.hat)&&this.items[saved.hat===1?'남색 모자':'초록 모자'])this.hat=saved.hat
      if(Object.hasOwn(books,saved.book))this.book=saved.book
      if(saved.memories&&typeof saved.memories==='object')this.memories=saved.memories
      if(Array.isArray(saved.stamps))this.stamps=saved.stamps
      if(Array.isArray(saved.picked))this.picked=saved.picked
      if(Number.isSafeInteger(saved.baskets))this.baskets=saved.baskets
    }catch{}
  }
  save(){
    const {cash,items,hat,book,memories,stamps,picked,baskets}=this
    try{this.store?.setItem(storageKey,JSON.stringify({cash,items,hat,book,memories,stamps,picked,baskets}))}catch{}
  }
  buy(name){
    const q=info(name)
    if(!q||!q.cost)return '계산할 수 없는 상품이에요.'
    if(q.cost>this.cash)return '잔액이 부족해요. 동네 안내소에서 산책 도장을 모으거나 이웃의 부탁을 들어줘 보세요.'
    if(this.items[name]>=99)return '같은 물품은 99개까지 담을 수 있어요.'
    if(q.kind==='wear'&&this.items[name])return '이미 가방에 있어요.'
    this.cash-=q.cost
    this.items[name]=(this.items[name]||0)+1
    this.save()
    return ''
  }
  take(name){
    if(!this.items[name])return false
    if(--this.items[name]===0)delete this.items[name]
    if((name==='남색 모자'&&this.hat===1)||(name==='초록 모자'&&this.hat===2))this.hat=0
    this.save()
    return true
  }
  stamp(id,amount){
    if(this.stamps.includes(id))return false
    this.stamps.push(id)
    this.cash+=amount;this.save()
    return true
  }
  remember(a){
    const {visits,friends,gift,hobby,favor}=a
    this.memories[a.id]={visits,friends,gift,hobby,favor}
    this.save()
  }
  recall(a){
    const o=this.memories[a.id]
    if(!o)return
    if(Number.isInteger(o.visits))a.visits=o.visits
    if(Number.isInteger(o.friends))a.friends=o.friends
    if(Number.isInteger(o.hobby)&&o.hobby>=0&&o.hobby<8)a.hobby=o.hobby
    if(catalog.has(o.gift))a.gift=o.gift
    a.favor=!!o.favor
  }
}

