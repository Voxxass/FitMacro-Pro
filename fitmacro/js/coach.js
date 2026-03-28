// ═══════════════════════════════════════
// COACH IA — Appel via proxy serveur
// Clé API JAMAIS exposée côté client
// ═══════════════════════════════════════

const Coach = {
  render() {
    const page = document.getElementById('page-coach');
    const m = State.macros;
    const pr = State.progress;

    let statsHtml = '';
    if (m) {
      statsHtml += `
        <div class="stat-card"><div class="sv" style="color:var(--or)">${m.calories}</div><div class="sl">Cal/jour</div></div>
        <div class="stat-card"><div class="sv" style="color:var(--p2)">${m.goalLabel}</div><div class="sl">Objectif</div></div>
      `;
      if (pr.length >= 2) {
        const change = (pr[pr.length-1].weight - pr[0].weight).toFixed(1);
        statsHtml += `<div class="stat-card"><div class="sv" style="color:${change<0?'var(--ac2)':'var(--rd2)'}">${change>0?'+':''}${change}kg</div><div class="sl">Évolution</div></div>`;
      }
      statsHtml += `<div class="stat-card"><div class="sv">${State.aiRemaining}</div><div class="sl">Messages restants</div></div>`;
    }

    page.innerHTML = `
      <div class="section-header">
        <div class="badge">🤖 Coach IA</div>
        <h2 class="title">Ton coach <span class="hl">personnel</span></h2>
      </div>
      <div class="stats-row">${statsHtml}</div>
      <div class="chat-messages" id="chat-messages"></div>
      <div class="chat-input-row">
        <input class="input" type="text" id="chat-input" 
          placeholder="Pose ta question nutrition..."
          ${State.isFreeAiLimitReached ? 'disabled' : ''}>
        <button class="btn btn-primary" id="send-btn" 
          onclick="Coach.send()"
          ${State.isFreeAiLimitReached ? 'disabled' : ''}>
          Envoyer
        </button>
      </div>
      ${State.isFreeAiLimitReached ? `
        <div class="limit-banner">
          🔒 Limite gratuite atteinte · 
          <a href="#" onclick="Premium.show();return false">Passer en illimité</a>
        </div>
      ` : `
        <p class="muted small center mt-1">
          💬 ${State.aiRemaining} messages gratuits restants aujourd'hui
        </p>
      `}
      <div class="suggestions" id="suggestions">
        ${['Analyse ma progression','Recette avec mes macros restants','Quoi manger avant le sport ?','Comment casser un plateau ?','J\'ai craqué ce week-end']
          .map(s => `<button class="suggestion-btn" onclick="Coach.askSuggestion('${s}')">${s}</button>`).join('')}
      </div>
    `;

    // Render chat history
    const chatEl = document.getElementById('chat-messages');
    this.addBubble('bot', `Salut **${State.userName}** ! 👋 Je suis ton coach nutrition IA. Pose-moi tes questions ! 💪`);
    State.chat.forEach(msg => this.addBubble(msg.role, msg.content, false));
    
    // Bind enter key
    document.getElementById('chat-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.send();
      }
    });
  },

  // ═══ Build context for AI ═══
  buildContext() {
    const m = State.macros;
    const p = State.profile;
    const pr = State.progress;
    const pref = State.preferences;

    let ctx = {
      profile: p ? {
        name: State.userName,
        sex: p.sex === 'M' ? 'Homme' : 'Femme',
        age: p.age,
        weight: p.weight,
        height: p.height,
        bmi: (p.weight / ((p.height/100)**2)).toFixed(1),
        activity: p.activity
      } : null,
      macros: m ? {
        goal: m.goalLabel,
        calories: m.calories,
        protein: m.protein,
        carbs: m.carbs,
        fat: m.fat,
        bmr: m.bmr,
        tdee: m.tdee
      } : null,
      progress: pr.length >= 2 ? {
        entries: pr.length,
        first: pr[0],
        last: pr[pr.length-1],
        totalChange: (pr[pr.length-1].weight - pr[0].weight).toFixed(1),
        recentTrend: pr.length >= 3 ? 
          (pr[pr.length-1].weight - pr[pr.length-3].weight).toFixed(1) : null,
        last5: pr.slice(-5).map(e => `${e.weight}kg`)
      } : null,
      preferences: pref,
      chatHistory: State.chat.slice(-8)
    };

    return ctx;
  },

  // ═══ Send message via SECURE proxy ═══
  async send() {
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (!text) return;

    // Check limit
    if (State.isFreeAiLimitReached) {
      Premium.show();
      return;
    }

    input.value = '';
    this.addBubble('user', text);
    State.chat.push({ role: 'user', content: text });

    // Show typing
    this.showTyping();
    
    const btn = document.getElementById('send-btn');
    btn.disabled = true;

    try {
      // ═══ SECURE API CALL — via server proxy ═══
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(CONFIG.AI_PROXY_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}` // Auth token, not API key
        },
        body: JSON.stringify({
          message: text,
          context: this.buildContext()
        })
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `Erreur ${response.status}`);
      }

      const data = await response.json();
      
      this.hideTyping();
      this.addBubble('bot', data.reply);
      State.chat.push({ role: 'bot', content: data.reply });
      State.incrementAiUsage();

      // Update remaining count
      this.updateLimit();

      // Toast feedback
      Notifications.toast('Message envoyé ✓', 'success');

    } catch (err) {
      this.hideTyping();
      this.addBubble('bot', `❌ **Erreur** : ${err.message}`);
      Notifications.toast('Erreur de connexion', 'error');
    }

    btn.disabled = false;
    input.focus();
  },

  askSuggestion(text) {
    document.getElementById('chat-input').value = text;
    this.send();
  },

  addBubble(role, content, scroll = true) {
    const el = document.getElementById('chat-messages');
    if (!el) return;
    const div = document.createElement('div');
    div.className = `chat-msg ${role}`;
    const html = content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
    div.innerHTML = `
      <div class="chat-avatar">${role === 'bot' ? '🤖' : '👤'}</div>
      <div class="chat-bubble">${html}</div>
    `;
    el.appendChild(div);
    if (scroll) el.scrollTop = el.scrollHeight;
  },

  showTyping() {
    const el = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = 'chat-msg bot';
    div.id = 'typing-indicator';
    div.innerHTML = `
      <div class="chat-avatar">🤖</div>
      <div class="chat-bubble">
        <div class="typing-dots"><span></span><span></span><span></span></div>
      </div>
    `;
    el.appendChild(div);
    el.scrollTop = el.scrollHeight;
  },

  hideTyping() {
    document.getElementById('typing-indicator')?.remove();
  },

  updateLimit() {
    const remaining = State.aiRemaining;
    const limitEl = document.querySelector('.muted.small.center');
    if (limitEl) {
      limitEl.textContent = `💬 ${remaining} messages gratuits restants aujourd'hui`;
    }
    if (State.isFreeAiLimitReached) {
      document.getElementById('chat-input').disabled = true;
      document.getElementById('send-btn').disabled = true;
    }
  }
};