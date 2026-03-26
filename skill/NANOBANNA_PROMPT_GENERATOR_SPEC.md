# 나노바나나 실사 이미지 프롬프트 생성기 — 크롬 확장 프로그램 개발 지침서

## 1. 프로젝트 개요

### 목적
나노바나나(NanoBanana) AI 이미지 생성 서비스에서 **실사(Photorealistic) 이미지**를 생성할 때 사용할 영어 프롬프트를 한국어 UI로 쉽게 조합하는 크롬 확장 프로그램.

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
  "description": "나노바나나 실사 이미지 프롬프트 생성기",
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

## 3. UI 구성 — 전체 11개 섹션

모든 섹션은 **아코디언(접기/펼치기)** 방식이다. 섹션 헤더를 클릭하면 내용이 토글된다.

> **중요: 인터페이스 변경사항**  
> 기존 칩(chip) 버튼 방식을 **드롭다운(select) 방식**으로 전면 교체한다.  
> - 단일 선택 항목 → `<select>` 드롭다운  
> - 복수 선택 항목 → 체크박스가 포함된 커스텀 멀티셀렉트 드롭다운  
> - 슬라이더 항목 (조명, 앵글) → `<input type="range">`는 그대로 유지  
> - 직접 입력 → `<textarea>` 그대로 유지  

### 각 드롭다운의 기본 동작
- 첫 번째 옵션은 항상 "선택 안 함" (value="")
- 선택 즉시 프롬프트에 실시간 반영
- 멀티셀렉트는 선택된 항목들을 드롭다운 박스에 태그 형태로 표시

---

### 섹션 1: 이미지 스타일

| 항목 | 형식 | 옵션 (한국어 라벨 → 영어 value) |
|------|------|------|
| 스타일 | 드롭다운 (단일) | 실사 → `photo, photorealistic` / 시네마틱 → `cinematic film still` / 패션 → `fashion editorial photography` / 제품 → `product photography` |

---

### 섹션 2: 주제 / 피사체

| 항목 | 형식 | 옵션 |
|------|------|------|
| 피사체 유형 | 드롭다운 (단일) | 인물 → `person` / 풍경 → `landscape scenery` / 제품 → `product` / 동물 → `animal` / 음식 → `food` |

**"인물" 선택 시 추가로 표시되는 조건부 항목들:**

| 항목 | 형식 | 옵션 |
|------|------|------|
| 성별 | 드롭다운 (단일) | 남성 → `a man` / 여성 → `a woman` / 어린이 → `a child` |
| 인종 | 드롭다운 (단일) | 한국인 → `Korean` / 동양인 → `East Asian` / 서양인 → `Caucasian` / 미지정 → (빈값) |
| 연령대 | 드롭다운 (단일) | 어린아이 → `5-year-old child` / 10대 → `teenage` / 20대 → `20-year-old` / 30대 → `30-year-old` / 40대 → `40-year-old` / 50대 → `50-year-old` / 노년 → `elderly` |
| 표정 | 멀티셀렉트 드롭다운 | 미소 → `soft smile` / 진지 → `serious expression` / 웃음 → `laughing` / 사색 → `contemplative look` / 자신감 → `confident expression` |

**인물 조합 규칙:**  
`{연령대} {인종} {성별}, {표정}`  
예: `30-year-old Korean a woman, soft smile`

| 항목 | 형식 |
|------|------|
| 피사체 직접 입력 | textarea (placeholder: "예: a young woman with long black hair, freckles...") |

---

### 섹션 3: 행동 / 포즈

| 항목 | 형식 | 옵션 |
|------|------|------|
| 포즈 | 멀티셀렉트 드롭다운 | 서 있는 → `standing` / 앉아 있는 → `sitting` / 걷는 → `walking` / 카메라 응시 → `looking at camera` / 시선 회피 → `looking away` / 컵 들기 → `holding a cup` / 벽에 기댄 → `leaning against a wall` / 달리는 → `running` |
| 직접 입력 | textarea | placeholder: "예: reading a book on the bench..." |

---

### 섹션 4: 의상 / 스타일링

| 항목 | 형식 | 옵션 |
|------|------|------|
| 의상 | 멀티셀렉트 드롭다운 | 캐주얼 → `casual outfit` / 포멀 수트 → `formal suit` / 스트리트 → `streetwear` / 한복 → `traditional hanbok` / 비즈캐주얼 → `business casual` / 운동복 → `athletic wear` / 원피스 → `summer dress` / 가죽재킷 → `leather jacket` |
| 직접 입력 | textarea | placeholder: "예: oversized cream knit sweater, blue jeans..." |

