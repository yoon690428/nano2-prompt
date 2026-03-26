// ============================================================
// NanoBanana Prompt Generator - sidepanel.js  v4.1
// ============================================================

// ── 1. 상태 ─────────────────────────────────────────────────
const DEFAULT_BASE = 'ultra-realistic, hyperrealistic photograph, indistinguishable from real DSLR photography, not AI generated, not illustration, not 3D render';

const state = {
  base: DEFAULT_BASE,
  // Section A
  skin: [], eyes: [], hair: [], material: [], optical: [], environ: [],
  // Section 2
  subject: '', gender: '', ethnicity: '', age: '', expression: [],
  subjectCustom: '',
  productPreserve: false,
  // Section 3
  pose: [], poseCustom: '',
  // Section 4
  outfit: [], outfitCustom: '',
  // Section 5
  bgType: '', bg: '', bgCustom: '',
  // Section 6
  naturalLight: [],
  lights: [
    { on: true,  angle: 45,  dist: 200, height: 200, temp: 5500, brightness: 80, mod: 'with softbox' },
    { on: false, angle: 315, dist: 250, height: 160, temp: 5500, brightness: 40, mod: 'with softbox' },
    { on: false, angle: 180, dist: 150, height: 220, temp: 6500, brightness: 60, mod: 'with strip softbox' },
  ],
  // Section 7
  camera: '', lens: '', aperture: '', iso: '', lensFx: [],
  // Section 8
  shotSize: '', hAngle: 0, vAngle: 0, camDist: 0,
  // Section 9
  colorTone: [], film: '',
  // Section 10
  quality: ['highly detailed', '8K'], ratio: '',
  // Section 11
  negative: ['blurry', 'deformed hands', 'extra fingers'], negativeCustom: '',
  // UI state
  outputMode: 'split',
};

// ── 2. 유틸리티 ─────────────────────────────────────────────
function angleToDirection(deg) {
  const a = ((deg % 360) + 360) % 360;
  if (a >= 345 || a < 15)  return 'from directly in front';
  if (a < 75)              return 'from front-right';
  if (a < 105)             return 'from the right side';
  if (a < 165)             return 'from rear-right';
  if (a < 195)             return 'from directly behind';
  if (a < 255)             return 'from rear-left';
  if (a < 285)             return 'from the left side';
  return 'from front-left';
}

function tempToText(k) {
  if (k <= 3200) return 'warm tungsten';
  if (k <= 4000) return 'warm';
  if (k <= 5200) return 'neutral white';
  if (k <= 6000) return 'daylight';
  return 'cool daylight';
}

function hAngleToText(deg) {
  const a = ((deg % 360) + 360) % 360;
  if (a >= 345 || a < 15)  return 'front view';
  if (a < 75)              return 'front-right three-quarter view';
  if (a < 105)             return 'right profile view';
  if (a < 165)             return 'rear-right three-quarter view';
  if (a < 195)             return 'rear view';
  if (a < 255)             return 'rear-left three-quarter view';
  if (a < 285)             return 'left profile view';
  return 'front-left three-quarter view';
}

// 0°=아이레벨, 90°=거미(극하), 180°=후면 아이레벨, 270°=조감(극상)
function vAngleToText(deg) {
  const a = ((deg % 360) + 360) % 360;
  if (a >= 350 || a < 10)  return 'eye-level';
  if (a < 35)              return 'slightly low angle';
  if (a < 75)              return 'low angle looking up';
  if (a < 105)             return "extreme low angle worm's eye view";
  if (a < 145)             return 'rear low angle';
  if (a < 175)             return 'rear slightly low angle';
  if (a < 195)             return 'rear eye-level';
  if (a < 225)             return 'rear slightly high angle';
  if (a < 255)             return 'rear high angle';
  if (a < 285)             return "extreme high angle bird's eye view";
  if (a < 325)             return 'high angle looking down';
  return 'slightly high angle';
}

function formatCamDist(cm) {
  if (cm < 100) return cm + 'cm';
  const m = cm / 100;
  return (m % 1 === 0 ? m : m.toFixed(1)) + 'm';
}

function camDistToText(cm) {
  if (cm < 100) return `shot from ${cm}cm away`;
  const m = cm / 100;
  const mStr = m % 1 === 0 ? m : m.toFixed(1);
  return `shot from ${mStr}m away`;
}

function lightRoleLabel(i) {
  return ['key light', 'fill light', 'rim light'][i];
}

function buildLightText(light, i) {
  const dir = angleToDirection(light.angle);
  const tempTxt = tempToText(light.temp);
  return `${lightRoleLabel(i)} placed ${dir} (${light.angle}°), ${light.dist}cm away, ${light.height}cm high, ${tempTxt} ${light.temp}K at ${light.brightness}% power, ${light.mod}`;
}

async function copyText(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }
  if (btn) {
    const orig = btn.textContent;
    btn.textContent = '✓ 복사됨';
    setTimeout(() => { btn.textContent = orig; }, 1200);
  }
}

// ── 3. 프롬프트 빌더 ─────────────────────────────────────────
function buildPromptParts() {
  const parts = [];

  // [베이스]
  if (state.base.trim())
    parts.push({ tag: '[베이스]', text: state.base.trim() });

  // Section A
  if (state.skin.length)
    parts.push({ tag: '[피부]', text: state.skin.join(', ') });
  if (state.eyes.length)
    parts.push({ tag: '[눈]', text: state.eyes.join(', ') });
  if (state.hair.length)
    parts.push({ tag: '[머리카락]', text: state.hair.join(', ') });
  if (state.material.length)
    parts.push({ tag: '[소재]', text: state.material.join(', ') });
  if (state.optical.length)
    parts.push({ tag: '[광학]', text: state.optical.join(', ') });
  if (state.environ.length)
    parts.push({ tag: '[환경상호]', text: state.environ.join(', ') });

  // [피사체] - custom 입력이 있으면 우선, 없으면 드롭다운 조합
  let subjectText = '';
  if (state.subjectCustom.trim()) {
    subjectText = state.subjectCustom.trim();
  } else if (state.subject === 'person') {
    const bits = [state.age, state.ethnicity, state.gender].filter(Boolean);
    const subParts = [];
    if (bits.length) subParts.push(bits.join(' '));
    if (state.expression.length) subParts.push(state.expression.join(', '));
    subjectText = subParts.join(', ');
  } else if (state.subject) {
    subjectText = state.subject;
  }
  if (subjectText)
    parts.push({ tag: '[피사체]', text: subjectText });

  // [제품 원본 보존]
  if (state.subject === 'product' && state.productPreserve) {
    parts.push({
      tag: '[원본보존]',
      text: 'preserve all original text, logos, symbols, labels, icons, and brand graphics on the product exactly as in the reference image, do not alter, distort, or hallucinate any typography, letterforms, or visual marks'
    });
  }

  // [포즈]
  const poseParts = [...state.pose];
  if (state.poseCustom.trim()) poseParts.push(state.poseCustom.trim());
  if (poseParts.length)
    parts.push({ tag: '[포즈]', text: poseParts.join(', ') });

  // [의상]
  const outfitParts = state.outfit.map(v => 'wearing ' + v);
  if (state.outfitCustom.trim()) outfitParts.push(state.outfitCustom.trim());
  if (outfitParts.length)
    parts.push({ tag: '[의상]', text: outfitParts.join(', ') });

  // [배경]
  const bgVal = state.bgCustom.trim() || state.bg;
  if (bgVal) parts.push({ tag: '[배경]', text: bgVal });

  // [조명] 자연광
  if (state.naturalLight.length)
    parts.push({ tag: '[조명]', text: state.naturalLight.join(', ') });

  // [조명1/2/3] 스튜디오
  state.lights.forEach((l, i) => {
    if (l.on)
      parts.push({ tag: `[조명${i + 1}]`, text: buildLightText(l, i) });
  });

  // [카메라]
  const camParts = [state.camera, state.lens, state.aperture, state.iso, ...state.lensFx].filter(Boolean);
  if (camParts.length)
    parts.push({ tag: '[카메라]', text: camParts.join(', ') });

  // [구도]
  const hTxt = hAngleToText(state.hAngle);
  const vTxt = vAngleToText(state.vAngle);
  const angleParts = [];
  if (state.shotSize) angleParts.push(state.shotSize);
  angleParts.push(`${hTxt}, ${vTxt} (H:${state.hAngle}° V:${state.vAngle}°)`);
  if (state.camDist > 0) angleParts.push(camDistToText(state.camDist));
  parts.push({ tag: '[구도]', text: angleParts.join(', ') });

  // [색감]
  const colorParts = [...state.colorTone];
  if (state.film) colorParts.push(state.film);
  if (colorParts.length)
    parts.push({ tag: '[색감]', text: colorParts.join(', ') });

  // [품질]
  const qualParts = [...state.quality];
  if (state.ratio) qualParts.push(state.ratio);
  if (qualParts.length)
    parts.push({ tag: '[품질]', text: qualParts.join(', ') });

  return parts;
}

