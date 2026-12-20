'use client';

import { useEffect, useMemo, useState } from 'react';
import AuthGuard from '@/components/AuthGuard';
import AppShell from '@/components/AppShell';
import {
  getGoals,
  getNutritionProfile,
  getUsers,
  readJson,
  saveNutritionProfile,
  setGoals,
  todayKey,
  type NutritionProfile,
} from '@/lib/storage';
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

export default function AdminFoodPage() {
  return <AuthGuard adminOnly><AppShell><FoodAdmin /></AppShell></AuthGuard>;
}

function FoodAdmin() {
  const users = useMemo(() => getUsers().filter(u => u.role === 'user' && u.active), []);
  const [username, setUsername] = useState(users[0]?.username || '');
  const [profile, setProfile] = useState<NutritionProfile>(() => username ? getNutritionProfile(username) : getNutritionProfile(''));
  const [activeMeal, setActiveMeal] = useState<MealType>('Desayuno');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!username) return;
    setProfile(getNutritionProfile(username));
    setMessage('');
  }, [username]);

  const foodsToday = username ? readJson<any[]>(`ritmo_food_${username}_${todayKey()}`, []) : [];
  const totals = foodsToday.reduce((a, x) => ({
    cal: a.cal + Number(x.calories || 0),
    pro: a.pro + Number(x.protein || 0),
    cho: a.cho + Number(x.carbs || 0),
    fat: a.fat + Number(x.fat || 0),
  }), { cal: 0, pro: 0, cho: 0, fat: 0 });

  const distributionTotal = MEAL_TYPES.reduce((sum, type) => sum + Number(profile.mealDistribution[type] || 0), 0);

  function save() {
    if (!username) return;
    if (distributionTotal !== 100) {
      setMessage('La distribución de comidas debe sumar exactamente 100%.');
      return;
    }
    saveNutritionProfile(username, profile);
    const goals = getGoals(username);
    setGoals(username, { ...goals, foodTracking: true });
    setMessage('✓ Plan de alimentación guardado para este usuario.');
  }

  function toggleFood(foodId: string) {
    const current = new Set(profile.allowedFoodIds);
    current.has(foodId) ? current.delete(foodId) : current.add(foodId);
    setProfile({ ...profile, allowedFoodIds: [...current] });
  }

  function setGroup(group: FoodGroupId, enabled: boolean) {
    const ids = FOOD_DATABASE.filter(food => food.group === group).map(food => food.id);
    const current = new Set(profile.allowedFoodIds);
    ids.forEach(id => enabled ? current.add(id) : current.delete(id));
    setProfile({ ...profile, allowedFoodIds: [...current] });
  }

  const templates = getMealTemplates(activeMeal);
  const target = mealTargetCalories(profile.dailyCalories, profile.mealDistribution, activeMeal);

  return <>
    <header className="admin-module-header">
      <div className="admin-module-icon">🥗</div>
      <div><h1>Administrador · Módulo de Alimentación</h1><p>Configura meta calórica, alimentos permitidos y alternativas de comidas para cada usuario.</p></div>
    </header>

    <section className="card admin-simple-userbar">
      <label>Usuario
        <select value={username} onChange={e => setUsername(e.target.value)}>
          {users.map(u => <option key={u.username} value={u.username}>{u.name} · {u.username}</option>)}
        </select>
      </label>
      <div><b>Configuración individual</b><small>Los cambios se aplican únicamente al usuario seleccionado.</small></div>
    </section>

    <section className="card food-admin-config">
      <div className="row-between"><div><span className="pill">PLAN NUTRICIONAL</span><h2>Objetivo y distribución diaria</h2></div><button className="primary" onClick={save}>Guardar cambios</button></div>
      <div className="food-config-grid">
        <label>Meta calórica diaria<input type="number" min="1000" max="6000" step="50" value={profile.dailyCalories} onChange={e => setProfile({ ...profile, dailyCalories: Math.max(1000, Number(e.target.value) || 0) })} /></label>
        <label>Objetivo<select value={profile.objective} onChange={e => setProfile({ ...profile, objective: e.target.value as NutritionProfile['objective'] })}><option>Mantención</option><option>Reducción</option><option>Aumento</option></select></label>
        <label>Proteína de referencia (g)<input type="number" min="0" value={profile.proteinGrams} onChange={e => setProfile({ ...profile, proteinGrams: Number(e.target.value) || 0 })} /></label>
        <label>Notas del plan<input value={profile.notes} onChange={e => setProfile({ ...profile, notes: e.target.value })} placeholder="Observaciones generales…" /></label>
      </div>
      <div className="meal-distribution-grid">
        {MEAL_TYPES.map(type => <label key={type}>{type}<div className="percent-input"><input type="number" min="0" max="100" value={profile.mealDistribution[type]} onChange={e => setProfile({ ...profile, mealDistribution: { ...profile.mealDistribution, [type]: Number(e.target.value) || 0 } })} /><span>%</span></div><small>{mealTargetCalories(profile.dailyCalories, profile.mealDistribution, type)} kcal</small></label>)}
      </div>
      <div className={`distribution-total ${distributionTotal === 100 ? 'ok' : 'warn'}`}>Distribución total: <b>{distributionTotal}%</b>{distributionTotal !== 100 && <span> · debe sumar 100%</span>}</div>
      {message && <p className="save-inline">{message}</p>}
    </section>

    <section className="card">
      <div className="row-between"><div><h2>Alimentos permitidos</h2><p className="muted">Selecciona qué alimentos pueden aparecer dentro de las 60 propuestas. Cada alimento conserva la porción y medida casera de la base cargada.</p></div><span className="pill">{profile.allowedFoodIds.length} seleccionados</span></div>
      <div className="food-group-grid">
        {FOOD_GROUPS.map(group => {
          const foods = FOOD_DATABASE.filter(food => food.group === group.id);
          const selected = foods.filter(food => profile.allowedFoodIds.includes(food.id)).length;
          return <article className="food-group-card" key={group.id}>
            <div className="food-group-head"><div><b>{group.icon} {group.label}</b><small>{group.subtitle}</small></div><span>{selected}/{foods.length}</span></div>
            <div className="food-group-actions"><button className="ghost" onClick={() => setGroup(group.id, true)}>Todos</button><button className="ghost" onClick={() => setGroup(group.id, false)}>Ninguno</button></div>
            <div className="food-check-list">
              {foods.map(food => <label key={food.id} className="food-check-row"><input type="checkbox" checked={profile.allowedFoodIds.includes(food.id)} onChange={() => toggleFood(food.id)} /><span><b>{food.name}</b><small>1 porción = {food.portionGrams} g · {food.portionMeasure}</small></span></label>)}
            </div>
          </article>;
        })}
      </div>
    </section>

    <section className="card">
      <div className="row-between"><div><h2>Biblioteca de planes</h2><p className="muted">15 alternativas por cada tipo de comida. Las cantidades se ajustan automáticamente a la meta calórica asignada.</p></div><span className="pill">60 combinaciones</span></div>
      <div className="meal-tabs">
        {MEAL_TYPES.map(type => <button key={type} className={activeMeal === type ? 'active' : ''} onClick={() => setActiveMeal(type)}>{type}<small>15 opciones</small></button>)}
      </div>
      <div className="admin-meal-library">
        {templates.map((template, index) => {
          const allowed = mealIsAllowed(template, profile.allowedFoodIds);
          const scaled = scaleMeal(template, target);
          return <article key={template.id} className={!allowed ? 'meal-option disabled' : 'meal-option'}>
            <img src={template.image} alt={`Ilustración animada referencial de ${activeMeal.toLowerCase()}`} />
            <div className="meal-option-copy"><small>Opción {index + 1} de 15 · objetivo {target} kcal</small><h3>{template.name}</h3><p>{template.description}</p><div className="meal-macros"><span>{scaled.calories} kcal</span><span>{scaled.protein} g proteína</span><span>{scaled.carbs} g CHO</span><span>{scaled.fat} g grasas</span></div><details><summary>Ver porciones ajustadas</summary><div className="portion-lines">{scaled.items.map(item => <span key={item.foodId}>{formatMealItem(item)}</span>)}</div></details>{!allowed && <div className="food-warning">Incluye uno o más alimentos no seleccionados.</div>}</div>
          </article>;
        })}
      </div>
    </section>

    <section className="card">
      <div className="row-between"><div><span className="pill">HOY</span><h2>Registro del usuario</h2></div><span className="muted">Lo que el usuario marque como realizado aparecerá aquí.</span></div>
      <div className="module-kpi-grid"><div><span>Calorías</span><b>{Math.round(totals.cal)}</b><small>/ {profile.dailyCalories} kcal</small></div><div><span>Proteína</span><b>{Math.round(totals.pro)} g</b><small>/ {profile.proteinGrams} g</small></div><div><span>Carbohidratos</span><b>{Math.round(totals.cho)} g</b><small>registrados</small></div><div><span>Comidas</span><b>{foodsToday.length}</b><small>registros</small></div></div>
      <div className="simple-admin-list">{foodsToday.length === 0 && <div className="empty">Sin comidas registradas hoy.</div>}{foodsToday.map(food => <div key={food.id}><span>🥗</span><div><b>{food.name}</b><small>{food.calories} kcal · {food.protein || 0} g proteína · {food.carbs || 0} g CHO</small></div></div>)}</div>
    </section>
  </>;
}