**조합 규칙:** 선택값 앞에 `wearing` 붙임  
예: `wearing casual outfit, leather jacket`

---

### 섹션 5: 배경 / 환경

| 항목 | 형식 | 옵션 |
|------|------|------|
| 장소 유형 | 드롭다운 (단일) | 실내 / 실외 / 스튜디오 |

**장소 유형에 따라 세부 배경 드롭다운이 변경된다 (조건부):**

#### 실내 선택 시:
| 항목 | 형식 | 옵션 |
|------|------|------|
| 실내 배경 | 드롭다운 (단일) | 카페 → `in a cozy cafe` / 도서관 → `in a library` / 거실 → `in a modern living room` / 주방 → `in a kitchen` / 호텔 로비 → `in a hotel lobby` / 미술관 → `in a museum gallery` / 서점 → `in a bookstore` / 한옥 → `in a traditional Korean hanok` / 레스토랑 → `in a restaurant` / 사무실 → `in an office` / 쇼핑몰 → `in a shopping mall` / 체육관 → `in a gym` |

#### 실외 선택 시:
| 항목 | 형식 | 옵션 |
|------|------|------|
| 실외 배경 | 드롭다운 (단일) | 도시 거리 → `on a city street` / 해변 → `at the beach` / 숲 → `in a forest` / 꽃밭 → `in a flower field` / 옥상 → `on a rooftop` / 공원 → `in a park` / 다리 위 → `on a bridge` / 한옥마을 → `in a traditional Korean village` / 지하철역 → `in a subway station` / 등산로 → `on a mountain trail` / 호수 → `at a lake` / 비 오는 골목 → `in a rainy alley` |

#### 스튜디오 선택 시:
| 항목 | 형식 | 옵션 |
|------|------|------|
| 스튜디오 유형 | 드롭다운 (단일) | 화이트 → `in a white seamless studio` / 블랙 → `in a black studio` / 그레이 → `in a gray studio` / 호라이존(화이트) → `in a white horizon studio with infinite curved background` / 호라이존(블랙) → `in a black horizon studio with infinite curved background` / 컬러 젤 → `in a colored gel studio` |

| 항목 | 형식 |
|------|------|
| 직접 입력 | textarea (placeholder: "예: neon-lit Tokyo alley at night...") |

---

### 섹션 6: 조명 ★ (가장 복잡한 섹션)

이 섹션은 두 부분으로 구성된다: **자연광 프리셋** + **스튜디오 조명 3등 설정**

#### 6-1. 자연광 프리셋

| 항목 | 형식 | 옵션 |
|------|------|------|
| 자연광 | 멀티셀렉트 드롭다운 | 골든아워 → `golden hour sunlight` / 자연광 → `soft natural light` / 역광 → `backlit` / 네온/야경 → `neon-lit night` / 흐린 날 → `overcast diffused light` / 블루아워 → `blue hour twilight` / 한낮 직광 → `harsh midday sun` |

#### 6-2. 스튜디오 조명 설정 (3등)

스튜디오 조명 영역 상단에 **2개의 SVG 다이어그램**을 배치한다:

##### 평면도 (Top View) — 320×320 SVG
- 피사체가 정중앙(160, 160)에 위치
- 동심원 3개 (반경 60, 100, 140) — 거리 가이드 (약 1m, 2m, 3m)
- 십자 가이드라인 (0°/90°/180°/270° 방위 표시)
- 3개 조명 점이 원 위에 표시:
  - **K (키라이트)**: 파란색 `#378ADD`
  - **F (필라이트)**: 초록색 `#1D9E75`
  - **R (림라이트)**: 주황색 `#D85A30`
- 각 점의 위치 = `수평각(0~360°)` + `거리(50~400cm)`
  - x = 160 + r × cos(각도 - 90°)  
  - y = 160 + r × sin(각도 - 90°)
  - r = 30 + (거리 - 50) / (400 - 50) × (140 - 30)
- 피사체에서 각 점으로 연결선 표시 (반투명)

##### 측면도 (Side View) — 320×180 SVG
- 바닥선 (y=140)
- 높이 가이드라인 (1m, 2m, 3m)
- 피사체 실루엣 (중앙, 바닥~100 높이의 직사각형)
- 3개 조명 점이 높이에 따라 상하 이동
  - y = 140 - (높이 - 50) / (300 - 50) × 120
- K는 좌측(x=80), F는 우측(x=220), R은 중앙(x=160)

