// ═══════════════════════════════════════
// NOTIFICATIONS — Toasts, Smart AI, Feedback
// ═══════════════════════════════════════

const Notifications = {
  // ═══ Toast notifications ═══
  toast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || 'ℹ'}</span>
      <span class="toast-text">${message}</span>
    `;
    
    container.appendChild(toast);
    
    // Animate in
    requestAnimationFrame(() => toast.classList.add('show'));
    
    // Auto remove
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  // ═══ Smart AI suggestions (proactive) ═══
  checkAndSuggest() {
    if (!State.macros) return;

    const now = new Date();
    const hour = now.getHours();
    const pr = State.progress;

    // 1. Plateau detection
    if (pr.length >= 4 && State.macros.goal === 'cut') {
      const recent = pr.slice(-4);
      const trend = recent[3].weight - recent[0].weight;
      if (Math.abs(trend) < 0.3) {
        setTimeout(() => {
          this.showSmart(
            '🤖 <strong>Plateau détecté</strong> — Ton poids stagne depuis 4 pesées. ' +
            'Je peux ajuster tes macros automatiquement.',
            '<button class="btn btn-primary btn-sm" onclick="Router.go(\'coach\');Notifications.hideSmart()">Parler au coach</button>'
          );
        }, 5000);
        return;
      }
    }

    // 2. No plan generated
    if (State.macros && !State.plan) {
      setTimeout(() => {
        this.showSmart(
          '🥗 <strong>Ton plan alimentaire n\'est pas encore créé.</strong> ' +
          'Je peux en générer un adapté à tes macros en 1 clic !',
          '<button class="btn btn-primary btn-sm" onclick="Router.go(\'plan\');MealPlan.generate();Notifications.hideSmart()">Générer mon plan</button>'
        );
      }, 10000);
      return;
    }

    // 3. Time-based meal suggestion
    if (State.macros) {
      let mealSuggestion = '';
      if (hour >= 7 && hour <= 9) mealSuggestion = 'petit-déjeuner';
      else if (hour >= 12 && hour <= 14) mealSuggestion = 'déjeuner';
      else if (hour >= 18 && hour <= 20) mealSuggestion = 'dîner';
      
      if (mealSuggestion && Math.random() > 0.7) { // 30% chance
        this.showFab(`C'est l'heure du ${mealSuggestion} ! 🍽️`);
      }
    }

    // 4. Macro reminder based on consumed
    if (hour >= 16 && hour <= 18 && State.macros) {
      const remaining = State.macros.protein; // Simplified
      if (remaining > 30) {
        this.showFab(`Il te reste ~${remaining}g de protéines aujourd'hui 🥩`);
      }
    }
  },

  // ═══ Smart notification panel ═══
  showSmart(text, actionHtml) {
    const el = document.getElementById('smart-notif');
    el.innerHTML = `
      <button class="sn-close" onclick="Notifications.hideSmart()">✕</button>
      <div class="sn-text">${text}</div>
      ${actionHtml ? `<div class="sn-action">${actionHtml}</div>` : ''}
    `;
    el.classList.remove('hidden');
    
    // Auto hide after 10s
    setTimeout(() => this.hideSmart(), 10000);
  },

  hideSmart() {
    document.getElementById('smart-notif').classList.add('hidden');
  },

  // ═══ FAB badge ═══
  showFab(tooltip) {
    const fab = document.getElementById('fab');
    const badge = fab.querySelector('.fab-badge');
    if (badge) {
      badge.style.display = 'flex';
      badge.textContent = '!';
    }
    fab.title = tooltip;
  },

  // ═══ Loading states ═══
  showLoading(elementId, text = 'Chargement...') {
    const el = document.getElementById(elementId);
    if (el) {
      el.dataset.originalContent = el.innerHTML;
      el.innerHTML = `<div class="loading-state"><div class="spinner"></div><p>${text}</p></div>`;
    }
  },

  hideLoading(elementId) {
    const el = document.getElementById(elementId);
    if (el && el.dataset.originalContent) {
      el.innerHTML = el.dataset.originalContent;
      delete el.dataset.originalContent;
    }
  },

  // ═══ Confirmation dialog ═══
  async confirm(message) {
    return new Promise(resolve => {
      const overlay = document.createElement('div');
      overlay.className = 'confirm-overlay';
      overlay.innerHTML = `
        <div class="confirm-card">
          <p>${message}</p>
          <div class="confirm-actions">
            <button class="btn btn-ghost" data-action="cancel">Annuler</button>
            <button class="btn btn-primary" data-action="confirm">Confirmer</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
      
      overlay.addEventListener('click', (e) => {
        const action = e.target.dataset.action;
        if (action) {
          overlay.remove();
          resolve(action === 'confirm');
        }
      });
    });
  }
};