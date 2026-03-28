// ═══════════════════════════════════════
// STATE — Single source of truth
// Sync local + Supabase
// ═══════════════════════════════════════

const State = {
  user: null,        // Supabase user object
  profile: null,     // { sex, age, weight, height, activity, goal }
  macros: null,      // { calories, protein, carbs, fat, bmr, tdee, goalLabel }
  plan: null,        // Generated meal plan
  progress: [],      // [{ date, weight, notes }]
  recipes: [],       // Saved/favorite recipes
  chat: [],          // Chat history
  preferences: {
    diet: 'all',
    allergies: [],
    excluded: [],
    sport: 'general'
  },
  gamification: {
    streak: 0,
    lastActive: null,
    badges: [],
    xp: 0,
    level: 1
  },
  premium: false,
  onboarded: false,
  aiUsage: { count: 0, date: '' },

  // ═══ LOAD from Supabase ═══
  async load() {
    if (!this.user) return;

    try {
      const { data, error } = await supabase
        .from('user_data')
        .select('*')
        .eq('user_id', this.user.id)
        .single();

      if (data) {
        this.profile = data.profile || null;
        this.macros = data.macros || null;
        this.plan = data.plan || null;
        this.progress = data.progress || [];
        this.chat = data.chat || [];
        this.preferences = data.preferences || this.preferences;
        this.gamification = data.gamification || this.gamification;
        this.premium = data.premium || false;
        this.onboarded = data.onboarded || false;
        this.aiUsage = data.ai_usage || this.aiUsage;
      }
    } catch (e) {
      console.warn('Load from cloud failed, using local', e);
      this._loadLocal();
    }
  },

  // ═══ SAVE to Supabase + localStorage backup ═══
  async save() {
    this._saveLocal();
    if (!this.user) return;

    try {
      await supabase.from('user_data').upsert({
        user_id: this.user.id,
        profile: this.profile,
        macros: this.macros,
        plan: this.plan,
        progress: this.progress,
        chat: this.chat.slice(-50), // Keep last 50 messages
        preferences: this.preferences,
        gamification: this.gamification,
        premium: this.premium,
        onboarded: this.onboarded,
        ai_usage: this.aiUsage,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });
    } catch (e) {
      console.warn('Cloud save failed', e);
    }
  },

  // ═══ LOCAL FALLBACK ═══
  _saveLocal() {
    const data = {
      profile: this.profile, macros: this.macros, plan: this.plan,
      progress: this.progress, chat: this.chat.slice(-20),
      preferences: this.preferences, gamification: this.gamification,
      premium: this.premium, onboarded: this.onboarded, aiUsage: this.aiUsage
    };
    localStorage.setItem('fm_state', JSON.stringify(data));
  },

  _loadLocal() {
    try {
      const data = JSON.parse(localStorage.getItem('fm_state'));
      if (data) Object.assign(this, data);
    } catch (e) {}
  },

  // ═══ HELPERS ═══
  get userName() {
    return this.user?.user_metadata?.name || this.user?.email?.split('@')[0] || 'User';
  },

  get userInitial() {
    return this.userName.charAt(0).toUpperCase();
  },

  get isFreeAiLimitReached() {
    const today = new Date().toISOString().split('T')[0];
    if (this.aiUsage.date !== today) {
      this.aiUsage = { count: 0, date: today };
    }
    return !this.premium && this.aiUsage.count >= CONFIG.FREE_AI_MESSAGES_PER_DAY;
  },

  incrementAiUsage() {
    const today = new Date().toISOString().split('T')[0];
    if (this.aiUsage.date !== today) {
      this.aiUsage = { count: 0, date: today };
    }
    this.aiUsage.count++;
    this.save();
  },

  get aiRemaining() {
    if (this.premium) return '∞';
    return Math.max(0, CONFIG.FREE_AI_MESSAGES_PER_DAY - this.aiUsage.count);
  },

  // Reset
  reset() {
    this.profile = null; this.macros = null; this.plan = null;
    this.progress = []; this.chat = []; this.onboarded = false;
    this.preferences = { diet: 'all', allergies: [], excluded: [], sport: 'general' };
    this.gamification = { streak: 0, lastActive: null, badges: [], xp: 0, level: 1 };
    this.save();
  }
};