##### 각 조명 카드 (3개 — 동일 구조)

**조명 1 — 키 라이트 (Key Light)**
- ON/OFF 토글 버튼 (기본: ON)
- 색상: 파란색 계열 (`#185FA5`)

**조명 2 — 보조 라이트 (Fill Light)**
- ON/OFF 토글 버튼 (기본: OFF)
- 색상: 초록색 계열 (`#0F6E56`)

**조명 3 — 림 라이트 (Rim/Hair Light)**
- ON/OFF 토글 버튼 (기본: OFF)
- 색상: 주황색 계열 (`#993C1D`)

각 조명 카드의 컨트롤:

| 항목 | 형식 | 범위 | 기본값 | 표시 |
|------|------|------|--------|------|
| 수평각 | range 슬라이더 | 0 ~ 360° (step 5) | 조명1: 45°, 조명2: 315°, 조명3: 180° | `n°` |
| 거리 | range 슬라이더 | 50 ~ 400cm (step 10) | 조명1: 200cm, 조명2: 250cm, 조명3: 150cm | `ncm` |
| 높이 | range 슬라이더 | 50 ~ 300cm (step 10) | 조명1: 200cm, 조명2: 160cm, 조명3: 220cm | `ncm` |
| 색온도 | range 슬라이더 | 2700 ~ 7500K (step 100) | 5500K (조명3: 6500K) | `nK` |
| 밝기 | range 슬라이더 | 10 ~ 100% (step 5) | 조명1: 80%, 조명2: 40%, 조명3: 60% | `n%` |
| 수식어 | 드롭다운 (단일) | 아래 표 참조 | 선택 안 함 | |

**조명 수식어 옵션:**

| 조명 | 수식어 옵션 |
|------|------|
| 조명 1 (키) | 소프트박스 → `with softbox` / 뷰티디쉬 → `with beauty dish` / 우산 → `with umbrella` / 베어플래시 → `bare flash` / 그리드 → `with grid` |
| 조명 2 (필) | 소프트박스 → `with softbox` / 리플렉터 → `with reflector` / 우산 → `with umbrella` |
| 조명 3 (림) | 스트립박스 → `with strip softbox` / 스누트 → `with snoot` / 그리드 → `with grid` / 베어플래시 → `bare flash` |

**슬라이더 변경 시 SVG 다이어그램 실시간 업데이트:**
- 수평각/거리 변경 → 평면도의 해당 점 위치 이동
- 높이 변경 → 측면도의 해당 점 상하 이동

**색온도 → 프롬프트 변환 규칙:**

| K 범위 | 영어 표현 |
|--------|----------|
| ~3200K | warm tungsten |
| 3201~4000K | warm |
| 4001~5200K | neutral white |
| 5201~6000K | daylight |
| 6001K~ | cool daylight |

**각 조명의 프롬프트 생성 형식:**
```
{role} placed {방향 설명} ({수평각}°), {거리}cm away, {높이}cm high, {색온도 표현} {색온도}K at {밝기}% power, {수식어}
```

**방향 설명 변환 규칙 (수평각 → 텍스트):**

| 각도 범위 | 텍스트 |
|-----------|--------|
| 345°~15° | from directly in front |
| 15°~75° | from front-right |
| 75°~105° | from the right side |
| 105°~165° | from rear-right |
| 165°~195° | from directly behind |
| 195°~255° | from rear-left |
| 255°~285° | from the left side |
| 285°~345° | from front-left |

**예시 출력:**
```
key light placed from front-right (45°), 200cm away, 200cm high, daylight 5500K at 80% power, with softbox
```

---

### 섹션 7: 카메라 / 렌즈 ★ (조리개·ISO 추가)

