// ============================================================
// NanoBanana Prompt Generator — Importer v3.0
// 외부 프롬프트 텍스트 → NanoBanana 형식 변환
// 텍스트 붙여넣기 / 로컬 파일 (.txt .md)
// ============================================================

const NB_SETTINGS_KEY = 'nb_settings';

function getNBSettings() {
  try { return JSON.parse(localStorage.getItem(NB_SETTINGS_KEY) || '{}'); }
  catch { return {}; }
}
function saveNBSettings(obj) {
  localStorage.setItem(NB_SETTINGS_KEY, JSON.stringify({ ...getNBSettings(), ...obj }));
}

// ════════════════════════════════════════════════════════════
// 초기화
// ════════════════════════════════════════════════════════════
function initImporter() {

  // ── Import 모달 HTML ───────────────────────────────────────
  const modal = document.createElement('div');
  modal.id = 'importModal';
  modal.className = 'import-modal-overlay';
  modal.innerHTML = `
    <div class="import-modal">
      <div class="import-modal-header">
        <span class="import-modal-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Import Prompt
        </span>
        <button class="import-modal-close" id="importClose">✕</button>
      </div>

      <div class="import-tabs">
        <button class="import-tab active" data-tab="paste">✏️ 텍스트 붙여넣기</button>
        <button class="import-tab" data-tab="file">📁 파일 업로드</button>
      </div>

      <!-- 텍스트 붙여넣기 탭 -->
      <div class="import-tab-content" id="importTabPaste">
        <textarea class="import-textarea" id="importTextarea"
          placeholder="외부 프롬프트를 여기에 붙여넣으세요...&#10;&#10;예시:&#10;ultra-realistic photo of a young Korean woman wearing casual outfit, standing in a park, golden hour lighting, Canon EOS R5, 85mm lens, f/1.8, warm tones, 8K, highly detailed"></textarea>
      </div>

      <!-- 파일 업로드 탭 -->
      <div class="import-tab-content hidden" id="importTabFile">
        <div class="import-dropzone" id="importDropzone">
          <div class="import-dropzone-icon">📄</div>
          <div class="import-dropzone-text">파일을 드래그하거나 클릭하여 업로드</div>
          <div class="import-dropzone-sub">.txt · .md 지원</div>
          <input type="file" id="importFileInput" accept=".txt,.md" style="display:none">
        </div>
        <div class="import-file-preview hidden" id="importFilePreview">
          <div class="import-file-info">
            <span class="import-file-name" id="importFileName"></span>
            <button class="import-file-clear" id="importFileClear" title="파일 제거">✕</button>
          </div>
          <textarea class="import-textarea" id="importFileText" style="height:140px"></textarea>
        </div>
      </div>

      <div class="import-actions">
        <button class="btn btn-outline btn-sm" id="importCancel">취소</button>
        <button class="btn btn-primary" id="importApply">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          변환 적용
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  // ── 사이드바 버튼 클릭 이벤트 ──
  const openBtn = document.getElementById('openImport');
  if (openBtn) openBtn.addEventListener('click', openImportModal);

  // ── 탭 전환 ─────────────────────────────────────────────────
  modal.querySelectorAll('.import-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      modal.querySelectorAll('.import-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const id = 'importTab' + tab.dataset.tab[0].toUpperCase() + tab.dataset.tab.slice(1);
      modal.querySelectorAll('.import-tab-content').forEach(c => c.classList.add('hidden'));
      document.getElementById(id).classList.remove('hidden');
    });
  });

  // ── 모달 열기/닫기 ──────────────────────────────────────────
  function openImportModal() {
    modal.classList.add('active');
    setTimeout(() => document.getElementById('importTextarea').focus(), 50);
  }
  function closeImportModal() { modal.classList.remove('active'); }

  document.getElementById('importClose').addEventListener('click', closeImportModal);
  document.getElementById('importCancel').addEventListener('click', closeImportModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeImportModal(); });

  // ── 로컬 파일 업로드 ────────────────────────────────────────
  const dropzone  = document.getElementById('importDropzone');
  const fileInput = document.getElementById('importFileInput');

  dropzone.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('dragover'); });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
  dropzone.addEventListener('drop', e => {
    e.preventDefault(); dropzone.classList.remove('dragover');
    if (e.dataTransfer.files[0]) loadLocalFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', () => { if (fileInput.files[0]) loadLocalFile(fileInput.files[0]); });
  document.getElementById('importFileClear').addEventListener('click', () => {
    document.getElementById('importFilePreview').classList.add('hidden');
    dropzone.classList.remove('hidden');
    fileInput.value = '';
  });

  // ── 변환 적용 ───────────────────────────────────────────────
  document.getElementById('importApply').addEventListener('click', () => {
    const activeTab = modal.querySelector('.import-tab.active').dataset.tab;
    let text = '';
    if (activeTab === 'paste') {
      text = document.getElementById('importTextarea').value.trim();
    } else {
      text = document.getElementById('importFileText').value.trim();
    }
    if (!text) { alert('텍스트를 입력하거나 파일을 업로드해주세요.'); return; }
    const result = parsePrompt(text);
    applyParsed(result);
    closeImportModal();
    showImportToast(result);
  });
}

// ── 로컬 파일 읽기 ──────────────────────────────────────────
function loadLocalFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (!['txt', 'md'].includes(ext)) { alert('.txt 또는 .md 파일만 지원합니다.'); return; }
  const reader = new FileReader();
  reader.onload = e => {
    document.getElementById('importFileName').textContent = '📄 ' + file.name;
    const ta = document.getElementById('importFileText');
    ta.value = e.target.result;
    ta.removeAttribute('readonly');
    document.getElementById('importFilePreview').classList.remove('hidden');
    document.getElementById('importDropzone').classList.add('hidden');
  };
  reader.readAsText(file, 'UTF-8');
}

// ════════════════════════════════════════════════════════════
// 파싱 로직
// ════════════════════════════════════════════════════════════
function parsePrompt(text) {
  const t = text.toLowerCase();
  const matched = {};

  // Base
  const baseKw = ['ultra-realistic', 'hyperrealistic', 'photorealistic', 'cinematic film still', 'fashion editorial', 'product photography', 'not ai generated', 'dslr'];
  const baseParts = baseKw.filter(kw => t.includes(kw));
  if (baseParts.length) {
    const preset = OPTIONS.basePresets.find(p => t.includes(p.value.substring(0, 18).toLowerCase()));
    matched.base = preset ? preset.value : baseParts.slice(0, 3).join(', ');
  }

  // Subject
  if      (/\b(woman|female|girl|lady)\b/.test(t))  matched.gender = 'a woman';
  else if (/\b(man|male|boy|gentleman)\b/.test(t))  matched.gender = 'a man';
  else if (/\bchild\b/.test(t))                      matched.gender = 'a child';

  if      (t.includes('korean'))                     matched.ethnicity = 'Korean';
  else if (/east\s*asian|chinese|japanese/.test(t))  matched.ethnicity = 'East Asian';
  else if (/caucasian|western person/.test(t))        matched.ethnicity = 'Caucasian';

  const ageRules = [
    [/\b(5.year.old|young child|little (boy|girl))\b/, '5-year-old child'],
    [/\b(teen|teenager|teenage|adolescent)\b/,          'teenage'],
    [/\b(20s|20.year|twenties|young adult)\b/,          '20-year-old'],
    [/\b(30s|30.year|thirties)\b/,                      '30-year-old'],
    [/\b(40s|40.year|forties)\b/,                       '40-year-old'],
    [/\b(50s|50.year|fifties|middle.aged)\b/,           '50-year-old'],
    [/\b(elder|elderly|senior|old man|old woman)\b/,    'elderly'],
  ];
  for (const [rx, val] of ageRules) { if (rx.test(t)) { matched.age = val; break; } }
  if (matched.gender || matched.ethnicity || matched.age) matched.subjectType = 'person';
  else if (/\bproduct\b/.test(t))   matched.subjectType = 'product';
  else if (/\blandscape|scenery\b/.test(t)) matched.subjectType = 'landscape scenery';

  // Pose
  const poseRules = [
    [/\bstanding\b/, 'standing upright'], [/\bsitting\b/, 'sitting'],
    [/\bwalking\b/, 'walking'],           [/\brunning\b/, 'running'],
    [/\b(looking at|facing) camera\b/, 'looking directly at camera'],
    [/\blooking away\b/, 'looking away from camera'],
    [/\blooking back\b/, 'looking back over shoulder'],
    [/\barms crossed\b/, 'arms crossed'], [/\blying (down|on)\b/, 'lying down'],
    [/\bjumping\b/, 'jumping in the air'], [/\bdancing\b/, 'dancing'],
  ];
  const poses = [];
  for (const [rx, val] of poseRules) { if (rx.test(t)) poses.push(val); }
  if (poses.length) matched.pose = poses;

  // Outfit
  const outfitRules = [
    [/\bcasual (outfit|wear)\b/, 'casual outfit'], [/\bformal suit\b/, 'formal suit'],
    [/\bbusiness casual\b/, 'business casual attire'], [/\bstreetwear\b/, 'streetwear'],
    [/\bhanbok\b/, 'traditional hanbok'], [/\bathletic|sportswear\b/, 'athletic sportswear'],
    [/\b(summer )?dress\b/, 'summer dress'], [/\bmini skirt\b/, 'mini skirt with top'],
    [/\b(blue )?denim jeans\b|\bjeans\b/, 'blue denim jeans'], [/\bhoodie\b/, 'oversized hoodie'],
    [/\bknit sweater\b|\bsweater\b/, 'knit sweater'], [/\blinen shirt\b/, 'linen shirt'],
    [/\bwhite (button.up|shirt)\b/, 'crisp white button-up shirt'], [/\bblazer\b/, 'tailored blazer'],
    [/\btrench coat\b/, 'trench coat'], [/\bleather jacket\b/, 'leather jacket'],
    [/\bdenim jacket\b/, 'denim jacket'], [/\bpuffer\b/, 'down puffer jacket'],
    [/\bswimwear\b/, 'swimwear'], [/\bschool uniform\b/, 'school uniform'],
  ];
  const outfits = [];
  for (const [rx, val] of outfitRules) { if (rx.test(t)) outfits.push(val); }
  if (outfits.length) matched.outfit = outfits;

  // Background
  const bgRules = [
    [/\bcozy cafe\b|\bcafe\b/, 'in a cozy cafe'], [/\blibrary\b/, 'in a library'],
    [/\bliving room\b/, 'in a modern living room'], [/\bkitchen\b/, 'in a kitchen'],
    [/\bhotel (lobby|room)\b/, 'in a hotel lobby'], [/\bmuseum|gallery\b/, 'in a museum gallery'],
    [/\bcity street|urban street\b/, 'on a city street'], [/\bbeach\b/, 'at the beach'],
    [/\bforest|woods\b/, 'in a forest'], [/\bflower field|garden\b/, 'in a flower field'],
    [/\brooftop\b/, 'on a rooftop'], [/\b(in a )?park\b/, 'in a park'],
    [/\bwhite (seamless|studio|background)\b/, 'in a white seamless studio'],
    [/\bblack (studio|background)\b/, 'in a black studio'],
    [/\bgray (studio|background)\b/, 'in a gray studio'],
    [/\blake\b/, 'at a lake'], [/\brainy alley|rainy\b/, 'in a rainy alley'],
    [/\bsubway\b/, 'in a subway station'], [/\bmountain\b/, 'on a mountain trail'],
  ];
  for (const [rx, val] of bgRules) { if (rx.test(t)) { matched.bg = val; break; } }

  // Lighting
  const lightRules = [
    [/\bgolden hour\b/, 'golden hour sunlight'], [/\bsoft natural light\b/, 'soft natural light'],
    [/\bbacklit\b/, 'backlit'], [/\bneon.lit|neon light\b/, 'neon-lit night'],
    [/\bovercast|cloudy\b/, 'overcast diffused light'], [/\bblue hour|twilight\b/, 'blue hour twilight'],
    [/\bmidday sun|harsh sun\b/, 'harsh midday sun'],
  ];
  const lights = [];
  for (const [rx, val] of lightRules) { if (rx.test(t)) lights.push(val); }
  if (lights.length) matched.naturalLight = lights;

  // Camera
  const cameraRules = [
    [/\bcanon (eos )?r5\b/, 'shot on Canon EOS R5'], [/\bsony a7\s*(iv|4)\b/, 'shot on Sony A7IV'],
    [/\bnikon z9\b/, 'shot on Nikon Z9'], [/\bfujifilm?\s*x.?t5\b/, 'shot on Fujifilm X-T5'],
    [/\bhasselblad\b/, 'shot on Hasselblad X2D'], [/\bleica\b/, 'shot on Leica M11'],
  ];
  for (const [rx, val] of cameraRules) { if (rx.test(t)) { matched.camera = val; break; } }

  // Lens
  const lensRules = [
    [/\b24mm\b/, '24mm wide-angle lens'], [/\b35mm\b/, '35mm lens'],
    [/\b50mm\b/, '50mm f/1.2 lens'], [/\b85mm\b/, '85mm f/1.4 lens'],
    [/\b135mm\b/, '135mm telephoto lens'], [/\bmacro lens\b/, 'macro lens'],
  ];
  for (const [rx, val] of lensRules) { if (rx.test(t)) { matched.lens = val; break; } }

  const aperMatch = text.match(/f\/(\d+\.?\d*)/i);
  if (aperMatch) matched.aperture = `f/${aperMatch[1]} aperture`;
  const isoMatch  = text.match(/\bISO\s*(\d+)/i);
  if (isoMatch)   matched.iso = `ISO ${isoMatch[1]}`;

  // Lens FX
  const lensFxRules = [
    [/\bshallow (depth of field|dof)\b/, 'shallow depth of field'], [/\bbokeh\b/, 'bokeh background'],
    [/\bsharp focus\b/, 'sharp focus'], [/\bfilm grain\b/, 'film grain'],
    [/\blens flare\b/, 'lens flare'], [/\bmotion blur\b/, 'motion blur'],
  ];
  const lensFx = [];
  for (const [rx, val] of lensFxRules) { if (rx.test(t)) lensFx.push(val); }
  if (lensFx.length) matched.lensFx = lensFx;

  // Shot size
  const shotRules = [
    [/\bextreme close.?up\b/, 'extreme close-up'], [/\bclose.?up\b/, 'close-up portrait'],
    [/\bmedium shot\b/, 'medium shot'], [/\bfull body\b/, 'full body shot'], [/\bwide shot\b/, 'wide shot'],
  ];
  for (const [rx, val] of shotRules) { if (rx.test(t)) { matched.shotSize = val; break; } }

  // Color
  const colorRules = [
    [/\bwarm (tones?|colors?)\b/, 'warm tones'], [/\bcool (tones?|desaturated)\b/, 'cool desaturated tones'],
    [/\bhigh contrast\b/, 'high contrast'], [/\bearthy|muted tones?\b/, 'muted earthy tones'],
    [/\bvibrant|saturated colors?\b/, 'vibrant saturated colors'], [/\bmoody|dark tones?\b/, 'moody dark tones'],
    [/\bpastel\b/, 'pastel soft palette'],
  ];
  const colors = [];
  for (const [rx, val] of colorRules) { if (rx.test(t)) colors.push(val); }
  if (colors.length) matched.colorTone = colors;

  // Film
  const filmRules = [
    [/\bportra\s*400\b|kodak portra\b/, 'Kodak Portra 400 color tones'],
    [/\bektar\s*100\b/, 'Kodak Ektar 100 color tones'],
    [/\bpro 400h\b|fuji pro 400\b/, 'Fujifilm Pro 400H tones'],
    [/\bcinestill\s*800\b/, 'CineStill 800T tungsten tones'],
    [/\bilford\b|hp5\b|black and white\b/, 'Ilford HP5 black and white'],
    [/\bkodak gold\s*200\b/, 'Kodak Gold 200 tones'],
    [/\bsuperia\s*400\b/, 'Fujifilm Superia 400 tones'],
  ];
  for (const [rx, val] of filmRules) { if (rx.test(t)) { matched.film = val; break; } }

  // Quality
  const qualityRules = [
    [/\bhighly detailed\b/, 'highly detailed'], [/\b8k\b/, '8K'],
    [/\braw photo\b/, 'RAW photo'], [/\bprofessional photography\b/, 'professional photography'],
    [/\bmasterpiece\b/, 'masterpiece'],
  ];
  const quality = [];
  for (const [rx, val] of qualityRules) { if (rx.test(t)) quality.push(val); }
  if (quality.length) matched.quality = quality;

  const ratioMatch = text.match(/--ar\s*(\d+:\d+)/i);
  if (ratioMatch) matched.ratio = `--ar ${ratioMatch[1]}`;

  const negMatch = text.match(/negative\s*(?:prompt)?\s*[:\-]\s*(.+)/i);
  if (negMatch) matched.negativeCustom = negMatch[1].split(',').map(s => s.trim()).filter(Boolean).join(', ');

  return { matched, count: Object.keys(matched).length };
}

// ── state 적용 ──────────────────────────────────────────────
function applyParsed({ matched: m }) {
  if (m.base)           state.base          = m.base;
  if (m.subjectType)    state.subject       = m.subjectType;
  if (m.gender)         state.gender        = m.gender;
  if (m.ethnicity)      state.ethnicity     = m.ethnicity;
  if (m.age)            state.age           = m.age;
  if (m.pose)           state.pose          = [...new Set(m.pose)];
  if (m.outfit)         state.outfit        = [...new Set(m.outfit)];
  if (m.bg)             state.bgCustom      = m.bg;
  if (m.naturalLight)   state.naturalLight  = [...new Set(m.naturalLight)];
  if (m.camera)         state.camera        = m.camera;
  if (m.lens)           state.lens          = m.lens;
  if (m.aperture)       state.aperture      = m.aperture;
  if (m.iso)            state.iso           = m.iso;
  if (m.lensFx)         state.lensFx        = [...new Set(m.lensFx)];
  if (m.shotSize)       state.shotSize      = m.shotSize;
  if (m.colorTone)      state.colorTone     = [...new Set(m.colorTone)];
  if (m.film)           state.film          = m.film;
  if (m.quality)        state.quality       = [...new Set(m.quality)];
  if (m.ratio)          state.ratio         = m.ratio;
  if (m.negativeCustom) state.negativeCustom = m.negativeCustom;
  if (typeof updateOutput === 'function') updateOutput();
}

// ── 토스트 알림 ─────────────────────────────────────────────
function showImportToast({ matched: m, count }) {
  const labels = {
    base:'Base Prompt', subjectType:'Subject', gender:'Gender', ethnicity:'Ethnicity', age:'Age',
    pose:'Pose', outfit:'Outfit', bg:'Background', naturalLight:'Lighting', camera:'Camera',
    lens:'Lens', aperture:'Aperture', iso:'ISO', lensFx:'Lens FX', shotSize:'Composition',
    colorTone:'Color & Mood', film:'Film Look', quality:'Quality', ratio:'Ratio', negativeCustom:'Negative',
  };
  const existing = document.getElementById('importToast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.id = 'importToast';
  toast.className = 'import-toast';
  toast.innerHTML = `
    <div class="import-toast-title">✅ 변환 완료 — ${count}개 항목 인식됨</div>
    <div class="import-toast-list">
      ${Object.keys(m).map(k => `<span class="import-toast-item">✓ ${labels[k] || k}</span>`).join('')}
    </div>
  `;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 4000);
}
