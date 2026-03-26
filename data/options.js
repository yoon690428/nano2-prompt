// NanoBanana Prompt Generator - Options Data (v4.0)

const OPTIONS = {
  basePresets: [
    { label: '표준 실사', value: 'ultra-realistic, hyperrealistic photograph, indistinguishable from real DSLR photography, not AI generated, not illustration, not 3D render' },
    { label: '포토저널리즘', value: 'ultra-realistic, hyperrealistic photograph, shot on professional DSLR, real human skin texture, photojournalistic quality, indistinguishable from real photo' },
    { label: '제품 실사', value: 'ultra-realistic commercial product photography, studio-quality, catalog-grade realism, hyperdetailed product shot, indistinguishable from real product photo' },
    { label: '패션 실사', value: 'ultra-realistic fashion editorial, magazine-quality photograph, professional model agency photo, real skin with natural retouching, indistinguishable from real photo' }
  ],
  skin: [
    { label: '모공 + 자연스러운 피부결', value: 'visible skin pores and natural skin texture' },
    { label: '미세한 결점 (점, 주근깨)', value: 'subtle skin imperfections, tiny moles, faint freckles' },
    { label: '솜털 (빛에 반사)', value: 'fine peach fuzz vellus hair on face catching light' },
    { label: '피부 투과광 (SSS)', value: 'subsurface scattering on skin, light passing through ears and fingertips' },
    { label: '자연스러운 홍조/붉은기', value: 'natural skin redness on nose tip, cheeks, and knuckles' },
    { label: '극접사 피부 디테일', value: 'visible skin pore detail in close-up, real human skin micro-texture' },
    { label: '자연스러운 유분기/광', value: 'natural skin oil and slight sheen on T-zone' },
    { label: '나이에 맞는 주름', value: 'age-appropriate wrinkles, laugh lines, natural aging signs' }
  ],
  eyes: [
    { label: '홍채 방사형 섬유 패턴', value: 'detailed iris with radial fiber pattern and color depth' },
    { label: '캐치라이트 (조명 반사)', value: 'natural catchlight reflections in both eyes' },
    { label: '촉촉한 눈 표면 / 눈물막', value: 'moist glossy eye surface with subtle tear film' },
    { label: '흰자위 미세 혈관', value: 'subtle blood vessels in sclera' },
    { label: '자연스러운 속눈썹', value: 'natural eyelash variation, different lengths and slight clumping' },
    { label: '좌우 눈 미세 비대칭', value: 'slight asymmetry between left and right eyes' }
  ],
  hair: [
    { label: '개별 머리카락 올 분리', value: 'individual hair strands visible with natural separation' },
    { label: '잔머리 / 삐져나온 머리카락', value: 'flyaway baby hairs and natural wispy strands' },
    { label: '빛 하이라이트/로우라이트', value: 'natural hair highlights and lowlights from light interaction' },
    { label: '역광에 투과하는 머리카락', value: 'hair strands catching rim light with translucent glow' },
    { label: '가르마 부분 두피 보임', value: 'natural scalp visible at hair parting' },
    { label: '약간의 부스스함/곱슬기', value: 'slight hair frizz and natural imperfect texture' }
  ],
  material: [
    { label: '옷감 직조 텍스처 + 주름', value: 'visible fabric weave texture and natural cloth wrinkles' },
    { label: '사용감 (닳은 부분)', value: 'natural wear marks, subtle creases from real use' },
    { label: '금속 (스크래치+반사)', value: 'realistic metal surface with micro-scratches and reflections' },
    { label: '유리 (반사+지문)', value: 'glass surface with realistic reflections and fingerprint smudges' },
    { label: '가죽 결 + 에이징', value: 'leather grain texture with natural patina and aging' },
    { label: '월넛 우드 결', value: 'rich walnut wood grain with natural dark streaks and fine texture' },
    { label: '화이트 오크 결', value: 'white oak wood grain with pale tone and tight grain pattern' },
    { label: '레드 오크 결', value: 'red oak wood grain with warm reddish tone and prominent grain lines' },
    { label: '비닐 소재', value: 'smooth vinyl surface with slight sheen and subtle texture' },
    { label: '매트 플라스틱 질감', value: 'matte plastic with visible micro-texture under close inspection' }
  ],
  optical: [
    { label: '색수차 (프린지)', value: 'subtle chromatic aberration on high-contrast edges' },
    { label: '자연 비네팅', value: 'natural lens vignetting, slightly darker edges' },
    { label: '센서 노이즈/그레인', value: 'fine sensor noise grain consistent with high ISO' },
    { label: '미세 모션블러', value: 'micro motion blur on fast-moving extremities like fingertips' },
    { label: '광각 렌즈 왜곡', value: 'natural lens distortion at wide focal lengths' },
    { label: '자연스러운 심도 전환', value: 'slight depth of field transition, not perfectly sharp cut-off' }
  ],
  environ: [
    { label: '바닥 그림자', value: 'natural shadow cast on ground matching lighting direction' },
    { label: '환경색 반사 (피부)', value: 'ambient color spill from environment reflecting on skin' },
    { label: '접촉 그림자', value: 'contact shadows where body meets surfaces' },
    { label: '안경/광택면 반사', value: 'environmental reflections visible in glasses or glossy surfaces' },
    { label: '바람 효과 (일관)', value: 'wind affecting hair and clothing simultaneously and consistently' },
    { label: '빛줄기 먼지/입자', value: 'natural dust particles or atmosphere haze in light beams' },
    { label: '거리감 대기', value: 'realistic depth atmosphere, distant objects slightly hazier' }
  ],
  // Section A Presets
  sectionAPresets: {
    portrait: {
      label: '인물 포트레이트',
      skin: ['visible skin pores and natural skin texture', 'fine peach fuzz vellus hair on face catching light', 'subsurface scattering on skin, light passing through ears and fingertips', 'natural skin redness on nose tip, cheeks, and knuckles'],
      eyes: ['detailed iris with radial fiber pattern and color depth', 'natural catchlight reflections in both eyes', 'moist glossy eye surface with subtle tear film'],
      hair: ['individual hair strands visible with natural separation', 'flyaway baby hairs and natural wispy strands', 'natural hair highlights and lowlights from light interaction'],
      material: ['visible fabric weave texture and natural cloth wrinkles'],
      optical: ['subtle chromatic aberration on high-contrast edges'],
      environ: ['ambient color spill from environment reflecting on skin', 'contact shadows where body meets surfaces']
    },
    product: {
      label: '제품 사진',
      skin: [], eyes: [], hair: [],
      material: ['realistic metal surface with micro-scratches and reflections', 'glass surface with realistic reflections and fingerprint smudges', 'matte plastic with visible micro-texture under close inspection', 'natural wear marks, subtle creases from real use'],
      optical: ['natural lens vignetting, slightly darker edges', 'slight depth of field transition, not perfectly sharp cut-off'],
      environ: ['natural shadow cast on ground matching lighting direction', 'contact shadows where body meets surfaces']
    },
    cinematic: {
      label: '시네마틱 인물',
      skin: ['visible skin pores and natural skin texture', 'subsurface scattering on skin, light passing through ears and fingertips', 'natural skin oil and slight sheen on T-zone'],
      eyes: ['detailed iris with radial fiber pattern and color depth', 'natural catchlight reflections in both eyes'],
      hair: ['individual hair strands visible with natural separation', 'hair strands catching rim light with translucent glow'],
      material: [],
      optical: ['fine sensor noise grain consistent with high ISO', 'natural lens distortion at wide focal lengths'],
      environ: ['natural dust particles or atmosphere haze in light beams', 'realistic depth atmosphere, distant objects slightly hazier', 'wind affecting hair and clothing simultaneously and consistently']
    }
  },
  style: [
    { label: '실사', value: 'photo, photorealistic' },
    { label: '시네마틱', value: 'cinematic film still' },
    { label: '패션', value: 'fashion editorial photography' },
    { label: '제품', value: 'product photography' }
  ],
  subject: [
    { label: '인물', value: 'person', hasDetail: true },
    { label: '풍경', value: 'landscape scenery' },
    { label: '제품', value: 'product' },
    { label: '동물', value: 'animal' },
    { label: '음식', value: 'food' }
  ],
  gender: [
    { label: '남성', value: 'a man' },
    { label: '여성', value: 'a woman' },
    { label: '어린이', value: 'a child' }
  ],
  ethnicity: [
    { label: '한국인', value: 'Korean' },
    { label: '동양인', value: 'East Asian' },
    { label: '서양인', value: 'Caucasian' },
    { label: '미지정', value: '' }
  ],
  age: [
    { label: '어린아이', value: '5-year-old child' },
    { label: '10대', value: 'teenage' },
    { label: '20대', value: '20-year-old' },
    { label: '30대', value: '30-year-old' },
    { label: '40대', value: '40-year-old' },
    { label: '50대', value: '50-year-old' },
    { label: '노년', value: 'elderly' }
  ],
  expression: [
    { label: '미소', value: 'soft smile' },
    { label: '진지', value: 'serious expression' },
    { label: '웃음', value: 'laughing' },
    { label: '사색', value: 'contemplative look' },
    { label: '자신감', value: 'confident expression' }
  ],
  pose: [
    { label: '서 있는', value: 'standing upright' },
    { label: '앉아 있는', value: 'sitting' },
    { label: '걷는', value: 'walking' },
    { label: '달리는', value: 'running' },
    { label: '카메라 응시', value: 'looking directly at camera' },
    { label: '시선 회피', value: 'looking away from camera' },
    { label: '뒤돌아보는', value: 'looking back over shoulder' },
    { label: '팔짱 낀', value: 'arms crossed' },
    { label: '손 주머니에', value: 'hands in pockets' },
    { label: '벽에 기댄', value: 'leaning against a wall' },
    { label: '의자에 기댄', value: 'leaning on a chair' },
    { label: '무릎 꿇은', value: 'kneeling on one knee' },
    { label: '바닥에 앉은', value: 'sitting on the floor' },
    { label: '누워 있는', value: 'lying down' },
    { label: '뛰어오르는', value: 'jumping in the air' },
    { label: '춤추는', value: 'dancing' },
    { label: '스마트폰 보는', value: 'looking at a smartphone' },
    { label: '책 읽는', value: 'reading a book' },
    { label: '컵 들기', value: 'holding a coffee cup' },
    { label: '머리 만지는', value: 'hand touching hair' },
    { label: '턱 괴는', value: 'resting chin on hand' }
  ],
  outfit: [
    { label: '캐주얼', value: 'casual outfit' },
    { label: '포멀 수트', value: 'formal suit' },
    { label: '비즈캐주얼', value: 'business casual attire' },
    { label: '스트리트', value: 'streetwear' },
    { label: '한복', value: 'traditional hanbok' },
    { label: '운동복', value: 'athletic sportswear' },
    { label: '원피스', value: 'summer dress' },
    { label: '미니스커트', value: 'mini skirt with top' },
    { label: '롱스커트', value: 'long flowing skirt' },
    { label: '청바지', value: 'blue denim jeans' },
    { label: '후드티', value: 'oversized hoodie' },
    { label: '니트 스웨터', value: 'knit sweater' },
    { label: '린넨 셔츠', value: 'linen shirt' },
    { label: '화이트 셔츠', value: 'crisp white button-up shirt' },
    { label: '블레이저', value: 'tailored blazer' },
    { label: '트렌치코트', value: 'trench coat' },
    { label: '가죽재킷', value: 'leather jacket' },
    { label: '데님 재킷', value: 'denim jacket' },
    { label: '패딩 점퍼', value: 'down puffer jacket' },
    { label: '수영복', value: 'swimwear' },
    { label: '교복', value: 'school uniform' },
    { label: '작업복', value: 'work coveralls' }
  ],
  bgIndoor: [
    { label: '카페', value: 'in a cozy cafe' },
    { label: '도서관', value: 'in a library' },
    { label: '거실', value: 'in a modern living room' },
    { label: '주방', value: 'in a kitchen' },
    { label: '호텔 로비', value: 'in a hotel lobby' },
    { label: '미술관', value: 'in a museum gallery' },
    { label: '서점', value: 'in a bookstore' },
    { label: '한옥', value: 'in a traditional Korean hanok' },
    { label: '레스토랑', value: 'in a restaurant' },
    { label: '사무실', value: 'in an office' },
    { label: '쇼핑몰', value: 'in a shopping mall' },
    { label: '체육관', value: 'in a gym' }
  ],
  bgOutdoor: [
    { label: '도시 거리', value: 'on a city street' },
    { label: '해변', value: 'at the beach' },
    { label: '숲', value: 'in a forest' },
    { label: '꽃밭', value: 'in a flower field' },
    { label: '옥상', value: 'on a rooftop' },
    { label: '공원', value: 'in a park' },
    { label: '다리 위', value: 'on a bridge' },
    { label: '한옥마을', value: 'in a traditional Korean village' },
    { label: '지하철역', value: 'in a subway station' },
    { label: '등산로', value: 'on a mountain trail' },
    { label: '호수', value: 'at a lake' },
    { label: '비 오는 골목', value: 'in a rainy alley' }
  ],
  bgStudio: [
    { label: '화이트', value: 'in a white seamless studio' },
    { label: '블랙', value: 'in a black studio' },
    { label: '그레이', value: 'in a gray studio' },
    { label: '호라이존 (화이트)', value: 'in a white horizon studio with infinite curved background' },
    { label: '호라이존 (블랙)', value: 'in a black horizon studio with infinite curved background' },
    { label: '컬러 젤', value: 'in a colored gel studio' }
  ],
  naturalLight: [
    { label: '골든아워', value: 'golden hour sunlight' },
    { label: '자연광 (소프트)', value: 'soft natural light' },
    { label: '역광', value: 'backlit' },
    { label: '네온/야경', value: 'neon-lit night' },
    { label: '흐린 날', value: 'overcast diffused light' },
    { label: '블루아워', value: 'blue hour twilight' },
    { label: '한낮 직광', value: 'harsh midday sun' }
  ],
  lightMod: [
    ['소프트박스', '뷰티디쉬', '우산', '베어플래시', '그리드'],
    ['소프트박스', '리플렉터', '우산'],
    ['스트립박스', '스누트', '그리드', '베어플래시']
  ],
  lightModValues: [
    ['with softbox', 'with beauty dish', 'with umbrella', 'bare flash', 'with grid'],
    ['with softbox', 'with reflector', 'with umbrella'],
    ['with strip softbox', 'with snoot', 'with grid', 'bare flash']
  ],
  camera: [
    { label: 'Canon EOS R5', value: 'shot on Canon EOS R5' },
    { label: 'Sony A7IV', value: 'shot on Sony A7IV' },
    { label: 'Nikon Z9', value: 'shot on Nikon Z9' },
    { label: 'Fujifilm X-T5', value: 'shot on Fujifilm X-T5' },
    { label: 'Hasselblad X2D', value: 'shot on Hasselblad X2D' },
    { label: 'Leica M11', value: 'shot on Leica M11' }
  ],
  lens: [
    { label: '24mm 광각', value: '24mm wide-angle lens' },
    { label: '35mm', value: '35mm lens' },
    { label: '50mm', value: '50mm f/1.2 lens' },
    { label: '85mm', value: '85mm f/1.4 lens' },
    { label: '135mm 망원', value: '135mm telephoto lens' },
    { label: '매크로', value: 'macro lens' }
  ],
  aperture: [
    { label: 'f/1.2', value: 'f/1.2 aperture' },
    { label: 'f/1.4', value: 'f/1.4 aperture' },
    { label: 'f/1.8', value: 'f/1.8 aperture' },
    { label: 'f/2.0', value: 'f/2.0 aperture' },
    { label: 'f/2.8', value: 'f/2.8 aperture' },
    { label: 'f/4.0', value: 'f/4.0 aperture' },
    { label: 'f/5.6', value: 'f/5.6 aperture' },
    { label: 'f/8.0', value: 'f/8.0 aperture' },
    { label: 'f/11', value: 'f/11 aperture' },
    { label: 'f/16', value: 'f/16 aperture' }
  ],
  iso: [
    { label: 'ISO 100', value: 'ISO 100' },
    { label: 'ISO 200', value: 'ISO 200' },
    { label: 'ISO 400', value: 'ISO 400' },
    { label: 'ISO 800', value: 'ISO 800' },
    { label: 'ISO 1600', value: 'ISO 1600' },
    { label: 'ISO 3200', value: 'ISO 3200' },
    { label: 'ISO 6400', value: 'ISO 6400' }
  ],
  lensFx: [
    { label: '얕은 심도', value: 'shallow depth of field' },
    { label: '보케', value: 'bokeh background' },
    { label: '샤프 포커스', value: 'sharp focus' },
    { label: '필름 그레인', value: 'film grain' },
    { label: '렌즈 플레어', value: 'lens flare' },
    { label: '모션블러', value: 'motion blur' }
  ],
  shotSize: [
    { label: '익스트림 클로즈업', value: 'extreme close-up' },
    { label: '클로즈업', value: 'close-up portrait' },
    { label: '미디엄샷', value: 'medium shot' },
    { label: '풀바디', value: 'full body shot' },
    { label: '와이드샷', value: 'wide shot' }
  ],
  colorTone: [
    { label: '따뜻한 톤', value: 'warm tones' },
    { label: '차가운 톤', value: 'cool desaturated tones' },
    { label: '하이콘트라스트', value: 'high contrast' },
    { label: '어스 톤', value: 'muted earthy tones' },
    { label: '비비드', value: 'vibrant saturated colors' },
    { label: '무디/다크', value: 'moody dark tones' },
    { label: '파스텔', value: 'pastel soft palette' }
  ],
  film: [
    { label: 'Kodak Portra 400', value: 'Kodak Portra 400 color tones' },
    { label: 'Kodak Ektar 100', value: 'Kodak Ektar 100 color tones' },
    { label: 'Fuji Pro 400H', value: 'Fujifilm Pro 400H tones' },
    { label: 'CineStill 800T', value: 'CineStill 800T tungsten tones' },
    { label: 'Ilford HP5 (B&W)', value: 'Ilford HP5 black and white' },
    { label: 'Kodak Gold 200', value: 'Kodak Gold 200 tones' },
    { label: 'Fuji Superia 400', value: 'Fujifilm Superia 400 tones' }
  ],
  quality: [
    { label: 'highly detailed', value: 'highly detailed', default: true },
    { label: '8K', value: '8K', default: true },
    { label: 'RAW photo', value: 'RAW photo' },
    { label: 'professional photography', value: 'professional photography' },
    { label: 'masterpiece', value: 'masterpiece' }
  ],
  ratio: [
    { label: '1:1 정방형', value: '--ar 1:1' },
    { label: '2:3 세로', value: '--ar 2:3' },
    { label: '3:2 가로', value: '--ar 3:2' },
    { label: '9:16 스토리', value: '--ar 9:16' },
    { label: '16:9 와이드', value: '--ar 16:9' }
  ],
  negative: [
    { label: 'blurry', value: 'blurry', default: true },
    { label: 'deformed hands', value: 'deformed hands', default: true },
    { label: 'extra fingers', value: 'extra fingers', default: true },
    { label: 'watermark', value: 'watermark' },
    { label: 'text', value: 'text' },
    { label: 'low quality', value: 'low quality' },
    { label: 'bad anatomy', value: 'bad anatomy' },
    { label: 'oversaturated', value: 'oversaturated' },
    { label: 'cropped', value: 'cropped' }
  ]
};