| 항목 | 형식 | 옵션 |
|------|------|------|
| 카메라 바디 | 드롭다운 (단일) | Canon EOS R5 → `shot on Canon EOS R5` / Sony A7IV → `shot on Sony A7IV` / Nikon Z9 → `shot on Nikon Z9` / Fujifilm X-T5 → `shot on Fujifilm X-T5` / Hasselblad X2D → `shot on Hasselblad X2D` / Leica M11 → `shot on Leica M11` |
| 렌즈 | 드롭다운 (단일) | 24mm 광각 → `24mm wide-angle lens` / 35mm → `35mm lens` / 50mm → `50mm f/1.2 lens` / 85mm → `85mm f/1.4 lens` / 135mm 망원 → `135mm telephoto lens` / 매크로 → `macro lens` |
| 조리개 (f값) | 드롭다운 (단일) | f/1.2 → `f/1.2 aperture` / f/1.4 → `f/1.4 aperture` / f/1.8 → `f/1.8 aperture` / f/2.0 → `f/2.0 aperture` / f/2.8 → `f/2.8 aperture` / f/4.0 → `f/4.0 aperture` / f/5.6 → `f/5.6 aperture` / f/8.0 → `f/8.0 aperture` / f/11 → `f/11 aperture` / f/16 → `f/16 aperture` |
| ISO | 드롭다운 (단일) | ISO 100 → `ISO 100` / ISO 200 → `ISO 200` / ISO 400 → `ISO 400` / ISO 800 → `ISO 800` / ISO 1600 → `ISO 1600` / ISO 3200 → `ISO 3200` / ISO 6400 → `ISO 6400` |
| 렌즈 효과 | 멀티셀렉트 드롭다운 | 얕은 심도 → `shallow depth of field` / 보케 → `bokeh background` / 샤프 포커스 → `sharp focus` / 필름 그레인 → `film grain` / 렌즈 플레어 → `lens flare` / 모션블러 → `motion blur` |

---

### 섹션 8: 구도 / 앵글 (360도) ★

| 항목 | 형식 | 옵션 |
|------|------|------|
| 샷 사이즈 | 드롭다운 (단일) | 익스트림 클로즈업 → `extreme close-up` / 클로즈업 → `close-up portrait` / 미디엄샷 → `medium shot` / 풀바디 → `full body shot` / 와이드샷 → `wide shot` |

#### 수평 앵글 — SVG 다이어그램 + 슬라이더

**수평 앵글 다이어그램 (240×240 SVG):**
- 피사체가 중앙 (120, 120)
- 반경 95의 원
- 0°/90°/180°/270° 레이블 (정면/우측/후면/좌측)
- CAM 점 (파란색, `var(--color-text-info)`)이 원 위에서 이동
  - x = 120 + 95 × cos(각도 - 90°)
  - y = 120 + 95 × sin(각도 - 90°)
- 피사체↔CAM 연결선

| 항목 | 형식 | 범위 |
|------|------|------|
| 수평각 | range 슬라이더 | 0 ~ 360° (step 5), 기본값 0° |

가이드 텍스트: `0°정면 — 90°우측 — 180°후면 — 270°좌측`

#### 수직 앵글 — SVG 반원 다이어그램 + 슬라이더

**수직 앵글 다이어그램 (240×140 SVG):**
- 피사체가 하단 중앙 (120, 120)
- **반원(180도)** — 위쪽이 정면(0°), 왼쪽이 위(-90°), 오른쪽이 아래(+90°)
  - 반원 path: `M25 120 A95 95 0 0 1 215 120` (상단 반원)
- 바닥선 y=120
- 피사체 실루엣 (작은 직사각형, 116~124 x, 100~120 y)
- CAM 점이 반원 위에서 이동
  - x = 120 + 95 × cos(수직각도 + 90°)  [라디안 변환]
  - y = 120 - 95 × sin(수직각도 + 90°)  [위로 갈수록 y 감소]
- -90°(위/조감), 0°(정면/아이레벨), +90°(아래/개미시점) 레이블

| 항목 | 형식 | 범위 |
|------|------|------|
| 수직각 | range 슬라이더 | -90 ~ +90° (step 5), 기본값 0° |

가이드 텍스트: `-90°조감(위) — 0°아이레벨 — +90°개미시점(아래)`

**수평각 → 텍스트 변환 규칙:**

| 각도 범위 | 텍스트 |
|-----------|--------|
| 345°~15° | front view |
| 15°~75° | front-right three-quarter view |
| 75°~105° | right profile view |
| 105°~165° | rear-right three-quarter view |
| 165°~195° | rear view |
| 195°~255° | rear-left three-quarter view |
| 255°~285° | left profile view |
| 285°~345° | front-left three-quarter view |

**수직각 → 텍스트 변환 규칙:**

| 각도 범위 | 텍스트 |
|-----------|--------|
| -90°~-60° | extreme high angle looking down |
| -60°~-25° | high angle |
| -25°~-8° | slightly high angle |
| -8°~+8° | eye-level |
| +8°~+25° | slightly low angle |
| +25°~+60° | low angle looking up |
| +60°~+90° | extreme low angle worm's eye view |

**프롬프트 출력 형식:**
```
{수평 텍스트}, {수직 텍스트} (H:{수평각}° V:{수직각}°)
```
예: `front-right three-quarter view, slightly low angle looking up (H:45° V:15°)`

