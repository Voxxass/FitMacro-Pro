// ═══════════════════════════════════════
// EDGE FUNCTION — Supabase / Vercel
// La clé Groq est ICI, côté serveur
// JAMAIS exposée au client
// ═══════════════════════════════════════

// supabase/functions/ai-chat/index.ts
// Ou: api/ai-chat.js (Vercel serverless)

import { createClient } from '@supabase/supabase-js';

const GROQ_API_KEY = Deno.env.get('GROQ_API_KEY'); // Variable d'environnement
const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

const SYSTEM_PROMPT = `Tu es FitMacro Coach, expert nutrition sportive et fitness.
RÈGLES:
- Réponds en français, max 200 mots
- Sois bienveillant, motivant et concis
- Utilise des émojis pour structurer
- **gras** pour les points clés
- Donne des conseils PRATIQUES basés sur les données utilisateur
- Tu peux générer des recettes adaptées aux macros si demandé
- Si question hors sujet → redirige poliment vers nutrition/fitness`;

Deno.serve(async (req) => {
  // CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
      }
    });
  }

  try {
    // ═══ 1. Verify JWT token ═══
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Non authentifié' }), { 
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Token invalide' }), { status: 401 });
    }

    // ═══ 2. Check rate limiting ═══
    const { data: userData } = await supabase
      .from('user_data')
      .select('premium, ai_usage')
      .eq('user_id', user.id)
      .single();

    const today = new Date().toISOString().split('T')[0];
    const aiUsage = userData?.ai_usage || { count: 0, date: '' };
    
    if (aiUsage.date !== today) {
      aiUsage.count = 0;
      aiUsage.date = today;
    }

    const isPremium = userData?.premium || false;
    const FREE_LIMIT = 5;

    if (!isPremium && aiUsage.count >= FREE_LIMIT) {
      return new Response(JSON.stringify({ 
        error: 'Limite gratuite atteinte. Passe en Premium pour un accès illimité.',
        limitReached: true 
      }), { status: 429 });
    }

    // ═══ 3. Build messages ═══
    const { message, context } = await req.json();

    let systemContent = SYSTEM_PROMPT + '\n\n';
    
    if (context.profile) {
      const p = context.profile;
      systemContent += `PROFIL: ${p.name}, ${p.sex} ${p.age}ans, ${p.weight}kg, ${p.height}cm, IMC ${p.bmi}\n`;
    }
    if (context.macros) {
      const m = context.macros;
      systemContent += `MACROS: ${m.goal}, ${m.calories}kcal, P${m.protein}g, G${m.carbs}g, L${m.fat}g\n`;
    }
    if (context.progress) {
      const pr = context.progress;
      systemContent += `PROGRESSION: ${pr.entries} pesées, ${pr.totalChange}kg total, tendance ${pr.recentTrend}kg\n`;
    }
    if (context.preferences) {
      const pf = context.preferences;
      systemContent += `Régime: ${pf.diet}, Exclus: ${pf.excluded.join(',') || 'aucun'}\n`;
    }

    const messages = [{ role: 'system', content: systemContent }];
    
    // Add conversation history
    if (context.chatHistory) {
      context.chatHistory.forEach(msg => {
        messages.push({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.content
        });
      });
    }
    
    messages.push({ role: 'user', content: message });

    // ═══ 4. Call Groq (server-side, key hidden) ═══
    const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}` // ← Server-side only!
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages,
        temperature: 0.7,
        max_tokens: 800
      })
    });

    if (!groqResponse.ok) {
      const err = await groqResponse.json().catch(() => ({}));
      throw new Error(err.error?.message || 'Groq API error');
    }

    const groqData = await groqResponse.json();
    const reply = groqData.choices?.[0]?.message?.content || 'Pas de réponse.';

    // ═══ 5. Update usage counter ═══
    aiUsage.count++;
    await supabase.from('user_data').update({ 
      ai_usage: aiUsage 
    }).eq('user_id', user.id);

    // ═══ 6. Return response ═══
    return new Response(JSON.stringify({ 
      reply,
      remaining: isPremium ? -1 : FREE_LIMIT - aiUsage.count
    }), {
      headers: { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});