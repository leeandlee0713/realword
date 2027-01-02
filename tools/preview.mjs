// Run from the project directory: node tools/preview.mjs
// Serves the project to this machine only, so that tools/boards.html can
// draw single boards straight from the source modules while they are traced.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,join,normalize,sep} from 'node:path'
const port=+process.argv[2]||8317,root=process.cwd()
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json',
  '.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.txt':'text/plain'}
createServer(async(req,res)=>{
  const finish=(status,data='',mime='text/plain')=>{
    res.writeHead(status,{'Content-Type':mime+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
    res.end(data)
  }
  if(req.method!=='GET'||req.headers.host!=='127.0.0.1:'+port)return finish(403)
  try{
    const path=normalize(decodeURIComponent(new URL(req.url,'http://x').pathname)).replace(/^[\\/]+/,'')
    const file=join(root,path)
    if(!file.startsWith(root+sep)||path.split(sep).some(s=>s.startsWith('.'))||!types[extname(file)])return finish(404)
    finish(200,await readFile(file),types[extname(file)])
  }catch{finish(404)}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/tools/boards.html'))