---

### 섹션 9: 색감 / 분위기

| 항목 | 형식 | 옵션 |
|------|------|------|
| 색감 톤 | 멀티셀렉트 드롭다운 | 따뜻한 톤 → `warm tones` / 차가운 톤 → `cool desaturated tones` / 하이콘트라스트 → `high contrast` / 어스 톤 → `muted earthy tones` / 비비드 → `vibrant saturated colors` / 무디/다크 → `moody dark tones` / 파스텔 → `pastel soft palette` |
| 필름 시뮬레이션 | 드롭다운 (단일) | Kodak Portra 400 → `Kodak Portra 400 color tones` / Kodak Ektar 100 → `Kodak Ektar 100 color tones` / Fuji Pro 400H → `Fujifilm Pro 400H tones` / CineStill 800T → `CineStill 800T tungsten tones` / Ilford HP5 (B&W) → `Ilford HP5 black and white` / Kodak Gold 200 → `Kodak Gold 200 tones` / Fuji Superia 400 → `Fujifilm Superia 400 tones` |

---

### 섹션 10: 품질 / 비율

| 항목 | 형식 | 옵션 |
|------|------|------|
| 품질 키워드 | 멀티셀렉트 드롭다운 | highly detailed / 8K / ultra-realistic / RAW photo / professional photography / masterpiece |
| 화면 비율 | 드롭다운 (단일) | 1:1 → `--ar 1:1` / 2:3 세로 → `--ar 2:3` / 3:2 가로 → `--ar 3:2` / 9:16 스토리 → `--ar 9:16` / 16:9 와이드 → `--ar 16:9` |

**기본 선택 상태:** `highly detailed`, `8K` 가 기본으로 ON

---

### 섹션 11: 네거티브 프롬프트

| 항목 | 형식 | 옵션 |
|------|------|------|
| 네거티브 | 멀티셀렉트 드롭다운 | blurry / deformed hands / extra fingers / watermark / text / low quality / bad anatomy / oversaturated / cropped |
| 직접 입력 | textarea | placeholder: "추가 네거티브 키워드..." |

**기본 선택 상태:** `blurry`, `deformed hands`, `extra fingers` 가 기본으로 ON

---

## 4. 프롬프트 출력 형식 ★★★ (핵심)

### 4-1. 섹션별 구분 출력

완성된 프롬프트는 **각 섹션을 구분자로 나눠서** 출력한다. 이렇게 하면 사용자가 특정 섹션만 쉽게 찾아 수정할 수 있다.

#### 출력 영역 UI 구조

프롬프트 출력 영역은 **두 가지 모드**를 토글할 수 있다:

**모드 1: 구분 보기 (기본)**
- 각 섹션이 개별 편집 가능한 블록으로 표시
- 각 블록 좌측에 섹션 라벨 (예: `[스타일]`, `[피사체]`)
- 각 블록은 `contenteditable` 또는 `<input>`으로 직접 수정 가능
- 블록을 수정하면 최종 합산 프롬프트에 실시간 반영

**모드 2: 전체 보기**
- 모든 섹션이 하나의 텍스트로 합쳐진 형태
- 구분자: `, ` (콤마+스페이스)
- `<textarea>`로 전체를 한 번에 편집 가능

#### 구분 보기 레이아웃 예시

```
┌─────────────────────────────────────────┐
│ [스타일]  photo, photorealistic          │ ← 클릭하면 해당 텍스트 편집 가능
│ [피사체]  30-year-old Korean a woman,    │
│           soft smile                     │
│ [포즈]    sitting, looking at camera     │
│ [의상]    wearing casual outfit          │
│ [배경]    in a cozy cafe                 │
│ [조명]    golden hour sunlight           │
│ [조명1]   key light placed from front-   │
│           right (45°), 200cm away,       │
│           200cm high, daylight 5500K     │
│           at 80% power, with softbox     │
│ [카메라]  shot on Sony A7IV, 85mm f/1.4  │
│           lens, f/1.4 aperture, ISO 200, │
│           shallow depth of field, bokeh  │
│ [구도]    close-up portrait, front-right │
│           three-quarter view, slightly   │
│           low angle (H:45° V:15°)        │
│ [색감]    warm tones, Kodak Portra 400   │
│ [품질]    highly detailed, 8K --ar 2:3   │
└─────────────────────────────────────────┘
```

