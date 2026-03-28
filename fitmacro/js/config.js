// ═══════════════════════════════════════
// CONFIG — Aucune clé API côté client
// ═══════════════════════════════════════

const CONFIG = {
  // Supabase (public keys — safe to expose)
  SUPABASE_URL: 'https://YOUR_PROJECT.supabase.co',
  SUPABASE_ANON_KEY: 'eyJ...YOUR_ANON_KEY',

  // AI proxy endpoint (Edge Function — clé Groq cachée côté serveur)
  AI_PROXY_URL: '/api/ai-chat',

  // Free tier limits
  FREE_AI_MESSAGES_PER_DAY: 5,
  FREE_PLAN_WEEKS: 1,
  FREE_RECIPES_COUNT: 15,

  // Premium
  PREMIUM_PRICE: 9.99,
  PREMIUM_STRIPE_LINK: 'https://buy.stripe.com/YOUR_LINK',

  // App version
  VERSION: '2.0.0'
};

// Supabase client (auth + database)
const supabase = window.supabase.createClient(
  CONFIG.SUPABASE_URL,
  CONFIG.SUPABASE_ANON_KEY
);