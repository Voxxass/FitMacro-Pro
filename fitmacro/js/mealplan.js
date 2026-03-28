// ═══════════════════════════════════════
// MEAL PLAN — Generation + rendering
// ═══════════════════════════════════════

const MealPlan = {
  DAYS: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
  DAYS_FULL: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'],
  MEAL_NAMES: {
    breakfast: { name: 'Petit-déjeuner', emoji: '🌅', cls: 'mi-b' },
    lunch: { name: 'Déjeuner', emoji: '🥗', cls: 'mi-l' },
    dinner: { name: 'Dîner', emoji: '🍽️', cls: 'mi-d' },
    snack1: { name: 'Collation', emoji: '🍎', cls: 'mi-s' },
    snack2: { name: 'Collation', emoji: '🍌', cls: 'mi-s' }
  },

  render() {
    const page = document.getElementById('page-plan');
    page.innerHTML = `
      <div class="section-header">
        <div class="badge">🥗 Cette semaine</div>
        <h2 class="title">Ton plan <span class="hl">alimentaire</span></h2>
      </div>
      <div class="card mb-2">
        <div class="cfg">
          <span class="cfg-label">Régime</span>
          <div class="pill-group" id="diet-pills">
            ${['all|🍖 Standard','halal|☪️ Halal','vegetarian|🥬 Végé','vegan|🌱 Vegan'].map(d => {
              const [val, label] = d.split('|');
              return `<button class="pill ${State.preferences.diet === val ? 'active' : ''}" 
                data-diet="${val}">${label}</button>`;
            }).join('')}
          </div>
        </div>
        <div class="cfg">
          <span class="cfg-label">Allergies</span>
          <div class="check-row" id="allergy-checks">
            ${['gluten|Sans gluten','lactose|Sans lactose','nuts|Sans noix'].map(a => {
              const [val, label] = a.split('|');
              const checked = State.preferences.allergies.includes(val) ? 'checked' : '';
              return `<label class="check-pill"><input type="checkbox" value="${val}" ${checked}>${label}</label>`;
            }).join('')}
          </div>
        </div>
        <div class="cfg excluded-section">
          <span class="cfg-label">Aliments exclus</span>
          <div class="ex-grid" id="excluded-grid"></div>
          <div style="position:relative;display:inline-block;margin-top:4px">
            <button class="add-ex-btn" id="add-exclude-btn">+ Exclure</button>
            <div class="ex-dropdown" id="exclude-dropdown">
              <input type="text" placeholder="Rechercher..." id="exclude-search">
              <div id="exclude-options"></div>
            </div>
          </div>
        </div>
        <div class="center">
          <button class="btn btn-primary btn-lg" id="generate-btn">⚡ Générer mon plan</button>
          <p class="muted small center mt-1" id="plan-warning"></p>
        </div>
      </div>
      <div id="plan-output"></div>
    `;

    this.renderExcluded();
    if (State.plan) this.renderPlan();
    this.bindEvents();
  },

  bindEvents() {
    // Diet pills
    document.getElementById('diet-pills')?.addEventListener('click', (e) => {
      const pill = e.target.closest('.pill');
      if (!pill) return;
      document.querySelectorAll('#diet-pills .pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      State.preferences.diet = pill.dataset.diet;
      State.save();
    });

    // Allergies
    document.getElementById('allergy-checks')?.addEventListener('change', () => {
      State.preferences.allergies = Array.from(
        document.querySelectorAll('#allergy-checks input:checked')
      ).map(c => c.value);
      State.save();
    });

    // Generate
    document.getElementById('generate-btn')?.addEventListener('click', () => this.generate());

    // Exclude dropdown
    document.getElementById('add-exclude-btn')?.addEventListener('click', () => {
      const dd = document.getElementById('exclude-dropdown');
      dd.classList.toggle('show');
      if (dd.classList.contains('show')) {
        this.renderExcludeOptions();
        document.getElementById('exclude-search').focus();
      }
    });

    document.getElementById('exclude-search')?.addEventListener('input', (e) => {
      this.renderExcludeOptions(e.target.value);
    });
  },

  // ═══ EXCLUDED FOODS ═══
  renderExcluded() {
    const grid = document.getElementById('excluded-grid');
    if (!grid) return;
    grid.innerHTML = State.preferences.excluded.map(id =>
      `<span class="ex-tag" data-remove="${id}">${FOODS_DB[id]?.n || id} ✕</span>`
    ).join('');

    grid.addEventListener('click', (e) => {
      const tag = e.target.closest('[data-remove]');
      if (tag) {
        State.preferences.excluded = State.preferences.excluded.filter(x => x !== tag.dataset.remove);
        State.save();
        this.renderExcluded();
      }
    });
  },

  renderExcludeOptions(filter = '') {
    const container = document.getElementById('exclude-options');
    if (!container) return;
    container.innerHTML = Object.entries(FOODS_DB)
      .filter(([id, fd]) => !State.preferences.excluded.includes(id) && fd.n.toLowerCase().includes(filter.toLowerCase()))
      .slice(0, 10)
      .map(([id, fd]) => `<div class="ex-opt" data-add="${id}">${fd.n}</div>`)
      .join('');

    container.addEventListener('click', (e) => {
      const opt = e.target.closest('[data-add]');
      if (opt) {
        State.preferences.excluded.push(opt.dataset.add);
        State.save();
        this.renderExcluded();
        document.getElementById('exclude-dropdown').classList.remove('show');
      }
    });
  },

  // ═══ GENERATION ═══
  generate() {
    if (!State.macros) {
      document.getElementById('plan-warning').textContent = '⚠️ Complète d\'abord l\'onboarding';
      return;
    }

    Notifications.toast('Génération du plan...', 'info');

    const { calories, goal } = State.macros;
    const slots = ['breakfast', 'snack1', 'lunch', 'dinner'];
    const dist = { breakfast: .25, snack1: .10, lunch: .35, dinner: .30 };

    const plan = [{ week: 1, calories, days: [] }];

    for (let d = 0; d < 7; d++) {
      const day = { day: this.DAYS_FULL[d], meals: [] };

      slots.forEach(slot => {
        const slotType = slot.replace(/\d/g, '');
        const targetCal = Math.round(calories * dist[slot]);

        let available = this.filterCombos(slotType);
        if (!available.length) available = MEAL_COMBOS_DB[slotType];

        const usedNames = day.meals.map(m => m.name);
        let filtered = available.filter(c => !usedNames.includes(c.name));
        if (!filtered.length) filtered = available;

        const combo = filtered[(d + slots.indexOf(slot) * 2) % filtered.length];
        const baseMacros = this.comboMacros(combo);
        const scale = baseMacros.cal > 0 ? targetCal / baseMacros.cal : 1;

        const foods = combo.foods.map(item => {
          const fd = FOODS_DB[item.id];
          if (!fd) return null;
          return {
            id: item.id,
            name: fd.n,
            qty: Math.max(5, Math.round(item.q * scale / 5) * 5),
            unit: fd.unit || 'g'
          };
        }).filter(Boolean);

        let mCal = 0, mP = 0, mC = 0, mF = 0;
        foods.forEach(f => {
          const fd = FOODS_DB[f.id];
          const factor = f.qty / 100;
          mCal += fd.cal * factor;
          mP += fd.p * factor;
          mC += fd.c * factor;
          mF += fd.f * factor;
        });

        const mn = this.MEAL_NAMES[slot] || this.MEAL_NAMES[slotType + '1'] || { name: 'Collation', emoji: '🍎', cls: 'mi-s' };

        day.meals.push({
          slot, name: combo.name, icon: combo.icon,
          slotName: mn.name, slotEmoji: mn.emoji, cls: mn.cls,
          foods,
          macros: { cal: Math.round(mCal), p: Math.round(mP), c: Math.round(mC), f: Math.round(mF) }
        });
      });

      day.totals = day.meals.reduce((acc, m) => ({
        cal: acc.cal + m.macros.cal,
        p: acc.p + m.macros.p,
        c: acc.c + m.macros.c,
        f: acc.f + m.macros.f
      }), { cal: 0, p: 0, c: 0, f: 0 });

      plan[0].days.push(day);
    }

    State.plan = plan;
    State.save();
    this.renderPlan();
    Notifications.toast('Plan généré ✓', 'success');
  },

  filterCombos(type) {
    const diet = State.preferences.diet;
    const allergies = State.preferences.allergies;
    const excluded = State.preferences.excluded;

    return (MEAL_COMBOS_DB[type] || []).filter(combo => {
      if (diet !== 'all' && !combo.diet.includes(diet)) return false;
      for (const item of combo.foods) {
        if (excluded.includes(item.id)) return false;
        const fd = FOODS_DB[item.id];
        if (!fd) return false;
        if (allergies.includes('gluten') && !fd.tags.includes('gf')) return false;
        if (allergies.includes('lactose') && fd.al === 'lactose') return false;
        if (allergies.includes('nuts') && fd.al === 'nuts') return false;
      }
      return true;
    });
  },

  comboMacros(combo, scale = 1) {
    let cal = 0, p = 0, c = 0, f = 0;
    combo.foods.forEach(item => {
      const fd = FOODS_DB[item.id];
      if (!fd) return;
      const q = item.q * scale / 100;
      cal += fd.cal * q; p += fd.p * q; c += fd.c * q; f += fd.f * q;
    });
    return { cal: Math.round(cal), p: Math.round(p), c: Math.round(c), f: Math.round(f) };
  },

  // ═══ RENDER PLAN ═══
  renderPlan() {
    const plan = State.plan;
    if (!plan?.length) {
      document.getElementById('plan-output').innerHTML = '<div class="empty-state"><p>🥗 Clique sur Générer.</p></div>';
      return;
    }

    const week = plan[0];
    let html = `<div class="day-tabs">`;
    this.DAYS.forEach((d, i) => {
      html += `<button class="day-tab ${i === 0 ? 'active' : ''}" data-day="${i}">${d}</button>`;
    });
    html += `</div>`;

    week.days.forEach((day, di) => {
      html += `<div class="day-content" data-day-content="${di}" style="${di ? 'display:none' : ''}">`;
      
      day.meals.forEach(meal => {
        html += `<div class="meal-card">
          <div class="meal-header">
            <div class="meal-icon ${meal.cls}">${meal.slotEmoji}</div>
            <div><div class="meal-title">${meal.slotName}</div><div class="meal-sub">${meal.name}</div></div>
          </div>`;
        
        meal.foods.forEach(f => {
          html += `<div class="food-row"><span>${f.name}</span><span class="food-qty">${f.qty}${f.unit}</span></div>`;
        });

        html += `<div class="meal-footer">
          <div class="mm kcal"><span class="dot"></span>${meal.macros.cal}kcal</div>
          <div class="mm prot"><span class="dot"></span>P${meal.macros.p}g</div>
          <div class="mm carb"><span class="dot"></span>G${meal.macros.c}g</div>
          <div class="mm fat"><span class="dot"></span>L${meal.macros.f}g</div>
        </div></div>`;
      });

      html += `<div class="day-summary">
        <div class="ds-item"><div class="ds-val">${day.totals.cal}</div><div class="ds-label">Cal</div></div>
        <div class="ds-item"><div class="ds-val">${day.totals.p}g</div><div class="ds-label">Prot</div></div>
        <div class="ds-item"><div class="ds-val">${day.totals.c}g</div><div class="ds-label">Gluc</div></div>
        <div class="ds-item"><div class="ds-val">${day.totals.f}g</div><div class="ds-label">Lip</div></div>
      </div></div>`;
    });

    html += `<div class="actions-bar">
      <button class="btn btn-primary" id="regen-btn">🔄 Régénérer</button>
      <button class="btn btn-secondary" id="shopping-btn">🛒 Courses + Prix</button>
    </div>`;

    // Premium upsell
    if (!State.premium) {
      html += `<div class="card center mt-2" style="border-color:rgba(245,158,11,.15)">
        <p style="font-size:.82rem;margin-bottom:.5rem">🔒 <strong>Plan 4 semaines</strong> + adaptation automatique</p>
        <button class="btn btn-primary btn-sm" id="premium-plan-btn">Débloquer — ${CONFIG.PREMIUM_PRICE}€/mois</button>
      </div>`;
    }

    document.getElementById('plan-output').innerHTML = html;

    // Day tab clicks
    document.querySelectorAll('.day-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const idx = +tab.dataset.day;
        document.querySelectorAll('.day-tab').forEach((t, j) => t.classList.toggle('active', j === idx));
        document.querySelectorAll('[data-day-content]').forEach((c, j) => c.style.display = j === idx ? 'block' : 'none');
      });
    });

    // Regenerate
    document.getElementById('regen-btn')?.addEventListener('click', () => this.generate());

    // Shopping
    document.getElementById('shopping-btn')?.addEventListener('click', () => this.generateShopping());

    // Premium
    document.getElementById('premium-plan-btn')?.addEventListener('click', () => Premium.show());
  },

  // ═══ SHOPPING LIST ═══
  generateShopping() {
    if (!State.plan) return;

    const items = {};
    let totalPrice = 0;

    State.plan[0].days.forEach(day => {
      day.meals.forEach(meal => {
        meal.foods.forEach(food => {
          if (!items[food.id]) {
            items[food.id] = {
              name: food.name, qty: 0, unit: food.unit,
              cat: FOODS_DB[food.id]?.cat || 'oth',
              price: FOODS_DB[food.id]?.pr || 0
            };
          }
          items[food.id].qty += food.qty;
        });
      });
    });

    const categories = {};
    Object.values(items).forEach(item => {
      if (!categories[item.cat]) categories[item.cat] = [];
      item.qty = item.qty > 100 ? Math.round(item.qty / 10) * 10 : Math.round(item.qty / 5) * 5;
      item.totalPrice = Math.round(item.qty * item.price) / 100;
      totalPrice += item.totalPrice;
      categories[item.cat].push(item);
    });

    const CAT_NAMES = {
      prot: '🥩 Protéines', cer: '🌾 Féculents', fru: '🍎 Fruits',
      veg: '🥦 Légumes', dai: '🥛 Laitier', fat: '🥑 Mat. grasses',
      leg: '🫘 Légumineuses', oth: '📦 Autres'
    };

    const page = document.getElementById('page-shopping');
    let html = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.2rem;flex-wrap:wrap;gap:.5rem">
      <h2 class="title">🛒 <span class="hl">Courses</span></h2>
      <div style="display:flex;gap:.4rem">
        <button class="btn btn-ghost btn-sm" onclick="window.print()">🖨️</button>
        <button class="btn btn-ghost btn-sm" data-nav="plan">← Retour</button>
      </div>
    </div>`;

    Object.entries(categories).forEach(([cat, foods]) => {
      html += `<div class="shop-category card"><div class="shop-cat-title">${CAT_NAMES[cat] || cat}</div>`;
      foods.sort((a, b) => a.name.localeCompare(b.name)).forEach(food => {
        html += `<div class="shop-row" onclick="this.classList.toggle('checked')">
          <div class="shop-check"></div>
          <span class="shop-name">${food.name}</span>
          <span class="shop-qty">${food.qty >= 1000 ? (food.qty / 1000).toFixed(1) + 'kg' : food.qty + food.unit}</span>
          <span class="shop-price">${food.totalPrice.toFixed(2)}€</span>
        </div>`;
      });
      html += `</div>`;
    });

    html += `<div class="shop-total"><span>📊 Budget estimé</span><span class="shop-total-price">~${totalPrice.toFixed(2)}€</span></div>`;

    page.innerHTML = html;
    Router.go('shopping');
  }
};