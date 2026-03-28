// ═══════════════════════════════════════
// PREMIUM — Paywall + comparison
// ═══════════════════════════════════════

const Premium = {
  show() {
    const overlay = document.getElementById('premium-overlay');
    overlay.classList.remove('hidden');
    overlay.innerHTML = `
      <div class="pw-card" style="max-width:480px;width:100%;animation:fadeUp .3s ease">
        <button class="pw-close" id="close-premium">✕</button>
        <div class="pw-emoji">⭐</div>
        <h2 style="font-size:1.3rem;font-weight:900;margin-bottom:.4rem">Passe en Premium</h2>
        <p style="color:var(--t2);font-size:.88rem;line-height:1.5;margin-bottom:1.2rem">
          Débloques les fonctionnalités avancées pour atteindre tes objectifs plus vite.
        </p>
        <ul class="pw-features">
          <li>Plans alimentaires sur 4 semaines</li>
          <li>Adaptation automatique des macros</li>
          <li>Coach IA illimité + recettes IA</li>
          <li>50+ recettes premium</li>
          <li>Suivi avancé avec graphiques</li>
          <li>Ajustement automatique si plateau détecté</li>
        </ul>
        <div class="pw-price">${CONFIG.PREMIUM_PRICE}€<span>/mois</span></div>
        <a href="${CONFIG.PREMIUM_STRIPE_LINK}" target="_blank" class="btn btn-hero btn-full" style="text-decoration:none">
          Commencer l'essai gratuit →
        </a>
        <p class="muted small center mt-1">7 jours gratuits · Annulation en 1 clic</p>
        
        <!-- Comparison table -->
        <div class="pw-compare">
          <h4>Gratuit vs Premium</h4>
          <table class="compare-table">
            <tr><th></th><th>Gratuit</th><th>Premium</th></tr>
            <tr><td>Calculateur macros</td><td>✓</td><td>✓</td></tr>
            <tr><td>Plan alimentaire</td><td>1 sem</td><td><strong>4 sem</strong></td></tr>
            <tr><td>Recettes</td><td>${CONFIG.FREE_RECIPES_COUNT}</td><td><strong>50+</strong></td></tr>
            <tr><td>Coach IA</td><td>${CONFIG.FREE_AI_MESSAGES_PER_DAY}/jour</td><td><strong>Illimité</strong></td></tr>
            <tr><td>Recettes IA</td><td>❌</td><td><strong>✓</strong></td></tr>
            <tr><td>Adaptation auto</td><td>❌</td><td><strong>✓</strong></td></tr>
            <tr><td>Suivi avancé</td><td>Basique</td><td><strong>Complet</strong></td></tr>
          </table>
        </div>
      </div>
    `;

    document.getElementById('close-premium').addEventListener('click', () => this.hide());
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) this.hide();
    });
  },

  hide() {
    document.getElementById('premium-overlay').classList.add('hidden');
  }
};