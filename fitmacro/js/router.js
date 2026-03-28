// ═══════════════════════════════════════
// ROUTER — Page navigation + URL hash
// ═══════════════════════════════════════

const Router = {
  pages: ['home', 'plan', 'recipes', 'progress', 'coach', 'shopping'],
  
  navItems: [
    { id: 'home', label: 'Dashboard', icon: '🏠' },
    { id: 'plan', label: 'Plan', icon: '🥗' },
    { id: 'recipes', label: 'Recettes', icon: '🍽️' },
    { id: 'progress', label: 'Suivi', icon: '📈' },
    { id: 'coach', label: 'Coach IA', icon: '🤖' }
  ],

  init() {
    this.renderNav();
    this.renderMobileMenu();
    this.bindEvents();
    
    // Handle hash on load
    const hash = location.hash.replace('#', '');
    if (this.pages.includes(hash)) {
      this.go(hash, false);
    }
  },

  renderNav() {
    const linksEl = document.getElementById('nav-links');
    linksEl.innerHTML = this.navItems.map(item =>
      `<a data-nav="${item.id}" class="${item.id === 'home' ? 'active' : ''}">${item.label}</a>`
    ).join('');

    // User badge
    const userWrap = document.getElementById('user-wrap');
    userWrap.innerHTML = `
      <div class="user-badge" id="user-badge-btn">
        <div class="user-avatar">${State.userInitial}</div>
        <span class="user-name">${State.userName}</span>
      </div>
      <div class="user-menu" id="user-menu">
        <a data-nav="coach">🤖 Coach IA</a>
        <a data-nav="progress">📈 Ma progression</a>
        <a class="danger" id="logout-btn">🚪 Déconnexion</a>
      </div>
    `;
    userWrap.style.display = 'flex';
  },

  renderMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    menu.innerHTML = this.navItems.map(item =>
      `<a data-nav="${item.id}">${item.icon} ${item.label}</a>`
    ).join('') + `<a class="danger" id="mobile-logout" style="color:var(--rd2)">🚪 Déconnexion</a>`;
  },

  bindEvents() {
    // Nav scroll
    window.addEventListener('scroll', () => {
      document.getElementById('main-nav').classList.toggle('scrolled', window.scrollY > 20);
    });

    // Click outside to close menus
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.user-wrap')) {
        document.getElementById('user-menu')?.classList.remove('show');
      }
      if (!e.target.closest('.excluded-section')) {
        document.querySelector('.ex-dropdown')?.classList.remove('show');
      }
    });

    // Navigation clicks (delegated)
    document.addEventListener('click', (e) => {
      const navTarget = e.target.closest('[data-nav]');
      if (navTarget) {
        this.go(navTarget.dataset.nav);
        document.getElementById('user-menu')?.classList.remove('show');
        this.closeMobile();
      }
    });

    // Burger
    document.getElementById('burger').addEventListener('click', () => this.toggleMobile());

    // Logout
    document.addEventListener('click', (e) => {
      if (e.target.id === 'logout-btn' || e.target.id === 'mobile-logout') {
        Auth.logout();
      }
    });

    // User badge
    document.addEventListener('click', (e) => {
      if (e.target.closest('#user-badge-btn')) {
        document.getElementById('user-menu').classList.toggle('show');
      }
    });

    // Keyboard
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        Recipes.closeModal();
        Premium.hide();
      }
    });

    // Hash change
    window.addEventListener('hashchange', () => {
      const hash = location.hash.replace('#', '');
      if (this.pages.includes(hash)) this.go(hash, false);
    });
  },

  go(pageId, updateHash = true) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    
    // Show target
    const target = document.getElementById('page-' + pageId);
    if (target) target.classList.add('active');

    // Update nav
    document.querySelectorAll('#nav-links a').forEach(a => {
      a.classList.toggle('active', a.dataset.nav === pageId);
    });

    // Update hash
    if (updateHash) location.hash = pageId;

    // Scroll top
    window.scrollTo({ top: 0 });

    // Render page content
    this.renderPage(pageId);

    // Close mobile
    this.closeMobile();

    // Gamification: track activity
    Gamification.checkAll();
  },

  renderPage(pageId) {
    switch (pageId) {
      case 'home': App.renderDashboard(); break;
      case 'plan': MealPlan.render(); break;
      case 'recipes': Recipes.render(); break;
      case 'progress': Progress.render(); break;
      case 'coach': Coach.render(); break;
    }
  },

  toggleMobile() {
    document.getElementById('mobile-menu').classList.toggle('show');
    document.getElementById('burger').classList.toggle('open');
  },

  closeMobile() {
    document.getElementById('mobile-menu').classList.remove('show');
    document.getElementById('burger').classList.remove('open');
  }
};