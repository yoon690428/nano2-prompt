# 나노바나나 실사 이미지 프롬프트 생성기 — 크롬 확장 프로그램 개발 지침서

> **v4.0** — 2026-03-25  
> 변경: 섹션 0(기본 베이스) + 섹션 A(초현실 실사 디테일 6카테고리) 추가, 조리개/ISO 추가, 드롭다운 UI 전면 전환, 섹션별 구분 출력

---

## 1. 프로젝트 개요

### 목적
나노바나나(NanoBanana) AI 이미지 생성 서비스에서 **초현실적(hyperrealistic) 실사 이미지**를 생성할 때 사용할 영어 프롬프트를 한국어 UI로 쉽게 조합하는 크롬 확장 프로그램.

### 핵심 설계 철학
이 도구의 핵심 가치는 단순한 키워드 나열이 아니라, **AI가 만든 이미지를 실제 카메라로 찍은 사진과 구분할 수 없게 만드는 구체적 지시어**를 체계적으로 조합하는 것이다. 이를 위해:
1. **기본 베이스 문구**가 항상 프롬프트 맨 앞에 삽입되어 AI에게 "초현실 실사"의 방향성을 강제한다
2. **초현실 실사 디테일 섹션**(피부, 눈, 머리카락, 소재, 광학, 환경)이 핵심 섹션으로 배치되어, 사람이나 제품의 물리적 존재감을 극대화한다
3. 카메라/조명/구도 설정은 그 다음 순서로, 촬영 환경의 사실감을 더한다

### 핵심 동작 원리
1. 사용자가 각 섹션의 **드롭다운**에서 옵션을 선택하거나, 슬라이더를 조절하거나, 직접 텍스트를 입력
2. 선택된 옵션들이 실시간으로 **영어 프롬프트 텍스트**로 조합
3. 완성된 프롬프트는 **섹션별로 구분**되어 표시 → 각 섹션을 개별 수정 가능
4. 복사 버튼으로 클립보드에 복사 → 나노바나나에 붙여넣기

### 기술 스택
- **순수 HTML + CSS + JavaScript** (프레임워크 없음)
- Chrome Extension Manifest V3
- 팝업(popup) 방식 (크기: 너비 440px, 높이 600px, 내부 스크롤)

---

## 2. 파일 구조

