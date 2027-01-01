// Run from the project directory. Use a browser with Korean typefaces.
// Generate the material, shop and sign textures once for all devices.
import {createServer} from 'node:http'
import {build} from 'esbuild'
import {writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {signature,files} from './atlasInputs.mjs'

const port=8316,origin='http://127.0.0.1:'+port
const source=await signature(),buffers=new Map()
const js=await build({entryPoints:['tools/atlasPage.js'],bundle:true,write:false,minify:true,
  target:'es2020',format:'iife',loader:{'.webp':'dataurl'}})
const html=`<!doctype html><html lang="ko"><meta charset="utf-8"><title>금곡동 산책 · 텍스처 생성</title>
<style>body{color:#142520;margin:10%;font:17px/1.8 system-ui}button{font:inherit;background:#175845;color:white;border:0;border-radius:12px;padding:10px 18px}button:disabled{opacity:.6}output{display:block;white-space:pre-line}</style>
<h1>금곡동 산책</h1><p>이 브라우저의 한글 글꼴로 도로, 가게와 간판을 그립니다. 결과를 로컬 프로젝트의 data 폴더에 저장합니다.</p>
<button>텍스처 만들기</button><output></output><script defer src="/draw.js"></script></html>`
let writing=false
const server=createServer(async(req,res)=>{
  function finish(status,data='',mime='text/plain'){
    res.writeHead(status,{'Content-Type':mime+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
    res.end(data)
  }
  if(req.headers.host!=='127.0.0.1:'+port)return finish(403)
  if(req.method==='GET'){
    if(req.url==='/')return finish(200,html,'text/html')
    if(req.url==='/draw.js')return finish(200,js.outputFiles[0].contents,'text/javascript')
    if(req.url==='/favicon.ico')return finish(204)
    return finish(404)
  }
  const name=req.url.slice(1)
  if(req.method!=='POST'||req.headers.origin!==origin||![...files,'manifest'].includes(name)||writing)return finish(403)
  try{
    const chunks=[]
    let total=0
    for await(const chunk of req){
      total+=chunk.length
      if(total>12582912)return finish(413)
      chunks.push(chunk)
    }
    const content=Buffer.concat(chunks)
    if(name!=='manifest'){
      if(content.toString('ascii',0,4)!=='RIFF'||content.toString('ascii',8,12)!=='WEBP'||total<10240)return finish(415)
      buffers.set(name,content)
      console.log(name,total)
      return finish(200)
    }
    const rects=JSON.parse(content)
    if(files.some(f=>!buffers.has(f))||Object.keys(rects).length<1000||
      !Object.values(rects).every(q=>Array.isArray(q)&&q.length===4&&q.every(t=>Number.isInteger(t)&&t>=0&&t<=65535)))return finish(400)
    writing=true
    const digests={}
    if(source!==await signature())throw Error('Source drawings changed while baking')
    for(const f of files){
      digests[f]=createHash('sha256').update(buffers.get(f)).digest('hex')
      await writeFile('data/'+f+'.webp',buffers.get(f))
    }
    await writeFile('data/atlas.json',JSON.stringify({source,digests,rects})+'\n')
    console.log('Complete',Object.keys(rects).length)
    finish(200)
    server.close()
  }catch(e){console.error(e);finish(500);server.close();process.exitCode=1}
})
server.listen(port,'127.0.0.1',()=>console.log(origin+'/'))
server.on('close',()=>clearTimeout(timeout))
const timeout=setTimeout(()=>server.close(),420000)

