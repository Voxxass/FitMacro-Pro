// ═══════════════════════════════════════
// AUTH — Supabase (real authentication)
// ═══════════════════════════════════════

const Auth = {
  init() {
    this.renderForm();
    this.listenAuthChanges();
  },

  renderForm() {
    document.getElementById('auth-overlay').innerHTML = `
      <div class="auth-box">
        <div class="auth-logo">
          <div class="auth-icon">⚡</div>
          <h1>FitMacro<span>Pro</span></h1>
          <p>-5kg en 30 jours avec l'IA</p>
        </div>
        <div class="auth-card">
          <div class="auth-tabs">
            <button class="auth-tab active" data-tab="login">Connexion</button>
            <button class="auth-tab" data-tab="register">Inscription</button>
          </div>
          <div id="auth-msg" class="auth-msg"></div>
          
          <form id="login-form" class="auth-form active">
            <div class="field">
              <label>Email</label>
              <input type="email" id="login-email" required placeholder="ton@email.com">
            </div>
            <div class="field">
              <label>Mot de passe</label>
              <input type="password" id="login-pass" required minlength="6" placeholder="••••••••">
            </div>
            <button type="submit" class="btn btn-primary btn-full btn-lg">
              Se connecter
            </button>
          </form>
          
          <form id="register-form" class="auth-form">
            <div class="field">
              <label>Prénom</label>
              <input type="text" id="reg-name" required placeholder="Ton prénom">
            </div>
            <div class="field">
              <label>Email</label>
              <input type="email" id="reg-email" required placeholder="ton@email.com">
            </div>
            <div class="field">
              <label>Mot de passe</label>
              <input type="password" id="reg-pass" required minlength="6" placeholder="Min 6 caractères">
            </div>
            <button type="submit" class="btn btn-primary btn-full btn-lg">
              Créer mon compte
            </button>
          </form>

          <div class="auth-divider"><span>ou</span></div>
          <button class="btn btn-ghost btn-full" id="google-login">
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" width="18" alt="">
            Continuer avec Google
          </button>
        </div>
        
        <!-- Social proof -->
        <div class="auth-proof">
          <div class="proof-avatars">👤👤👤👤👤</div>
          <p><strong>2,847 personnes</strong> ont créé leur plan cette semaine</p>
        </div>
      </div>
    `;

    // Tab switching
    document.querySelectorAll('.auth-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const isLogin = tab.dataset.tab === 'login';
        document.getElementById('login-form').classList.toggle('active', isLogin);
        document.getElementById('register-form').classList.toggle('active', !isLogin);
        this.clearMsg();
      });
    });

    // Login
    document.getElementById('login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const pass = document.getElementById('login-pass').value;
      
      this.setLoading(true);
      const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
      this.setLoading(false);
      
      if (error) this.showMsg(error.message, 'error');
    });

    // Register
    document.getElementById('register-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const pass = document.getElementById('reg-pass').value;
      
      this.setLoading(true);
      const { error } = await supabase.auth.signUp({
        email,
        password: pass,
        options: { data: { name } }
      });
      this.setLoading(false);
      
      if (error) this.showMsg(error.message, 'error');
      else this.showMsg('Compte créé ! Vérifie ton email.', 'success');
    });

    // Google OAuth
    document.getElementById('google-login').addEventListener('click', async () => {
      await supabase.auth.signInWithOAuth({ provider: 'google' });
    });
  },

  // ═══ Listen for auth state changes ═══
  listenAuthChanges() {
    supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        State.user = session.user;
        await State.load();
        document.getElementById('auth-overlay').classList.add('hidden');
        App.init();
      } else {
        State.user = null;
        document.getElementById('auth-overlay').classList.remove('hidden');
      }
    });
  },

  async logout() {
    await supabase.auth.signOut();
    State.reset();
    location.reload();
  },

  showMsg(text, type) {
    const el = document.getElementById('auth-msg');
    el.textContent = text;
    el.className = `auth-msg ${type}`;
  },

  clearMsg() {
    document.getElementById('auth-msg').className = 'auth-msg';
  },

  setLoading(loading) {
    document.querySelectorAll('.auth-form button[type="submit"]').forEach(btn => {
      btn.disabled = loading;
      if (loading) btn.dataset.text = btn.textContent, btn.textContent = 'Chargement...';
      else if (btn.dataset.text) btn.textContent = btn.dataset.text;
    });
  }
};