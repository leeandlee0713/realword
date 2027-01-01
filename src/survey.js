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
}
// Smaller boards that hang round a shop front and belong to its main sign.
export const attached={
  '배부장찌개':['배부장찌개 현판1','배부장찌개 현판2','배부장찌개 현판3'],
  '미소부동산':['미소부동산 창','미소부동산 기둥','미소부동산 세로'],
  '굿프라임 주차장':['굿프라임 기둥간판'],
  'MS메디컬스퀘어':['MS 기둥간판'],
  '새봄약국':['새봄약국 창','새봄약국 돌출','세인트마리 현수막'],
}
export const boardStyles=['','lobby','strip','poster','awning','tavern','estate9','hall','pharm']
