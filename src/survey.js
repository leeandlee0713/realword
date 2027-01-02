// Boards redrawn one by one from the road view. They get a texture page of
// their own, several times finer than the shared sign atlas, so that the
// small lettering of a real board survives. Each entry is the size of the
// drawing in units: the second number is 100 for a board one unit tall, and
// the ratio of the two is the shape the board has on the wall.
export const boardShape={
  'LG공인중개사사무소':[512,100],
  '금곡LG칠보공인중개사사무소':[512,100],
  'LG빌리지 종합상가':[512,100],
  '지혜의 숲':[512,100],
  '하나로마트':[512,100],
  '숙명피아노':[512,100],
  '화인아트 미술':[512,100],
  'Annie 영어':[512,100],
  '경희대태권도':[512,100],
  'JOY 음악학원':[512,100],
  '생각의 힘':[512,100],
  // 금곡로197번길 18-37, September 2026.
  '배부장찌개':[760,100],
  '배부장찌개 현판1':[420,84],
  '배부장찌개 현판2':[420,84],
  '배부장찌개 현판3':[560,64],
  '미소부동산':[560,100],
  '미소부동산 창':[300,210],
  '미소부동산 기둥':[64,330],
  '미소부동산 세로':[60,230],
  '상록회관':[300,190],
  '굿프라임':[330,100],
  '굿프라임 주차장':[440,100],
  '굿프라임 기둥간판':[100,330],
  // 금곡로197번길 18-39, September 2026.
  '샤브당':[310,100],
  '쉼':[330,100],
  '타코의정석':[330,100],
  '무인치즈실내복':[400,100],
  'MS 기둥간판':[110,330],
  // 금곡로197번길 70, September 2026.
  '세인트마리 여성병원':[520,100],
  '새봄약국':[600,100],
  '새봄약국 창':[300,170],
  '새봄약국 돌출':[100,100],
  '세인트마리 현수막':[330,330],
  '세인트마리 주차':[220,60],
  // 금곡로197번길 78, September 2026. A board under half a unit tall takes
  // a height that is a multiple of eight, which the page holds exactly.
  '갈비꽃':[326,200],
  '갈비꽃 호매실점':[360,48],
  '갈비꽃 가맹점':[360,48],
  '하비맥주':[560,80],
  '하비맥주 남쪽':[664,80],
  '하비맥주 서쪽':[392,80],
  '밥도 먹는 술집':[88,160],
  '한남동 그집':[710,100],
  '한남동 목판':[236,134],
  '카페진':[400,113],
  'KUDOS':[315,105],
  '김바비네':[560,162],
  '김밥분식 현수막':[250,90],
  '김밥분식 연중무휴':[250,90],
  '김밥 돌출':[60,60],
  '세인트폴 분양':[130,330],
  'KUDOS 차양':[150,16],
  'KUDOS 창':[72,64],
  '카페진 차양':[104,32],
  '카페진 입간판':[140,150],
  '카페더온':[312,80],
  '더온 산후조리원':[460,70],
  '대박 PC':[330,66],
  '대박 필름':[200,100],
  '수제갈비전문점':[120,16],
  '상가문의 빨강':[150,44],
  '임대문의 빨강':[210,44],
  '상가문의 파랑':[150,44],
  '하비맥주 배너':[60,180],
  '미상 6층 간판':[300,60],
  '미상 옥상 간판':[288,48],
}
// Colours that a board shares with the wall, canvas or glass it is fixed to
// at 금곡로197번길 78, so that letters set straight on a surface show no
// edge of their own. saintPaul.js builds with the same values.
export const plazaTone={granite:'b9b5ab',cream:'e8e1d0',rust:'a9584a',navy:'28314f',butter:'f0e5ad',glass:'1f2528',cloth:'c4262c'}
// Print that is not a lit box: cloth, paint, sheets on glass and letters
// standing on stone. It gets no glow and no rain marks of its own.
export const unlit=['갈비꽃 호매실점','갈비꽃 가맹점','한남동 목판','김밥분식 현수막','김밥분식 연중무휴','김밥 돌출','세인트폴 분양','KUDOS 차양','KUDOS 창',
  '카페진 차양','카페진 입간판','카페더온','더온 산후조리원','대박 PC','대박 필름','수제갈비전문점','상가문의 빨강','임대문의 빨강','상가문의 파랑',
  '하비맥주 배너','미상 6층 간판']
// Smaller boards that hang round a shop front and belong to its main sign.
export const attached={
  '배부장찌개':['배부장찌개 현판1','배부장찌개 현판2','배부장찌개 현판3'],
  '미소부동산':['미소부동산 창','미소부동산 기둥','미소부동산 세로'],
  '굿프라임 주차장':['굿프라임 기둥간판'],
  'MS메디컬스퀘어':['MS 기둥간판'],
  '새봄약국':['새봄약국 창','새봄약국 돌출','세인트마리 현수막'],
}
export const boardStyles=['','lobby','strip','poster','awning','tavern','estate9','hall','pharm','plaza']
