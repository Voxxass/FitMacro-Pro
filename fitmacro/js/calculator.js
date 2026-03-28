// ═══════════════════════════════════════
// CALCULATOR — Mifflin-St Jeor + sport modes
// ═══════════════════════════════════════

const Calculator = {
  compute(sex, age, weight, height, activity, goal, sport = 'general') {
    // BMR (Mifflin-St Jeor)
    let bmr = 10 * weight + 6.25 * height - 5 * age;
    bmr += sex === 'M' ? 5 : -161;
    
    const tdee = Math.round(bmr * activity);

    // Macro ratios based on goal + sport
    let pR, cR, fR;
    if (goal === 'cut') {
      pR = sport === 'muscu' ? .45 : sport === 'running' ? .30 : sport === 'crossfit' ? .40 : .40;
      cR = sport === 'running' ? .45 : .35;
      fR = .25;
    } else if (goal === 'bulk') {
      pR = sport === 'muscu' ? .30 : sport === 'running' ? .20 : .25;
      cR = sport === 'running' ? .55 : .50;
      fR = .25;
    } else {
      pR = .30; cR = .40; fR = .30;
    }

    // Calorie target
    let calories, goalLabel;
    if (goal === 'cut') {
      const deficit = Math.round(tdee * 0.2);
      calories = tdee - deficit;
      goalLabel = `Sèche (-${deficit} kcal)`;
    } else if (goal === 'bulk') {
      const surplus = Math.round(tdee * 0.1);
      calories = tdee + surplus;
      goalLabel = `Masse (+${surplus} kcal)`;
    } else {
      calories = tdee;
      goalLabel = 'Maintien';
    }

    // Safety floor
    calories = Math.max(calories, Math.round(bmr * 0.85));

    const protein = Math.round(calories * pR / 4);
    const carbs = Math.round(calories * cR / 4);
    const fat = Math.round(calories * fR / 9);

    return {
      calories, protein, carbs, fat,
      bmr: Math.round(bmr), tdee, goal, goalLabel
    };
  },

  adjustCalories(delta) {
    if (!State.macros) return;
    
    const newCal = State.macros.calories + delta;
    const pR = State.macros.protein * 4 / State.macros.calories;
    const cR = State.macros.carbs * 4 / State.macros.calories;
    const fR = State.macros.fat * 9 / State.macros.calories;

    State.macros.calories = newCal;
    State.macros.protein = Math.round(newCal * pR / 4);
    State.macros.carbs = Math.round(newCal * cR / 4);
    State.macros.fat = Math.round(newCal * fR / 9);
    State.macros.goalLabel += ` (ajusté ${delta > 0 ? '+' : ''}${delta})`;

    State.save();
    Notifications.toast(`Calories ajustées à ${newCal} kcal/jour`, 'success');
    
    // Re-render dashboard
    App.renderDashboard();
  }
};