function buildNegativeText() {
  const parts = [...state.negative];
  if (state.negativeCustom.trim()) parts.push(state.negativeCustom.trim());
  return parts.join(', ');
}

// ── 4. SVG 다이어그램 ─────────────────────────────────────────
const LIGHT_COLORS = ['#378ADD', '#1D9E75', '#D85A30'];

function updateTopViewSVG() {
  const svg = document.getElementById('topViewSVG');
  if (!svg) return;
  const W = 220, H = 220, CX = 110, CY = 110;

  let html = `
    <rect width="${W}" height="${H}" fill="var(--surface2)" rx="4"/>
    <circle cx="${CX}" cy="${CY}" r="40" fill="none" stroke="var(--border)" stroke-width="1" stroke-dasharray="3,3"/>
    <circle cx="${CX}" cy="${CY}" r="70" fill="none" stroke="var(--border)" stroke-width="1" stroke-dasharray="3,3"/>
    <circle cx="${CX}" cy="${CY}" r="100" fill="none" stroke="var(--border)" stroke-width="1" stroke-dasharray="3,3"/>
    <line x1="${CX}" y1="8" x2="${CX}" y2="${CY-14}" stroke="var(--border)" stroke-width="1"/>
    <line x1="${CX}" y1="${CY+14}" x2="${CX}" y2="${H-8}" stroke="var(--border)" stroke-width="1"/>
    <line x1="8" y1="${CY}" x2="${CX-14}" y2="${CY}" stroke="var(--border)" stroke-width="1"/>
    <line x1="${CX+14}" y1="${CY}" x2="${W-8}" y2="${CY}" stroke="var(--border)" stroke-width="1"/>
    <text x="${CX}" y="16" text-anchor="middle" font-size="9" fill="var(--text3)">앞(0°)</text>
    <text x="${CX}" y="${H-5}" text-anchor="middle" font-size="9" fill="var(--text3)">뒤(180°)</text>
    <text x="9" y="${CY+4}" text-anchor="start" font-size="9" fill="var(--text3)">L</text>
    <text x="${W-6}" y="${CY+4}" text-anchor="end" font-size="9" fill="var(--text3)">R</text>
    <circle cx="${CX}" cy="${CY}" r="11" fill="var(--primary)" opacity="0.85"/>
    <text x="${CX}" y="${CY+4}" text-anchor="middle" font-size="9" fill="#fff" font-weight="bold">S</text>
  `;

  state.lights.forEach((l, i) => {
    if (!l.on) return;
    const r = 18 + (l.dist - 50) / 350 * 82;
    const rad = (l.angle - 90) * Math.PI / 180;
    const lx = CX + r * Math.cos(rad);
    const ly = CY + r * Math.sin(rad);
    const color = LIGHT_COLORS[i];

    html += `
      <line x1="${CX}" y1="${CY}" x2="${lx}" y2="${ly}" stroke="${color}" stroke-width="1.5" stroke-dasharray="4,3" opacity="0.6"/>
      <circle cx="${lx}" cy="${ly}" r="10" fill="${color}" opacity="0.9"/>
      <text x="${lx}" y="${ly+4}" text-anchor="middle" font-size="9" fill="#fff" font-weight="bold">${i+1}</text>
    `;
  });

  svg.innerHTML = html;
}

function updateSideViewSVG() {
  const svg = document.getElementById('sideViewSVG');
  if (!svg) return;
  const W = 220, H = 130, FLOOR_Y = 105, CX = 110;

  let html = `
    <rect width="${W}" height="${H}" fill="var(--surface2)" rx="4"/>
    <line x1="10" y1="${FLOOR_Y}" x2="${W-10}" y2="${FLOOR_Y}" stroke="var(--border)" stroke-width="2"/>
    <text x="${W-8}" y="${FLOOR_Y+11}" text-anchor="end" font-size="8" fill="var(--text3)">바닥</text>
    <rect x="${CX-5}" y="${FLOOR_Y-30}" width="10" height="30" rx="3" fill="var(--primary)" opacity="0.7"/>
    <circle cx="${CX}" cy="${FLOOR_Y-36}" r="7" fill="var(--primary)" opacity="0.7"/>
  `;

  state.lights.forEach((l, i) => {
    if (!l.on) return;
    const rad = l.angle * Math.PI / 180;
    const rawX = CX + l.dist * Math.sin(rad) * 0.22;
    const lx = Math.max(12, Math.min(W - 12, rawX));
    const ly = FLOOR_Y - (l.height - 50) / 250 * 85;
    const color = LIGHT_COLORS[i];

    html += `
      <line x1="${lx}" y1="${ly}" x2="${CX}" y2="${FLOOR_Y-18}" stroke="${color}" stroke-width="1.5" stroke-dasharray="3,2" opacity="0.55"/>
      <circle cx="${lx}" cy="${ly}" r="10" fill="${color}" opacity="0.9"/>
      <text x="${lx}" y="${ly+4}" text-anchor="middle" font-size="9" fill="#fff" font-weight="bold">${i+1}</text>
    `;
  });

  svg.innerHTML = html;
}

function updateHAngleSVG() {
  const svg = document.getElementById('hAngleSVG');
  if (!svg) return;
  const W = 160, H = 160, CX = 80, CY = 80, R = 65;
  const rad = (state.hAngle - 90) * Math.PI / 180;
  const px = CX + R * Math.cos(rad);
  const py = CY + R * Math.sin(rad);

  svg.innerHTML = `
    <rect width="${W}" height="${H}" fill="var(--surface2)" rx="4"/>
    <circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="var(--border)" stroke-width="1.5"/>
    <circle cx="${CX}" cy="${CY}" r="4" fill="var(--text3)"/>
    <text x="${CX}" y="13" text-anchor="middle" font-size="9" fill="var(--text3)">앞(0°)</text>
    <text x="${CX}" y="${H-4}" text-anchor="middle" font-size="9" fill="var(--text3)">뒤(180°)</text>
    <text x="7" y="${CY+4}" text-anchor="start" font-size="9" fill="var(--text3)">L</text>
    <text x="${W-4}" y="${CY+4}" text-anchor="end" font-size="9" fill="var(--text3)">R</text>
    <line x1="${CX}" y1="${CY}" x2="${px}" y2="${py}" stroke="var(--primary)" stroke-width="2"/>
    <circle cx="${px}" cy="${py}" r="8" fill="var(--primary)"/>
    <text x="${px}" y="${py+4}" text-anchor="middle" font-size="8" fill="#fff">C</text>
  `;
}