각 행:
- 좌측: 섹션 라벨 (고정 너비 60px, 회색 텍스트, font-size 11px)
- 우측: 해당 섹션의 프롬프트 텍스트 (편집 가능, font-size 12px)
- 행 사이 구분선: 0.5px solid border-tertiary
- 비어있는 섹션은 표시하지 않음

#### 네거티브 프롬프트 출력 (별도 영역)

```
Negative prompt: blurry, deformed hands, extra fingers
```

### 4-2. 프롬프트 조합 순서

프롬프트는 아래 순서로 조합된다 (비어있는 섹션은 건너뜀):

```
1. [스타일]    → 이미지 스타일 값
2. [피사체]    → 피사체 조합 결과 + 직접 입력
3. [포즈]      → 행동/포즈 값 + 직접 입력
4. [의상]      → "wearing " + 의상 값 + 직접 입력
5. [배경]      → 배경 값 + 직접 입력
6. [조명]      → 자연광 프리셋 값
7. [조명1]     → 키라이트 상세 (ON일 때만)
8. [조명2]     → 필라이트 상세 (ON일 때만)
9. [조명3]     → 림라이트 상세 (ON일 때만)
10. [카메라]   → 카메라 + 렌즈 + 조리개 + ISO + 렌즈효과
11. [구도]     → 샷 사이즈 + 수평앵글 + 수직앵글
12. [색감]     → 색감 톤 + 필름 시뮬레이션
13. [품질]     → 품질 키워드 + 화면비율(맨 끝, 공백으로 연결)
```

**전체 보기 모드에서의 합산 규칙:**
- 각 섹션 내부 값은 `, `로 연결
- 섹션 간은 `, `로 연결
- 화면 비율(--ar)은 맨 끝에 공백으로 연결

**예시 최종 출력:**
```
photo, photorealistic, 30-year-old Korean a woman, soft smile, sitting, looking at camera, wearing casual outfit, in a cozy cafe, golden hour sunlight, key light placed from front-right (45°), 200cm away, 200cm high, daylight 5500K at 80% power, with softbox, shot on Sony A7IV, 85mm f/1.4 lens, f/1.4 aperture, ISO 200, shallow depth of field, bokeh background, close-up portrait, front-right three-quarter view, slightly low angle (H:45° V:15°), warm tones, Kodak Portra 400 color tones, highly detailed, 8K --ar 2:3

Negative prompt: blurry, deformed hands, extra fingers
```

### 4-3. 버튼 영역

| 버튼 | 동작 |
|------|------|
| 복사 | 메인 프롬프트만 클립보드에 복사 |
| 전체 복사 | 메인 + Negative prompt 모두 복사 (줄바꿈으로 구분) |
| 초기화 | 모든 선택 해제, 기본값으로 리셋 |
| 구분/전체 토글 | 출력 모드 전환 |

복사 완료 시 "프롬프트가 복사되었습니다" 토스트 메시지 1.5초 표시.

---

## 5. 멀티셀렉트 드롭다운 커스텀 컴포넌트 구현

HTML 기본 `<select multiple>`은 UX가 나쁘므로, **커스텀 멀티셀렉트**를 구현해야 한다.

### 동작 사양

1. 닫힌 상태: 선택된 항목들이 태그(pill) 형태로 표시. 없으면 placeholder 텍스트
2. 클릭하면 드롭다운 패널이 열림
3. 각 옵션 옆에 체크박스 표시
4. 체크/해제 시 즉시 반영, 드롭다운은 열린 상태 유지
5. 드롭다운 외부 클릭하면 닫힘
6. 선택된 태그의 X 버튼으로 개별 해제 가능

### HTML 구조 (예시)
```html
<div class="multi-select" data-g="pose">
  <div class="ms-display" onclick="toggleMS(this)">
    <span class="ms-placeholder">선택하세요</span>
    <!-- 선택되면 태그들이 여기에 동적 생성 -->
  </div>
  <div class="ms-dropdown">
    <label><input type="checkbox" value="standing"> 서 있는</label>
    <label><input type="checkbox" value="sitting"> 앉아 있는</label>
    ...
  </div>
</div>
```

### CSS 요점
- `.ms-display`: border, border-radius, min-height 36px, padding 4px 8px, cursor pointer
- `.ms-dropdown`: position absolute, z-index 100, max-height 200px, overflow-y auto, border, background white
- `.ms-tag`: display inline-flex, background info-bg, border-radius pill, font-size 11px, padding 2px 6px
- `.ms-tag .remove`: cursor pointer, margin-left 4px

---

## 6. CSS 디자인 가이드

