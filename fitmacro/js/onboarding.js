// ═══════════════════════════════════════
// ONBOARDING — 3-step wizard
// ═══════════════════════════════════════

const Onboarding = {
  step: 1,
  goal: null,

  start() {
    const overlay = document.getElementById('onboarding-overlay');
    overlay.classList.remove('hidden');
    overlay.innerHTML = `
      <div class="ob-container">
        <div class="ob-progress">
          <div class="ob-dot active" id="ob-dot-1"></div>
          <div class="ob-dot" id="ob-dot-2"></div>
          <div class="ob-dot" id="ob-dot-3"></div>
        </div>

        <!-- Step 1: Objective -->
        <div class="ob-step active" id="ob-step-1">
          <div class="ob-title">Quel est ton objectif ?</div>
          <div class="ob-sub">On adapte tout à toi ensuite.</div>
          <div class="ob-options">
            <div class="ob-option" data-goal="cut">
              <div class="ob-emoji">🔥</div>
              <div><h4>Perdre du poids</h4><p>Sèche, perte de gras</p></div>
            </div>
            <div class="ob-option" data-goal="maintain">
              <div class="ob-emoji">⚖️</div>
              <div><h4>Maintenir mon poids</h4><p>Recomposition, stabilisation</p></div>
            </div>
            <div class="ob-option" data-goal="bulk">
              <div class="ob-emoji">💪</div>
              <div><h4>Prendre du muscle</h4><p>Prise de masse propre</p></div>
            </div>
          </div>
          <div class="ob-nav">
            <button class="btn btn-primary btn-lg btn-full" id="ob-next-1" disabled>Continuer →</button>
          </div>
        </div>

        <!-- Step 2: Info -->
        <div class="ob-step" id="ob-step-2">
          <div class="ob-title">Parle-moi de toi</div>
          <div class="ob-sub">Ces infos restent privées.</div>
          <div class="ob-form">
            <div class="field"><label>Sexe</label><select class="select" id="ob-sex"><option value="M">Homme</option><option value="F">Femme</option></select></div>
            <div class="field"><label>Âge</label><input class="input" type="number" id="ob-age" placeholder="25"></div>
            <div class="field"><label>Poids (kg)</label><input class="input" type="number" id="ob-weight" placeholder="75" step="0.1"></div>
            <div class="field"><label>Taille (cm)</label><input class="input" type="number" id="ob-height" placeholder="178"></div>
            <div class="field full"><label>Activité physique</label>
              <select class="select" id="ob-activity">
                <option value="1.2">Sédentaire (bureau)</option>
                <option value="1.375">Légère (1-3x/sem)</option>
                <option value="1.55" selected>Modérée (3-5x/sem)</option>
                <option value="1.725">Active (6-7x/sem)</option>
                <option value="1.9">Très active (2x/jour)</option>
              </select>
            </div>
          </div>
          <div class="ob-nav">
            <button class="btn btn-ghost" id="ob-back-2">← Retour</button>
            <button class="btn btn-primary btn-lg" id="ob-next-2" style="flex:1">Voir mes résultats →</button>
          </div>
        </div>

        <!-- Step 3: Results -->
        <div class="ob-step" id="ob-step-3">
          <div class="ob-result">
            <div class="ob-title">Ton plan est prêt !</div>
            <div class="ob-sub" id="ob-goal-text"></div>
            <div class="or-cal" id="ob-cal">0</div>
            <div class="or-label">calories par jour</div>
            <div class="ob-macros">
              <div class="ob-macro"><div class="om-val" id="ob-prot">0g</div><div class="om-lbl">Protéines</div></div>
              <div class="ob-macro"><div class="om-val" id="ob-carb">0g</div><div class="om-lbl">Glucides</div></div>
              <div class="ob-macro"><div class="om-val" id="ob-fat">0g</div><div class="om-lbl">Lipides</div></div>
            </div>
            <button class="btn btn-hero btn-full" id="ob-finish">🥗 Créer mon plan alimentaire</button>
            <p class="muted small center mt-1">Gratuit — Aucune carte requise</p>
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
  },

  bindEvents() {
    // Goal selection
    document.querySelectorAll('.ob-option').forEach(opt => {
      opt.addEventListener('click', () => {
        document.querySelectorAll('.ob-option').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        this.goal = opt.dataset.goal;
        document.getElementById('ob-next-1').disabled = false;
      });
    });

    // Step 1 → 2
    document.getElementById('ob-next-1').addEventListener('click', () => this.goToStep(2));

    // Step 2 → back
    document.getElementById('ob-back-2').addEventListener('click', () => this.goToStep(1));

    // Step 2 → 3 (calculate)
    document.getElementById('ob-next-2').addEventListener('click', () => this.calculate());

    // Finish
    document.getElementById('ob-finish').addEventListener('click', () => this.finish());
  },

  goToStep(step) {
    this.step = step;
    document.querySelectorAll('.ob-step').forEach(s => s.classList.remove('active'));
    document.getElementById(`ob-step-${step}`).classList.add('active');

    for (let i = 1; i <= 3; i++) {
      const dot = document.getElementById(`ob-dot-${i}`);
      dot.classList.remove('active', 'done');
      if (i < step) dot.classList.add('done');
      else if (i === step) dot.classList.add('active');
    }
  },

  calculate() {
    const sex = document.getElementById('ob-sex').value;
    const age = +document.getElementById('ob-age').value;
    const weight = +document.getElementById('ob-weight').value;
    const height = +document.getElementById('ob-height').value;
    const activity = +document.getElementById('ob-activity').value;

    if (!age || !weight || !height) {
      Notifications.toast('Remplis tous les champs', 'warning');
      return;
    }

    const result = Calculator.compute(sex, age, weight, height, activity, this.goal);

    // Save to state
    State.profile = { sex, age, weight, height, activity, goal: this.goal };
    State.macros = result;
    State.save();

    // Display results
    document.getElementById('ob-cal').textContent = result.calories;
    document.getElementById('ob-prot').textContent = result.protein + 'g';
    document.getElementById('ob-carb').textContent = result.carbs + 'g';
    document.getElementById('ob-fat').textContent = result.fat + 'g';
    document.getElementById('ob-goal-text').textContent =
      `Objectif : ${result.goalLabel} · ${result.calories} kcal/jour`;

    this.goToStep(3);
  },

  finish() {
    State.onboarded = true;
    State.save();

    document.getElementById('onboarding-overlay').classList.add('hidden');
    
    // Init dashboard
    App.renderDashboard();
    Router.init();
    
    // Show FAB
    document.getElementById('fab').classList.remove('hidden');

    // Generate plan automatically
    Router.go('plan');
    setTimeout(() => MealPlan.generate(), 500);

    // Smart notification
    setTimeout(() => {
      Notifications.showSmart(
        '🎉 <strong>Bienvenue !</strong> Ton plan est en cours de génération. Ton coach IA est prêt à répondre à tes questions.',
        null
      );
    }, 2000);

    // Toast
    Notifications.toast('Profil créé avec succès ✓', 'success');
  }
};