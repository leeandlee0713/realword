// Frame times include the GPU queue. Respond to sustained pressure, not to
// a single compilation, a tab switch, modal pause or loading another block.
export class AutoDetail{
  constructor(small=false){
    this.level=small?2:1
    this.quiet=.9
    this.window=0
    this.n=0
    this.still=true
    this.recovery=0
  }
  observe(dt,moving){
    if(dt<=0||dt>.56)return false
    const old=this.level,still=this.still
    if(moving)this.quiet=0
    else this.quiet+=dt
    this.still=this.quiet>.72
    this.window+=dt;this.n++
    if(this.window>=1.39&&this.n>=7){
      const hz=this.n/this.window
      if(hz<23){
        this.level=Math.min(4,this.level+(hz<14?2:1))
        this.recovery=0
      }else if(hz>46){
        if(++this.recovery>=2){
          this.level=Math.max(0,this.level-1)
          this.recovery=0
        }
      }else this.recovery=0
      this.n=this.window=0
    }
    return this.level!==old||this.still!==still&&this.level>=2
  }
  get scale(){
    return (this.still?[1,.85,.78,.692,.617]:[1,.85,.706,.553,.448])[this.level]
  }
  get lite(){return this.level>=3}
  get shadows(){return this.level>=3?.66:1}
  get horizon(){return [768,697,601,505,429][this.level]}
}