### 색상 (CSS 변수 사용 — 다크모드 대응)
```css
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f5f5f0;
  --bg-tertiary: #eeeee8;
  --text-primary: #1a1a1a;
  --text-secondary: #666663;
  --text-tertiary: #999996;
  --border-primary: rgba(0,0,0,0.4);
  --border-secondary: rgba(0,0,0,0.3);
  --border-tertiary: rgba(0,0,0,0.15);
  --accent: #378ADD;
  --accent-bg: #E6F1FB;
  --accent-text: #185FA5;
  --success-bg: #EAF3DE;
  --success-text: #3B6D11;
  --radius-md: 8px;
  --radius-lg: 12px;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg-primary: #1a1a1a;
    --bg-secondary: #2a2a28;
    --bg-tertiary: #222220;
    --text-primary: #e8e6dc;
    --text-secondary: #a8a6a0;
    --text-tertiary: #78766f;
    --border-primary: rgba(255,255,255,0.4);
    --border-secondary: rgba(255,255,255,0.3);
    --border-tertiary: rgba(255,255,255,0.15);
    --accent: #85B7EB;
    --accent-bg: #042C53;
    --accent-text: #85B7EB;
    --success-bg: #173404;
    --success-text: #97C459;
  }
}
```

### 폰트
```css
body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans KR", sans-serif;
  font-size: 13px;
  line-height: 1.5;
}
```

### 주요 컴포넌트 스타일

| 요소 | border | border-radius | 기타 |
|------|--------|---------------|------|
| 섹션 헤더 | 하단 border-tertiary | 0 | 배경 bg-secondary |
| 드롭다운 | 0.5px border-secondary | radius-md | 높이 36px |
| 슬라이더 | — | — | 트랙 4px, 썸 18px |
| textarea | 0.5px border-secondary | radius-md | focus시 accent 색상 |
| 출력 영역 | 0.5px border-tertiary | radius-md | 배경 bg-secondary |
| 버튼 | 0.5px border-secondary | radius-md | hover시 bg-secondary |
| 주요 버튼 | accent 계열 | radius-md | accent-bg, accent-text |

---

## 7. JavaScript 핵심 로직

### 전역 상태 관리
```javascript
// 프롬프트 상태를 섹션별로 관리
const promptState = {
  style: '',
  subject: '',
  pose: '',
  outfit: '',
  background: '',
  lighting: '',
  light1: '',
  light2: '',
  light3: '',
  camera: '',
  composition: '',
  colorMood: '',
  quality: '',
  negative: ''
};
```

### 핵심 함수 목록

| 함수 | 역할 |
|------|------|
| `toggleSection(el)` | 아코디언 섹션 열기/닫기 |
| `onSelectChange(el)` | 단일 드롭다운 변경 시 처리 |
| `onMultiSelectChange(group)` | 멀티셀렉트 변경 시 처리 |
| `onSliderChange(el)` | 슬라이더 값 변경 시 처리 + 라벨 업데이트 |
| `updateLightingViz()` | 조명 SVG 다이어그램 업데이트 |
| `updateCameraViz()` | 구도 SVG 다이어그램 업데이트 |
| `buildSectionPrompt(section)` | 특정 섹션의 프롬프트 텍스트 생성 |
| `buildFullPrompt()` | 전체 프롬프트 조합 + 출력 영역 업데이트 |
| `copyPrompt()` | 메인 프롬프트 복사 |
| `copyAll()` | 전체 복사 (메인 + 네거티브) |
| `resetAll()` | 모든 값 초기화 |
| `toggleOutputMode()` | 구분 보기 ↔ 전체 보기 토글 |

### 이벤트 흐름

```
사용자 조작 (드롭다운/슬라이더/텍스트 입력)
    ↓
해당 섹션의 프롬프트 업데이트 → promptState[section] = 새 값
    ↓
(조명/앵글인 경우) SVG 다이어그램 업데이트
    ↓
출력 영역 전체 렌더링 (구분 보기 모드에서 각 섹션 블록 업데이트)
    ↓
글자 수 카운터 업데이트
```

### SVG 업데이트 — 조명 평면도 좌표 계산
```javascript
function updateLightTopView(lightNum) {
  const angle = getSliderValue('l' + lightNum + '-ha');
  const dist = getSliderValue('l' + lightNum + '-dist');

  const rad = (angle - 90) * Math.PI / 180;
  const maxR = 140;  // SVG 원 최대 반경
  const r = 30 + (dist - 50) / (400 - 50) * (maxR - 30);

  const cx = 160 + r * Math.cos(rad);
  const cy = 160 + r * Math.sin(rad);

  // SVG 요소 업데이트
  document.getElementById('td' + lightNum).setAttribute('cx', cx);
  document.getElementById('td' + lightNum).setAttribute('cy', cy);
  // ... 연결선, 라벨도 동일 좌표로 업데이트
}
```

