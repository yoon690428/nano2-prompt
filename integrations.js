/* ====================================================
   NanoBanana — Save to Local File
   ==================================================== */

(function () {

  /* ── Toast ── */
  function showToast(msg, type = 'success') {
    let t = document.getElementById('save-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'save-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.className = 'save-toast save-toast-' + type + ' save-toast-show';
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('save-toast-show'), 3000);
  }

  /* ── 현재 프롬프트 텍스트 가져오기 ── */
  function getCurrentPrompt() {
    const content = document.getElementById('outputContent');
    if (!content) return '';

    // 전체 보기 모드: textarea 하나
    const fullTA = content.querySelector('.output-full-textarea');
    if (fullTA) return fullTA.value.trim();

    // 분할 보기 모드: 각 라인의 textarea value 수집
    const parts = [];
    content.querySelectorAll('.output-text').forEach(ta => {
      if (ta.value.trim()) parts.push(ta.value.trim());
    });
    let result = parts.join(', ');

    // 네거티브 프롬프트 추가
    const negEl = document.querySelector('.negative-text');
    if (negEl && negEl.textContent.trim()) {
      result += '\n\nNegative prompt: ' + negEl.textContent.trim();
    }

    return result;
  }

  /* ── 파일 저장 (폴더 선택 다이얼로그) ── */
  async function downloadPrompt(fileName) {
    const content = getCurrentPrompt();
    if (!content) {
      showToast('저장할 프롬프트가 없습니다.', 'error');
      return;
    }

    // File System Access API — 네이티브 저장 다이얼로그
    if ('showSaveFilePicker' in window) {
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName: fileName,
          types: [{
            description: 'Text File',
            accept: { 'text/plain': ['.txt', '.md'] }
          }]
        });
        const writable = await handle.createWritable();
        await writable.write(content);
        await writable.close();
        showToast(`✅ "${handle.name}" 저장 완료`, 'success');
        closeModal();
      } catch (err) {
        if (err.name === 'AbortError') return; // 사용자가 취소
        showToast('❌ 저장 실패: ' + err.message, 'error');
      }
    } else {
      // 구형 브라우저 폴백 — 다운로드 폴더로 저장
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href = url; a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`✅ "${fileName}" 저장 완료`, 'success');
      closeModal();
    }
  }

  /* ── 기본 파일명 생성 ── */
  function defaultFileName() {
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    return `prompt_${now.getFullYear()}${pad(now.getMonth()+1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}.txt`;
  }

  /* ── Modal HTML ── */
  function buildModal() {
    const overlay = document.createElement('div');
    overlay.id = 'save-modal-overlay';
    overlay.className = 'save-modal-overlay';
    overlay.innerHTML = `
      <div class="save-modal">
        <div class="save-modal-header">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
            stroke-linecap="round" stroke-linejoin="round" width="18" height="18">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          <span>Save Prompt</span>
          <button class="save-modal-close" id="save-modal-close">✕</button>
        </div>

        <div class="save-modal-body">
          <div class="save-field-row">
            <label class="save-label">파일명</label>
            <input type="text" id="save-filename" class="save-input"
              placeholder="prompt_20240101_1200.txt" />
          </div>

          <div class="save-preview-box">
            <div class="save-preview-label">저장될 프롬프트 미리보기</div>
            <div class="save-preview-text" id="save-preview-text"></div>
          </div>
        </div>

        <div class="save-modal-footer">
          <button class="save-btn-cancel" id="save-btn-cancel">취소</button>
          <button class="save-btn-download" id="save-btn-download">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" width="14" height="14">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            저장하기
          </button>
        </div>
      </div>`;
    return overlay;
  }

  /* ── Open / Close ── */
  function openModal() {
    let overlay = document.getElementById('save-modal-overlay');
    if (!overlay) {
      overlay = buildModal();
      document.body.appendChild(overlay);
      bindEvents(overlay);
    }
    // 파일명·미리보기 갱신
    document.getElementById('save-filename').value = defaultFileName();
    const txt = getCurrentPrompt();
    document.getElementById('save-preview-text').textContent =
      txt ? txt.substring(0, 500) + (txt.length > 500 ? '…' : '') : '(프롬프트 없음)';

    requestAnimationFrame(() => overlay.classList.add('save-modal-open'));
  }

  function closeModal() {
    const overlay = document.getElementById('save-modal-overlay');
    if (overlay) {
      overlay.classList.remove('save-modal-open');
      setTimeout(() => overlay.remove(), 220);
    }
  }

  function bindEvents(overlay) {
    overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
    document.getElementById('save-modal-close').addEventListener('click', closeModal);
    document.getElementById('save-btn-cancel').addEventListener('click', closeModal);
    document.getElementById('save-btn-download').addEventListener('click', () => {
      const name = document.getElementById('save-filename').value.trim() || defaultFileName();
      downloadPrompt(name);
    });
    // Enter 키로 저장
    document.getElementById('save-filename').addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        const name = e.target.value.trim() || defaultFileName();
        downloadPrompt(name);
      }
    });
  }

  /* ── CSS ── */
  function injectCSS() {
    if (document.getElementById('save-styles')) return;
    const style = document.createElement('style');
    style.id = 'save-styles';
    style.textContent = `
.save-modal-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.45);
  display: flex; align-items: center; justify-content: center;
  z-index: 9000;
  opacity: 0; pointer-events: none;
  transition: opacity 0.2s ease;
}
.save-modal-overlay.save-modal-open {
  opacity: 1; pointer-events: all;
}
.save-modal {
  background: var(--surface, #fff);
  border-radius: 20px;
  width: min(420px, 94vw);
  box-shadow: 0 20px 60px rgba(0,0,0,0.18);
  transform: translateY(12px) scale(0.97);
  transition: transform 0.2s ease;
}
.save-modal-overlay.save-modal-open .save-modal {
  transform: translateY(0) scale(1);
}
.save-modal-header {
  display: flex; align-items: center; gap: 10px;
  padding: 18px 20px 14px;
  border-bottom: 1px solid var(--border, #E2EAE6);
  font-size: 15px; font-weight: 600; color: var(--text, #2D3748);
}
.save-modal-header svg { color: var(--text2, #718096); flex-shrink: 0; }
.save-modal-header span { flex: 1; }
.save-modal-close {
  background: none; border: none; cursor: pointer;
  color: var(--text2, #718096); font-size: 14px;
  padding: 4px 6px; border-radius: 6px; line-height: 1;
}
.save-modal-close:hover { background: var(--surface2, #F8FAF9); }

.save-modal-body { padding: 18px 20px; display: flex; flex-direction: column; gap: 14px; }

.save-field-row { display: flex; flex-direction: column; gap: 5px; }
.save-label { font-size: 12px; font-weight: 600; color: var(--text2, #718096); }
.save-input {
  width: 100%; box-sizing: border-box;
  padding: 9px 12px; border-radius: 10px;
  border: 1.5px solid var(--border, #E2EAE6);
  background: var(--surface2, #F8FAF9);
  color: var(--text, #2D3748);
  font-size: 13px; font-family: inherit;
  outline: none; transition: border-color 0.15s;
}
.save-input:focus { border-color: var(--border-focus, #227045); }

.save-preview-box {
  background: var(--surface2, #F8FAF9);
  border: 1.5px solid var(--border, #E2EAE6);
  border-radius: 12px; padding: 12px;
}
.save-preview-label {
  font-size: 11px; font-weight: 700; color: var(--text3, #A0AEC0);
  text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px;
}
.save-preview-text {
  font-size: 12px; color: var(--text, #2D3748);
  line-height: 1.6; white-space: pre-wrap; word-break: break-word;
  max-height: 120px; overflow-y: auto;
}

.save-modal-footer {
  display: flex; justify-content: flex-end; align-items: center; gap: 10px;
  padding: 14px 20px 18px;
  border-top: 1px solid var(--border, #E2EAE6);
}
.save-btn-cancel {
  background: transparent; border: 1.5px solid var(--border, #E2EAE6);
  color: var(--text2, #718096); border-radius: 10px;
  padding: 8px 14px; font-size: 13px; font-weight: 500;
  cursor: pointer; font-family: inherit; transition: background 0.14s;
}
.save-btn-cancel:hover { background: var(--surface2, #F8FAF9); }
.save-btn-download {
  display: flex; align-items: center; gap: 7px;
  background: var(--primary, #227045); color: #fff;
  border: none; border-radius: 10px;
  padding: 9px 18px; font-size: 13px; font-weight: 600;
  cursor: pointer; font-family: inherit; transition: background 0.14s;
}
.save-btn-download:hover { background: var(--primary-hover, #1A5D3A); }

/* Toast */
.save-toast {
  position: fixed; bottom: 28px; left: 50%;
  transform: translateX(-50%) translateY(12px);
  background: var(--dark-card, #1E1E24); color: #fff;
  padding: 11px 20px; border-radius: 12px;
  font-size: 13px; font-weight: 500;
  box-shadow: 0 8px 30px rgba(0,0,0,0.22);
  opacity: 0; transition: opacity 0.2s, transform 0.2s;
  z-index: 9999; white-space: nowrap; pointer-events: none;
}
.save-toast.save-toast-show { opacity: 1; transform: translateX(-50%) translateY(0); }
.save-toast.save-toast-error { background: #c0392b; }
.save-toast.save-toast-success { background: var(--primary-hover, #1A5D3A); }

/* Dark mode */
[data-theme="dark"] .save-modal { background: var(--surface, #1E1E1E); }
[data-theme="dark"] .save-input { background: #2A2A2A; }
[data-theme="dark"] .save-preview-box { background: #252525; }
`;
    document.head.appendChild(style);
  }

  /* ── Init ── */
  function init() {
    injectCSS();
    const btn = document.getElementById('openGithub');
    if (btn) btn.addEventListener('click', openModal);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
