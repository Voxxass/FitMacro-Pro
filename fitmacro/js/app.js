// ═══════════════════════════════════════
// APP — Main orchestrator
// ═══════════════════════════════════════

const App = {
  async init() {
    // Render nav
    Router.init();
    
    // Show appropriate view
    if (!State.onboarded) {
      Onboarding.start();
    } else {
      this.renderDashboard();
      document.getElementById('fab').classList.remove('hidden');
    }

    // Update gamification
    Gamification.checkAll();

    // Proactive AI suggestions (delayed)
    setTimeout(() => Notifications.checkAndSuggest(), 3000);

    // FAB click
    document.getElementById('fab').addEventListener('click', () => {
      Router.go('coach');
    });

    // Adaptive plan check (weekly)
    this.checkAdaptivePlan();
  },

  renderDashboard() {
    const page = document.getElementById('page-home');
    const m = State.macros;
    const pr = State.progress;

    if (!m) {
      // Not onboarded — show hero
      page.innerHTML = `
        <div class="hero">
          <div class="hero-pill">🤖 Propulsé par IA — Gratuit</div>
          <h1>-5kg en 30 jours<br>avec un <span class="gradient-text">plan IA personnalisé</span></h1>
          <p>Dis-nous ton objectif. L'IA calcule, génère ton plan et t'accompagne chaque jour.</p>
          <button class="btn-hero" onclick="Onboarding.start()">
            Créer mon plan gratuitement →
          </button>
          
          <!-- Social proof -->
          <div class="social-proof">
            <div class="proof-avatars">
              ${[1,2,3,4,5].map(() => `<div class="proof-av">${['👩','👨','👩‍🦰','🧑','👱‍♀️'][Math.floor(Math.random()*5)]}</div>`).join('')}
            </div>
            <p><strong>2,847 personnes</strong> ont créé leur plan cette semaine</p>
          </div>
          
          <!-- Results/testimonials -->
          <div class="testimonials">
            <div class="testimonial">
              <div class="t-stars">⭐⭐⭐⭐⭐</div>
              <p>"J'ai perdu 6kg en 5 semaines sans me priver. Le coach IA est incroyable."</p>
              <div class="t-author">— Sarah, 28 ans</div>
            </div>
            <div class="testimonial">
              <div class="t-stars">⭐⭐⭐⭐⭐</div>
              <p>"Enfin un plan qui s'adapte à mon régime halal. Merci !"</p>
              <div class="t-author">— Karim, 32 ans</div>
            </div>
            <div class="testimonial">
              <div class="t-stars">⭐⭐⭐⭐⭐</div>
              <p>"Les recettes françaises fitness c'est le top. Plus de riz-poulet tous les jours !"</p>
              <div class="t-author">— Julie, 25 ans</div>
            </div>
          </div>
        </div>
      `;
      return;
    }

    // ═══ Dashboard with next action ═══
    const nextAction = this.getNextAction();
    
    page.innerHTML = `
      <div class="section-header">
        <h2 class="title">Bonjour <span class="gradient-text">${State.userName}</span> 👋</h2>
        <p class="subtitle">${m.goalLabel} · ${m.calories} kcal/jour</p>
      </div>

      <!-- Next action (most important) -->
      <div class="next-action card-highlight" onclick="${nextAction.action}">
        <div class="na-icon">${nextAction.icon}</div>
        <div>
          <div class="na-title">${nextAction.title}</div>
          <div class="na-desc">${nextAction.desc}</div>
        </div>
        <div class="na-arrow">→</div>
      </div>

      <!-- Macros summary -->
      <div class="macros-bar">
        <div class="macro-pill cal">${m.calories} <span>kcal</span></div>
        <div class="macro-pill prot">${m.protein}g <span>prot</span></div>
        <div class="macro-pill carb">${m.carbs}g <span>gluc</span></div>
        <div class="macro-pill fat">${m.fat}g <span>lip</span></div>
      </div>

      <!-- Gamification -->
      <div class="dash-streak">
        🔥 ${State.gamification.streak} jour${State.gamification.streak > 1 ? 's' : ''} de suite · 
        Nv.${State.gamification.level} · ${State.gamification.xp} XP
      </div>

      <!-- Quick actions grid -->
      <div class="dash-grid">
        <div class="dash-card" onclick="Router.go('plan')">
          <div class="dash-icon green">🥗</div>
          <h3>Mon plan</h3>
          <p>${State.plan ? 'Voir cette semaine' : 'Générer un plan'}</p>
        </div>
        <div class="dash-card" onclick="Router.go('progress')">
          <div class="dash-icon orange">📈</div>
          <h3>Ma progression</h3>
          <p>${pr.length ? `${pr[pr.length-1].weight}kg` : 'Ajouter pesée'}</p>
        </div>
        <div class="dash-card" onclick="Router.go('recipes')">
          <div class="dash-icon blue">🍽️</div>
          <h3>Recettes</h3>
          <p>50+ recettes fitness</p>
        </div>
        <div class="dash-card" onclick="Router.go('coach')">
          <div class="dash-icon purple">🤖</div>
          <h3>Coach IA</h3>
          <p>${State.aiRemaining} messages dispo</p>
        </div>
      </div>

      <!-- Premium upsell (subtle) -->
      ${!State.premium ? `
        <div class="premium-upsell" onclick="Premium.show()">
          <div class="pu-left">
            <span class="pu-icon">⭐</span>
            <div>
              <div class="pu-title">Passe en Premium</div>
              <div class="pu-desc">Plan 4 sem · IA illimitée · Adaptation auto</div>
            </div>
          </div>
          <div class="pu-price">${CONFIG.PREMIUM_PRICE}€/mois</div>
        </div>
      ` : ''}
    `;
  },

  // ═══ Determine the most important next action ═══
  getNextAction() {
    if (!State.plan) {
      return { icon: '🥗', title: 'Génère ton plan alimentaire', desc: 'Adapté à tes macros et préférences', action: "Router.go('plan')" };
    }
    if (State.progress.length === 0) {
      return { icon: '⚖️', title: 'Enregistre ta première pesée', desc: 'Pour suivre ta progression', action: "Router.go('progress')" };
    }
    const lastWeigh = State.progress[State.progress.length - 1];
    const daysSince = Math.floor((Date.now() - new Date(lastWeigh.date)) / 86400000);
    if (daysSince >= 7) {
      return { icon: '📊', title: 'Temps de te peser !', desc: `Dernière pesée il y a ${daysSince} jours`, action: "Router.go('progress')" };
    }
    if (State.chat.length === 0) {
      return { icon: '🤖', title: 'Parle à ton coach IA', desc: 'Il connaît ton profil et peut t\'aider', action: "Router.go('coach')" };
    }
    return { icon: '💪', title: 'Continue comme ça !', desc: `Tu es sur la bonne voie`, action: "Router.go('plan')" };
  },

  // ═══ Check if plan should auto-adjust ═══
  checkAdaptivePlan() {
    if (!State.premium || !State.macros || State.progress.length < 3) return;

    const pr = State.progress;
    const recent = pr.slice(-3);
    const trend = recent[2].weight - recent[0].weight;
    const goal = State.macros.goal;

    // Auto-adjust suggestion
    if (goal === 'cut' && trend >= 0) {
      // Not losing weight in cut → suggest decrease
      const newCal = State.macros.calories - 100;
      Notifications.showSmart(
        `📉 <strong>Ajustement automatique suggéré</strong><br>
         Tu ne perds pas de poids. Je recommande de passer à <strong>${newCal} kcal/jour</strong>.`,
        `<button class="btn btn-primary btn-sm" onclick="Calculator.adjustCalories(-100);Notifications.hideSmart()">
          Appliquer -100 kcal
        </button>`
      );
    }
  }
};

// ═══ Bootstrap ═══
Auth.init();