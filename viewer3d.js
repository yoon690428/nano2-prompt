// viewer3d.js — NanoBanana 3D Scene Viewer (pure Canvas 2D)
// World coordinates: X=right, Y=up, Z=front (angle 0° = positive Z)

class Viewer3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx    = canvas.getContext('2d');
    // CSS 실제 크기로 canvas 해상도 맞춤 (100% width 대응)
    canvas.width  = canvas.offsetWidth  || canvas.width;
    canvas.height = canvas.offsetHeight || canvas.height;
    this.W      = canvas.width;
    this.H      = canvas.height;
    this.az     = 45;   // orbit azimuth (degrees)
    this.el     = 30;   // orbit elevation (degrees)
    this.zoom   = 1.0;
    this._state = null;
    this._drag  = null;
    this._initInteraction();
  }

  // ── Interaction ───────────────────────────────────────────
  _initInteraction() {
    const c = this.canvas;

    const move = e => {
      if (!this._drag) return;
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      this.az = this._drag.az + (cx - this._drag.x) * 0.6;
      this.el = Math.max(-80, Math.min(80, this._drag.el - (cy - this._drag.y) * 0.4));
      this._redraw();
    };
    const up = () => {
      this._drag = null;
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
    };

    c.addEventListener('mousedown', e => {
      this._drag = { x: e.clientX, y: e.clientY, az: this.az, el: this.el };
      document.addEventListener('mousemove', move);
      document.addEventListener('mouseup', up);
      e.preventDefault();
    });
    c.addEventListener('touchstart', e => {
      if (e.touches.length === 1)
        this._drag = { x: e.touches[0].clientX, y: e.touches[0].clientY, az: this.az, el: this.el };
    }, { passive: true });
    c.addEventListener('touchmove', e => { move(e); e.preventDefault(); }, { passive: false });
    c.addEventListener('touchend',  () => { this._drag = null; }, { passive: true });
    c.addEventListener('wheel', e => {
      this.zoom = Math.max(0.4, Math.min(2.5, this.zoom * (e.deltaY > 0 ? 0.92 : 1.09)));
      this._redraw();
      e.preventDefault();
    }, { passive: false });
  }

  resetView() { this.az = 45; this.el = 30; this.zoom = 1.0; this._redraw(); }
  setState(st) { this._state = st; this._redraw(); }
  _redraw()   { if (this._state) this.render(this._state); }

  // ── 3D Projection ─────────────────────────────────────────
  // World → Camera (rotate Y then X) → Perspective → Screen
  project(wx, wy, wz) {
    const azR = this.az * Math.PI / 180;
    const elR = this.el * Math.PI / 180;
    // Rotate around Y axis (azimuth)
    const x1 =  wx * Math.cos(azR) - wz * Math.sin(azR);
    const z1 =  wx * Math.sin(azR) + wz * Math.cos(azR);
    // Rotate around X axis (elevation)
    const y2 =  wy * Math.cos(elR) + z1 * Math.sin(elR);
    const z2 = -wy * Math.sin(elR) + z1 * Math.cos(elR);
    // Perspective projection
    const fov = 240 * this.zoom;
    const zd  = z2 + 5;
    return { x: this.W / 2 + (x1 * fov) / zd, y: this.H / 2 - (y2 * fov) / zd, z: z2 };
  }

  // ── Main Render ───────────────────────────────────────────
  render(state) {
    const ctx  = this.ctx;
    const { W, H } = this;
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    const S    = 1 / 200; // 200cm = 1 world unit

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = dark ? '#0D1117' : '#F0F2F5';
    ctx.fillRect(0, 0, W, H);

    // ── Ground grid ──
    const GN = 4, GS = 0.5;
    const gc = dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
    for (let i = -GN; i <= GN; i++) {
      this._ln(this.project( i*GS, 0, -GN*GS), this.project( i*GS, 0,  GN*GS), gc, 0.7);
      this._ln(this.project(-GN*GS, 0,  i*GS), this.project( GN*GS, 0,  i*GS), gc, 0.7);
    }
    // Axis helpers (faint)
    this._ln(this.project(-GN*GS, 0, 0), this.project(GN*GS, 0, 0), dark ? '#2A3A50':'#C0C8D8', 1); // X
    this._ln(this.project(0, 0, -GN*GS), this.project(0, 0, GN*GS), dark ? '#2A3A50':'#C0C8D8', 1); // Z
    // "앞" direction label
    const fPt = this.project(0, 0.01, GN * GS + 0.15);
    this._txt(fPt.x, fPt.y, '▲ 앞', dark ? '#3A4A60' : '#B0BAD0', 9);

    // ── Subject (cylinder at origin) ──
    const SH = 0.5, SR = 0.15;
    this._cylinder(SR, SH, dark ? '#1C3040' : '#BDD4E4', dark ? '#2D5875' : '#5A8FAA');
    const sLbl = this.project(0, SH + 0.08, 0);
    this._txt(sLbl.x, sLbl.y, '피사체', dark ? '#6898B8' : '#3A6A8A', 10, true);

    // ── Collect depth-sortable draw calls ──
    const draws = [];

    // ── Lights ──
    const LC = ['#F5A623', '#4CAF50', '#42A5F5'];
    const LN = ['조명 1', '조명 2', '조명 3'];

    state.lights.forEach((lt, i) => {
      if (!lt.on) return;
      const aR = lt.angle * Math.PI / 180;
      const lx = lt.dist   * S * Math.sin(aR);
      const ly = lt.height * S;
      const lz = lt.dist   * S * Math.cos(aR);
      const lp = this.project(lx, ly, lz);
      const lg = this.project(lx, 0,  lz);
      const lo = this.project(0, SH * 0.55, 0);
      const col = LC[i];

      draws.push({ z: lp.z, fn: () => {
        // Ground halo
        ctx.fillStyle = col + '25';
        ctx.beginPath(); ctx.ellipse(lg.x, lg.y, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
        // Vertical drop line (light → ground)
        this._dash(lp, lg, dark ? '#2A3340' : '#C0C8D0', 0.8);
        // Ray to subject
        this._dash(lp, lo, col + '55', 1);
        // Glow sphere
        ctx.shadowColor = col; ctx.shadowBlur = 15;
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(lp.x, lp.y, 8, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(lp.x, lp.y, 8, 0, Math.PI * 2); ctx.stroke();
        this._txt(lp.x, lp.y - 14, LN[i], col, 10, true);
      }});
    });

    // ── Camera ──
    const hR  = state.hAngle * Math.PI / 180;
    const va  = ((state.vAngle || 0) % 360 + 360) % 360;
    // vAngle: 0=eye-level, 90=worm's eye (cam low), 270=bird's eye (cam high)
    const elevDeg = va <= 180 ? -va : 360 - va;
    const elR2    = elevDeg * Math.PI / 180;
    const cd      = state.camDist > 0 ? state.camDist * S : 1.5; // default 300cm
    const cosEl   = Math.cos(elR2);
    const camX    = cd * cosEl * Math.sin(hR);
    const camY    = Math.max(0.05, SH * 0.5 + cd * Math.sin(elR2));
    const camZ    = cd * cosEl * Math.cos(hR);

    const cp = this.project(camX, camY, camZ);
    const cg = this.project(camX, 0, camZ);
    const co = this.project(0, SH * 0.5, 0);

    draws.push({ z: cp.z, fn: () => {
      // Ground halo
      ctx.fillStyle = 'rgba(156,39,176,0.15)';
      ctx.beginPath(); ctx.ellipse(cg.x, cg.y, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
      // Vertical drop line
      this._dash(cp, cg, dark ? '#2A3340' : '#C0C8D0', 0.8);
      // Line of sight to subject
      this._dash(cp, co, 'rgba(156,39,176,0.5)', 1.5);
      // Camera sphere
      ctx.shadowColor = '#AB47BC'; ctx.shadowBlur = 10;
      ctx.fillStyle = '#CE93D8';
      ctx.beginPath(); ctx.arc(cp.x, cp.y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#9C27B0'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cp.x, cp.y, 9, 0, Math.PI * 2); ctx.stroke();
      // Camera icon
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('📷', cp.x, cp.y);
      ctx.textBaseline = 'alphabetic';
      this._txt(cp.x, cp.y - 16, '카메라', '#CE93D8', 10, true);
    }});

    // ── Draw back-to-front (painter's algorithm) ──
    draws.sort((a, b) => b.z - a.z).forEach(d => d.fn());

  }

  // ── Drawing Helpers ───────────────────────────────────────
  _ln(a, b, c, w) {
    this.ctx.strokeStyle = c; this.ctx.lineWidth = w;
    this.ctx.beginPath(); this.ctx.moveTo(a.x, a.y); this.ctx.lineTo(b.x, b.y); this.ctx.stroke();
  }
  _dash(a, b, c, w) {
    const ctx = this.ctx;
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.setLineDash([]);
  }
  _txt(x, y, s, c, sz, bold) {
    const ctx = this.ctx;
    ctx.font = `${bold ? 'bold ' : ''}${sz}px sans-serif`;
    ctx.fillStyle = c; ctx.textAlign = 'center'; ctx.fillText(s, x, y);
  }

  // Cylinder with painter's algorithm (back-to-front segment rendering)
  _cylinder(r, h, fill, stroke) {
    const N = 36, ctx = this.ctx;
    const top = [], bot = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      top.push(this.project(Math.cos(a) * r, h, Math.sin(a) * r));
      bot.push(this.project(Math.cos(a) * r, 0, Math.sin(a) * r));
    }
    // Sort side segments back-to-front
    Array.from({ length: N }, (_, i) => {
      const ni = (i + 1) % N;
      return { i, ni, z: (top[i].z + top[ni].z + bot[i].z + bot[ni].z) / 4 };
    }).sort((a, b) => b.z - a.z).forEach(({ i, ni }) => {
      ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(bot[i].x, bot[i].y); ctx.lineTo(bot[ni].x, bot[ni].y);
      ctx.lineTo(top[ni].x, top[ni].y); ctx.lineTo(top[i].x,  top[i].y);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    // Bottom circle
    ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 1;
    ctx.beginPath(); bot.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Top circle
    ctx.strokeStyle = stroke; ctx.lineWidth = 1.5;
    ctx.beginPath(); top.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}