```
nanobanna-prompt-gen/
├── manifest.json
├── popup.html
├── popup.css
├── popup.js
├── data/
│   └── options.js          # 모든 드롭다운 옵션 데이터
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

### manifest.json 핵심 설정
```json
{
  "manifest_version": 3,
  "name": "NanoBanana Prompt Generator",
  "version": "1.0.0",
  "description": "나노바나나 초현실 실사 이미지 프롬프트 생성기",
  "action": {
    "default_popup": "popup.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "permissions": ["clipboardWrite"]
}
```

---

## 3. 전체 섹션 구조 (총 13개 섹션)

모든 섹션은 **아코디언(접기/펼치기)** 방식이다. 섹션 헤더를 클릭하면 내용이 토글된다.

### 섹션 배치 순서 및 프롬프트 조합 순서

```
┌─────────────────────────────────────────────────────────┐
│  섹션 0: 기본 베이스 (자동 삽입)          ← 항상 맨 앞    │
│  섹션 A: 초현실 실사 디테일 (6카테고리)   ← 핵심 섹션     │
├─────────────────────────────────────────────────────────┤
│  섹션 1: 이미지 스타일                                    │
│  섹션 2: 주제 / 피사체                                    │
│  섹션 3: 행동 / 포즈                                      │
│  섹션 4: 의상 / 스타일링                                  │
│  섹션 5: 배경 / 환경                                      │
│  섹션 6: 조명 (자연광 + 스튜디오 3등)                     │
│  섹션 7: 카메라 / 렌즈 / 조리개 / ISO                     │
│  섹션 8: 구도 / 앵글 (360도)                              │
│  섹션 9: 색감 / 분위기                                    │
│  섹션 10: 품질 / 비율                                     │
│  섹션 11: 네거티브 프롬프트                                │
└─────────────────────────────────────────────────────────┘
```

### 인터페이스 규칙
> - 단일 선택 항목 → `<select>` 드롭다운  
> - 복수 선택 항목 → 체크박스가 포함된 커스텀 멀티셀렉트 드롭다운  
> - 슬라이더 항목 (조명, 앵글) → `<input type="range">`  
> - 직접 입력 → `<textarea>`  
> - 모든 드롭다운의 첫 번째 옵션은 "선택 안 함" (value="")  
> - 선택 즉시 프롬프트에 실시간 반영  

### 초기 열림 상태
섹션 0, A, 1, 2 만 열린 상태로 시작. 나머지는 닫힌 상태.

---

## 섹션 0: 기본 베이스 (자동 삽입) ★★★

### 목적
모든 프롬프트의 맨 앞에 자동으로 삽입되는 **핵심 지시어**. AI에게 "이것은 반드시 실제 카메라로 촬영한 사진과 구분할 수 없는 초현실적 이미지여야 한다"는 방향성을 강제한다.

### UI 구성

| 항목 | 형식 | 설명 |
|------|------|------|
| 기본 문구 | `<textarea>` (편집 가능) | 사용자가 직접 수정할 수 있는 베이스 문구 |
| 프리셋 선택 | 드롭다운 (단일) | 선택하면 textarea에 해당 문구가 자동 채워짐 |

### 기본값 (초기 로드 시)
```
ultra-realistic, hyperrealistic photograph, indistinguishable from real DSLR photography, not AI generated, not illustration, not 3D render
```

### 프리셋 옵션

| 프리셋 이름 | value |
|------------|-------|
| 표준 실사 | `ultra-realistic, hyperrealistic photograph, indistinguishable from real DSLR photography, not AI generated, not illustration, not 3D render` |
| 포토저널리즘 | `ultra-realistic, hyperrealistic photograph, shot on professional DSLR, real human skin texture, photojournalistic quality, indistinguishable from real photo` |
| 제품 실사 | `ultra-realistic commercial product photography, studio-quality, catalog-grade realism, hyperdetailed product shot, indistinguishable from real product photo` |
| 패션 실사 | `ultra-realistic fashion editorial, magazine-quality photograph, professional model agency photo, real skin with natural retouching, indistinguishable from real photo` |

### 프롬프트 출력 태그
`[베이스]`

---

## 섹션 A: 초현실 실사 디테일 ★★★ (핵심 섹션)

### 목적
AI 이미지가 "AI스럽다"고 느껴지는 원인을 직접 공략하는 섹션. 6개 카테고리로 구성되며, 각각의 물리적 디테일을 프롬프트에 명시함으로써 초현실적 실사 느낌을 극대화한다.

### 왜 이 섹션이 핵심인가
카메라 설정(ISO, 조리개 등)이나 조명을 아무리 정교하게 지정해도, **피부가 플라스틱처럼 매끈**하거나 **머리카락이 한 덩어리**이거나 **눈동자에 생기가 없으면** AI 이미지임이 즉시 드러난다. 이 섹션은 그런 **물리적 존재감의 디테일**을 하나하나 지정하는 역할을 한다.

---

### A-1. 피부 질감 (Skin Texture)

**형식:** 멀티셀렉트 드롭다운  
**프롬프트 출력 태그:** `[피부]`  
**UI 힌트 텍스트:** "AI 이미지가 가장 가짜처럼 보이는 원인 1위. 완벽한 피부 = 가짜 느낌"

| 한국어 라벨 | 영어 value |
|------------|-----------|
| 모공 + 자연스러운 피부결 | `visible skin pores and natural skin texture` |
| 미세한 결점 (점, 주근깨) | `subtle skin imperfections, tiny moles, faint freckles` |
| 솜털 (빛에 반사) | `fine peach fuzz vellus hair on face catching light` |
| 피부 투과광 (SSS) | `subsurface scattering on skin, light passing through ears and fingertips` |
| 자연스러운 홍조/붉은기 | `natural skin redness on nose tip, cheeks, and knuckles` |
| 극접사 피부 디테일 | `visible skin pore detail in close-up, real human skin micro-texture` |
| 자연스러운 유분기/광 | `natural skin oil and slight sheen on T-zone` |
| 나이에 맞는 주름 | `age-appropriate wrinkles, laugh lines, natural aging signs` |

**각 옵션의 역할 설명 (개발 시 툴팁으로 활용):**
- **모공+피부결**: 가장 기본이자 가장 효과적. 이것만 넣어도 실사 느낌이 크게 향상
- **미세한 결점**: 실제 사람은 완벽하지 않다는 것을 AI에게 알려줌
- **솜털**: 클로즈업에서 특히 효과적. 볼/이마/윗입술 위의 미세한 솜털이 빛에 반사하는 모습
- **피부 투과광(SSS)**: Subsurface Scattering. 빛이 피부 표면을 투과해 내부에서 산란하는 현상. 귀끝이 빛에 비쳐 붉게 보이거나 손가락이 살짝 투명하게 보이는 효과. 실사 느낌의 핵심 요소
- **홍조/붉은기**: 코끝, 볼, 손가락 관절에 자연스럽게 분포하는 붉은기
- **극접사 디테일**: 클로즈업 샷에서 피부의 미세 텍스처를 극대화
- **유분기**: T존(이마-코-턱)의 자연스러운 광택
- **나이 주름**: 연령대에 맞는 자연스러운 노화 표현

---

### A-2. 눈 디테일 (Eye Detail)

**형식:** 멀티셀렉트 드롭다운  
**프롬프트 출력 태그:** `[눈]`  
**UI 힌트 텍스트:** "눈동자가 부자연스러우면 즉시 AI 느낌. 홍채 패턴과 반사광이 핵심"

| 한국어 라벨 | 영어 value |
|------------|-----------|
| 홍채 방사형 섬유 패턴 | `detailed iris with radial fiber pattern and color depth` |
| 캐치라이트 (조명 반사) | `natural catchlight reflections in both eyes` |
| 촉촉한 눈 표면 / 눈물막 | `moist glossy eye surface with subtle tear film` |
| 흰자위 미세 혈관 | `subtle blood vessels in sclera` |
| 자연스러운 속눈썹 (길이 불규칙) | `natural eyelash variation, different lengths and slight clumping` |
| 좌우 눈 미세한 비대칭 | `slight asymmetry between left and right eyes` |

---

### A-3. 머리카락 (Hair Realism)

**형식:** 멀티셀렉트 드롭다운  
**프롬프트 출력 태그:** `[머리카락]`  
**UI 힌트 텍스트:** "덩어리 같은 머리카락 = AI 1순위 표지. 가닥 분리와 잔머리가 핵심"

| 한국어 라벨 | 영어 value |
|------------|-----------|
| 개별 머리카락 올 분리 | `individual hair strands visible with natural separation` |
| 잔머리 / 삐져나온 머리카락 | `flyaway baby hairs and natural wispy strands` |
| 빛에 의한 하이라이트/로우라이트 | `natural hair highlights and lowlights from light interaction` |
| 역광에 투과하는 머리카락 | `hair strands catching rim light with translucent glow` |
| 가르마 부분 두피 보임 | `natural scalp visible at hair parting` |
| 약간의 부스스함/곱슬기 | `slight hair frizz and natural imperfect texture` |

---

### A-4. 재질 / 소재 (Material & Fabric Texture)

**형식:** 멀티셀렉트 드롭다운  
**프롬프트 출력 태그:** `[소재]`  
**UI 힌트 텍스트:** "옷, 금속, 유리 등 물체 표면의 현실적 질감. 제품 사진에 특히 중요"

| 한국어 라벨 | 영어 value |
|------------|-----------|
| 옷감 직조 텍스처 + 주름 | `visible fabric weave texture and natural cloth wrinkles` |
| 사용감 (닳은 부분, 접힌 자국) | `natural wear marks, subtle creases from real use` |
| 금속 표면 (미세 스크래치+반사) | `realistic metal surface with micro-scratches and reflections` |
| 유리 (반사+지문 얼룩) | `glass surface with realistic reflections and fingerprint smudges` |
| 가죽 결 + 에이징 | `leather grain texture with natural patina and aging` |
| 나무결 + 옹이 + 자연 패턴 | `realistic wood grain, knots, and natural variations` |
| 매트 플라스틱 미세 질감 | `matte plastic with visible micro-texture under close inspection` |

---

### A-5. 광학적 사실감 (Optical & Photographic Realism)

**형식:** 멀티셀렉트 드롭다운  
**프롬프트 출력 태그:** `[광학]`  
**UI 힌트 텍스트:** "실제 카메라의 '불완전한' 광학 특성. 이런 결함들이 있어야 사진처럼 보임"

| 한국어 라벨 | 영어 value |
|------------|-----------|
| 색수차 (고대비 경계 프린지) | `subtle chromatic aberration on high-contrast edges` |
| 자연 비네팅 (가장자리 어두움) | `natural lens vignetting, slightly darker edges` |
| 센서 노이즈/그레인 | `fine sensor noise grain consistent with high ISO` |
| 미세 모션블러 (손끝 등) | `micro motion blur on fast-moving extremities like fingertips` |
| 광각 렌즈 왜곡 | `natural lens distortion at wide focal lengths` |
| 자연스러운 심도 전환 (완만한 보케) | `slight depth of field transition, not perfectly sharp cut-off` |

**각 옵션의 역할:**
- **색수차**: 렌즈를 통과한 빛의 파장별 굴절 차이. 고대비 경계에서 보라/초록 프린지가 미세하게 보이는 현상. AI 이미지에는 이게 없어서 "너무 깨끗"하게 느껴짐
- **비네팅**: 사진 가장자리가 중앙보다 살짝 어두운 현상. 렌즈의 물리적 특성
- **센서 노이즈**: 높은 ISO에서 발생하는 미세한 노이즈 입자
- **미세 모션블러**: 셔터가 열린 동안 미세하게 움직인 부분이 살짝 흐려지는 현상
- **렌즈 왜곡**: 광각 렌즈에서 직선이 살짝 휘어지는 배럴 디스토션
- **심도 전환**: AI는 초점 안/밖을 칼같이 자르는 경향. 실제 렌즈는 서서히 흐려짐

---

### A-6. 환경 상호작용 (Environmental Interaction)

**형식:** 멀티셀렉트 드롭다운  
**프롬프트 출력 태그:** `[환경상호]`  
**UI 힌트 텍스트:** "피사체가 공간에 실제로 '존재한다'는 물리적 증거들"

| 한국어 라벨 | 영어 value |
|------------|-----------|
| 바닥 그림자 (조명 방향 일치) | `natural shadow cast on ground matching lighting direction` |
| 환경색 반사 (피부 위 색번짐) | `ambient color spill from environment reflecting on skin` |
| 접촉 그림자 (앉은 자리 등) | `contact shadows where body meets surfaces` |
| 안경/광택면에 주변 반사 | `environmental reflections visible in glasses or glossy surfaces` |
| 바람 효과 (머리+옷 동시 일관) | `wind affecting hair and clothing simultaneously and consistently` |
| 빛줄기 속 먼지/공기 입자 | `natural dust particles or atmosphere haze in light beams` |
| 거리감 대기 (먼 곳 약간 뿌옇게) | `realistic depth atmosphere, distant objects slightly hazier` |

---

### A-7. 빠른 프리셋 (섹션 A 전체에 적용)

UI 하단에 3개의 프리셋 카드를 배치. 클릭하면 A-1~A-6의 체크박스가 한 번에 설정됨.

#### 프리셋 1: 인물 포트레이트 실사 극대화

| 카테고리 | 자동 선택 항목 |
|----------|---------------|
| 피부 | 모공+피부결, 솜털, 피부 투과광(SSS), 홍조/붉은기 |
| 눈 | 홍채 패턴, 캐치라이트, 촉촉한 눈 표면 |
| 머리카락 | 개별 올 분리, 잔머리, 빛 하이라이트/로우라이트 |
| 소재 | 옷감 직조 텍스처+주름 |
| 광학 | 색수차 |
| 환경 | 환경색 반사, 접촉 그림자 |

#### 프리셋 2: 제품 사진 실사 극대화

| 카테고리 | 자동 선택 항목 |
|----------|---------------|
| 소재 | 금속 표면, 유리, 매트 플라스틱, 사용감 |
| 광학 | 자연 비네팅, 자연스러운 심도 전환 |
| 환경 | 바닥 그림자, 접촉 그림자 |

#### 프리셋 3: 시네마틱 인물

| 카테고리 | 자동 선택 항목 |
|----------|---------------|
| 피부 | 모공+피부결, 피부 투과광(SSS), 유분기/광 |
| 눈 | 홍채 패턴, 캐치라이트 |
| 머리카락 | 개별 올 분리, 역광 투과 |
| 광학 | 센서 노이즈, 광각 렌즈 왜곡 |
| 환경 | 빛줄기 먼지, 거리감 대기, 바람 효과 |

---

## 섹션 1~11: 촬영 설정 (기존)

### 섹션 1: 이미지 스타일

| 항목 | 형식 | 옵션 |
|------|------|------|
| 스타일 | 드롭다운 (단일) | 실사 → `photo, photorealistic` / 시네마틱 → `cinematic film still` / 패션 → `fashion editorial photography` / 제품 → `product photography` |

**프롬프트 출력 태그:** `[스타일]`

---

### 섹션 2: 주제 / 피사체

| 항목 | 형식 | 옵션 |
|------|------|------|
| 피사체 유형 | 드롭다운 (단일) | 인물 → `person` / 풍경 → `landscape scenery` / 제품 → `product` / 동물 → `animal` / 음식 → `food` |

**"인물" 선택 시 조건부 항목:**

| 항목 | 형식 | 옵션 |
|------|------|------|
| 성별 | 드롭다운 (단일) | 남성 → `a man` / 여성 → `a woman` / 어린이 → `a child` |
| 인종 | 드롭다운 (단일) | 한국인 → `Korean` / 동양인 → `East Asian` / 서양인 → `Caucasian` / 미지정 → (빈값) |
| 연령대 | 드롭다운 (단일) | 어린아이 → `5-year-old child` / 10대 → `teenage` / 20대 → `20-year-old` / 30대 → `30-year-old` / 40대 → `40-year-old` / 50대 → `50-year-old` / 노년 → `elderly` |
| 표정 | 멀티셀렉트 | 미소 → `soft smile` / 진지 → `serious expression` / 웃음 → `laughing` / 사색 → `contemplative look` / 자신감 → `confident expression` |

**인물 조합 규칙:** `{연령대} {인종} {성별}, {표정}`

| 항목 | 형식 |
|------|------|
| 피사체 직접 입력 | textarea |

**프롬프트 출력 태그:** `[피사체]`

---

### 섹션 3: 행동 / 포즈

| 항목 | 형식 | 옵션 |
|------|------|------|
| 포즈 | 멀티셀렉트 | 서 있는 → `standing` / 앉아 있는 → `sitting` / 걷는 → `walking` / 카메라 응시 → `looking at camera` / 시선 회피 → `looking away` / 컵 들기 → `holding a cup` / 벽에 기댄 → `leaning against a wall` / 달리는 → `running` |
| 직접 입력 | textarea | |

**프롬프트 출력 태그:** `[포즈]`

---

### 섹션 4: 의상 / 스타일링

| 항목 | 형식 | 옵션 |
|------|------|------|
| 의상 | 멀티셀렉트 | 캐주얼 → `casual outfit` / 포멀 수트 → `formal suit` / 스트리트 → `streetwear` / 한복 → `traditional hanbok` / 비즈캐주얼 → `business casual` / 운동복 → `athletic wear` / 원피스 → `summer dress` / 가죽재킷 → `leather jacket` |
| 직접 입력 | textarea | |

**조합 규칙:** `wearing` 접두사  
**프롬프트 출력 태그:** `[의상]`

---

### 섹션 5: 배경 / 환경

| 항목 | 형식 |
|------|------|
| 장소 유형 | 드롭다운 (단일): 실내 / 실외 / 스튜디오 |

**실내:** 카페 → `in a cozy cafe` / 도서관 → `in a library` / 거실 → `in a modern living room` / 주방 → `in a kitchen` / 호텔 로비 → `in a hotel lobby` / 미술관 → `in a museum gallery` / 서점 → `in a bookstore` / 한옥 → `in a traditional Korean hanok` / 레스토랑 → `in a restaurant` / 사무실 → `in an office` / 쇼핑몰 → `in a shopping mall` / 체육관 → `in a gym`

**실외:** 도시 거리 → `on a city street` / 해변 → `at the beach` / 숲 → `in a forest` / 꽃밭 → `in a flower field` / 옥상 → `on a rooftop` / 공원 → `in a park` / 다리 위 → `on a bridge` / 한옥마을 → `in a traditional Korean village` / 지하철역 → `in a subway station` / 등산로 → `on a mountain trail` / 호수 → `at a lake` / 비 오는 골목 → `in a rainy alley`

**스튜디오:** 화이트 → `in a white seamless studio` / 블랙 → `in a black studio` / 그레이 → `in a gray studio` / 호라이존(화이트) → `in a white horizon studio with infinite curved background` / 호라이존(블랙) → `in a black horizon studio with infinite curved background` / 컬러 젤 → `in a colored gel studio`

| 항목 | 형식 |
|------|------|
| 직접 입력 | textarea |

**프롬프트 출력 태그:** `[배경]`

---

### 섹션 6: 조명 ★

#### 6-1. 자연광 프리셋
멀티셀렉트: 골든아워 → `golden hour sunlight` / 자연광 → `soft natural light` / 역광 → `backlit` / 네온 → `neon-lit night` / 흐린 날 → `overcast diffused light` / 블루아워 → `blue hour twilight` / 한낮 → `harsh midday sun`

**프롬프트 출력 태그:** `[조명]`

#### 6-2. 스튜디오 조명 3등

**SVG 다이어그램 2개:**
- 평면도 (320×320): 피사체 중앙, 동심원 3개 (60/100/140), 조명 3점
  - K파랑 `#378ADD`, F초록 `#1D9E75`, R주황 `#D85A30`
  - x=160+r×cos(각도-90°), y=160+r×sin(각도-90°), r=30+(거리-50)/(350)×110
- 측면도 (320×180): 바닥선 y=140, 높이 가이드, 3점 상하 이동
  - y=140-(높이-50)/(250)×120

**각 조명 카드 컨트롤:**

| 항목 | 범위 | 기본값 (1/2/3) |
|------|------|---------------|
| ON/OFF | 토글 | ON / OFF / OFF |
| 수평각 | 0~360° step5 | 45 / 315 / 180 |
| 거리 | 50~400cm step10 | 200 / 250 / 150 |
| 높이 | 50~300cm step10 | 200 / 160 / 220 |
| 색온도 | 2700~7500K step100 | 5500 / 5500 / 6500 |
| 밝기 | 10~100% step5 | 80 / 40 / 60 |
| 수식어 | 드롭다운(단일) | 아래 참조 |

**수식어:** 조명1(소프트박스/뷰티디쉬/우산/베어/그리드), 조명2(소프트박스/리플렉터/우산), 조명3(스트립박스/스누트/그리드/베어)

**색온도→텍스트:** ~3200=warm tungsten, ~4000=warm, ~5200=neutral white, ~6000=daylight, 6001~=cool daylight

**방향→텍스트:** 345~15=front, 15~75=front-right, 75~105=right side, 105~165=rear-right, 165~195=behind, 195~255=rear-left, 255~285=left side, 285~345=front-left

**출력:** `{role} placed {방향} ({각도}°), {거리}cm away, {높이}cm high, {색온도텍스트} {K}K at {밝기}% power, {수식어}`

**프롬프트 출력 태그:** `[조명1]`, `[조명2]`, `[조명3]`

---

### 섹션 7: 카메라 / 렌즈 / 조리개 / ISO

| 항목 | 형식 | 옵션 |
|------|------|------|
| 카메라 | 드롭다운 | Canon EOS R5 → `shot on Canon EOS R5` / Sony A7IV → `shot on Sony A7IV` / Nikon Z9 → `shot on Nikon Z9` / Fujifilm X-T5 → `shot on Fujifilm X-T5` / Hasselblad X2D → `shot on Hasselblad X2D` / Leica M11 → `shot on Leica M11` |
| 렌즈 | 드롭다운 | 24mm → `24mm wide-angle lens` / 35mm → `35mm lens` / 50mm → `50mm f/1.2 lens` / 85mm → `85mm f/1.4 lens` / 135mm → `135mm telephoto lens` / 매크로 → `macro lens` |
| 조리개 | 드롭다운 | f/1.2 ~ f/16 → `f/{값} aperture` |
| ISO | 드롭다운 | ISO 100 ~ ISO 6400 → `ISO {값}` |
| 렌즈 효과 | 멀티셀렉트 | 얕은 심도 → `shallow depth of field` / 보케 → `bokeh background` / 샤프 → `sharp focus` / 필름 그레인 → `film grain` / 렌즈 플레어 → `lens flare` / 모션블러 → `motion blur` |

**프롬프트 출력 태그:** `[카메라]`

---

### 섹션 8: 구도 / 앵글 (360도) ★

| 항목 | 형식 | 옵션 |
|------|------|------|
| 샷 사이즈 | 드롭다운 | 익스트림CU → `extreme close-up` / 클로즈업 → `close-up portrait` / 미디엄 → `medium shot` / 풀바디 → `full body shot` / 와이드 → `wide shot` |

**수평 앵글:** SVG 원형 다이어그램(240×240) + 슬라이더 0~360° step5
- x=120+95×cos(각도-90°), y=120+95×sin(각도-90°)
- 텍스트 변환: front view / three-quarter / profile / rear 등

**수직 앵글:** SVG 반원 다이어그램(240×140) + 슬라이더 -90~+90° step5
- x=120+95×cos(각도+90°), y=120-95×sin(각도+90°)
- 텍스트 변환: extreme high angle ~ eye-level ~ extreme low angle

**출력:** `{수평텍스트}, {수직텍스트} (H:{수평}° V:{수직}°)`

**프롬프트 출력 태그:** `[구도]`

---

### 섹션 9: 색감 / 분위기

| 항목 | 형식 | 옵션 |
|------|------|------|
| 색감 | 멀티셀렉트 | 따뜻한 톤 → `warm tones` / 차가운 → `cool desaturated tones` / 하이콘 → `high contrast` / 어스 → `muted earthy tones` / 비비드 → `vibrant saturated colors` / 무디 → `moody dark tones` / 파스텔 → `pastel soft palette` |
| 필름 | 드롭다운 | Portra 400 → `Kodak Portra 400 color tones` / Ektar 100 → `Kodak Ektar 100 color tones` / Pro 400H → `Fujifilm Pro 400H tones` / CineStill 800T → `CineStill 800T tungsten tones` / HP5 → `Ilford HP5 black and white` / Gold 200 → `Kodak Gold 200 tones` / Superia 400 → `Fujifilm Superia 400 tones` |

**프롬프트 출력 태그:** `[색감]`

---

### 섹션 10: 품질 / 비율

| 항목 | 형식 | 옵션 |
|------|------|------|
| 품질 | 멀티셀렉트 | highly detailed (기본ON) / 8K (기본ON) / ultra-realistic / RAW photo / professional photography / masterpiece |
| 비율 | 드롭다운 | 1:1 → `--ar 1:1` / 2:3 → `--ar 2:3` / 3:2 → `--ar 3:2` / 9:16 → `--ar 9:16` / 16:9 → `--ar 16:9` |

**프롬프트 출력 태그:** `[품질]`

---

### 섹션 11: 네거티브 프롬프트

| 항목 | 형식 | 옵션 |
|------|------|------|
| 네거티브 | 멀티셀렉트 | blurry (기본ON) / deformed hands (기본ON) / extra fingers (기본ON) / watermark / text / low quality / bad anatomy / oversaturated / cropped |
| 직접 입력 | textarea | |

**(별도 출력 — Negative prompt)**

---

## 4. 프롬프트 출력 형식 ★★★

### 4-1. 프롬프트 조합 순서 (최종 20단계)

```
 순서  태그         출처
─────────────────────────────────────────
  1   [베이스]     섹션 0
  2   [피부]       섹션 A-1
  3   [눈]         섹션 A-2
  4   [머리카락]    섹션 A-3
  5   [소재]       섹션 A-4
  6   [광학]       섹션 A-5
  7   [환경상호]    섹션 A-6
  8   [스타일]     섹션 1
  9   [피사체]     섹션 2
 10   [포즈]       섹션 3
 11   [의상]       섹션 4
 12   [배경]       섹션 5
 13   [조명]       섹션 6-1
 14   [조명1]      섹션 6-2
 15   [조명2]      섹션 6-2
 16   [조명3]      섹션 6-2
 17   [카메라]     섹션 7
 18   [구도]       섹션 8
 19   [색감]       섹션 9
 20   [품질]       섹션 10 (--ar은 맨 끝 공백 연결)
```

### 4-2. 출력 영역 — 구분 보기 / 전체 보기

**구분 보기 (기본):** 각 태그별 행으로 분리, 편집 가능  
**전체 보기:** 하나의 textarea, `, `로 연결

### 4-3. 버튼
복사 / 전체 복사 / 초기화 / 구분↔전체 토글

---

## 5. 멀티셀렉트 드롭다운 컴포넌트

닫힌 상태=태그 표시, 클릭=체크박스 패널 열림, 외부 클릭=닫힘, 태그 X=개별 해제.

---

## 6. CSS 디자인 가이드

라이트/다크 모드 CSS 변수, 카테고리 배지 색상(SKIN=핑크, EYE=파랑, HAIR=앰버, MATERIAL=틸, OPTICAL=퍼플, ENVIRON=코랄), 폰트, 컴포넌트 스타일은 v3 문서와 동일.

---

## 7. 기본값

| 섹션 | 기본값 |
|------|--------|
| 섹션 0 | 표준 실사 베이스 문구 |
| 섹션 A | 전부 미선택 (프리셋으로 한 번에 적용 권장) |
| 섹션 1 | 실사 |
| 섹션 2~5 | 미선택 |
| 섹션 6 조명1 | ON, 45°, 200cm, 200cm, 5500K, 80% |
| 섹션 6 조명2,3 | OFF |
| 섹션 7 전체 | 미선택 |
| 섹션 8 앵글 | H:0° V:0° |
| 섹션 10 품질 | highly detailed, 8K 기본 ON |
| 섹션 11 네거티브 | blurry, deformed hands, extra fingers 기본 ON |

---

## 8. 개발 순서

1. manifest.json + popup.html 골격
2. popup.css 디자인 시스템
3. 커스텀 멀티셀렉트 컴포넌트
4. **섹션 0 기본 베이스** (textarea + 프리셋)
5. **섹션 A 초현실 실사 디테일** (6개 멀티셀렉트 + 3개 프리셋 카드)
6. 섹션 1~5
7. 섹션 6 조명 (SVG 2개 + 슬라이더 3세트)
8. 섹션 7 카메라 (조리개/ISO 포함)
9. 섹션 8 구도 (SVG 원+반원)
10. 섹션 9~11
11. 출력 영역 (구분/전체 + 편집)
12. 복사/초기화/프리셋
13. 테스트
14. 아이콘 + 패키징

---

## 부록: 전체 옵션 데이터 (data/options.js)

```javascript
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
    { label: '나무결 + 옹이', value: 'realistic wood grain, knots, and natural variations' },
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
  style: [
    { label: '실사', value: 'photo, photorealistic' },
    { label: '시네마틱', value: 'cinematic film still' },
    { label: '패션', value: 'fashion editorial photography' },
    { label: '제품', value: 'product photography' }
  ],
  subject: [
    { label: '인물', value: 'person', conditional: 'personDetail' },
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
    { label: '서 있는', value: 'standing' },
    { label: '앉아 있는', value: 'sitting' },
    { label: '걷는', value: 'walking' },
    { label: '카메라 응시', value: 'looking at camera' },
    { label: '시선 회피', value: 'looking away' },
    { label: '컵 들기', value: 'holding a cup' },
    { label: '벽에 기댄', value: 'leaning against a wall' },
    { label: '달리는', value: 'running' }
  ],
  outfit: [
    { label: '캐주얼', value: 'casual outfit' },
    { label: '포멀 수트', value: 'formal suit' },
    { label: '스트리트', value: 'streetwear' },
    { label: '한복', value: 'traditional hanbok' },
    { label: '비즈캐주얼', value: 'business casual' },
    { label: '운동복', value: 'athletic wear' },
    { label: '원피스', value: 'summer dress' },
    { label: '가죽재킷', value: 'leather jacket' }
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
  lightMod1: [
    { label: '소프트박스', value: 'with softbox' },
    { label: '뷰티디쉬', value: 'with beauty dish' },
    { label: '우산', value: 'with umbrella' },
    { label: '베어플래시', value: 'bare flash' },
    { label: '그리드', value: 'with grid' }
  ],
  lightMod2: [
    { label: '소프트박스', value: 'with softbox' },
    { label: '리플렉터', value: 'with reflector' },
    { label: '우산', value: 'with umbrella' }
  ],
  lightMod3: [
    { label: '스트립박스', value: 'with strip softbox' },
    { label: '스누트', value: 'with snoot' },
    { label: '그리드', value: 'with grid' },
    { label: '베어플래시', value: 'bare flash' }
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
    { label: 'ultra-realistic', value: 'ultra-realistic' },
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
```

---

_이 문서 버전: v4.0 | 최종 수정: 2026-03-25_
