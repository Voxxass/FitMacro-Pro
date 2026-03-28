// ═══════════════════════════════════════
// RECIPES — Display + filtering + modal
// ═══════════════════════════════════════

const Recipes = {
  currentFilter: 'all',

  render() {
    const page = document.getElementById('page-recipes');
    
    const filters = [
      { id: 'all', label: 'Toutes' },
      { id: 'breakfast', label: '🌅 Petit-déj' },
      { id: 'main', label: '🍗 Plats' },
      { id: 'snack', label: '🍎 Snacks' },
      { id: 'shake', label: '🥤 Shakes' },
      { id: 'french', label: '🇫🇷 Français' },
      { id: 'vegan', label: '🌱 Vegan' },
      { id: 'halal', label: '☪️ Halal' },
      { id: 'quick', label: '⚡ Rapide' }
    ];

    page.innerHTML = `
      <div class="section-header">
        <div class="badge">🍽️ ${RECIPES_DB.length}+ recettes</div>
        <h2 class="title">Recettes <span class="hl">fitness</span></h2>
      </div>
      <div class="filter-bar" id="recipe-filters">
        ${filters.map(f => `<button class="filter-chip ${f.id === this.currentFilter ? 'active' : ''}" data-filter="${f.id}">${f.label}</button>`).join('')}
      </div>
      <div class="recipes-grid" id="recipes-grid"></div>
    `;

    this.renderGrid();
    this.bindEvents();
  },

  bindEvents() {
    document.getElementById('recipe-filters')?.addEventListener('click', (e) => {
      const chip = e.target.closest('.filter-chip');
      if (!chip) return;
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      this.currentFilter = chip.dataset.filter;
      this.renderGrid();
    });
  },

  renderGrid() {
    let list = RECIPES_DB;

    if (this.currentFilter !== 'all') {
      list = RECIPES_DB.filter(r => {
        if (this.currentFilter === 'quick') return r.time <= 10;
        if (this.currentFilter === 'french') return r.tags.includes('french');
        if (this.currentFilter === 'vegan') return r.tags.includes('vegan');
        if (this.currentFilter === 'halal') return r.tags.includes('halal');
        return r.cat === this.currentFilter;
      });
    }

    // Free users see limited recipes
    const limit = State.premium ? list.length : CONFIG.FREE_RECIPES_COUNT;

    const grid = document.getElementById('recipes-grid');
    if (!grid) return;

    grid.innerHTML = list.slice(0, limit).map((r, i) => `
      <div class="recipe-card" data-recipe-id="${r.id}">
        <div class="recipe-cover">${r.emoji}</div>
        <div class="recipe-body">
          <h3>${r.name}</h3>
          <div class="recipe-info">⏱️${r.time}min · 🔥${r.cal}kcal · P${r.p}g</div>
          <div class="recipe-tags">${r.tags.slice(0, 3).map(t => `<span class="recipe-tag">${t}</span>`).join('')}</div>
        </div>
      </div>
    `).join('');

    // Show premium lock if limited
    if (!State.premium && list.length > limit) {
      grid.innerHTML += `
        <div class="recipe-card" style="cursor:default;position:relative;min-height:200px" onclick="Premium.show()">
          <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(7,7,13,.7);border-radius:var(--r);z-index:2">
            <div style="font-size:1.5rem">🔒</div>
            <div style="font-weight:700;font-size:.82rem;color:var(--p2);margin-top:.3rem">+${list.length - limit} recettes Premium</div>
            <button class="btn btn-primary btn-sm" style="margin-top:.5rem">Débloquer</button>
          </div>
          <div class="recipe-cover" style="opacity:.2">🍽️</div>
          <div class="recipe-body" style="opacity:.2"><h3>Recettes Premium</h3></div>
        </div>
      `;
    }

    if (!list.length) {
      grid.innerHTML = '<div class="empty-state"><p>Aucune recette trouvée.</p></div>';
    }

    // Click to open
    grid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-recipe-id]');
      if (card) this.openModal(+card.dataset.recipeId);
    });
  },

  openModal(id) {
    const r = RECIPES_DB.find(x => x.id === id);
    if (!r) return;

    const modal = document.querySelector('.recipe-modal') || this.createModal();
    
    modal.querySelector('.recipe-modal-content').innerHTML = `
      <button class="modal-close" id="close-recipe-modal">✕</button>
      <div style="font-size:2.5rem;margin-bottom:.5rem">${r.emoji}</div>
      <h2 style="font-size:1.15rem;font-weight:800;margin-bottom:.6rem">${r.name}</h2>
      <div style="color:var(--t3);font-size:.8rem;margin-bottom:1rem">⏱️ ${r.time}min · 👤 ${r.srv} pers.</div>
      <div class="recipe-macros-grid">
        <div class="recipe-macro"><div class="rm-val" style="color:var(--or)">${r.cal}</div><div class="rm-lbl">Cal</div></div>
        <div class="recipe-macro"><div class="rm-val" style="color:var(--rd2)">${r.p}g</div><div class="rm-lbl">Prot</div></div>
        <div class="recipe-macro"><div class="rm-val" style="color:var(--ac2)">${r.c}g</div><div class="rm-lbl">Gluc</div></div>
        <div class="recipe-macro"><div class="rm-val" style="color:var(--bl2)">${r.f}g</div><div class="rm-lbl">Lip</div></div>
      </div>
      <h3 style="font-size:.85rem;font-weight:700">🛒 Ingrédients</h3>
      <ul class="ing-list">${r.ing.map(x => `<li>${x}</li>`).join('')}</ul>
      <div class="divider"></div>
      <h3 style="font-size:.85rem;font-weight:700">👨‍🍳 Préparation</h3>
      <ol class="step-list">${r.steps.map(x => `<li>${x}</li>`).join('')}</ol>
    `;

    modal.classList.add('show');
    document.body.style.overflow = 'hidden';

    document.getElementById('close-recipe-modal').addEventListener('click', () => this.closeModal());

    // Gamification: track recipe views
    Gamification.checkAll();
  },

  createModal() {
    const modal = document.createElement('div');
    modal.className = 'recipe-modal';
    modal.innerHTML = '<div class="recipe-modal-content"></div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) this.closeModal();
    });
    return modal;
  },

  closeModal() {
    document.querySelector('.recipe-modal')?.classList.remove('show');
    document.body.style.overflow = '';
  }
};