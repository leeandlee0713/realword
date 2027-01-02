# 금곡동 공간 자료

[OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)의 2027-01-01 추출본을 가공했습니다. 
원본 범위는 [서수원 일대](https://www.openstreetmap.org/#map=16/37.2740/126.9460)이며, 실제 산책 구역은 주변 건물 표시 범위보다 작습니다. 공간 데이터 `geumgok.json`은 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)으로 배포합니다. 
경도 126.95, 위도 37.274를 원점으로 한 근사 평면 좌표(미터)입니다. x축은 동쪽, z축은 남쪽입니다.
도로 폭, 높이 자료가 없는 건물의 층수, 추가 상가, 수목, 일부 산책로 및 경관은 게임에 맞게 조정했습니다. 실제 길 찾기에는 사용할 수 없습니다.

## 공간 자료와 해석

| 항목 | 자료와 가공 방법 |
| --- | --- |
| 도로와 하천, 공원, 정류장, 건물 446개 | © OpenStreetMap 기여자. 건물과 도로의 윤곽을 단순화하고 보행 공간과 교통에 맞춰 폭을 정했습니다. |
| 건물 윤곽 178개 | [Overture Maps 2026-12-16.0](https://docs.overturemaps.org/attribution/)에서 원자료가 [Qian Shi 외, 2023](https://doi.org/10.5281/zenodo.8174931)인 건물만 골랐습니다. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)을 따르며 저자 명단과 제목은 [출처 표기](../docs/NOTICE.txt)에 있습니다. 원본을 평면 좌표로 변환한 뒤 다른 건물, 도로, 하천과 겹치는 모양을 제외하고 윤곽을 단순화했습니다. |
| 건축물 높이, 층수, 용도 | [국토교통부 건축물대장 표제부](https://www.data.go.kr/data/15044720/fileData.do) 2026년 11월 자료. 법정동 코드 4111313400에 해당하는 행에서 주소와 동 번호를 대조했습니다. 개별 동이 불확실한 곳에는 단지 대표값이나 층수별 추정치를 썼습니다. |
| 상점과 상가 | [소상공인시장진흥공단 상가(상권)정보](https://www.data.go.kr/data/15083033/fileData.do) 2026년 9월분에서 건물 단위 위치, 상호와 업종을 참고했습니다. 건축물대장 면적, 건물 기준점과 도로 배치를 이용해 비어 있던 36곳에 추정 윤곽을 그렸습니다. |
| 경사와 능선 | [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)의 [N37E126](https://s3.amazonaws.com/elevation-tiles-prod/skadi/N37/N37E126.hgt.gz)에서 뽑은 1초 간격 SRTM 표고 자료를 가공했습니다. 건물과 나무의 영향을 줄이고 저수지와 도로 높이를 다듬어 64m 간격 표고 격자를 만들었습니다. 정밀 측량과 차이가 있습니다. SRTM data courtesy of the U.S. Geological Survey. |
| 거리의 생김새 | [금곡로](https://map.kakao.com/link/roadview/37.273940,126.952395), [칠보프라자](https://map.kakao.com/link/roadview/37.273883,126.941693), [LG빌리지 앞 회전교차로](https://map.kakao.com/link/roadview/37.274000,126.938137)와 [행정복지센터](https://map.kakao.com/link/roadview/37.272865,126.952506) 등 카카오맵 로드뷰를 보며 외장 패널, 창틀, 현판, 차양과 노면을 3D로 만들었습니다. 2026년 7월과 9월 사진, 일부 이면도로의 2019년 8월 사진을 참고했습니다. 거리 사진과 지도 타일은 게임에 포함하지 않았습니다. 로드뷰는 지도의 링크를 사용자가 직접 누를 때 외부에서 열립니다. |

건물 배열은 순서대로 윤곽, 용도, 지상층수, 표시명 또는 동 번호, 높이(m), 도로명주소, 단지명, 자료 구분입니다. 구분의 첫 문자는 OSM(M), Overture를 통해 받은 추가 건물(E), 위치를 추정한 건물(P)을 뜻합니다. 끝에 R이 붙으면 건축물대장 행과 연결한 건물입니다. 높이 0은 층수와 용도에 따른 추정치를 화면에 적용한다는 뜻입니다. 단독주택에는 개별 도로명주소와 건물 이름을 표시하지 않습니다.

공개 상가 좌표는 건물 안에서 각 가게가 차지한 폭이나 문 위치까지 알려 주지 않습니다. 간판 순서와 가게 폭, 입구와 상층부 표시는 사진과 대조하거나 자료가 부족한 곳은 추정했습니다. 점포 변경, 공사와 촬영 시점의 차이가 있습니다. 가상 점포도 포함됩니다. 영업 여부, 교통 신호와 시간표를 확인하는 용도로 사용할 수 없습니다.

## 지도 다시 만들기

일반 실행에는 원본 파일이 필요하지 않습니다. 변환을 재현할 때는 아래 원본을 준비해 저장소 루트에서 실행합니다. 원본 파일 전체를 저장소에 올릴 필요는 없습니다.

1. OSM XML 범위는 서경계 126.921, 남경계 37.257, 동경계 126.966, 북경계 37.299입니다.
2. [건축HUB](https://www.hub.go.kr/portal/opn/lps/idx-lgcpt-pvsn-srvc-list.do?opnLgcptTaskSeCd=03)의 건축물대장 표제부에서 시군구코드 41113, 법정동코드 13400을 골라 원래 열 순서와 파이프 구분자를 유지한 UTF-8 텍스트로 준비합니다.
3. 상가 정보의 경기도 CSV에서 원래 머리글을 유지하고 수원시 권선구를 추출합니다. 파일 인코딩은 UTF-8입니다.
4. Overture의 building 레이어를 경위도 범위 126.920, 37.256, 126.968, 37.299로 추출해 GeoJSON FeatureCollection으로 저장합니다.
5. 칠보산 능선과 지면을 만들 때는 위의 `N37E126.hgt.gz`도 준비합니다. `elevation.json`의 cm은 기준 높이 34m에 대한 상대 높이이며, 북쪽부터 동서 방향으로 한 행씩 저장합니다.

```sh
python -m pip install "shapely>=2.1,<3" numpy
python tools/geo.py map.osm register.txt businesses.csv footprints.geojson
python tools/terrain.py N37E126.hgt.gz
pnpm test
pnpm build
```

변환에는 원본 OSM의 지물 번호와 각 윤곽의 변 순서를 사용합니다. 다른 날짜의 지도와 상가 자료를 쓰면 번호와 경계가 달라질 수 있습니다. `tools/survey.py`의 주소 대응과 `src/frontages.js`, `src/westEnd.js`의 점포 방향을 함께 확인하세요.

## 게임 화면

`geumgok-street.jpg`, `geumgok-flowers.jpg`, `geumgok-creek.jpg`와 [길고양이 미리보기](../docs/preview.jpg)는 게임 화면에서 사진 모드로 저장한 장면입니다. 지도 자료의 출처는 왼쪽 아래에 표시됩니다.

## 공동주택과 상업 건물

단지 이름을 파악한 26개 단지 217개 동에 단지별 색과 옥상 구조, 동 번호 표지, 현관을 적용했습니다. 동 번호가 확인되지 않으면 번호를 임의로 표시하지 않습니다. 지도의 단지 경계와 건축물대장의 지번이 일치하지 않거나 오픈 데이터에서 동을 구분하지 못하는 곳은 층수와 외벽이 다를 수 있습니다.

`balconies.webp`와 `rear.webp`는 이미지 생성 도구로 프로젝트용 가상 아파트의 전면 발코니와 후면 창호를 제작해 변환한 파일입니다. `src/towers.js`와 `src/shaders.js`에서 창문을 평면도에 맞춰 배열하고 콘크리트, 실내 조명과 유리 반사를 합성합니다. 원근에 따른 구조물과 외장재는 코드로 생성합니다.

건물 73곳은 1층마다 가게 너비, 간판, 문과 상호를 연결했습니다. 공개 자료에 없는 점포별 호수, 면적, 물품과 실내 배치는 게임용 설정입니다. LG빌리지 종합상가 정면 간판은 2026년 7월 로드뷰에서 읽은 대로 다시 그렸습니다(LG 공인중개사, 칠보 부동산, LG빌리지종합상가, 지혜의 숲, 하나로마트, 숙명피아노, 화인아트 미술, Annie, 경희대태권도, JOY 음악학원, 생각의 힘). 사진을 잘라 붙이지 않고 색과 글자 배치를 보고 새로 그린 그림입니다. 나무에 가려 읽지 못한 2·3층 벽면 글자 간판 두 곳과 치과, 회색 간판 한 곳은 확인하지 못했습니다. 같은 정류장(LG빌리지3차.모아미래도아파트)은 지도 자료의 점이 화단 안에 있어 계단 옆 보도로 옮겼습니다(`tools/geo.py`). 회전교차로는 차선별로 진입과 회전을 구분하고, 바깥 정류장에 정차하는 버스의 뒤쪽까지 지나간 뒤 차량이 합류하도록 만들었습니다.

## 우주선공원

[공원 남서쪽 입구](https://map.kakao.com/link/roadview/37.275766,126.954097)와 금곡로197번길의 2026년 9월 로드뷰에서 놀이대, 가로수, 안내판과 차선 배치를 확인했습니다. 공원 윤곽은 OpenStreetMap을, 길과 화단의 방향은 카카오맵 스카이뷰를 참고했습니다. 모래밭의 폭과 놀이대 크기, 수목의 위치, 그네와 시소의 색은 추정했습니다. 좌표를 만드는 코드는 `tools/parkplan.py`, 실제 형태와 그네 운동은 `src/playground.js`와 `src/swing.js`에 있습니다.

공원 건너편 LOFT 153(금곡로197번길 18-73)의 공원 쪽 벽은 [같은 길의 2026년 9월 로드뷰](https://map.kakao.com/link/roadview/37.276099,126.955068)를 보고 적어 둔 관찰 기록에 따라 만들었습니다. 동쪽부터 붉은 벽돌색 모퉁이 점포, 비어 보이는 유리 점포와 건물 출입구, 화춘연가, 유리 점포 순서이고 1층 위로 짙은 회색 가로 사이딩 띠가 벽 전체에 이어집니다. 화춘연가는 벽 가운데에서 서쪽으로 치우친 약 12m 폭이며, 흰 글씨의 적갈색 간판 양옆에 흰 패널이 있고 문 옆 벽은 올리브색입니다. 가게 앞은 비어 있고 다른 점포 앞에는 목재 화단과 어린 나무가 있습니다. 각 칸의 너비(12.5m, 20.9m, 12.4m, 8.2m)는 로드뷰 화면에서 잰 값이라 1~2m 오차가 있을 수 있습니다. 모퉁이 점포와 서쪽 점포의 상호는 읽지 못해 간판 없이 두었고, 건물 출입구는 옆 유리 점포에 합쳐 그렸습니다. 간판의 둥근 표시는 실제 로고가 아닌 단순한 고리 모양입니다. 갈비집이라는 업종과 메뉴 이름은 [가게의 공개 소개](https://www.daangn.com/kr/local-profile/%ED%99%94%EC%B6%98%EC%97%B0%EA%B0%80-4h6xe1j79vso/)를 참고했고 게임 안의 가격은 가상입니다. 현재 영업 여부는 확인하지 않았습니다.

금곡로197번길 안쪽 세 건물도 2026년 9월 로드뷰를 보고 1층 순서를 고쳤습니다. 관찰한 것과 추정한 것은 다음과 같습니다.

- 세인트폴프라자(금곡로197번길 78): 2026년 9월 로드뷰를 건물 네 면과 모퉁이에서 다시 보고 벽마다 새로 만들었습니다(`src/saintPaul.js`, 피로티 치수는 `src/plazaDrive.js`). 본 것: 회색 화강석 외벽 8층. 남쪽 면은 서쪽부터 갈비꽃(청회색 타일 하단, 기둥 사이 세로 창과 갈색 블라인드, 아치 무늬 크림색 돌림띠, 모퉁이의 갈비꽃 간판과 출입문), 건물 출입구(회색 판 마감), 임대·상가 문의 안내가 붙은 빈 점포, 차량 진입구. 서쪽 면은 김바비네(노란 간판과 차양, 목재 데크와 현수막), KUDOS(흰 판 간판, 적갈색 차양과 목재 문틀), 카페진(흰 간판, 남색 차양, 24시 입간판). 북쪽 면은 동쪽부터 어두운 유리 점포, cafe theonn, 뒷문, 빈 점포이고 북서 모퉁이에 옆문이 있습니다. 위층 간판은 하비맥주(HOBBY BEER), 한남동, 그집(‘밥도 먹는 술집’ 세로 간판), 대박 PC, 더온 산후조리원입니다. 동쪽 면 1층은 건물 밑으로 차가 지나가는 피로티입니다: 남쪽 진입구로 들어가 모퉁이 기둥, 화강석 기둥 하나, 크림색 안벽(안내판과 철문), 낮은 담을 지나 약 20m 안쪽의 어두운 끝으로 이어지고, 첫 칸 앞에는 녹색 철망 울타리 안에 분전함 두 개가 있습니다. 게임에서도 피로티 안으로 걸어 들어갈 수 있습니다. 간판은 모두 사진을 잘라 붙이지 않고, 로드뷰를 보며 글자 모양과 배치, 색을 손으로 따라 그린 그림입니다(`src/boardArt.js`, `src/trace.js`, `src/lettering.js`). 추정과 미확인: 동쪽 면의 길이 값은 비스듬한 두 화면에서 잰 것이라 ±0.5m이고, 피로티 바닥이 안쪽에서 내려가는지와 안내판 글자(옅은 줄로만 표시), 막힌 구간 아래쪽은 확인하지 못했습니다. 6·7층과 옥상 간판, 세로 간판 옆 작은 판, 하비맥주 아래 작은 글씨, ‘한남동, 그집’과 현판의 작은 글씨, KUDOS 오른쪽 창의 판, 안내문의 작은 글씨는 읽지 못해 넣지 않았거나 읽히지 않는 줄로 표시했습니다. 김바비네 전화번호 끝자리와 분양 현수막 번호 앞자리는 확실하지 않습니다. 간판에 인쇄된 음식 사진은 색과 형태만 단순하게 옮겼습니다. 휴대전화 번호는 넣지 않았습니다. 롤링파스타와 사계진미는 로드뷰에서 보지 못해(입점 자료에만 있음) 뺐습니다. 이 건물 서쪽 이면도로는 게임에서 실제보다 약 3.5m 동쪽에 있습니다(지도 자료의 위치).
- 세인트폴프라자와 LOFT 153 사이 공터: 로드뷰에서 본 대로 흙바닥과 잡초, 덮개를 씌운 더미, 길 쪽 두 변의 녹색 철망 울타리를 넣었습니다(`src/ground.js`의 `vacantLots`). 더미와 잡초의 위치·크기는 어림입니다. 이 블록 둘레의 보도는 붉은 벽돌 포장에 노란 유도선으로 바꿨습니다(`brickRings`, 건물 중심에서 52m 안쪽만). 다른 길의 포장은 확인하지 않았습니다.
- 해피라움블루(금곡로197번길 18-23): 남쪽 면 동쪽 절반은 보영만두, 건물 출입구, 모퉁이의 깡우동 순서로 보았습니다. 서쪽 절반의 숯불집과 호매실스포마트, 뒷면의 명품수제어묵고로케와 쏘삼208은 입점 자료의 이름이며 위치는 추정입니다.
- 호매실 애비뉴 8번가(금곡로197번길 18-24): 북쪽 면은 동쪽부터 해물포차, 건물 출입구, YUM, 세븐일레븐, 주차장 입구입니다. YUM의 업종(카페로 넣음)은 추정입니다. 홍천맛소와 동네포차주민은 이 면에서 보지 못해 동쪽 면에 둔 추정입니다. 2층 Whisky on the Rock 간판은 보고 넣었습니다.

- GOOD프라임빌딩(금곡로197번길 18-37): [2026년 9월 로드뷰](https://map.kakao.com/link/roadview/37.275099,126.953442)에서 본 남쪽 면은 서쪽부터 상록회관, 미소부동산, 건물 출입구(굿프라임), 배부장찌개家, 주차장 입구입니다. 상록회관은 흰 판에 초록 글씨와 초록 차양, 위쪽의 둥근 전구 줄을 넣었습니다. 미소부동산은 벽면 글자 간판(분홍 글씨, 파란 ‘공인중개사사무소’, 간판에 적힌 대표번호), 문 위 붉은 시트 여섯 칸(상가·아파트·토지·오피스텔·재테크/투자상담·상가주택), 노란 기둥 간판, 분홍 세로 간판으로 만들었습니다. 배부장찌개家는 검은 목재 간판(흰 붓글씨, 붉은 낙관, 왼쪽 메뉴 꼬리표 넷), 기와 처마 두 단, ‘대한민국 대표밥집’과 ‘당신의 단골밥집’ 현판, 초롱, 붉은 줄무늬 차양입니다. 주차장 입구에는 ‘P 주차장 Parking IN/OUT’ 판과 기둥의 작은 간판 셋(n5 HAIR ROOM 2F, 해태 식육점, 마사지 2F 주차장)을 넣었습니다. 모두 사진을 잘라 붙이지 않고 보고 새로 그린 그림입니다. 읽지 못해 글자를 넣지 않은 곳: 상록회관 간판 아래 작은 글씨, 배부장찌개家 낙관 안 네 글자와 오른쪽 작은 판 두 개, 맨 아래 현판의 앞 구절(‘배부장찌개’만 적음), 기둥 간판 셋째 판의 첫 단어, 미소부동산 출입문 유리의 세로 글씨. 메뉴 꼬리표 네 개(김치찌개, 동태탕, 닭볶음탕, 꼬막무침)는 확대 화면에서 읽은 것이라 틀릴 수 있습니다. 칸 너비(4.2m, 4.2m, 3m, 10.5m, 6.7m)는 화면에서 어림한 비율을 벽 길이 28.6m에 맞춘 추정입니다. 실제 1층은 게임보다 높아서 간판 높이를 게임의 층높이에 맞춰 줄였습니다. 2층 벽의 H-BAR, Modern-Bar 글자는 보고 넣었고 서체는 다릅니다. 한신우동과 해태식육점은 이 면에 없어 입점 자료의 이름을 뒤쪽 면에 남긴 추정이며, 코드뮤직은 보지 못했습니다.

- MS메디컬스퀘어(금곡로197번길 18-39): [2026년 9월 로드뷰](https://map.kakao.com/link/roadview/37.275190,126.953790)에서 본 길 쪽 면은 서쪽부터 작은 간판이 붙은 돌기둥과 좁은 출입문, 샤브당, 간판 글자 없이 둥근 청록 판만 달린 붉은 갈색 가게, 타코의 정석, cheese, 주차장 입구입니다. 샤브당은 연두 판에 ‘샤브샤브전문점’, 냄비 그림 원, 흰 글씨 ‘샤브당’과 연두 차양으로, 타코의 정석은 흰 판에 꼬치 그림, 붓글씨 이름, ‘TAKOYAKI’와 검은 차양으로, cheese는 검은 띠에 곰 그림, 보라색 ‘cheese’, ‘수원점’ 딱지와 주황 차양으로 그렸습니다. 돌기둥에는 작은 간판 넷(가보 칼국수, 초밥본연, 루시드 심리발달센터, 국내산 냉동삼겹살)을 한 장으로 그려 붙였습니다. 위층 벽에는 로드뷰에 보인 ‘st.marys 세인트마리 여성병원’ 글자를 넣었고 서체는 다릅니다. 추정과 미확인: 둥근 판의 글자는 ‘쉼’으로 읽었으나 확실하지 않고 업종도 확인하지 못했습니다(게임에서는 음식점으로 둠). 기둥의 작은 간판 넷은 글자만 읽었고 색과 그림은 어림입니다. 출입문 위 ‘MS메디컬스퀘어’ 간판은 로드뷰에서 본 것이 아니라 건축물 이름을 적은 것입니다. 칸 너비는 화면 비율을 벽 길이 22.8m에 맞춘 값입니다. 라라약국, 대성유통과일, 미상주먹김밥은 이 면에서 보지 못해 입점 자료의 이름을 뒤쪽 면에 남겼고, 가보칼국수와 초밥본연도 실제 출입문 위치는 확인하지 못했습니다. cheese 유리의 ‘점포정리’ 안내문, 서 있는 메뉴 배너, 실외기는 넣지 않았습니다.

- 세인트마리 빌딩(금곡로197번길 70): [2026년 9월 로드뷰](https://map.kakao.com/link/roadview/37.275279,126.953973)에서 본 건물은 위층 전체가 검은 가로 루버이고, 길 쪽 면은 서쪽부터 주차장 입구, 어두운 유리 앞의 주차 안내소, 병원 출입문, 모퉁이의 새봄약국입니다. 병원 출입문 위에는 루버에 직접 붙인 흰 글자 ‘st.mary's 세인트마리 여성병원’을, 새봄약국에는 검은 띠의 붉은 십자와 흰 글씨, 유리의 분홍 ‘약’ 글자와 블라인드, 모퉁이의 둥근 돌출 간판을 넣었습니다. 약국 위 벽에는 보라색 현수막(‘보건복지부 지정! 산부인과 전문병원’과 아래 네 줄 안내문, 둥근 마크 둘)을 그렸습니다. 약국 유리는 모퉁이를 돌아 동쪽 면으로 이어지고 그 옆에 카페가 있습니다. 전에는 약국·병원·카페가 모두 동쪽 면에 있고 길 쪽 면은 빈 벽이었습니다. 추정과 미확인: 카페 이름 ‘카페왈츠’는 입점 자료의 것이며 로드뷰에서는 유리의 둥근 컵 그림만 보였습니다. 현수막 맨 위에 글이 더 있을 수 있으나 화면 밖이라 읽지 못했고, 둥근 마크 안의 글자와 안내소 아래쪽 분홍 안내문, 유리의 ‘약’ 사이 작은 글씨, 출입문 유리의 금색 마크는 넣지 않았습니다. 칸 너비(4m, 4.2m, 6.4m, 8m)는 화면 비율을 벽 길이 22.6m에 맞춘 값이고, 루버 간격(층마다 여섯 줄 안팎)은 어림입니다. 안내소는 지나갈 수 없게 막았지만 안에 들어갈 수는 없습니다.

주차장 입구는 모양만 만들었고 차가 드나들지는 않습니다(세인트폴프라자의 피로티만 걸어서 들어갈 수 있습니다). 각 칸의 너비는 모두 화면에서 어림한 값입니다.

## 금곡로 보행교와 학교 주변

[칠보중 앞](https://map.kakao.com/link/roadview/37.274090,126.944244), [수원중촌초 앞](https://map.kakao.com/link/roadview/37.272596,126.945507), [수원금곡초 통학로](https://map.kakao.com/link/roadview/37.279198,126.952167), [강남아파트 정문](https://map.kakao.com/link/roadview/37.279009,126.954639)의 거리 모습과 공개 지도, 표제부를 비교했습니다. 2026년 공사 가림막이 가린 금곡초 교사는 2025년 8월 모습을 참고했습니다. 칠보중 체육관, 가온마을 4단지 복지관, 강남아파트 상가의 외곽선과 102동이 동쪽으로 꺾이는 부분은 건축면적과 도로 위치를 이용한 추정입니다. 동 번호를 확인한 강남아파트, 거산아파트와 삼익 3차는 단지 대표값 대신 동별 층수를 표시합니다.

두 보행교는 OSM 도로 축과 로드뷰에 보이는 형상에 맞춰 새로 그렸습니다. 다리 폭과 높이, 계단, 경사, 횡단보도, 정류장, 교문과 울타리의 위치는 근사치입니다. `src/overpass.js`에서 플레이어와 주민의 보행 높이, 난간, 던진 물체에 쓰이는 충돌면을 계산합니다. 학교 안에서 만나는 인물과 공간은 게임용으로 설정한 성인 주민과 도서실이며 실제 학교의 내부 구조나 이용 절차와 무관합니다.

## 서수원칠보체육관

[수원시 체육시설 안내](https://www.suwon.go.kr/web/reserv/faci/sportsview.do?seqNo=704)와 [야외 배드민턴장 현황](https://www.suwon.go.kr/sw-www/deptHome/dep_tour/culture03/culture03_03/culture03_03_11.jsp), [체육관 개관 당시 기록](https://news.suwon.go.kr/?p=40&reqIdx=145621892162942141&viewMode=view)을 참고했습니다. 서쪽 운동장은 지도 원본의 테니스 분류와 달리 시 자료에 나온 배드민턴 세 면과 게이트볼 한 면으로 나눴습니다. 면수와 방향은 항공사진과 대조했습니다. 코트별 규격과 표지판, 조명, 벤치는 추정했으며 사용 가능 시간과 대관 규칙은 게임에 적용하지 않았습니다.

[수원시의 체육관 소개](https://www.suwon.go.kr/webcontent/ckeditor/2021/11/22/5163b75b-79a4-4090-b0ed-7dfa7a3e4a59.pdf#page=62), 카카오맵의 2025년 8월 주차장 로드뷰와 [코네스트의 시설 사진](https://www.konest.com/contents/spot_mise_photo.html?id=36425)을 참고했습니다. 건축물대장의 높이 29.4m와 지도 외곽선을 반영했습니다. 정문 위치, 코트 크기와 좌석 배치, 주차 구획, 매점 위치와 가격은 게임에 맞춰 구성했습니다. `roster.webp`는 이 게임용으로 생성한 가상의 농구단입니다. 실제 선수의 사진과 원본 경기장 광고는 넣지 않았습니다.

<details>
<summary>roster.webp 생성 프롬프트</summary>

A flat 2D print-ready texture sheet for an original Korean basketball hall in a realistic 3D city game. Landscape widescreen aspect ratio 2:1. FULL BLEED. There must be two different extra wide horizontal basketball banners, one exactly above the other, both identical height. Edge-to-edge, no gutters, absolutely no margins or frames, no mockup, no building. At the 50% line a hard horizontal cut separates the two banners. EACH BANNER IS AR 4:1. Photographic realism, high-end sports photography advertising, black, scarlet red, with white bright high contrast studio rim lights on athletes' faces. Rich detailed sports composite photography as used on giant mesh banners.
TOP HALF: Shoulder portraits of 5 different completely fictional South Korean adult male basketball players in their mid and late twenties, each with a distinct face and hair, wearing stylish sleeveless black basketball jerseys with very thin white and crimson piping, all 5 standing in a powerful close team lineup; medium close up from chest to the top of their heads; heads intact, a little space above hair. Serious and calm game-ready expressions. One has an orange basketball at shoulder level by his head. Backdrop dark charcoal to deep scarlet stadium graphics, diagonal angular stripes, faint white paint speckles, soft lighting. No words anywhere.
BOTTOM HALF: A DIFFERENT group of 5 fictional adult basketball players, three adult Korean men and two adult black men, all with different faces and different styles of hair, standing together in another team lineup, same black basketball jerseys and same studio lighting, one holding a basketball in the middle. Bold diagonal crimson stripes and abstract electric red speed graphics on black. No faces should cross the boundary between the two banners. Use rim light, bright skin highlights and believable anatomy. 
Absolutely NO logos, no letters, no sponsorships, no text, no initials, no name tags, no numbers, no watermark, no typography, no spectators, no children. All people are invented original anonymous adult athletes, avoid any resemblance to public figures and existing players. The final image is exactly TWO horizontal strips, with 5 athletes per strip.

</details>

## 매장 배경

`interiors.webp`는 이 프로젝트의 진열창에 쓸 매장 내부 8종을 내장 이미지 생성 도구로 만든 뒤 WebP로 인코딩한 파일입니다. 실제 매장을 촬영한 사진이 아닙니다.

<details>
<summary>이미지 생성 프롬프트</summary>

Use case: stylized-concept. Create a high resolution SQUARE video game texture atlas. One single square image precisely divided into 2 equal columns by 4 equal rows, 8 different wide landscape panels each exactly 2:1 aspect ratio. No borders or gaps between tiles. No title or labels. Each tile is a different contemporary South Korean shop interior seen straight on from the sidewalk at standing eye level through a completely open wall, looking in AT the interior, full height from ground at bottom to ceiling at top. Full bleed, no outer storefront frame, no outdoor area, no street, no tall signs or words, no people, no brands. Every interior has dimensional depth with a vanishing point centered at 50% across its own panel, front-on architectural photography with straight verticals. Warm inviting softly lit, realistic very detailed high-end architectural renders with a subtle stylized quality, ready to use as diffuse backgrounds behind real 3D glass in a cozy detailed urban walking game. Top row left a cozy Korean bakery with wood shelves of bread, pendants, and pastry counter. Top row right a sophisticated coffee shop with tall espresso machine, sage green wall, tables and stools. Second row left bright well stocked modern Korean convenience store, packed refrigerator and meticulously arranged snacks in shelves. Second row right white and green brightly lit modern Korean pharmacy with product shelves. Third row left sunlit flower shop, sage walls, buckets of gorgeous bright colorful cut flowers and leafy indoor plants. Third row right bright stylish Korean casual clothing store with racks of different outfits. Bottom row left an atmospheric small Korean restaurant, wood tables chairs and warm metal light shades. Bottom row right cozy bookstore with wood bookshelves and book displays. Strictly preserve a perfect regular two-column four-row layout with all 8 tiles equal, edge to edge with no gaps.

</details>

`cafes.webp`와 `shelves.webp`는 실내 진열대에 쓰는 8가지 업종의 사진풍 벽면입니다. `street.webp`는 창밖 조망과 유리 반사에 사용하는 가상의 거리입니다. 세 장 모두 내장 이미지 생성 도구로 제작해 WebP로 인코딩했습니다. 건물 앞 유리의 반사는 시점과 시간에 따라 변하는 배경 근사입니다. 출입문, 금속 프레임, 상품대와 조명은 3D 모델입니다. 한글 간판과 가격표는 캔버스에 그립니다.

<details>
<summary>cafes.webp 생성 프롬프트</summary>

Generate a WIDE landscape architectural PHOTOGRAPHIC TEXTURE SHEET for an interactive South Korean street walkthrough. Wide 3:2 canvas divided exactly into 2 columns × 2 rows with NO gap, no margins, no lettering. FOUR SEPARATE professional photographs of small distinctive neighborhood shops in contemporary Suwon, arranged exactly as equal rectangular quadrants. All images go FULL BLEED to the four edges of their rectangle. Images must touch at exactly the center vertical and horizontal axes like 4 tiles. NO labels, no frames, no visible dividing lines, NO brand names, no graphic design, no illustration and no people. All four pictures use the SAME rectified straight-on camera and same realistic spatial scale, perpendicular to the shelf at standing eye level; absolutely no edge distortion, no outdoor pavement, no shop facade, no door, no glass or window. Each is a beautiful high-resolution rich and sharp, photorealistic photograph of a real working shop's back and side walls with shelves FULL of individual items, visual detail, bounced light, tactile material, slightly cluttered like on an actual Korean street. Feels like a walk-in slice of Korea. Each scene fills a 7 meter wide shop wall, with shadowed ceiling top strip, well lit shelves, and a short strip of bare floor at the bottom. Avoid empty monochrome walls, avoid frontal objects in foreground obstructing view. Aim for visually contrasting color palettes.
TOP LEFT individual artisan Korean bakery, warm natural oak wall shelves filled with individually baked salt breads, loaves, meringues, woven baskets, a refrigerated glass case of fresh strawberry cakes to the right, white tiled wall, brushed metal, hanging warm brass cone pendant lamps and natural wood floor.
TOP RIGHT cozy premium dark botanical coffee roastery, walnut-stained oak panelled counter with professional stainless steel espresso machine, grinders, tall stacks of takeaway cups, hanging white globe pendant lights, bottle shelves with backlighting, slate detailing on the wall, leafy plants, subtle caramel glow.
BOTTOM LEFT charming Korean neighborhood florist overflowing with real lush detailed white hydrangeas, pink roses, yellow tulips, pastel wrapped flowers in tall brushed zinc buckets, kraft paper rolls and ribbon spools, sage painted back wall and floor-to-ceiling green plants, glass cooler with bright white strip lighting.
BOTTOM RIGHT authentic small urban Korean noodle diner with red upholstered banquette under a warm daylight window on the left, slim wood stools, metal countertop, tile wall, an open restaurant kitchen with steel pots and bowls on shelves to the right, industrial pendant lamps. Maintain crisp photographic detail at all scales. This is a single tiled photographic asset, edge to edge.

</details>

<details>
<summary>shelves.webp 생성 프롬프트</summary>

Generate a WIDE landscape architectural PHOTOGRAPHIC TEXTURE SHEET for an interactive South Korean street walkthrough. Wide 3:2 canvas divided exactly into 2 columns × 2 rows with NO gap, no margins, no lettering. FOUR SEPARATE professional photographs of small distinctive neighborhood shops in contemporary Suwon, arranged exactly as equal rectangular quadrants. All images go FULL BLEED to the four edges of their rectangle. Images must touch at exactly the center vertical and horizontal axes like 4 tiles. NO labels, no frames, no visible dividing lines, NO brand names, no graphic design, no illustration and no people. All four pictures use the SAME rectified straight-on camera and same realistic spatial scale, perpendicular to the shelf at standing eye level; absolutely no edge distortion, no outdoor pavement, no shop facade, no door, no glass or window. Each is a beautiful high-resolution rich and sharp, photorealistic photograph of a real working shop's back and side walls with shelves FULL of individual items, visual detail, bounced light, tactile material, slightly cluttered like on an actual Korean street. Feels like a walk-in slice of Korea. Each scene fills a 7 meter wide shop wall, with shadowed ceiling top strip, well lit shelves, and a short strip of bare floor at the bottom. Avoid empty monochrome walls, avoid frontal objects in foreground obstructing view. Aim for visually contrasting color palettes.
TOP LEFT a wall of glass-doored commercial beverage fridges in a typical Suwon Korean convenience store. Cool fluorescent light strips on the edges of seven black doors, shelves tightly packed with colorful individual soft drink cans, cold bottled teas, juice, water and tiny price paper strips. A white subway tile valance above the fridges. One continuous consistent color-sorted fridge wall.
TOP RIGHT bright and airy South Korean pharmacy. Pure white floor-to-ceiling retail display cabinets made of slender pastel mint green lines with glowing shelf undersides and densely neatly arranged rows of many different little cosmetically packaged boxes, lotions or soaps in white, blue, yellow, pink and green, divided by little white price strips with no text. Bright clinical light. No foreground counter.
BOTTOM LEFT fashionable local boutique, pale beige linen walls with warm white track lighting, black and brass metal rails displaying elegant Korean style spring clothes, interesting mix of neutral ivory shirts, pale blue dresses, trench coats, cardigans, and formal trousers, shelves with folded denim, shoes and bags, a plant, freestanding mirror and timber floor. No mannequins.
BOTTOM RIGHT a floor-to-ceiling neighborhood bookstore wall, rich honey oak bookcases full of books of all different sizes and colors with tightly packed spines, some face out in orderly stacks, on the right a tall freestanding plant. Warm library spotlights shining down. Maintain crisp photographic detail at all scales. This is a single tiled photographic asset edge to edge. All four images are straight on frontal views with no floor except a very thin stripe at the bottom, same aspect ratio for each quarter. No people or words.

</details>

<details>
<summary>street.webp 생성 프롬프트</summary>

Use case photoreal environment texture for shop window reflections in a Korean urban 3D scene. One extra wide panoramic PHOTOGRAPH, aspect ratio about 3:1, of the view directly opposite a modern first-floor retail storefront on a broad tree-lined suburban street in Geumgok-dong, Suwon, South Korea. Imagine looking out from the shop entrance but with ABSOLUTELY NO glass, windows or frames in this image. A level camera at a person's eye height looking STRAIGHT ACROSS the road (not along it). Road and pavement run horizontally across the image, parallel to its long axis. A sunlit blue sky with scattered high white wisps, white residential apartment towers well behind the street. Several different broad leafy green Korean zelkova and ginkgo trees on the sidewalk opposite. In the middle distance on the other side of the road, the front of stylish five-story glass and pale granite commercial buildings with small colorful Korean shops on ground floor, no legible words or marks, a distant bus stop, one or two parked white sedans, NO PEOPLE. The lower fifth shows the asphalt of the road with a thin yellow line in the middle, lower ten percent a light gray paver sidewalk. The horizon is level in the middle. Sunlight comes from off frame over the camera's right shoulder. Natural photo, sharp perspective-correct architectural street photography, beautiful spring afternoon lighting with soft realistic shadows. No signs or poles blocking the foreground. No framing or overlay elements of any kind. Avoid grids, illustrations, renderings, fake lettering, watermarks, brand names or typography.

</details>

`flowers.webp`에는 노란 프리지어, 장미, 수국, 관엽식물을 담았습니다. 내장 이미지 생성 도구로 만든 투명 이미지를 944픽셀 WebP로 압축한 뒤 가게 안팎의 입체 화분과 꽃다발에 사용합니다.

<details>
<summary>flowers.webp 생성 프롬프트</summary>

Create an original photorealistic transparent-background botanical texture atlas for a detailed 3D Korean neighborhood florist. A SQUARE image with exactly four separate cut-out clusters of live plant foliage in a strict 2 x 2 grid of equal square cells. No grid lines or separators. Each bouquet isolated, centred in its own quadrant, fills 85% of its quadrant width and 87% of its height with clear margins on all edges. Do not overlap adjacent quadrants. Straight-on eye-level front elevation, all stems pointing downwards so each cluster can be placed in a vase later. Show the flowers, leaves and short gathering of cut stems ONLY. No pot, no container, no wrapping, no text or logo, no shadow on background. Transparent negative space between the leaves. TOP LEFT a radiant bunch of delicate sulfur-yellow freesia flowers, small white filler blossoms and fresh long green leaves. TOP RIGHT romantic loose bunch of blush, baby pink and apricot garden roses and airy eucalyptus branches. BOTTOM LEFT lush white and very pale blue hydrangea blossoms with a few tiny lavender sprigs and leafy greens. BOTTOM RIGHT a compact dense, unflowering leafy green houseplant with deep waxy green split monstera leaves, cascading variegated pothos leaves at the base and thin stems. Beautifully realistic soft daylight on front of products. Crisp DSLR photo microtexture; full focus. Zero background, zero ground.

</details>

`goods.webp`에는 빵과 디저트, 과자, 면류, 과일, 생활용품, 책, 옷을 담았습니다. 내장 이미지 생성 도구로 만든 가상 상품 사진을 WebP로 인코딩한 뒤 매대의 선반별로 배치했습니다.

<details>
<summary>goods.webp 생성 프롬프트</summary>

A photorealistic 3D game TEXTURE ATLAS for a South Korean shopping district, 1536 x 1024 WIDE landscape photo. Diagram of EIGHT completely different shop shelf inserts, in a rigorous TWO-COLUMN, FOUR-ROW rectangular grid with every cell precisely three times wider than high (768x256). No separators, frames, margins, blank space or borders. Each cell is a different very wide panorama showing ONE individual shelf only, cropped very closely; the products fill its space. Camera looks straight horizontally front on at the face of the products, a bit of their tops visible. Product photography, rich colours, pin sharp, realistic detail including believable natural contact shadows, low-key dark backgrounds behind the products. Use only imagined unbranded packaging design, no logos, no legible text, no people. 
The top 25 percent consists of LEFT one row of individual golden Korean salt breads, croissants and round breads in dark wicker trays, RIGHT one row of glass bakery fridge desserts with beautiful strawberry cake slices, tarts, and individual cream cakes with fresh fruits.
The next 25 percent consists of LEFT one row of Japanese and Korean bright assorted multicolour bags of chips and snacks in a store, angled and overlapping like in reality, RIGHT one row of Korean convenience store bowls of instant ramen noodles with assorted colorful printed paper lids.
The next 25 percent consists of LEFT one row of stacked bright green and purple bunches of grapes, freshly picked tangerines and apples in individual dark produce crates, RIGHT one row of pristine body lotion bottles and pastel boxes at a white drugstore.
The last 25 percent consists of LEFT one row of tightly packed beautiful book spines, varied sizes and colours, on a warm oak bookshelf, RIGHT one row of neatly folded clothing stacks in an airy Korean fashion boutique, muted cream, brown, pale pink, blue and white fabrics, denim and knit texture.
Eight individual strips with the same proportions, tile edge to tile edge, each strip 3:1. No surroundings. Maximise photorealism; this is the actual shelf content for the model.

</details>

## 거리 재질

`materials.webp`는 나무껍질, 콘크리트, 아스팔트와 보도용 화강석의 원본 재질을 묶은 이미지입니다. 이미지 생성 도구로 별도 제작한 뒤 `src/art.js`에서 도로와 건물 텍스처에 사용합니다. 참고 게시글의 사진은 게임에 포함하지 않았습니다.

`branches.webp`는 이 프로젝트용으로 만든 투명 배경 수관 네 가지입니다. 가까운 가로수에는 여러 각도로 나뉜 잔가지 묶음을, 먼 가로수에는 수가 적은 잎 묶음을 사용합니다. 줄기와 가지의 형태, 색, 높이와 바람에 흔들리는 동작은 코드로 따로 계산합니다.

<details>
<summary>branches.webp 생성 프롬프트</summary>

Photorealistic tree foliage material atlas for a realistic Korean neighborhood simulation. Create a square 1:1 flat texture atlas consisting of EXACTLY FOUR separate isolated cut-out leafy branch clusters arranged as an even 2 by 2 grid, each branch cluster centered in its own quarter. Pure transparent background through delicate holes between the leaves and around the silhouettes, no frame, no border, no text. All four cutouts completely separated with an invisible narrow straight gap crossing the center of canvas horizontally and vertically. Each cluster very nearly fills its tile as a broadly rounded billowing silhouette but NO leaf or twig touches the tile edge. These must look like extremely detailed outdoor macro photographs of actual dense tree boughs, not drawings, not whole trees, no main trunk, no ground, no pot. Hundreds of small asymmetrically arranged leaves per bough. Varied leaf sizes and pale, subtly translucent edges, soft diffuse daylight from above, brown forked twig networks and deep, natural softly shadowed layers within. Photographic realism of tiny branchlets and leaf veins, desaturated mid-summer colors. TOP LEFT quarter: large dense rounded three dimensional cluster of medium green Japanese zelkova branches, tiny serrated leaves, sparse tapered tips. TOP RIGHT quarter: slightly upward swept open mature ginkgo branches with hundreds of pale yellow-green fan leaves, dappled highlights at tips. BOTTOM LEFT: a dense horizontally spreading cloud of realistic Korean red pine boughs, little muted jade needle tufts forming broad thick masses on irregular reddish twigs, visible fine texture and realistic irregular contour. BOTTOM RIGHT: varied dark woodland green broadleaf branches of a spreading Korean oak with scattered fresh tips, asymmetrical fringe and irregular open gaps between hundreds of tiny leaves. Everything fills a square perfectly structured four-tile texture sheet with a true transparent alpha channel. No people or manmade objects.

</details>

`surfaces.webp`, `stores.webp`, `signs.webp`에는 게임이 사용하는 노면·실내·간판 이미지가 들어 있습니다. `boards.webp`는 로드뷰에서 조사해 다시 그린 간판만 모은 고해상도 장입니다. 편집 원본은 `src/art.js`, `src/retailArt.js`, `src/localArt.js`와 아래에 기록한 이미지입니다. `tools/bake.mjs`가 브라우저에서 네 이미지를 한 번 그려 저장하며 한글 간판에는 무손실 인코딩을 씁니다. 제작 도구가 기록한 직사각형 좌표는 16비트 정규화 정수입니다. 원본이나 배치가 달라지면 기존 이미지를 재사용하지 않습니다.

<details>
<summary>materials.webp 생성 프롬프트</summary>

An original SQUARE physically realistic material atlas for high-quality real-time 3D environments. A square texture sheet made of FOUR separate equal square top-down seamless natural material swatches, each is exactly 50% by 50%. 2x2 layout, no frames or padding. Every material photographed orthogonally in soft flat light with no perspective and no baked cast shadow, no objects or text. Crisp surface microstructure, scanned natural material appearance. TOP LEFT: the rough dark gray-brown bark of a mature zelkova street tree, deeply furrowed with irregular vertical fissures, mottled grey scales, richly dimensional and ridged. TOP RIGHT: continuous pale cool-gray fine-grained poured and weathered exterior concrete facade with wisps of grey, tiny scattered dark pores and subtle discoloration; no cracks, no joints or panels. BOTTOM LEFT: a uniform sample of fine charcoal urban asphalt, dark grey with thousands of tiny grey quartz inclusions and rough grain on an older South Korean street. No lines. BOTTOM RIGHT: continuous even close-up of the gritty surface of a single pale warm-gray sandblasted granite sidewalk tile with cloudy mineral patches and tiny black and white aggregate speckling, some age, fine scuffs and pinprick chips; no joints or boundaries or bevels. Exactly four separate flat-lay tiles, fill to all edges, no furniture, no shadows, high photographic realism, meticulously detailed.

</details>

## 주민 얼굴

`residents.webp`는 이 프로젝트를 위해 이미지 생성 도구로 만든 가상의 성인 16명입니다. 게임에 실제 주민의 사진이나 신상을 넣지 않았습니다. `src/head.js`에서 눈과 코, 입의 위치를 조정해 굴곡을 준 입체 얼굴에 입히고, 귀·머리카락·모자·옷은 별도의 도형으로 만듭니다.

<details>
<summary>residents.webp 생성 프롬프트</summary>

Use case: photorealistic game asset, a single square texture atlas for a realistic contemporary South Korean city game. A precisely regular FOUR by FOUR grid, 16 equal square panels with ZERO gutters and NO frames, exactly four rows of exactly four adult faces. This is a contact sheet for sculpting 3D heads. Neutral orthographic camera facing each person straight ahead, at eye level, nose exactly on the centre line. Very tight close-up from just above the hairline to just below the chin, portrait heads filling each square, show both ears. Nose in the center, relaxed eyes looking into camera, real dark brown irises, lips together. Same SCALE, alignment, diffuse natural daylight and flat frontal exposure across every tile. Eyes at 45% of tile height, mouth at 76%, chin at 94%. Fine realistic Korean facial details, no waxy glamor look. Unobstructed foreheads, hair combed back, ears visible. All original fictional ordinary Korean adult residents, varied bone structures, ages and skin tones, modest and neutral in expression, suitable for an immersive game, no resemblance to public figures. Soft grey plain background. No visible clothing, just tight face crops, no text, no labels, no symbols, no accessories, no shadows across face, no glasses, no hats, not smiling, no open mouths. No profile shots. No tilted heads. 
The rows must follow these distinct residents from left to right.
ROW 1: male early twenties warm medium complexion, female mid-thirties brown hair, male forties tanned weathered face, young adult female mid-twenties soft oval face.
ROW 2: female late fifties gently lined, male mid-twenties pale and lanky, male mid-thirties round fuller face, female around 30 dark brown hair.
ROW 3: male early fifties angular, young adult male mid-twenties, older male about 65 with short graying hair and wrinkles, female early forties.
ROW 4: young adult female barista in her twenties, male baker around 40, middle aged male shop owner in his fifties, woman in her thirties.
Perfect square overall. All sixteen distinct faces. No border. No text.

</details>