function updateVAngleSVG() {
  const svg = document.getElementById('vAngleSVG');
  if (!svg) return;
  const W = 160, H = 160, CX = 80, CY = 80, R = 65;
  // 0°=좌측(아이레벨), 90°=하단(거미), 180°=우측(후면), 270°=상단(조감)
  const rad = (state.vAngle - 180) * Math.PI / 180;
  const px = CX + R * Math.cos(rad);
  const py = CY + R * Math.sin(rad);

  svg.innerHTML = `
    <rect width="${W}" height="${H}" fill="var(--surface2)" rx="4"/>
    <circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="var(--border)" stroke-width="1.5"/>
    <line x1="10" y1="${CY}" x2="${W-10}" y2="${CY}" stroke="var(--border)" stroke-width="1" stroke-dasharray="3,3"/>
    <line x1="${CX}" y1="10" x2="${CX}" y2="${H-10}" stroke="var(--border)" stroke-width="1" stroke-dasharray="3,3"/>
    <circle cx="${CX}" cy="${CY}" r="4" fill="var(--text3)"/>
    <text x="${CX}" y="11" text-anchor="middle" font-size="8" fill="var(--text3)">조감(270°)</text>
    <text x="${CX}" y="${H-2}" text-anchor="middle" font-size="8" fill="var(--text3)">거미(90°)</text>
    <text x="6" y="${CY+4}" text-anchor="start" font-size="8" fill="var(--text3)">전(0°)</text>
    <text x="${W-4}" y="${CY+4}" text-anchor="end" font-size="8" fill="var(--text3)">후(180°)</text>
    <line x1="${CX}" y1="${CY}" x2="${px}" y2="${py}" stroke="var(--primary)" stroke-width="2"/>
    <circle cx="${px}" cy="${py}" r="8" fill="var(--primary)"/>
    <text x="${px}" y="${py+4}" text-anchor="middle" font-size="8" fill="#fff">C</text>
  `;
}

// ── 5. 멀티셀렉트 컴포넌트 (Portal 방식) ─────────────────────
// 모든 MultiSelect 인스턴스 등록소
const msInstances = {};

class MultiSelect {
  constructor({ container, options, stateKey, placeholder = '선택 안 함 (여러 개 가능)' }) {
    this.container = container;
    this.options = options;
    this.stateKey = stateKey;
    this.placeholder = placeholder;
    this.isOpen = false;
    this.render();
  }

  get selected() { return state[this.stateKey]; }

  render() {
    this.container.innerHTML = '';
    this.container.className = 'multiselect';

    // ── 트리거 (컨테이너 내 배치)
    this.trigger = document.createElement('div');
    this.trigger.className = 'ms-trigger';
    this.trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggle();
    });

    // ── 드롭다운 (body에 portal로 추가)
    this.dropdown = document.createElement('div');
    this.dropdown.className = 'ms-dropdown';

    this.options.forEach(opt => {
      const item = document.createElement('div');
      item.className = 'ms-option' + (this.selected.includes(opt.value) ? ' selected' : '');
      item.dataset.value = opt.value;

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = this.selected.includes(opt.value);

      const lbl = document.createElement('span');
      lbl.textContent = opt.label;

      item.appendChild(cb);
      item.appendChild(lbl);
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        this._toggleOption(opt.value);
      });
      this.dropdown.appendChild(item);
    });

    // Portal: body에 드롭다운 추가
    document.body.appendChild(this.dropdown);

    // 드롭다운 클릭이 document close 이벤트로 전파되지 않도록
    this.dropdown.addEventListener('click', (e) => e.stopPropagation());

    this.container.appendChild(this.trigger);
    this._renderTags();
  }

  _toggleOption(value) {
    const idx = this.selected.indexOf(value);
    if (idx === -1) {
      this.selected.push(value);
    } else {
      this.selected.splice(idx, 1);
    }
    // 드롭다운 체크박스 동기화
    this.dropdown.querySelectorAll('.ms-option').forEach(item => {
      const isSelected = this.selected.includes(item.dataset.value);
      item.classList.toggle('selected', isSelected);
      const cb = item.querySelector('input[type="checkbox"]');
      if (cb) cb.checked = isSelected;
    });
    this._renderTags();
    updateOutput();
    _updateSectionASummary();
  }

  _renderTags() {
    this.trigger.innerHTML = '';
    if (this.selected.length === 0) {
      const ph = document.createElement('span');
      ph.className = 'ms-placeholder';
      ph.textContent = this.placeholder;
      this.trigger.appendChild(ph);
    } else {
      this.selected.forEach(val => {
        const opt = this.options.find(o => o.value === val);
        if (!opt) return;
        const tag = document.createElement('span');
        tag.className = 'ms-tag';

        const labelSpan = document.createElement('span');
        labelSpan.textContent = opt.label;

        const removeBtn = document.createElement('i');
        removeBtn.className = 'ms-tag-remove';
        removeBtn.textContent = '×';
        removeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this._toggleOption(val);
        });

        tag.appendChild(labelSpan);
        tag.appendChild(removeBtn);
        this.trigger.appendChild(tag);
      });
    }
    // 화살표 아이콘은 CSS background-image로 처리
  }

  toggle() {
    const wasOpen = this.isOpen;
    // 다른 모든 드롭다운 닫기
    Object.values(msInstances).forEach(ms => {
      if (ms !== this) ms.close();
    });
    if (!wasOpen) {
      this._openAt();
    } else {
      this.close();
    }
  }

  _openAt() {
    this.isOpen = true;
    const rect = this.trigger.getBoundingClientRect();
    const dropMaxH = 210;
    const spaceBelow = window.innerHeight - rect.bottom - 4;

    // 아래 공간이 충분하면 아래에, 아니면 위에
    if (spaceBelow >= Math.min(dropMaxH, this.options.length * 37)) {
      this.dropdown.style.top = (rect.bottom + 2) + 'px';
      this.dropdown.style.bottom = 'auto';
    } else {
      this.dropdown.style.bottom = (window.innerHeight - rect.top + 2) + 'px';
      this.dropdown.style.top = 'auto';
    }
    this.dropdown.style.left = rect.left + 'px';
    this.dropdown.style.width = rect.width + 'px';
    this.dropdown.classList.add('open');
    this.trigger.classList.add('open');
  }

  close() {
    this.isOpen = false;
    this.dropdown.classList.remove('open');
    this.trigger.classList.remove('open');
  }

  syncFromState() {
    this.dropdown.querySelectorAll('.ms-option').forEach(item => {
      const val = item.dataset.value;
      const isSelected = this.selected.includes(val);
      item.classList.toggle('selected', isSelected);
      const cb = item.querySelector('input[type="checkbox"]');
      if (cb) cb.checked = isSelected;
    });
    this._renderTags();
  }

  destroy() {
    if (this.dropdown.parentNode) {
      this.dropdown.parentNode.removeChild(this.dropdown);
    }
  }
}

// ── 6. 아코디언 헬퍼 ─────────────────────────────────────────
function createAccordion({ id, num, title, stars = '', isOpen = false, bodyFn }) {
  const acc = document.createElement('div');
  acc.className = 'accordion' + (isOpen ? ' open' : '');
  acc.id = `accordion-${id}`;

  const header = document.createElement('div');
  header.className = 'accordion-header';
  header.innerHTML = `
    <span class="accordion-icon">▶</span>
    <span class="section-num">${num}</span>
    <span class="section-title">${title}${stars ? `<span class="section-star"> ${stars}</span>` : ''}</span>
    <span class="section-summary" id="summary-${id}"></span>
  `;
  header.addEventListener('click', () => acc.classList.toggle('open'));

  const body = document.createElement('div');
  body.className = 'accordion-body';
  bodyFn(body);

  acc.appendChild(header);
  acc.appendChild(body);
  return acc;
}