### SVG 업데이트 — 카메라 수직 반원 좌표 계산
```javascript
function updateCamVertical() {
  const vAngle = getSliderValue('camV');  // -90 ~ +90
  // 반원에서 -90°=왼쪽(위), 0°=정상(정면), +90°=오른쪽(아래)
  const rad = (vAngle + 90) * Math.PI / 180;
  const cx = 120 + 95 * Math.cos(rad);
  const cy = 120 - 95 * Math.sin(rad);

  document.getElementById('camVD').setAttribute('cx', cx);
  document.getElementById('camVD').setAttribute('cy', cy);
  // ... 연결선, 라벨도 동일
}
```

---

## 8. 기본값 (초기 로드 시 상태)

| 섹션 | 기본 선택 |
|------|----------|
| 이미지 스타일 | 실사 (photo, photorealistic) |
| 주제/피사체 | 선택 안 함 |
| 행동/포즈 | 선택 안 함 |
| 의상 | 선택 안 함 |
| 배경 | 선택 안 함 |
| 조명 — 자연광 | 선택 안 함 |
| 조명 1 (키) | ON, 수평각 45°, 거리 200cm, 높이 200cm, 5500K, 80% |
| 조명 2 (필) | OFF |
| 조명 3 (림) | OFF |
| 카메라 | 선택 안 함 |
| 렌즈 | 선택 안 함 |
| 조리개 | 선택 안 함 |
| ISO | 선택 안 함 |
| 렌즈 효과 | 선택 안 함 |
| 구도 - 샷사이즈 | 선택 안 함 |
| 구도 - 수평앵글 | 0° (정면) |
| 구도 - 수직앵글 | 0° (아이레벨) |
| 색감 | 선택 안 함 |
| 필름 | 선택 안 함 |
| 품질 | highly detailed, 8K (기본 ON) |
| 비율 | 선택 안 함 |
| 네거티브 | blurry, deformed hands, extra fingers (기본 ON) |

---

## 9. 주의사항 및 추가 고려사항

### 성능
- 모든 프롬프트 빌드는 동기적으로 처리 (비동기 불필요)
- SVG DOM 업데이트는 `setAttribute`로 직접 조작 (라이브러리 불필요)
- 드롭다운 열기/닫기는 CSS class 토글로 처리

### 접근성
- 모든 드롭다운에 적절한 label 연결
- 키보드 네비게이션 지원 (Tab, Enter, Escape)
- 슬라이더에 aria-label 추가

### 팝업 크기 제약
- 크롬 확장 팝업 최대 너비: 800px, 최대 높이: 600px
- 권장 설정: width 440px, 내부 overflow-y auto
- 섹션 대부분은 닫힌 상태로 시작 (1, 2, 6, 8번만 열림)

### 데이터 저장 (선택적 구현)
- `chrome.storage.local`을 사용해 마지막 선택 상태를 저장/복원할 수 있음
- 프리셋 저장/불러오기 기능도 향후 확장 가능

### 다국어 구조
- 모든 UI 텍스트는 `data/options.js`에서 관리
- 한국어 라벨과 영어 value를 분리 → 향후 다국어 확장 용이

---

## 10. 개발 순서 권장

1. **manifest.json + popup.html 기본 골격** 생성
2. **popup.css** — 전체 디자인 시스템 (색상 변수, 아코디언, 드롭다운, 슬라이더)
3. **커스텀 멀티셀렉트 컴포넌트** 구현 (재사용 가능하게)
4. **섹션 1~5** 구현 (단순 드롭다운 + 조건부 표시)
5. **섹션 6 조명** — SVG 다이어그램 + 슬라이더 연동
6. **섹션 7 카메라** — 조리개/ISO 드롭다운 추가
7. **섹션 8 구도** — 수평/수직 SVG 다이어그램
8. **섹션 9~11** 구현
9. **출력 영역** — 구분 보기/전체 보기 모드 + 섹션별 편집
10. **복사/초기화** 기능
11. **테스트 + 디버깅**
12. 아이콘 제작 → 크롬 웹스토어 패키징

---

## 부록: 옵션 데이터 구조 (data/options.js)

```javascript
const OPTIONS = {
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

_이 문서 버전: v3.0 | 최종 수정: 2026-03-25_
