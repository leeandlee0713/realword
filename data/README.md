# 금곡동 공간 자료

[OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)의 2027-01-01 추출본을 가공했습니다. 
원본 범위는 [서수원 일대](https://www.openstreetmap.org/#map=16/37.2740/126.9460)이며, 실제 산책 구역은 주변 건물 표시 범위보다 작습니다. 공간 데이터 `geumgok.json`은 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)으로 배포합니다. 
경도 126.95, 위도 37.274를 원점으로 한 근사 평면 좌표(미터)입니다. x축은 동쪽, z축은 남쪽입니다.
도로 폭, 높이 자료가 없는 건물의 층수, 추가 상가, 수목, 일부 산책로 및 경관은 게임에 맞게 조정했습니다. 실제 길 찾기에는 사용할 수 없습니다.

## 게임 화면

`geumgok-street.jpg`, `geumgok-flowers.jpg`, `geumgok-creek.jpg`와 [길고양이 미리보기](../docs/preview.jpg)는 게임 화면에서 사진 모드로 저장한 장면입니다. 지도 자료의 출처는 왼쪽 아래에 표시됩니다.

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
