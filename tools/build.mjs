import {fresh,files} from './atlasInputs.mjs'
import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises'
await mkdir('docs',{recursive:true})
const baked=await fresh()
console.info(baked?'Using pre-rendered street textures':'Using live canvas textures. Run node tools/bake.mjs to refresh.')
await build({define:{BAKED_TEXTURES:String(baked)},entryPoints:['src/main.js'],bundle:true,outfile:'docs/walk.js',format:'iife',target:'es2020',minify:true,legalComments:'eof',loader:{'.webp':'dataurl'}})
await copyFile('src/ui.css','docs/walk.css')
// Give each build its own asset URLs so a returning visitor doesn't get
// an earlier script with the latest page out of an HTTP cache.
let html=await readFile('src/index.html','utf8')
const chunks=[]
if(baked){
  // Independently cacheable, with no cross-origin image requests over file://.
  for(const name of files){
    const file=name+'.js'
    const b=await readFile('data/'+name+'.webp')
    const payload='(function(){var im=new Image();(globalThis.realwordBanks??={}).'+name+'=im;im.src="data:image/webp;base64,'+b.toString('base64')+'";im.decode().catch(function(){});})();\n'
    await writeFile('docs/'+file,payload)
    chunks.push(file)
  }
  const scripts=chunks.map(f=>'<script defer src="./'+f+'"></script>').join('\n')
  html=html.replace('<script defer src="./walk.js"',scripts+'\n<script defer src="./walk.js"')
}
for(const file of ['walk.css','walk.js',...chunks]){
  const tag=createHash('sha256').update(await readFile('docs/'+file)).digest('hex').slice(0,12)
  html=html.replace('./'+file+'"','./'+file+'?v='+tag+'"')
}
await writeFile('docs/index.html',html)
await writeFile('docs/.nojekyll','')
const licenses=await Promise.all(['three','cannon-es'].map(async name=>name+'\n\n'+await readFile('node_modules/'+name+'/LICENSE','utf8')))
const notice=`Realword | 금곡동 산책
Ground heights and distant ridges, approximated for gameplay
SRTM data courtesy of the U.S. Geological Survey, via Mapzen Terrain Tiles.
https://registry.opendata.aws/terrain-tiles/
https://github.com/tilezen/joerd/blob/master/docs/attribution.md

공간 데이터 및 가공 내역
https://github.com/leeandlee0713/realword/tree/main/data

Roads, water, parks, bus stops and building footprints
© OpenStreetMap contributors, ODbL 1.0
https://www.openstreetmap.org/copyright
https://opendatacommons.org/licenses/odbl/1-0/

Supplementary building outlines via Overture Maps Foundation (2026-12-16.0)
Qian Shi, Jiajun Zhu, Zhengyu Liu, Haonan Guo, Mengxi Liu, Zihong Liu and
Xiaoping Liu. A first high-quality vector data of buildings in East Asian
countries based on a comprehensive large-scale mapping framework. Zenodo,
22 July 2023. https://doi.org/10.5281/zenodo.8174931
CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
https://docs.overturemaps.org/attribution/
Selected, clipped, simplified, projected, de-duplicated and combined with
other layers. The attribution and licence for source material are retained.
The adapted database in data/geumgok.json is distributed under ODbL 1.0.

건물 용도, 층수, 높이와 주소
국토교통부 건축물대장 표제부, 2026년 11월
https://www.data.go.kr/data/15044720/fileData.do

상가 이름, 업종, 건물 위치
소상공인시장진흥공단 상가(상권)정보, 2026년 9월
https://www.data.go.kr/data/15083033/fileData.do

건물 외관 참고
카카오맵 로드뷰에서 확인한 거리 일부를 직접 모델링했습니다.
금곡로 육교와 학교, 강남아파트 정문과 상가 외관은 2025년 8월과 2026년 7월, 9월 사진을 참고했습니다.
학교 건물, 운동장과 통학로, 입구 크기와 위치는 공개 자료와 사진을 바탕으로 추정했습니다.
우주선공원의 놀이대와 금곡로197번길은 2026년 9월 로드뷰와 항공사진을 참고했습니다.
실제 시설 이용이나 교통편 안내에 사용할 수 없습니다.
야외 농구장, 인조잔디구장과 배드민턴장 수와 명칭은 수원시 시설 목록과 개관 당시 기사를 함께 확인했습니다.
https://www.suwon.go.kr/web/reserv/faci/sportsview.do?seqNo=704
https://www.suwon.go.kr/sw-www/deptHome/dep_tour/culture03/culture03_03/culture03_03_11.jsp
https://news.suwon.go.kr/?p=40&reqIdx=145621892162942141&viewMode=view
서수원칠보체육관은 수원시 자료와 코네스트의 시설 사진도 참고했습니다.
https://www.konest.com/contents/spot_mise_photo.html?id=36425
현수막 인물은 게임을 위해 새로 만든 가상의 선수입니다.
원본 거리 사진이나 지도 타일은 이 게임에 들어 있지 않습니다.
기준 시점에 따라 외관과 입점 현황이 다를 수 있습니다.
건물 내부, 가상의 인물과 대화, 품목, 가격과 이동 경로는 게임 설정입니다.
서비스 운영사나 실제 업소의 공식 안내가 아닙니다.

Software licences

`
await writeFile('docs/NOTICE.txt',notice+licenses.join('\n\n'))

