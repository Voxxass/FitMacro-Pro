// ═══════════════════════════════════════
// PROGRESS — Weight tracking + chart
// ═══════════════════════════════════════

const Progress = {
  render() {
    const page = document.getElementById('page-progress');
    
    page.innerHTML = `
      <div class="section-header">
        <div class="badge">📈 Suivi</div>
        <h2 class="title">Suivi <span class="hl">progression</span></h2>
      </div>
      
      <div class="card mb-2">
        <div style="display:flex;gap:.7rem;flex-wrap:wrap;align-items:flex-end">
          <div class="field" style="flex:1;min-width:110px">
            <label>Date</label>
            <input class="input" type="date" id="progress-date" value="${new Date().toISOString().split('T')[0]}">
          </div>
          <div class="field" style="flex:1;min-width:110px">
            <label>Poids (kg)</label>
            <input class="input" type="number" id="progress-weight" placeholder="75.0" step="0.1">
          </div>
          <button class="btn btn-primary" id="add-weight-btn">✅ Enregistrer</button>
        </div>
      </div>

      <div class="chart-box">
        <canvas id="progress-chart"></canvas>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.7rem">
          <h3 style="font-size:.85rem;font-weight:700">📋 Historique</h3>
          <button class="btn btn-danger btn-sm" id="clear-progress-btn">Effacer</button>
        </div>
        <div id="progress-entries" style="max-height:280px;overflow-y:auto"></div>
      </div>
    `;

    this.renderEntries();
    this.drawChart();
    this.bindEvents();
  },

  bindEvents() {
    document.getElementById('add-weight-btn')?.addEventListener('click', () => this.addEntry());
    document.getElementById('clear-progress-btn')?.addEventListener('click', async () => {
      const confirmed = await Notifications.confirm('Supprimer tout l\'historique ?');
      if (confirmed) {
        State.progress = [];
        State.save();
        this.renderEntries();
        this.drawChart();
        Notifications.toast('Historique supprimé', 'info');
      }
    });
  },

  async addEntry() {
    const date = document.getElementById('progress-date').value;
    const weight = +document.getElementById('progress-weight').value;

    if (!date || !weight) {
      Notifications.toast('Date et poids requis', 'warning');
      return;
    }

    // Remove existing entry for same date
    State.progress = State.progress.filter(e => e.date !== date);
    State.progress.push({ date, weight });
    State.progress.sort((a, b) => a.date.localeCompare(b.date));
    
    await State.save();

    document.getElementById('progress-weight').value = '';
    
    this.renderEntries();
    this.drawChart();

    Notifications.toast(`Pesée enregistrée : ${weight}kg ✓`, 'success');

    // Gamification
    Gamification.checkAll();

    // Smart AI check: plateau detection
    if (State.progress.length >= 3 && State.macros?.goal === 'cut') {
      const recent = State.progress.slice(-3);
      const trend = recent[2].weight - recent[0].weight;
      if (trend >= 0) {
        setTimeout(() => {
          Notifications.showSmart(
            '🤖 <strong>Plateau détecté</strong> — Tu ne perds plus. Veux-tu que j\'ajuste tes macros ?',
            `<button class="btn btn-primary btn-sm" onclick="Router.go('coach');Notifications.hideSmart()">Parler au coach</button>`
          );
        }, 1500);
      }
    }
  },

  renderEntries() {
    const entries = State.progress;
    const container = document.getElementById('progress-entries');
    if (!container) return;

    if (!entries.length) {
      container.innerHTML = '<div class="empty-state"><p>Aucune pesée enregistrée.</p></div>';
      return;
    }

    container.innerHTML = entries.slice().reverse().map((entry, ri) => {
      const idx = entries.length - 1 - ri;
      const prev = idx > 0 ? entries[idx - 1] : null;
      const diff = prev ? (entry.weight - prev.weight).toFixed(1) : null;
      const cls = diff ? (diff < 0 ? 'down' : diff > 0 ? 'up' : 'flat') : 'flat';
      const str = diff ? (diff > 0 ? '+' : '') + diff + 'kg' : '—';
      const dateStr = new Date(entry.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

      return `<div class="entry-row">
        <span class="entry-date">${dateStr}</span>
        <span class="entry-weight">${entry.weight}kg</span>
        <span class="entry-diff ${cls}">${str}</span>
        <button class="entry-del" data-delete="${idx}">✕</button>
      </div>`;
    }).join('');

    // Delete buttons
    container.querySelectorAll('[data-delete]').forEach(btn => {
      btn.addEventListener('click', async () => {
        State.progress.splice(+btn.dataset.delete, 1);
        await State.save();
        this.renderEntries();
        this.drawChart();
      });
    });
  },

  drawChart() {
    const canvas = document.getElementById('progress-chart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const W = canvas.parentElement.clientWidth - 30;
    const H = 240;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);

    const entries = State.progress;
    if (entries.length < 2) {
      ctx.fillStyle = '#6b7280';
      ctx.font = '500 12px Plus Jakarta Sans';
      ctx.textAlign = 'center';
      ctx.fillText('2+ pesées requises pour le graphique', W / 2, H / 2);
      return;
    }

    const pad = { t: 18, r: 18, b: 32, l: 46 };
    const cW = W - pad.l - pad.r;
    const cH = H - pad.t - pad.b;

    const weights = entries.map(e => e.weight);
    const min = Math.floor(Math.min(...weights) - 1);
    const max = Math.ceil(Math.max(...weights) + 1);
    const range = max - min || 1;

    // Grid
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + (i / 4) * cH;
      ctx.strokeStyle = 'rgba(255,255,255,.04)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(W - pad.r, y);
      ctx.stroke();
      ctx.fillStyle = '#6b7280';
      ctx.font = '500 9px Plus Jakarta Sans';
      ctx.textAlign = 'right';
      ctx.fillText((max - (i / 4) * range).toFixed(1), pad.l - 7, y + 3);
    }

    // Points
    const pts = entries.map((e, i) => ({
      x: pad.l + (i / (entries.length - 1)) * cW,
      y: pad.t + ((max - e.weight) / range) * cH
    }));

    // Area fill
    const areaGrad = ctx.createLinearGradient(0, pad.t, 0, H - pad.b);
    areaGrad.addColorStop(0, 'rgba(124,109,240,.1)');
    areaGrad.addColorStop(1, 'rgba(124,109,240,0)');
    ctx.beginPath();
    ctx.moveTo(pts[0].x, H - pad.b);
    pts.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(pts[pts.length - 1].x, H - pad.b);
    ctx.closePath();
    ctx.fillStyle = areaGrad;
    ctx.fill();

    // Line
    ctx.beginPath();
    ctx.strokeStyle = '#7c6df0';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.stroke();

    // Dots
    pts.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#7c6df0';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = '#07070d';
      ctx.fill();
    });

    // X labels
    ctx.fillStyle = '#6b7280';
    ctx.font = '500 8px Plus Jakarta Sans';
    ctx.textAlign = 'center';
    const step = Math.max(1, Math.ceil(entries.length / 7));
    entries.forEach((e, i) => {
      if (i % step === 0 || i === entries.length - 1) {
        const x = pad.l + (i / (entries.length - 1)) * cW;
        const d = new Date(e.date);
        ctx.fillText(d.getDate() + '/' + (d.getMonth() + 1), x, H - pad.b + 16);
      }
    });
  }
};

// Redraw on resize
window.addEventListener('resize', () => {
  if (document.getElementById('page-progress')?.classList.contains('active')) {
    Progress.drawChart();
  }
});