function _updateSectionASummary() {
  const total = ['skin','eyes','hair','material','optical','environ']
    .reduce((s, k) => s + state[k].length, 0);
  // 사이드바 nav 뱃지 업데이트
  const badge = document.querySelector('[data-id="sec-a"] .nav-badge');
  if (badge) badge.textContent = total || '';
}

// ── 7. 섹션 렌더러 ───────────────────────────────────────────

function renderSection0(body) {
  body.innerHTML = `
    <div class="field-group">
      <label class="field-label">기본 베이스 문구 (항상 맨 앞에 삽입)</label>
      <textarea class="base-textarea" id="baseTextarea"></textarea>
    </div>
    <div class="field-group">
      <label class="field-label">프리셋 빠른 적용</label>
      <div class="preset-chips" id="basePresetChips"></div>
    </div>
  `;
  const ta = body.querySelector('#baseTextarea');
  ta.value = state.base;
  ta.addEventListener('input', () => { state.base = ta.value; updateOutput(); });

  const chips = body.querySelector('#basePresetChips');
  OPTIONS.basePresets.forEach(p => {
    const chip = document.createElement('button');
    chip.className = 'preset-chip';
    chip.textContent = p.label;
    chip.addEventListener('click', () => {
      ta.value = p.value;
      state.base = p.value;
      chips.querySelectorAll('.preset-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      updateOutput();
    });
    chips.appendChild(chip);
  });
}

function renderSectionA(body) {
  // 6 카테고리
  const cats = [
    { key: 'skin',     label: '피부 질감 (A-1)',    badge: 'badge-skin',     hint: 'AI가 가장 가짜처럼 보이는 원인 1위. 완벽한 피부 = 가짜 느낌' },
    { key: 'eyes',     label: '눈 디테일 (A-2)',    badge: 'badge-eye',      hint: '눈동자가 부자연스러우면 즉시 AI 느낌. 홍채 패턴과 반사광이 핵심' },
    { key: 'hair',     label: '머리카락 (A-3)',     badge: 'badge-hair',     hint: '덩어리 같은 머리카락 = AI 표지 1순위. 가닥 분리와 잔머리가 핵심' },
    { key: 'material', label: '재질/소재 (A-4)',    badge: 'badge-material', hint: '옷, 금속, 유리 등 물체 표면의 현실적 질감' },
    { key: 'optical',  label: '광학적 사실감 (A-5)', badge: 'badge-optical', hint: '실제 카메라의 불완전한 광학 특성. 이 결함들이 있어야 사진처럼 보임' },
    { key: 'environ',  label: '환경 상호작용 (A-6)', badge: 'badge-environ', hint: "피사체가 공간에 실제로 '존재한다'는 물리적 증거들" },
  ];

  const grid = document.createElement('div');
  grid.className = 'section-a-grid';

  cats.forEach(cat => {
    const item = document.createElement('div');
    item.className = 'section-a-item';
    item.innerHTML = `
      <span class="section-a-badge ${cat.badge}">${cat.label}</span>
      <div class="field-hint">${cat.hint}</div>
    `;
    const msContainer = document.createElement('div');
    item.appendChild(msContainer);
    grid.appendChild(item);

    const ms = new MultiSelect({
      container: msContainer,
      options: OPTIONS[cat.key],
      stateKey: cat.key,
    });
    msInstances[cat.key] = ms;
  });

  body.appendChild(grid);
}


function renderSection2(body) {
  body.innerHTML = `
    <div class="field-group">
      <label class="field-label">피사체 유형</label>
      <select id="subjectSelect"><option value="">선택 안 함</option></select>
    </div>
    <div class="person-detail" id="personDetail">
      <div class="person-grid">
        <div class="field-group">
          <label class="field-label">성별</label>
          <select id="genderSelect"><option value="">선택 안 함</option></select>
        </div>
        <div class="field-group">
          <label class="field-label">인종</label>
          <select id="ethnicitySelect"><option value="">선택 안 함</option></select>
        </div>
        <div class="field-group">
          <label class="field-label">연령대</label>
          <select id="ageSelect"><option value="">선택 안 함</option></select>
        </div>
        <div class="field-group">
          <label class="field-label">표정</label>
          <div id="expressionMS"></div>
        </div>
      </div>
    </div>
    <div class="product-detail" id="productDetail">
      <div class="preserve-toggle-row">
        <div class="preserve-toggle-info">
          <span class="preserve-toggle-title">📋 원본 텍스트·로고·심볼 보존</span>
          <span class="preserve-toggle-sub">참조 이미지의 텍스트·심볼이 변형되지 않도록 프롬프트에 보존 지시 추가</span>
        </div>
        <label class="toggle-switch">
          <input type="checkbox" id="productPreserveToggle" ${state.productPreserve ? 'checked' : ''}>
          <span class="toggle-slider"></span>
        </label>
      </div>
      <div class="product-guide" id="productGuide">
        <div class="product-guide-title">💡 참조 이미지 사용 가이드</div>
        <div class="product-guide-section">
          <strong>왜 텍스트·로고가 변형되나요?</strong>
          <p>AI는 이미지를 '픽셀 패턴'으로 학습하여 텍스트/심볼을 의미 단위로 인식하지 못합니다. 참조 이미지가 있어도 알파벳·한글·로고를 자체 해석해 변형하는 경향이 있습니다.</p>
        </div>
        <div class="product-guide-section">
          <strong>도구별 보존 방법</strong>
          <ul>
            <li><span class="guide-tool">Midjourney</span> — <code>--iw 1.5~2.0</code>으로 참조 이미지 강도 높이기. 값이 클수록 원본에 가까움</li>
            <li><span class="guide-tool">DALL-E 3</span> — 이미지 업로드 후 프롬프트에 <em>"exactly as shown in the reference"</em> 명시</li>
            <li><span class="guide-tool">Stable Diffusion</span> — IP-Adapter 또는 ControlNet(Tile) 사용, strength 0.7~0.9 권장</li>
            <li><span class="guide-tool">Adobe Firefly</span> — 참조 이미지에서 "구조" 항목 활성화</li>
          </ul>
        </div>
        <div class="product-guide-section">
          <strong>텍스트 보존 추가 팁</strong>
          <ul>
            <li>프롬프트에 실제 텍스트를 직접 명시: <em>"with text 'BRAND' clearly legible"</em></li>
            <li>생성 후 Inpainting으로 텍스트 영역만 재생성하면 정확도 향상</li>
            <li>네거티브 프롬프트에 <em>altered text, distorted letters, modified logo</em> 추가 권장</li>
          </ul>
        </div>
        <div class="product-guide-warn">
          ⚠ 어떤 AI 도구도 텍스트·로고를 100% 완벽하게 보존하지는 못합니다. 위 방법들을 조합해 사용하세요.
        </div>
      </div>
    </div>
    <div class="field-group">
      <label class="field-label">직접 입력 (입력 시 드롭다운 무시)</label>
      <textarea id="subjectCustom" placeholder="예: a young woman with long black hair, freckles..."></textarea>
    </div>
  `;

  const subSel = body.querySelector('#subjectSelect');
  OPTIONS.subject.forEach(o => {
    const opt = document.createElement('option');
    opt.value = o.value;
    opt.textContent = o.label;
    if (o.value === state.subject) opt.selected = true;
    subSel.appendChild(opt);
  });

  const personDetail = body.querySelector('#personDetail');
  const productDetail = body.querySelector('#productDetail');
  const productGuide = body.querySelector('#productGuide');

  const togglePerson = () => {
    personDetail.classList.toggle('visible', subSel.value === 'person');
    productDetail.classList.toggle('visible', subSel.value === 'product');
  };
  subSel.addEventListener('change', () => {
    state.subject = subSel.value;
    togglePerson();
    updateOutput();
  });
  togglePerson();

  const preserveToggle = body.querySelector('#productPreserveToggle');
  preserveToggle.addEventListener('change', () => {
    state.productPreserve = preserveToggle.checked;
    productGuide.classList.toggle('active', state.productPreserve);
    updateOutput();
  });
  productGuide.classList.toggle('active', state.productPreserve);

  ['gender', 'ethnicity', 'age'].forEach(key => {
    const sel = body.querySelector(`#${key}Select`);
    OPTIONS[key].forEach(o => {
      const opt = document.createElement('option');
      opt.value = o.value;
      opt.textContent = o.label;
      if (o.value === state[key]) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', () => { state[key] = sel.value; updateOutput(); });
  });

  msInstances['expression'] = new MultiSelect({
    container: body.querySelector('#expressionMS'),
    options: OPTIONS.expression,
    stateKey: 'expression',
  });

  body.querySelector('#subjectCustom').addEventListener('input', (e) => {
    state.subjectCustom = e.target.value;
    updateOutput();
  });
}

function renderSection3(body) {
  body.innerHTML = `
    <div class="field-group">
      <label class="field-label">포즈 / 행동</label>
      <div id="poseMS"></div>
    </div>
    <div class="field-group">
      <label class="field-label">직접 입력</label>
      <textarea id="poseCustom" placeholder="예: reading a book on the bench..."></textarea>
    </div>
  `;
  msInstances['pose'] = new MultiSelect({ container: body.querySelector('#poseMS'), options: OPTIONS.pose, stateKey: 'pose' });
  body.querySelector('#poseCustom').addEventListener('input', (e) => { state.poseCustom = e.target.value; updateOutput(); });
}

function renderSection4(body) {
  body.innerHTML = `
    <div class="field-group">
      <label class="field-label">의상 / 스타일링</label>
      <div id="outfitMS"></div>
    </div>
    <div class="field-group">
      <label class="field-label">직접 입력</label>
      <textarea id="outfitCustom" placeholder="예: oversized cream knit sweater, blue jeans..."></textarea>
    </div>
  `;
  msInstances['outfit'] = new MultiSelect({ container: body.querySelector('#outfitMS'), options: OPTIONS.outfit, stateKey: 'outfit' });
  body.querySelector('#outfitCustom').addEventListener('input', (e) => { state.outfitCustom = e.target.value; updateOutput(); });
}

function renderSection5(body) {
  body.innerHTML = `
    <div class="field-group">
      <label class="field-label">장소 유형</label>
      <select id="bgTypeSelect">
        <option value="">선택 안 함</option>
        <option value="indoor">실내</option>
        <option value="outdoor">실외</option>
        <option value="studio">스튜디오</option>
      </select>
    </div>
    <div class="field-group" id="bgSelectWrap" style="display:none">
      <label class="field-label">구체적 장소</label>
      <select id="bgSelect"><option value="">선택 안 함</option></select>
    </div>
    <div class="field-group">
      <label class="field-label">직접 입력 (입력 시 위 선택 무시)</label>
      <textarea id="bgCustomInput" placeholder="예: neon-lit Tokyo alley at night..."></textarea>
    </div>
  `;

  const typeSel = body.querySelector('#bgTypeSelect');
  const bgWrap = body.querySelector('#bgSelectWrap');
  const bgSel = body.querySelector('#bgSelect');

  const populateBg = (type) => {
    bgSel.innerHTML = '<option value="">선택 안 함</option>';
    const map = { indoor: OPTIONS.bgIndoor, outdoor: OPTIONS.bgOutdoor, studio: OPTIONS.bgStudio };
    const opts = map[type] || [];
    opts.forEach(o => {
      const opt = document.createElement('option');
      opt.value = o.value;
      opt.textContent = o.label;
      bgSel.appendChild(opt);
    });
    state.bg = '';
    bgWrap.style.display = opts.length ? 'block' : 'none';
  };

  typeSel.addEventListener('change', () => {
    state.bgType = typeSel.value;
    populateBg(typeSel.value);
    updateOutput();
  });
  bgSel.addEventListener('change', () => { state.bg = bgSel.value; updateOutput(); });
  body.querySelector('#bgCustomInput').addEventListener('input', (e) => {
    state.bgCustom = e.target.value;
    updateOutput();
  });
}

function renderSection6(body) {
  // 6-1 자연광
  const natGroup = document.createElement('div');
  natGroup.className = 'field-group';
  natGroup.innerHTML = '<label class="field-label">자연광 프리셋</label><div id="natLightMS"></div>';
  body.appendChild(natGroup);

  msInstances['naturalLight'] = new MultiSelect({
    container: natGroup.querySelector('#natLightMS'),
    options: OPTIONS.naturalLight,
    stateKey: 'naturalLight',
  });

  const divider = document.createElement('hr');
  divider.style.cssText = 'border:none; border-top:1px solid var(--border); margin:12px 0;';
  body.appendChild(divider);

  // 6-2 스튜디오 조명
  const stLabel = document.createElement('label');
  stLabel.className = 'field-label';
  stLabel.textContent = '스튜디오 3등 조명';
  body.appendChild(stLabel);

  const diagramsDiv = document.createElement('div');
  diagramsDiv.className = 'studio-diagrams';
  diagramsDiv.innerHTML = `
    <div class="diagram-wrap">
      <div class="diagram-label">평면도 (위에서 본 모습)</div>
      <svg id="topViewSVG" class="studio-svg" width="220" height="220" viewBox="0 0 220 220"></svg>
    </div>
    <div class="diagram-wrap">
      <div class="diagram-label">측면도 (앞에서 본 모습)</div>
      <svg id="sideViewSVG" class="studio-svg" width="220" height="130" viewBox="0 0 220 130"></svg>
    </div>
  `;
  body.appendChild(diagramsDiv);

  const cardsDiv = document.createElement('div');
  cardsDiv.className = 'light-cards';
  body.appendChild(cardsDiv);

  const lightRoles = ['Key Light (주 조명)', 'Fill Light (보조)', 'Rim Light (역광)'];
  const lightModLabels = OPTIONS.lightMod;
  const lightModVals = OPTIONS.lightModValues;

  state.lights.forEach((light, i) => {
    const card = document.createElement('div');
    card.className = 'light-card';
    card.innerHTML = `
      <div class="light-card-header">
        <div class="light-dot light-dot-${i+1}"></div>
        <span class="light-card-title">${lightRoles[i]}</span>
        <label class="toggle-switch">
          <input type="checkbox" id="lightOn${i}" ${light.on ? 'checked' : ''}>
          <span class="toggle-slider"></span>
        </label>
      </div>
      <div class="light-card-body${light.on ? '' : ' disabled'}" id="lightBody${i}">
        <div class="light-field" style="grid-column:span 2">
          <label>수식어</label>
          <select id="lightMod${i}">
            ${lightModLabels[i].map((m, j) => `<option value="${lightModVals[i][j]}"${light.mod===lightModVals[i][j]?' selected':''}>${m}</option>`).join('')}
          </select>
        </div>
        <div class="light-field">
          <label>수평각 &nbsp;<span id="lightAngleVal${i}">${light.angle}°</span></label>
          <input type="range" class="light-slider" id="lightAngle${i}" min="0" max="360" step="5" value="${light.angle}">
        </div>
        <div class="light-field">
          <label>거리 &nbsp;<span id="lightDistVal${i}">${light.dist}cm</span></label>
          <input type="range" class="light-slider" id="lightDist${i}" min="50" max="400" step="10" value="${light.dist}">
        </div>
        <div class="light-field">
          <label>높이 &nbsp;<span id="lightHeightVal${i}">${light.height}cm</span></label>
          <input type="range" class="light-slider" id="lightHeight${i}" min="50" max="300" step="10" value="${light.height}">
        </div>
        <div class="light-field">
          <label>색온도 &nbsp;<span id="lightTempVal${i}">${light.temp}K</span></label>
          <input type="range" class="light-slider" id="lightTemp${i}" min="2700" max="7500" step="100" value="${light.temp}">
        </div>
        <div class="light-field" style="grid-column:span 2">
          <label>밝기 &nbsp;<span id="lightBrightVal${i}">${light.brightness}%</span></label>
          <input type="range" class="light-slider" id="lightBright${i}" min="10" max="100" step="5" value="${light.brightness}">
        </div>
      </div>
    `;
    cardsDiv.appendChild(card);

    // ON/OFF 토글
    card.querySelector(`#lightOn${i}`).addEventListener('change', (e) => {
      light.on = e.target.checked;
      card.querySelector(`#lightBody${i}`).classList.toggle('disabled', !light.on);
      updateTopViewSVG();
      updateSideViewSVG();
      updateOutput();
    });

    // 수식어
    card.querySelector(`#lightMod${i}`).addEventListener('change', (e) => {
      light.mod = e.target.value;
      updateOutput();
    });

    // 슬라이더 5개
    const sliders = [
      { id: `lightAngle${i}`,  key: 'angle',      valId: `lightAngleVal${i}`,  unit: '°'  },
      { id: `lightDist${i}`,   key: 'dist',       valId: `lightDistVal${i}`,   unit: 'cm' },
      { id: `lightHeight${i}`, key: 'height',     valId: `lightHeightVal${i}`, unit: 'cm' },
      { id: `lightTemp${i}`,   key: 'temp',       valId: `lightTempVal${i}`,   unit: 'K'  },
      { id: `lightBright${i}`, key: 'brightness', valId: `lightBrightVal${i}`, unit: '%'  },
    ];

    sliders.forEach(({ id, key, valId, unit }) => {
      const slider = card.querySelector(`#${id}`);
      if (!slider) return;
      slider.addEventListener('input', () => {
        light[key] = parseInt(slider.value);
        const valEl = card.querySelector(`#${valId}`);
        if (valEl) valEl.textContent = light[key] + unit;
        updateTopViewSVG();
        updateSideViewSVG();
        updateOutput();
      });
    });
  });

  setTimeout(() => { updateTopViewSVG(); updateSideViewSVG(); }, 0);
}

function renderSection7(body) {
  body.innerHTML = `
    <div class="field-group">
      <label class="field-label">카메라 바디</label>
      <select id="cameraSelect"><option value="">선택 안 함</option></select>
    </div>
    <div class="field-group">
      <label class="field-label">렌즈</label>
      <select id="lensSelect"><option value="">선택 안 함</option></select>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <div class="field-group">
        <label class="field-label">조리개</label>
        <select id="apertureSelect"><option value="">선택 안 함</option></select>
      </div>
      <div class="field-group">
        <label class="field-label">ISO</label>
        <select id="isoSelect"><option value="">선택 안 함</option></select>
      </div>
    </div>
    <div class="field-group">
      <label class="field-label">렌즈 효과</label>
      <div id="lensFxMS"></div>
    </div>
  `;
  [['camera','#cameraSelect'],['lens','#lensSelect'],['aperture','#apertureSelect'],['iso','#isoSelect']]
    .forEach(([key, selId]) => {
      const el = body.querySelector(selId);
      OPTIONS[key].forEach(o => {
        const opt = document.createElement('option');
        opt.value = o.value;
        opt.textContent = o.label;
        el.appendChild(opt);
      });
      el.addEventListener('change', () => { state[key] = el.value; updateOutput(); });
    });
  msInstances['lensFx'] = new MultiSelect({ container: body.querySelector('#lensFxMS'), options: OPTIONS.lensFx, stateKey: 'lensFx' });
}

function renderSection8(body) {
  body.innerHTML = `
    <div class="field-group">
      <label class="field-label">샷 사이즈</label>
      <select id="shotSizeSelect"><option value="">선택 안 함</option></select>
    </div>
  `;
  const shotSel = body.querySelector('#shotSizeSelect');
  OPTIONS.shotSize.forEach(o => {
    const opt = document.createElement('option');
    opt.value = o.value;
    opt.textContent = o.label;
    shotSel.appendChild(opt);
  });
  shotSel.addEventListener('change', () => { state.shotSize = shotSel.value; updateOutput(); });

  // 빠른 앵글 버튼
  const quickDiv = document.createElement('div');
  quickDiv.className = 'field-group';
  quickDiv.innerHTML = '<label class="field-label">빠른 앵글 설정</label>';
  const quickBtns = document.createElement('div');
  quickBtns.className = 'angle-quick-btns';
  const quickAngles = [
    { label: '정면',   hAngle: 0,   vAngle: 0   },
    { label: '측면(우)', hAngle: 90,  vAngle: 0   },
    { label: '뒷면',   hAngle: 180, vAngle: 0   },
    { label: '측면(좌)', hAngle: 270, vAngle: 0   },
    { label: '탑 뷰',  hAngle: 0,   vAngle: 270 },
    { label: '로우 앵글', hAngle: 0, vAngle: 45  },
    { label: '하이 앵글', hAngle: 0, vAngle: 315 },
  ];
  quickAngles.forEach(q => {
    const btn = document.createElement('button');
    btn.className = 'btn btn-sm btn-outline angle-quick-btn';
    btn.textContent = q.label;
    btn.addEventListener('click', () => {
      state.hAngle = q.hAngle;
      state.vAngle = q.vAngle;
      // 슬라이더 + 값 표시 동기화
      const hSlider = document.getElementById('hAngleSlider');
      const vSlider = document.getElementById('vAngleSlider');
      const hVal    = document.getElementById('hAngleVal');
      const vVal    = document.getElementById('vAngleVal');
      if (hSlider) { hSlider.value = q.hAngle; hVal.textContent = q.hAngle + '°'; }
      if (vSlider) { vSlider.value = q.vAngle; vVal.textContent = q.vAngle + '°'; }
      updateHAngleSVG();
      updateVAngleSVG();
      if (_viewer3d) _viewer3d.setState(state);
      updateOutput();
    });
    quickBtns.appendChild(btn);
  });
  quickDiv.appendChild(quickBtns);
  body.appendChild(quickDiv);

  // 앵글 다이어그램
  const angDiv = document.createElement('div');
  angDiv.className = 'angle-diagrams';
  angDiv.innerHTML = `
    <div class="angle-wrap">
      <div class="diagram-label">수평 앵글 (0°=정면, 180°=후면)</div>
      <svg id="hAngleSVG" class="angle-svg" width="160" height="160" viewBox="0 0 160 160"></svg>
      <div class="slider-group" style="margin-top:6px">
        <div class="slider-row">
          <span class="slider-label">수평각</span>
          <input type="range" class="slider-input" id="hAngleSlider" min="0" max="360" step="5" value="${state.hAngle}">
          <span class="slider-value" id="hAngleVal">${state.hAngle}°</span>
        </div>
      </div>
    </div>
    <div class="angle-wrap">
      <div class="diagram-label">수직 앵글 (0°=아이레벨, 270°=조감, 90°=거미)</div>
      <svg id="vAngleSVG" class="angle-svg" width="160" height="160" viewBox="0 0 160 160"></svg>
      <div class="slider-group" style="margin-top:6px">
        <div class="slider-row">
          <span class="slider-label">수직각</span>
          <input type="range" class="slider-input" id="vAngleSlider" min="0" max="360" step="5" value="${state.vAngle}">
          <span class="slider-value" id="vAngleVal">${state.vAngle}°</span>
        </div>
      </div>
    </div>
  `;
  body.appendChild(angDiv);

  angDiv.querySelector('#hAngleSlider').addEventListener('input', (e) => {
    state.hAngle = parseInt(e.target.value);
    angDiv.querySelector('#hAngleVal').textContent = state.hAngle + '°';
    updateHAngleSVG();
    updateOutput();
  });
  angDiv.querySelector('#vAngleSlider').addEventListener('input', (e) => {
    state.vAngle = parseInt(e.target.value);
    angDiv.querySelector('#vAngleVal').textContent = state.vAngle + '°';
    updateVAngleSVG();
    updateOutput();
  });

  // 카메라-피사체 거리
  const distDiv = document.createElement('div');
  distDiv.className = 'field-group';
  distDiv.innerHTML = `
    <label class="field-label">카메라-피사체 거리</label>
    <div class="slider-group">
      <div class="slider-row">
        <span class="slider-label">거리</span>
        <input type="range" class="slider-input" id="camDistSlider" min="30" max="1000" step="10" value="${state.camDist || 100}">
        <span class="slider-value" id="camDistVal">${state.camDist > 0 ? formatCamDist(state.camDist) : '미설정'}</span>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text3);margin-top:2px;padding:0 2px">
        <span>30cm</span><span>1m</span><span>2m</span><span>5m</span><span>10m</span>
      </div>
    </div>
    <button class="btn btn-sm btn-outline" id="camDistClear" style="margin-top:6px">거리 미설정</button>
  `;
  body.appendChild(distDiv);

  const distSlider = distDiv.querySelector('#camDistSlider');
  const distVal = distDiv.querySelector('#camDistVal');
  const distClear = distDiv.querySelector('#camDistClear');

  distSlider.addEventListener('input', () => {
    state.camDist = parseInt(distSlider.value);
    distVal.textContent = formatCamDist(state.camDist);
    updateOutput();
  });
  distClear.addEventListener('click', () => {
    state.camDist = 0;
    distSlider.value = 100;
    distVal.textContent = '미설정';
    updateOutput();
  });

  setTimeout(() => { updateHAngleSVG(); updateVAngleSVG(); }, 0);
}

function renderSection9(body) {
  body.innerHTML = `
    <div class="field-group">
      <label class="field-label">색감 / 분위기</label>
      <div id="colorToneMS"></div>
    </div>
    <div class="field-group">
      <label class="field-label">필름 룩</label>
      <select id="filmSelect"><option value="">선택 안 함</option></select>
    </div>
  `;
  msInstances['colorTone'] = new MultiSelect({ container: body.querySelector('#colorToneMS'), options: OPTIONS.colorTone, stateKey: 'colorTone' });
  const filmSel = body.querySelector('#filmSelect');
  OPTIONS.film.forEach(o => {
    const opt = document.createElement('option');
    opt.value = o.value;
    opt.textContent = o.label;
    filmSel.appendChild(opt);
  });
  filmSel.addEventListener('change', () => { state.film = filmSel.value; updateOutput(); });
}

function renderSection10(body) {
  body.innerHTML = `
    <div class="field-group">
      <label class="field-label">품질 키워드</label>
      <div class="checkbox-grid" id="qualityGrid"></div>
    </div>
    <div class="field-group">
      <label class="field-label">화면 비율</label>
      <select id="ratioSelect"><option value="">선택 안 함</option></select>
    </div>
  `;
  const grid = body.querySelector('#qualityGrid');
  OPTIONS.quality.forEach(o => {
    const chip = document.createElement('span');
    chip.className = 'checkbox-chip' + (state.quality.includes(o.value) ? ' checked' : '');
    chip.textContent = o.label;
    chip.addEventListener('click', () => {
      const idx = state.quality.indexOf(o.value);
      if (idx === -1) { state.quality.push(o.value); chip.classList.add('checked'); }
      else { state.quality.splice(idx, 1); chip.classList.remove('checked'); }
      updateOutput();
    });
    grid.appendChild(chip);
  });
  const ratioSel = body.querySelector('#ratioSelect');
  OPTIONS.ratio.forEach(o => {
    const opt = document.createElement('option');
    opt.value = o.value;
    opt.textContent = o.label;
    ratioSel.appendChild(opt);
  });
  ratioSel.addEventListener('change', () => { state.ratio = ratioSel.value; updateOutput(); });
}

function renderSection11(body) {
  body.innerHTML = `
    <div class="field-group">
      <label class="field-label">네거티브 키워드</label>
      <div class="checkbox-grid" id="negativeGrid"></div>
    </div>
    <div class="field-group">
      <label class="field-label">직접 입력</label>
      <textarea id="negativeCustom" placeholder="추가 네거티브 키워드..."></textarea>
    </div>
  `;
  const grid = body.querySelector('#negativeGrid');
  OPTIONS.negative.forEach(o => {
    const chip = document.createElement('span');
    chip.className = 'checkbox-chip' + (state.negative.includes(o.value) ? ' checked' : '');
    chip.textContent = o.label;
    chip.addEventListener('click', () => {
      const idx = state.negative.indexOf(o.value);
      if (idx === -1) { state.negative.push(o.value); chip.classList.add('checked'); }
      else { state.negative.splice(idx, 1); chip.classList.remove('checked'); }
      updateOutput();
    });
    grid.appendChild(chip);
  });
  body.querySelector('#negativeCustom').addEventListener('input', (e) => {
    state.negativeCustom = e.target.value;
    updateOutput();
  });
}

// ── 8. 출력 렌더러 ───────────────────────────────────────────
let _viewer3d = null;

function updateOutput() {
  const parts = buildPromptParts();
  const negText = buildNegativeText();
  // 3D 뷰어 실시간 동기화
  if (_viewer3d) _viewer3d.setState(state);
  const content = document.getElementById('outputContent');
  const negDiv = document.getElementById('outputNegative');

  if (state.outputMode === 'split') {
    content.innerHTML = '';
    if (parts.length === 0) {
      content.innerHTML = '<div class="output-empty">섹션에서 옵션을 선택하면 프롬프트가 생성됩니다.</div>';
    } else {
      parts.forEach(p => {
        const line = document.createElement('div');
        line.className = 'output-line';

        const tag = document.createElement('span');
        tag.className = 'output-tag';
        tag.textContent = p.tag;

        const ta = document.createElement('textarea');
        ta.className = 'output-text';
        ta.value = p.text;
        ta.rows = 1;
        // 자동 높이 조절
        const autoHeight = () => {
          ta.style.height = 'auto';
          ta.style.height = ta.scrollHeight + 'px';
        };
        ta.addEventListener('input', autoHeight);
        setTimeout(autoHeight, 0);

        const copyBtn = document.createElement('button');
        copyBtn.className = 'output-copy-btn';
        copyBtn.textContent = '복사';
        copyBtn.addEventListener('click', () => copyText(ta.value, copyBtn));

        line.appendChild(tag);
        line.appendChild(ta);
        line.appendChild(copyBtn);
        content.appendChild(line);
      });
    }
  } else {
    // 전체 보기
    content.innerHTML = '';
    const ta = document.createElement('textarea');
    ta.className = 'output-full-textarea';
    ta.value = parts.map(p => p.text).join(', ');
    content.appendChild(ta);
  }

  // 네거티브
  if (negText) {
    negDiv.innerHTML = `
      <span class="negative-label">Negative</span>
      <span class="negative-text">${negText}</span>
      <button class="negative-copy-btn" id="negCopyBtn">복사</button>
    `;
    negDiv.querySelector('#negCopyBtn').addEventListener('click', (e) => {
      copyText(negText, e.target);
    });
    negDiv.style.display = 'flex';
  } else {
    negDiv.innerHTML = '';
    negDiv.style.display = 'none';
  }
}

// ── 9. 앱 초기화 ─────────────────────────────────────────────
function initApp() {
  const container  = document.getElementById('sectionsContainer');
  const sidebarNav = document.getElementById('sidebarNav');

  // 필수 요소 없으면 중단
  if (!container) return;

  const SVG = {
    base:        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    detail:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    subject:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    pose:        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4" r="2"/><path d="M15 21v-6l2-4H7l2 4v6"/><path d="M9 21v-4"/><path d="M15 21v-4"/></svg>`,
    outfit:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z"/></svg>`,
    background:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
    camera:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
    composition: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`,
    lighting:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
    color:       `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r="2.5"/><circle cx="19" cy="13" r="2.5"/><circle cx="6" cy="14" r="2.5"/><circle cx="10.5" cy="20" r="2.5"/><circle cx="12" cy="12" r="4"/></svg>`,
    quality:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
    negative:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>`,
  };

  const sections = [
    { id: 'sec-0',  icon: SVG.base,        title: 'Base Prompt',    subtitle: '항상 맨 앞에 삽입되는 기본 지시문',      stars: '★★★', fn: renderSection0  },
    { id: 'sec-a',  icon: SVG.detail,      title: 'Photo Details',  subtitle: '피부·눈·머리카락 등 실사 텍스처 선택',   stars: '★★★', fn: renderSectionA  },
    { id: 'sec-2',  icon: SVG.subject,     title: 'Subject',        subtitle: '인물·제품 등 주요 피사체 설정',           stars: '',     fn: renderSection2  },
    { id: 'sec-3',  icon: SVG.pose,        title: 'Pose & Action',  subtitle: '피사체의 자세와 동작 설정',               stars: '',     fn: renderSection3  },
    { id: 'sec-4',  icon: SVG.outfit,      title: 'Outfit',         subtitle: '의상 종류와 스타일 설정',                 stars: '',     fn: renderSection4  },
    { id: 'sec-5',  icon: SVG.background,  title: 'Background',     subtitle: '촬영 배경과 환경 설정',                   stars: '',     fn: renderSection5  },
    { id: 'sec-7',  icon: SVG.camera,      title: 'Camera & Lens',  subtitle: '카메라 바디, 렌즈, 조리개 설정',          stars: '',     fn: renderSection7  },
    { id: 'sec-8',  icon: SVG.composition, title: 'Composition',    subtitle: '샷 사이즈, 수평·수직 앵글 설정',          stars: '★',    fn: renderSection8  },
    { id: 'sec-6',  icon: SVG.lighting,    title: 'Lighting',       subtitle: '자연광·스튜디오 조명 세팅',               stars: '★',    fn: renderSection6  },
    { id: 'sec-9',  icon: SVG.color,       title: 'Color & Mood',   subtitle: '색조, 필름 룩, 전체 분위기 설정',         stars: '',     fn: renderSection9  },
    { id: 'sec-10', icon: SVG.quality,     title: 'Quality',        subtitle: '해상도, 디테일 레벨, 화면 비율 설정',     stars: '',     fn: renderSection10 },
    { id: 'sec-11', icon: SVG.negative,    title: 'Negative',       subtitle: '생성에서 제외할 요소 설정',               stars: '',     fn: renderSection11 },
  ];

  // ── 섹션 활성화 ──
  function activateSection(id) {
    const sec = sections.find(s => s.id === id);

    // 사이드바 활성 상태 (사이드바가 있는 레이아웃에서만)
    if (sidebarNav) {
      sidebarNav.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.id === id);
      });
    }

    // 패널 표시/숨김
    container.querySelectorAll('.section-panel').forEach(panel => {
      panel.classList.toggle('active', panel.dataset.id === id);
    });

    // 헤더 업데이트
    if (sec) {
      const iconEl     = document.getElementById('contentIcon');
      const titleEl    = document.getElementById('contentTitle');
      const subtitleEl = document.getElementById('contentSubtitle');
      if (iconEl)     iconEl.innerHTML       = sec.icon;
      if (titleEl)    titleEl.textContent    = sec.title;
      if (subtitleEl) subtitleEl.textContent = sec.subtitle;
    }
  }

  // ── 사이드바 + 패널 생성 ──
  sections.forEach(sec => {
    // 사이드바 메뉴 아이템 (사이드바가 있는 레이아웃에서만)
    if (sidebarNav) {
      const navItem = document.createElement('div');
      navItem.className  = 'nav-item';
      navItem.dataset.id = sec.id;
      navItem.innerHTML  = `
        <span class="nav-item-icon">${sec.icon}</span>
        <span class="nav-item-label">${sec.title}</span>
        ${sec.id === 'sec-a' ? '<span class="nav-badge"></span>' : ''}
        ${sec.stars ? `<span class="nav-item-stars">${sec.stars}</span>` : ''}
      `;
      navItem.addEventListener('click', () => activateSection(sec.id));
      sidebarNav.appendChild(navItem);
    }

    // 섹션 패널
    const panel = document.createElement('div');
    panel.className  = 'section-panel panel-card';
    panel.dataset.id = sec.id;
    try {
      sec.fn(panel);
    } catch (e) {
      console.error('[NanoBanana] 섹션 렌더 오류 (' + sec.id + '):', e);
      panel.innerHTML = '<div class="field-hint" style="color:var(--danger)">⚠ 섹션 로드 중 오류 발생 — 콘솔을 확인하세요.</div>';
    }
    container.appendChild(panel);
  });

  // 첫 번째 섹션 활성화 (항상 실행)
  activateSection(sections[0].id);

  // 전체 복사
  document.getElementById('copyAll').addEventListener('click', (e) => {
    const parts = buildPromptParts();
    copyText(parts.map(p => p.text).join(', '), e.target);
  });

  // 출력 모드 토글
  document.getElementById('toggleOutputMode').addEventListener('click', (e) => {
    state.outputMode = state.outputMode === 'split' ? 'full' : 'split';
    e.target.textContent = state.outputMode === 'split' ? '전체 보기' : '구분 보기';
    updateOutput();
  });

  // 테마 토글
  document.getElementById('themeToggle').addEventListener('click', (e) => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
    e.target.textContent = isDark ? '🌙' : '☀️';
  });

  // 전체 초기화
  document.getElementById('resetAll').addEventListener('click', () => {
    if (!confirm('모든 설정을 초기화하시겠습니까?')) return;
    // Portal 드롭다운 정리
    Object.values(msInstances).forEach(ms => ms.destroy());
    location.reload();
  });

  // 외부 클릭 → 모든 MultiSelect 닫기
  document.addEventListener('click', () => {
    Object.values(msInstances).forEach(ms => ms.close());
  });

  // 스크롤 시 드롭다운 닫기
  document.getElementById('sectionsContainer').addEventListener('scroll', () => {
    Object.values(msInstances).forEach(ms => ms.close());
  }, { passive: true });

  // 3D 뷰어 초기화 (인라인 고정)
  const canvas = document.getElementById('viewer3dCanvas');
  if (canvas) {
    _viewer3d = new Viewer3D(canvas);
  }
  document.getElementById('viewer3dReset').addEventListener('click', () => {
    if (_viewer3d) _viewer3d.resetView();
  });

  // 초기 출력 렌더링
  updateOutput();
}

document.addEventListener('DOMContentLoaded', () => {
  initApp();
  if (typeof initImporter === 'function') initImporter();
});
