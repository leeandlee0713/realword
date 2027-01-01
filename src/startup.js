// Diagnostics only. No telemetry is sent or stored.
const samples=typeof location!=='undefined'&&new URLSearchParams(location.search).has('stats')?[]:null
let done=false
export function mark(label){
  if(!samples||done)return
  const t=Math.round(performance.now())
  samples.push(label+' '+t)
  if(label==='frame2'){
    done=true
    console.info('[realword] startup (ms) '+samples.join(' · '))
  }
}
mark('script')

