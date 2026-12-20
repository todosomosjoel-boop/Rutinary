'use client';

import { useMemo, useState } from 'react';
import AuthGuard from '@/components/AuthGuard';
import AppShell from '@/components/AppShell';
import { currentUser, getNutritionProfile, readJson, saveNutritionProfile, todayKey, writeJson, type NutritionProfile } from '@/lib/storage';
import {
  FOOD_DATABASE,
  FOOD_GROUPS,
  MEAL_TYPES,
  formatMealItem,
  getMealTemplates,
  mealIsAllowed,
  mealTargetCalories,
  scaleMeal,
  type FoodGroupId,
  type MealType,
} from '@/lib/nutrition';

type DayPlan = {
  selections: Partial<Record<MealType, string>>;
  completed: Partial<Record<MealType, boolean>>;
};

export default function FoodPage() {
  return <AuthGuard userOnly><AppShell><Food /></AppShell></AuthGuard>;
}

function Food() {
  const user = currentUser()!;
  const [profile, setProfile] = useState<NutritionProfile>(() => getNutritionProfile(user.username));
  const dayKey = `ritmo_food_plan_${user.username}_${todayKey()}`;
  const [plan, setPlan] = useState<DayPlan>(() => readJson<DayPlan>(dayKey, { selections: {}, completed: {} }));
  const [swapMeal, setSwapMeal] = useState<MealType | null>(null);
  const [showFoods, setShowFoods] = useState(false);

  const selectedMeals = useMemo(() => {
    return MEAL_TYPES.map(type => {
      const options = getMealTemplates(type);
      const allowed = options.filter(option => mealIsAllowed(option, profile.allowedFoodIds));
      const chosenId = plan.selections[type];
      const chosen = options.find(option => option.id === chosenId) || allowed[0] || options[0];
      const target = mealTargetCalories(profile.dailyCalories, profile.mealDistribution, type);
      return { type, template: chosen, scaled: scaleMeal(chosen, target), allowed: mealIsAllowed(chosen, profile.allowedFoodIds) };
    });
  }, [plan.selections, profile]);

  const completedMeals = selectedMeals.filter(({ type }) => Boolean(plan.completed[type]));
  const totals = completedMeals.reduce((a, meal) => ({
    calories: a.calories + meal.scaled.calories,
    protein: a.protein + meal.scaled.protein,
    carbs: a.carbs + meal.scaled.carbs,
    fat: a.fat + meal.scaled.fat,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  function savePlan(next: DayPlan) {
    setPlan(next);
    writeJson(dayKey, next);
  }

  function syncDailyLog(type: MealType, completed: boolean, selectionOverride?: string) {
    const key = `ritmo_food_${user.username}_${todayKey()}`;
    const existing = readJson<any[]>(key, []);
    const without = existing.filter(item => item.planMealType !== type);
    if (!completed) {
      writeJson(key, without);
      return;
    }
    const options = getMealTemplates(type);
    const chosenId = selectionOverride || plan.selections[type];
    const chosen = options.find(option => option.id === chosenId)
      || options.find(option => mealIsAllowed(option, profile.allowedFoodIds))
      || options[0];
    const target = mealTargetCalories(profile.dailyCalories, profile.mealDistribution, type);
    const scaled = scaleMeal(chosen, target);
    writeJson(key, [...without, {
      id: `plan-${type}`,
      planMealType: type,
      name: chosen.name,
      calories: scaled.calories,
      protein: scaled.protein,
      carbs: scaled.carbs,
      fat: scaled.fat,
      fiber: 0,
    }]);
  }

  function toggleCompleted(type: MealType) {
    const nextValue = !plan.completed[type];
    const next = { ...plan, completed: { ...plan.completed, [type]: nextValue } };
    savePlan(next);
    syncDailyLog(type, nextValue);
  }

  function chooseAlternative(type: MealType, templateId: string) {
    const next = { ...plan, selections: { ...plan.selections, [type]: templateId } };
    savePlan(next);
    if (plan.completed[type]) syncDailyLog(type, true, templateId);
    setSwapMeal(null);
  }

  function toggleFood(foodId: string) {
    const current = new Set(profile.allowedFoodIds);
    current.has(foodId) ? current.delete(foodId) : current.add(foodId);
    const nextProfile = { ...profile, allowedFoodIds: [...current] };
    setProfile(nextProfile);
    saveNutritionProfile(user.username, nextProfile);
  }

  function setGroup(group: FoodGroupId, enabled: boolean) {
    const ids = FOOD_DATABASE.filter(food => food.group === group).map(food => food.id);
    const current = new Set(profile.allowedFoodIds);
    ids.forEach(id => enabled ? current.add(id) : current.delete(id));
    const nextProfile = { ...profile, allowedFoodIds: [...current] };
    setProfile(nextProfile);
    saveNutritionProfile(user.username, nextProfile);
  }

  const progress = Math.round((completedMeals.length / 4) * 100);
  const remaining = Math.max(0, profile.dailyCalories - totals.calories);

  return <>
    <header className="food-user-header">
      <div><span className="eyebrow">ALIMENTACIÓN</span><h1>Mi alimentación</h1><p>Tu plan diario usa las porciones de la base alimentaria y se ajusta a tu meta calórica.</p></div>
      <button className="ghost" onClick={() => setShowFoods(value => !value)}>{showFoods ? 'Cerrar mis alimentos' : '⚙️ Mis alimentos'}</button>
    </header>

    <section className="card food-day-summary">
      <div className="food-progress-ring" style={{ '--p': `${progress}%` } as React.CSSProperties}><b>{progress}%</b><span>del día</span></div>
      <div><span>Meta diaria</span><b>{profile.dailyCalories.toLocaleString('es-CL')} kcal</b></div>
      <div><span>Consumido</span><b>{totals.calories.toLocaleString('es-CL')} kcal</b></div>
      <div><span>Restante</span><b>{remaining.toLocaleString('es-CL')} kcal</b></div>
      <div><span>Proteína</span><b>{Math.round(totals.protein)} / {profile.proteinGrams} g</b></div>
      <div><span>Comidas</span><b>{completedMeals.length} de 4</b><small>{completedMeals.length === 4 ? 'Día completo ✓' : 'Sigue avanzando'}</small></div>
    </section>

    {showFoods && <section className="card user-food-preferences">
      <div className="row-between"><div><h2>Mis alimentos</h2><p className="muted">Puedes decidir qué alimentos quieres considerar en tus alternativas. Los cambios se guardan automáticamente.</p></div><span className="pill">{profile.allowedFoodIds.length} seleccionados</span></div>
      <div className="food-group-grid compact">
        {FOOD_GROUPS.map(group => {
          const foods = FOOD_DATABASE.filter(food => food.group === group.id);
          const selected = foods.filter(food => profile.allowedFoodIds.includes(food.id)).length;
          return <article className="food-group-card" key={group.id}>
            <div className="food-group-head"><div><b>{group.icon} {group.label}</b><small>{group.subtitle}</small></div><span>{selected}/{foods.length}</span></div>
            <div className="food-group-actions"><button className="ghost" onClick={() => setGroup(group.id, true)}>Todos</button><button className="ghost" onClick={() => setGroup(group.id, false)}>Ninguno</button></div>
            <div className="food-check-list">{foods.map(food => <label key={food.id} className="food-check-row"><input type="checkbox" checked={profile.allowedFoodIds.includes(food.id)} onChange={() => toggleFood(food.id)} /><span><b>{food.name}</b><small>1 porción = {food.portionGrams} g · {food.portionMeasure}</small></span></label>)}</div>
          </article>;
        })}
      </div>
    </section>}

    <div className="food-user-layout">
      <section className="food-meal-grid">
        {selectedMeals.map(({ type, template, scaled, allowed }) => {
          const done = Boolean(plan.completed[type]);
          return <article className={`user-meal-card ${done ? 'done' : ''}`} key={type}>
            <div className="meal-image-wrap"><img src={template.image} alt={`Imagen animada referencial para ${type.toLowerCase()}`} /><span>Imagen animada referencial</span></div>
            <div className="user-meal-body">
              <div className="meal-title-line"><div><span>{type}</span><h2>{template.name}</h2></div><b>{scaled.calories} kcal</b></div>
              <div className="meal-macros"><span>{scaled.protein} g proteína</span><span>{scaled.carbs} g CHO</span><span>{scaled.fat} g grasas</span></div>
              {!allowed && <div className="food-warning">Esta opción incluye alimentos que actualmente tienes desmarcados. Puedes cambiarla por una alternativa compatible.</div>}
              <div className="meal-portions">
                {scaled.items.map(item => <div key={item.foodId}><span>•</span><p>{formatMealItem(item)}</p></div>)}
              </div>
              <div className="meal-card-actions"><button className="ghost" onClick={() => setSwapMeal(type)}>Cambiar opción</button><button className={done ? 'primary meal-done' : 'primary'} onClick={() => toggleCompleted(type)}>{done ? '✓ Realizada' : 'Marcar realizada'}</button></div>
            </div>
          </article>;
        })}
      </section>

      <aside className="food-user-side">
        <section className="card"><h2>Resumen nutricional</h2><div className="nutrition-bars">
          <NutritionBar label="Energía" value={totals.calories} target={profile.dailyCalories} suffix="kcal" />
          <NutritionBar label="Proteína" value={Math.round(totals.protein)} target={profile.proteinGrams} suffix="g" />
          <NutritionBar label="Carbohidratos" value={Math.round(totals.carbs)} target={profile.carbMaxGrams} suffix="g" />
          <div className="nutrition-stat"><span>Grasas registradas</span><b>{Math.round(totals.fat)} g</b></div>
        </div></section>
        <section className="card portion-help"><h2>Cómo leer las porciones</h2><p>Las propuestas muestran gramos y la medida casera indicada en la base alimentaria.</p><div><b>Avena</b><span>40 g = 6 cucharadas o ½ taza</span></div><div><b>Pollo</b><span>50 g = 1 porción base</span></div><div><b>Arroz integral</b><span>120 g = ¾ taza cocida</span></div><div><b>Frutillas</b><span>200 g = 1 taza</span></div><small>Cuando ves “1½ porciones”, la app también muestra los gramos totales y recuerda cuál es la medida de 1 porción.</small></section>
      </aside>
    </div>

    {swapMeal && <div className="food-swap-backdrop" role="presentation"><section className="food-swap-modal" role="dialog" aria-modal="true" aria-label={`Cambiar ${swapMeal.toLowerCase()}`}>
      <div className="row-between"><div><span className="pill">{swapMeal}</span><h2>Elige una alternativa</h2><p className="muted">Se muestran las 15 opciones. Las incompatibles con tus alimentos seleccionados quedan bloqueadas.</p></div><button className="modal-close" onClick={() => setSwapMeal(null)} aria-label="Cerrar">×</button></div>
      <div className="swap-option-grid">{getMealTemplates(swapMeal).map((template, index) => {
        const allowed = mealIsAllowed(template, profile.allowedFoodIds);
        const scaled = scaleMeal(template, mealTargetCalories(profile.dailyCalories, profile.mealDistribution, swapMeal));
        return <button key={template.id} disabled={!allowed} className={`swap-option ${!allowed ? 'disabled' : ''}`} onClick={() => chooseAlternative(swapMeal, template.id)}>
          <img src={template.image} alt="" /><div><small>Opción {index + 1} de 15</small><b>{template.name}</b><span>{scaled.calories} kcal · {scaled.protein} g proteína</span>{!allowed && <em>Contiene alimentos no seleccionados</em>}</div>
        </button>;
      })}</div>
    </section></div>}
  </>;
}

function NutritionBar({ label, value, target, suffix }: { label: string; value: number; target: number; suffix: string }) {
  const pct = target > 0 ? Math.min(100, Math.round(value / target * 100)) : 0;
  return <div className="nutrition-bar"><div><span>{label}</span><b>{value.toLocaleString('es-CL')} / {target.toLocaleString('es-CL')} {suffix}</b></div><div className="progress"><span style={{ width: `${pct}%` }} /></div></div>;
}
