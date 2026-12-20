'use client';

import { DEFAULT_ALLOWED_FOOD_IDS, DEFAULT_MEAL_DISTRIBUTION, type MealDistribution } from './nutrition';

export type User = {
  username: string;
  password: string;
  name: string;
  role: 'admin' | 'user';
  active: boolean;
};

export type Goals = {
  exerciseDays: number;
  readingPages: number;
  sleepHours: number;
  hydrationMl: number;
  foodTracking: boolean;
};

export type HabitProgress = {
  days: number;
  overall: number;
  exercise: number;
  reading: number;
  sleep: number;
  hydration: number;
  food: number | null;
  metrics: {
    exerciseDone: number;
    exerciseTarget: number;
    pagesRead: number;
    pagesTarget: number;
    sleepHours: number;
    sleepTarget: number;
    waterMl: number;
    waterTarget: number;
    foodDays: number;
    foodTarget: number;
  };
};

const USERS = 'ritmo_users';
const SESSION = 'ritmo_session';
const DATA_VERSION = 'ritmo_data_version';
const CURRENT_VERSION = '1.5.0';

export const defaultGoals: Goals = {
  exerciseDays: 4,
  readingPages: 20,
  sleepHours: 7.5,
  hydrationMl: 2600,
  foodTracking: true,
};

const initialUsers: User[] = [
  { username: 'Diego123', password: 'Diego123', name: 'Diego', role: 'admin', active: true },
  { username: 'Usuariodiego123', password: 'Usuariodiego123', name: 'Diego', role: 'user', active: true },
  { username: 'Usuarioleslie123', password: 'Usuarioleslie123', name: 'Leslie', role: 'user', active: true },
];

function safeUsers(raw: string | null): User[] {
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Crea los accesos iniciales una sola vez y migra versiones anteriores.
 * Después de la migración, el administrador puede modificar/eliminar cuentas
 * sin que vuelvan a aparecer automáticamente.
 */
export function seedUsers() {
  if (typeof window === 'undefined') return;
  const version = localStorage.getItem(DATA_VERSION);
  const existing = safeUsers(localStorage.getItem(USERS));

  if (version === CURRENT_VERSION && existing.length > 0) return;

  const cleaned = existing.filter(user => user?.username && user.username !== 'Diego.123');
  const merged = [...cleaned];
  for (const required of initialUsers) {
    if (!merged.some(user => user.username.toLowerCase() === required.username.toLowerCase())) {
      merged.push(required);
    }
  }

  localStorage.setItem(USERS, JSON.stringify(merged.length ? merged : initialUsers));
  localStorage.setItem(DATA_VERSION, CURRENT_VERSION);

  const rawSession = localStorage.getItem(SESSION);
  if (rawSession) {
    try {
      const session = JSON.parse(rawSession) as User;
      if (session.username === 'Diego.123') localStorage.removeItem(SESSION);
    } catch {
      localStorage.removeItem(SESSION);
    }
  }
}

export function getUsers(): User[] {
  if (typeof window === 'undefined') return [];
  seedUsers();
  return safeUsers(localStorage.getItem(USERS));
}

export function saveUsers(users: User[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USERS, JSON.stringify(users));
}

export function login(username: string, password: string, expectedRole?: User['role']) {
  const user = getUsers().find(
    item => item.username === username && item.password === password && item.active && (!expectedRole || item.role === expectedRole),
  );
  if (!user) return false;
  localStorage.setItem(SESSION, JSON.stringify(user));
  if (user.role === 'user') ensureUserDefaults(user.username);
  return true;
}

export function logout() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SESSION);
}

export function currentUser(): User | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(SESSION);
  if (!raw) return null;

  try {
    const session = JSON.parse(raw) as User;
    const live = getUsers().find(user => user.username === session.username && user.active);
    if (!live) {
      localStorage.removeItem(SESSION);
      return null;
    }
    return live;
  } catch {
    localStorage.removeItem(SESSION);
    return null;
  }
}

function migrateUsernameData(oldUsername: string, newUsername: string) {
  if (typeof window === 'undefined' || oldUsername === newUsername) return;
  const keys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter(Boolean) as string[];
  for (const key of keys) {
    if (key === USERS || key === SESSION || !key.includes(oldUsername)) continue;
    const value = localStorage.getItem(key);
    if (value === null) continue;
    const newKey = key.replace(oldUsername, newUsername);
    if (!localStorage.getItem(newKey)) localStorage.setItem(newKey, value);
    localStorage.removeItem(key);
  }
}

export function updateUser(originalUsername: string, updated: User) {
  if (typeof window === 'undefined') return { ok: false, message: 'No disponible.' };
  const sessionBefore = currentUser();
  const users = getUsers();
  if (users.some(user => user.username.toLowerCase() === updated.username.toLowerCase() && user.username !== originalUsername)) {
    return { ok: false, message: 'Ese nombre de usuario ya existe.' };
  }

  const next = users.map(user => user.username === originalUsername ? updated : user);
  if (!next.some(user => user.role === 'admin' && user.active)) {
    return { ok: false, message: 'Debe existir al menos un administrador activo.' };
  }

  migrateUsernameData(originalUsername, updated.username);
  saveUsers(next);

  if (sessionBefore?.username === originalUsername) {
    localStorage.setItem(SESSION, JSON.stringify(updated));
  }
  if (updated.role === 'user') ensureUserDefaults(updated.username);
  return { ok: true, message: 'Cuenta actualizada.' };
}

export function deleteUser(username: string) {
  if (typeof window === 'undefined') return { ok: false, message: 'No disponible.' };
  const users = getUsers();
  const target = users.find(user => user.username === username);
  if (!target) return { ok: false, message: 'Cuenta no encontrada.' };
  const session = currentUser();
  if (session?.username === username) return { ok: false, message: 'No puedes eliminar la cuenta con la que estás conectado.' };

  const next = users.filter(user => user.username !== username);
  if (!next.some(user => user.role === 'admin' && user.active)) {
    return { ok: false, message: 'Debe existir al menos un administrador activo.' };
  }
  saveUsers(next);
  const keys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter(Boolean) as string[];
  for (const key of keys) {
    if (key === USERS || key === SESSION || !key.includes(username)) continue;
    localStorage.removeItem(key);
  }
  return { ok: true, message: 'Cuenta eliminada.' };
}

export function ensureUserDefaults(username: string) {
  if (typeof window === 'undefined') return;
  if (!localStorage.getItem(`ritmo_goals_${username}`)) {
    localStorage.setItem(`ritmo_goals_${username}`, JSON.stringify(defaultGoals));
  }
}

export function getGoals(username: string): Goals {
  ensureUserDefaults(username);
  return readJson<Goals>(`ritmo_goals_${username}`, defaultGoals);
}

export function setGoals(username: string, goals: Goals) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(`ritmo_goals_${username}`, JSON.stringify(goals));
}

export function dateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayKey() {
  return dateKey();
}

export function recentDateKeys(days: number) {
  return [...Array(days)].map((_, index) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - (days - 1 - index));
    return dateKey(date);
  });
}

export function monthDateKeys(year: number, month: number) {
  const count = new Date(year, month, 0).getDate();
  return Array.from({ length: count }, (_, i) => dateKey(new Date(year, month - 1, i + 1, 12)));
}

export type MonthWeek = { id: number; label: string; dates: string[] };

export function monthWeeks(year: number, month: number): MonthWeek[] {
  const days = monthDateKeys(year, month);
  const weeks: string[][] = [];
  let current: string[] = [];

  for (const key of days) {
    const day = new Date(`${key}T12:00:00`).getDay();
    if (current.length && day === 1) {
      weeks.push(current);
      current = [];
    }
    current.push(key);
  }
  if (current.length) weeks.push(current);

  return weeks.map((dates, index) => {
    const first = Number(dates[0].slice(-2));
    const last = Number(dates[dates.length - 1].slice(-2));
    return { id: index + 1, label: `Semana ${index + 1} · ${first}–${last}`, dates };
  });
}

export function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

function capPercent(value: number) {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.min(100, Math.round(value));
}

export function getHabitProgressForDates(username: string, dates: string[]): HabitProgress {
  const goals = getGoals(username);
  const readings = readJson<any[]>(`ritmo_readings_${username}`, []);
  const days = dates.length;

  if (days === 0) {
    return {
      days: 0, overall: 0, exercise: 0, reading: 0, sleep: 0, hydration: 0, food: goals.foodTracking ? 0 : null,
      metrics: { exerciseDone: 0, exerciseTarget: 0, pagesRead: 0, pagesTarget: 0, sleepHours: 0, sleepTarget: 0, waterMl: 0, waterTarget: 0, foodDays: 0, foodTarget: 0 },
    };
  }

  let exerciseDone = 0;
  let pagesRead = 0;
  let sleepHours = 0;
  let waterMl = 0;
  let foodDays = 0;

  for (const date of dates) {
    const exercise = readJson<any>(`ritmo_exercise_${username}_${date}`, { completed: false });
    const sleep = readJson<any>(`ritmo_sleep_${username}_${date}`, { hours: 0 });
    const foods = readJson<any[]>(`ritmo_food_${username}_${date}`, []);

    if (exercise.completed) exerciseDone += 1;
    sleepHours += Number(sleep.hours || 0);
    waterMl += Number(readJson<number>(`ritmo_water_${username}_${date}`, 0) || 0);
    if (foods.length > 0) foodDays += 1;

    pagesRead += readings.reduce((sum, reading) => {
      const log = readJson<any>(`ritmo_readlog_${username}_${reading.id}_${date}`, { pages: 0 });
      return sum + Number(log.pages || 0);
    }, 0);
  }

  const exerciseTarget = Math.max(1, (goals.exerciseDays * days) / 7);
  const pagesTarget = Math.max(1, goals.readingPages * days);
  const sleepTarget = Math.max(1, goals.sleepHours * days);
  const waterTarget = Math.max(1, goals.hydrationMl * days);
  const foodTarget = goals.foodTracking ? days : 0;

  const exercise = capPercent((exerciseDone / exerciseTarget) * 100);
  const reading = capPercent((pagesRead / pagesTarget) * 100);
  const sleep = capPercent((sleepHours / sleepTarget) * 100);
  const hydration = capPercent((waterMl / waterTarget) * 100);
  const food = goals.foodTracking ? capPercent((foodDays / foodTarget) * 100) : null;
  const active = [exercise, reading, sleep, hydration, ...(food === null ? [] : [food])];
  const overall = Math.round(active.reduce((sum, value) => sum + value, 0) / active.length);

  return {
    days,
    overall,
    exercise,
    reading,
    sleep,
    hydration,
    food,
    metrics: {
      exerciseDone,
      exerciseTarget,
      pagesRead,
      pagesTarget,
      sleepHours,
      sleepTarget,
      waterMl,
      waterTarget,
      foodDays,
      foodTarget,
    },
  };
}

export function getHabitProgress(username: string, days = 7): HabitProgress {
  return getHabitProgressForDates(username, recentDateKeys(days));
}


// ===== RITMO v1.3 · módulos administrativos =====
export type ExercisePlanExercise = {
  id: string;
  name: string;
  sets: number;
  reps: string;
  load: string;
  distance: string;
  restSeconds: number;
  notes?: string;
  libraryId?: string;
  imageUrl?: string;
  demoUrl?: string;
  demoKind?: 'gif' | 'video';
  mediaSource?: string;
  mediaSourceUrl?: string;
  mediaLicense?: string;
  technique?: string;
};

export type ExercisePlanDay = {
  dayIndex: number;
  label: string;
  active: boolean;
  focus: string;
  objective: string;
  exercises: ExercisePlanExercise[];
};

export type WeeklyExercisePlan = {
  username: string;
  weekStart: string;
  objective: string;
  sessionMinutes: number;
  createdAt: string;
  updatedAt: string;
  inheritedFrom?: string;
  days: ExercisePlanDay[];
};

export type ExercisePlanHistoryEntry = {
  id: string;
  savedAt: string;
  weekStart: string;
  note: string;
  activeDays: number;
  exerciseCount: number;
};

export type NutritionProfile = {
  dailyCalories: number;
  proteinGrams: number;
  fiberGrams: number;
  carbMaxGrams: number;
  objective: 'Mantención' | 'Reducción' | 'Aumento';
  mealDistribution: MealDistribution;
  allowedFoodIds: string[];
  notes: string;
};

export type HydrationProfile = {
  dailyMl: number;
  incrementMl: number;
  activityLevel: 'Sedentaria' | 'Moderada' | 'Activa' | 'Muy activa';
  reminderIntervalHours: number;
};

export type ReadingProfile = {
  dailyPages: number;
  monthlyBooks: number;
  notes: string;
};

export type SleepProfile = {
  targetHours: number;
  bedtime: string;
  wakeTime: string;
  breathingInSeconds: number;
  breathingOutSeconds: number;
  breathingMinutes: number;
};

const WEEKDAY_LABELS = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];

function uid(prefix = 'id') {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `${prefix}_${crypto.randomUUID()}`;
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

export function weekStartKey(input = new Date()) {
  const date = new Date(input);
  date.setHours(12, 0, 0, 0);
  const jsDay = date.getDay();
  const diff = jsDay === 0 ? -6 : 1 - jsDay;
  date.setDate(date.getDate() + diff);
  return dateKey(date);
}

export function addDaysToKey(key: string, days: number) {
  const date = new Date(`${key}T12:00:00`);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

export function formatWeekRange(weekStart: string) {
  const start = new Date(`${weekStart}T12:00:00`);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  const fmt = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short' });
  return `${fmt.format(start)} – ${fmt.format(end)} ${end.getFullYear()}`;
}

const EXERCISE_MEDIA: Record<string, Partial<ExercisePlanExercise>> = {
  sq_goblet: { imageUrl: '/exercises/sq_goblet.svg', demoUrl: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Squat-CDC%20strength%20training%20for%20older%20adults.gif', demoKind: 'gif', mediaSource: 'CDC / Wikimedia Commons', mediaSourceUrl: 'https://commons.wikimedia.org/wiki/File:Squat-CDC_strength_training_for_older_adults.gif', mediaLicense: 'Dominio público', technique: 'Mantén el pecho elevado, rodillas alineadas con los pies y controla la bajada.' },
  lunge_alt: { imageUrl: '/exercises/lunge_alt.svg', demoUrl: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Lunge-CDC%20strength%20training%20for%20older%20adults.gif', demoKind: 'gif', mediaSource: 'CDC / Wikimedia Commons', mediaSourceUrl: 'https://commons.wikimedia.org/wiki/File:Lunge-CDC_strength_training_for_older_adults.gif', mediaLicense: 'Dominio público', technique: 'Da un paso estable y baja con control manteniendo el tronco erguido.' },
  reverse_lunge: { imageUrl: '/exercises/reverse_lunge.svg', demoUrl: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Lunge-CDC%20strength%20training%20for%20older%20adults.gif', demoKind: 'gif', mediaSource: 'CDC / Wikimedia Commons', mediaSourceUrl: 'https://commons.wikimedia.org/wiki/File:Lunge-CDC_strength_training_for_older_adults.gif', mediaLicense: 'Dominio público', technique: 'Lleva una pierna hacia atrás y mantén la rodilla delantera alineada.' },
  calf_raise: { imageUrl: '/exercises/calf_raise.svg', demoUrl: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Toe%20stand-CDC%20strength%20training%20for%20older%20adults.gif', demoKind: 'gif', mediaSource: 'CDC / Wikimedia Commons', mediaSourceUrl: 'https://commons.wikimedia.org/wiki/File:Toe_stand-CDC_strength_training_for_older_adults.gif', mediaLicense: 'Dominio público', technique: 'Sube sobre la punta de los pies, pausa arriba y desciende lentamente.' },
  shoulder_press: { imageUrl: '/exercises/shoulder_press.svg', demoUrl: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Overhead%20press-CDC%20strength%20training%20for%20older%20adults.gif', demoKind: 'gif', mediaSource: 'CDC / Wikimedia Commons', mediaSourceUrl: 'https://commons.wikimedia.org/wiki/File:Overhead_press-CDC_strength_training_for_older_adults.gif', mediaLicense: 'Dominio público', technique: 'Empuja la carga sobre la cabeza sin arquear excesivamente la zona lumbar.' },
  row_pack: { imageUrl: '/exercises/row_pack.svg', demoUrl: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Upward%20row-CDC%20strength%20training%20for%20older%20adults.gif', demoKind: 'gif', mediaSource: 'CDC / Wikimedia Commons', mediaSourceUrl: 'https://commons.wikimedia.org/wiki/File:Upward_row-CDC_strength_training_for_older_adults.gif', mediaLicense: 'Dominio público', technique: 'Mantén la espalda estable y lleva la carga hacia el torso sin encoger los hombros.' },
  hip_mobility: { imageUrl: '/exercises/hip_mobility.svg', demoUrl: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Backstretch-CDC%20strength%20training%20for%20older%20adults.gif', demoKind: 'gif', mediaSource: 'CDC / Wikimedia Commons', mediaSourceUrl: 'https://commons.wikimedia.org/wiki/File:Backstretch-CDC_strength_training_for_older_adults.gif', mediaLicense: 'Dominio público', technique: 'Trabaja dentro de un rango cómodo y evita rebotes bruscos.' },
  mobility_flow: { imageUrl: '/exercises/mobility_flow.svg', demoUrl: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Backstretch-CDC%20strength%20training%20for%20older%20adults.gif', demoKind: 'gif', mediaSource: 'CDC / Wikimedia Commons', mediaSourceUrl: 'https://commons.wikimedia.org/wiki/File:Backstretch-CDC_strength_training_for_older_adults.gif', mediaLicense: 'Dominio público', technique: 'Encadena movimientos lentos y controlados sin forzar el rango articular.' },
  mobility_full: { imageUrl: '/exercises/mobility_full.svg', demoUrl: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Hamstring%20stretch-CDC%20strength%20training%20for%20older%20adults.gif', demoKind: 'gif', mediaSource: 'CDC / Wikimedia Commons', mediaSourceUrl: 'https://commons.wikimedia.org/wiki/File:Hamstring_stretch-CDC_strength_training_for_older_adults.gif', mediaLicense: 'Dominio público', technique: 'Prioriza movimientos suaves y respiración continua.' },
  stretch: { imageUrl: '/exercises/stretch.svg', demoUrl: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Hamstring%20stretch-CDC%20strength%20training%20for%20older%20adults.gif', demoKind: 'gif', mediaSource: 'CDC / Wikimedia Commons', mediaSourceUrl: 'https://commons.wikimedia.org/wiki/File:Hamstring_stretch-CDC_strength_training_for_older_adults.gif', mediaLicense: 'Dominio público', technique: 'Mantén cada posición sin rebotes y sin llegar al dolor.' },
};

function defaultMediaFor(templateId: string): Partial<ExercisePlanExercise> {
  return { imageUrl: `/exercises/${templateId}.svg`, technique: 'Realiza el movimiento con control, sin dolor y manteniendo una respiración fluida.', ...(EXERCISE_MEDIA[templateId] || {}) };
}

const exerciseTemplates: Omit<ExercisePlanDay, 'dayIndex' | 'label' | 'active'>[] = [
  {
    focus: 'Tren inferior', objective: 'Fuerza de piernas y glúteos',
    exercises: [
      { id: 'sq_goblet', name: 'Sentadilla goblet', sets: 4, reps: '12–15', load: 'Mochila 8–16 kg', distance: '—', restSeconds: 60 },
      { id: 'lunge_alt', name: 'Zancada alterna', sets: 3, reps: '10 c/pierna', load: 'Opcional 6–12 kg', distance: '—', restSeconds: 45 },
      { id: 'rdl', name: 'Peso muerto rumano', sets: 4, reps: '12', load: 'Mochila 10–18 kg', distance: '—', restSeconds: 60 },
      { id: 'glute_bridge', name: 'Puente de glúteos', sets: 3, reps: '15–20', load: 'Corporal / 10 kg opc.', distance: '—', restSeconds: 45 },
      { id: 'calf_raise', name: 'Elevación de pantorrillas', sets: 3, reps: '20', load: 'Peso corporal', distance: '—', restSeconds: 30 },
    ],
  },
  {
    focus: 'Movilidad + cardio', objective: 'Movilidad general y trabajo aeróbico suave',
    exercises: [
      { id: 'walk_home', name: 'Caminata rápida', sets: 1, reps: 'Continuo', load: 'Sin carga', distance: '3–5 km / 30 min', restSeconds: 0 },
      { id: 'hip_mobility', name: 'Movilidad de cadera', sets: 2, reps: '8 c/lado', load: 'Sin carga', distance: '8 min', restSeconds: 20 },
      { id: 'thoracic', name: 'Rotación torácica', sets: 2, reps: '10 c/lado', load: 'Sin carga', distance: '—', restSeconds: 20 },
    ],
  },
  {
    focus: 'Tren superior', objective: 'Fuerza de pecho, espalda, hombros y brazos',
    exercises: [
      { id: 'pushup', name: 'Flexiones', sets: 4, reps: '8–12', load: 'Peso corporal', distance: '—', restSeconds: 60 },
      { id: 'row_pack', name: 'Remo con mochila', sets: 4, reps: '12', load: 'Mochila 8–16 kg', distance: '—', restSeconds: 60 },
      { id: 'shoulder_press', name: 'Press de hombros con botellas', sets: 3, reps: '10–12', load: '2–6 kg total', distance: '—', restSeconds: 50 },
      { id: 'chair_dip', name: 'Fondos en silla', sets: 3, reps: '8–12', load: 'Peso corporal', distance: '—', restSeconds: 55 },
      { id: 'pullover', name: 'Pull-over con mochila', sets: 3, reps: '12', load: 'Mochila 6–12 kg', distance: '—', restSeconds: 45 },
    ],
  },
  {
    focus: 'Descanso / movilidad', objective: 'Recuperación activa',
    exercises: [
      { id: 'mobility_flow', name: 'Movilidad general', sets: 2, reps: 'Circuito', load: 'Sin carga', distance: '15–20 min', restSeconds: 30 },
      { id: 'easy_walk', name: 'Caminata suave', sets: 1, reps: 'Continuo', load: 'Sin carga', distance: '20–30 min', restSeconds: 0 },
    ],
  },
  {
    focus: 'Zona central', objective: 'Core, estabilidad y control postural',
    exercises: [
      { id: 'plank', name: 'Plancha', sets: 3, reps: '30–45 s', load: 'Peso corporal', distance: '—', restSeconds: 45 },
      { id: 'dead_bug', name: 'Dead bug alternado', sets: 3, reps: '10 c/lado', load: 'Sin carga', distance: '—', restSeconds: 40 },
      { id: 'bird_dog', name: 'Bird-dog con pausa', sets: 3, reps: '10 c/lado', load: 'Sin carga', distance: '—', restSeconds: 40 },
      { id: 'mountain', name: 'Mountain climber lento', sets: 3, reps: '16 alternas', load: 'Peso corporal', distance: '—', restSeconds: 45 },
      { id: 'side_plank', name: 'Plancha lateral', sets: 3, reps: '30 s c/lado', load: 'Peso corporal', distance: '—', restSeconds: 45 },
    ],
  },
  {
    focus: 'Cuerpo completo', objective: 'Integración de fuerza y resistencia',
    exercises: [
      { id: 'squat_press', name: 'Sentadilla + press', sets: 3, reps: '12', load: 'Botellas / mochila 4–10 kg', distance: '—', restSeconds: 60 },
      { id: 'row_plank', name: 'Remo + plancha', sets: 3, reps: '10 c/lado', load: 'Botellas 2–5 kg', distance: '—', restSeconds: 60 },
      { id: 'reverse_lunge', name: 'Zancada hacia atrás', sets: 3, reps: '10 c/pierna', load: 'Opcional 6–12 kg', distance: '—', restSeconds: 50 },
      { id: 'burpee_low', name: 'Burpee de bajo impacto', sets: 3, reps: '8–10', load: 'Peso corporal', distance: '—', restSeconds: 60 },
    ],
  },
  {
    focus: 'Cardio + movilidad', objective: 'Recuperación activa y condición general',
    exercises: [
      { id: 'walk_long', name: 'Caminata enérgica', sets: 1, reps: 'Continuo', load: 'Sin carga', distance: '3–5 km / 30–45 min', restSeconds: 0 },
      { id: 'mobility_full', name: 'Movilidad general', sets: 2, reps: 'Circuito', load: 'Sin carga', distance: '10 min', restSeconds: 20 },
      { id: 'stretch', name: 'Estiramientos suaves', sets: 1, reps: 'Continuo', load: 'Sin carga', distance: '8–10 min', restSeconds: 0 },
    ],
  },
];

const exerciseTemplateIdByName = new Map(exerciseTemplates.flatMap(day => day.exercises).map(item => [item.name.trim().toLowerCase(), item.id] as const));

function hydrateExerciseMedia(item: ExercisePlanExercise): ExercisePlanExercise {
  const templateId = item.libraryId || exerciseTemplateIdByName.get(item.name.trim().toLowerCase());
  if (!templateId) return item;
  return { ...defaultMediaFor(templateId), ...item, libraryId: templateId, imageUrl: item.imageUrl || defaultMediaFor(templateId).imageUrl, demoUrl: item.demoUrl || defaultMediaFor(templateId).demoUrl, demoKind: item.demoKind || defaultMediaFor(templateId).demoKind, mediaSource: item.mediaSource || defaultMediaFor(templateId).mediaSource, mediaSourceUrl: item.mediaSourceUrl || defaultMediaFor(templateId).mediaSourceUrl, mediaLicense: item.mediaLicense || defaultMediaFor(templateId).mediaLicense, technique: item.technique || defaultMediaFor(templateId).technique };
}

function hydratePlanMedia(plan: WeeklyExercisePlan): WeeklyExercisePlan {
  return { ...plan, days: plan.days.map(day => ({ ...day, exercises: day.exercises.map(hydrateExerciseMedia) })) };
}

export const exerciseLibrary: ExercisePlanExercise[] = exerciseTemplates.flatMap(day => day.exercises).map(item => hydrateExerciseMedia({ ...item, libraryId: item.id }));

export function createDefaultExercisePlan(username: string, weekStart = weekStartKey()): WeeklyExercisePlan {
  const active = new Set([0, 2, 4, 5]);
  const now = new Date().toISOString();
  return {
    username,
    weekStart,
    objective: 'Fuerza y condición general',
    sessionMinutes: 40,
    createdAt: now,
    updatedAt: now,
    days: exerciseTemplates.map((template, index) => ({
      dayIndex: index,
      label: WEEKDAY_LABELS[index],
      active: active.has(index),
      focus: template.focus,
      objective: template.objective,
      exercises: template.exercises.map(item => hydrateExerciseMedia({ ...item, libraryId: item.id, id: uid('ex') })),
    })),
  };
}

function exercisePlanKey(username: string, weekStart: string) {
  return `ritmo_exercise_plan_${username}_${weekStart}`;
}

function exerciseHistoryKey(username: string) {
  return `ritmo_exercise_plan_history_${username}`;
}

export function getExercisePlanForWeek(username: string, weekStart = weekStartKey()): WeeklyExercisePlan {
  if (typeof window === 'undefined') return createDefaultExercisePlan(username, weekStart);
  const exact = readJson<WeeklyExercisePlan | null>(exercisePlanKey(username, weekStart), null);
  if (exact?.days?.length === 7) return hydratePlanMedia(exact);

  const prefix = `ritmo_exercise_plan_${username}_`;
  const candidates = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
    .filter((key): key is string => Boolean(key?.startsWith(prefix)))
    .map(key => ({ key, week: key.slice(prefix.length) }))
    .filter(item => item.week < weekStart)
    .sort((a, b) => b.week.localeCompare(a.week));

  if (candidates.length) {
    const previous = readJson<WeeklyExercisePlan | null>(candidates[0].key, null);
    if (previous) {
      const now = new Date().toISOString();
      const inherited: WeeklyExercisePlan = {
        ...previous,
        username,
        weekStart,
        inheritedFrom: previous.weekStart,
        createdAt: now,
        updatedAt: now,
        days: previous.days.map(day => ({
          ...day,
          exercises: day.exercises.map(item => ({ ...item, id: uid('ex') })),
        })),
      };
      const hydrated = hydratePlanMedia(inherited);
      writeJson(exercisePlanKey(username, weekStart), hydrated);
      return hydrated;
    }
  }

  const plan = createDefaultExercisePlan(username, weekStart);
  writeJson(exercisePlanKey(username, weekStart), plan);
  return plan;
}

export function saveExercisePlan(username: string, plan: WeeklyExercisePlan, note = 'Plan semanal actualizado') {
  if (typeof window === 'undefined') return;
  const normalized: WeeklyExercisePlan = hydratePlanMedia({
    ...plan,
    username,
    updatedAt: new Date().toISOString(),
    days: plan.days.map((day, index) => ({ ...day, dayIndex: index, label: WEEKDAY_LABELS[index], exercises: day.exercises.map(hydrateExerciseMedia) })),
  });
  writeJson(exercisePlanKey(username, normalized.weekStart), normalized);

  const history = readJson<ExercisePlanHistoryEntry[]>(exerciseHistoryKey(username), []);
  const entry: ExercisePlanHistoryEntry = {
    id: uid('hist'),
    savedAt: normalized.updatedAt,
    weekStart: normalized.weekStart,
    note,
    activeDays: normalized.days.filter(day => day.active).length,
    exerciseCount: normalized.days.filter(day => day.active).reduce((sum, day) => sum + day.exercises.length, 0),
  };
  writeJson(exerciseHistoryKey(username), [entry, ...history].slice(0, 30));

  const goals = getGoals(username);
  setGoals(username, { ...goals, exerciseDays: Math.max(1, normalized.days.filter(day => day.active).length) });
}

export function getExercisePlanHistory(username: string) {
  return readJson<ExercisePlanHistoryEntry[]>(exerciseHistoryKey(username), []);
}

export function duplicateExercisePlan(username: string, source: WeeklyExercisePlan, targetWeekStart: string) {
  const now = new Date().toISOString();
  const copy: WeeklyExercisePlan = {
    ...source,
    username,
    weekStart: targetWeekStart,
    inheritedFrom: source.weekStart,
    createdAt: now,
    updatedAt: now,
    days: source.days.map(day => ({ ...day, exercises: day.exercises.map(item => ({ ...item, id: uid('ex') })) })),
  };
  writeJson(exercisePlanKey(username, targetWeekStart), copy);
  return copy;
}

export function deleteExercisePlanForWeek(username: string, weekStart: string) {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(exercisePlanKey(username, weekStart));
}

export function getExercisePlanCompletion(username: string, plan: WeeklyExercisePlan) {
  const activeDays = plan.days.filter(day => day.active);
  const completed = activeDays.filter(day => {
    const dayKey = addDaysToKey(plan.weekStart, day.dayIndex);
    return Boolean(readJson<any>(`ritmo_exercise_${username}_${dayKey}`, { completed: false }).completed);
  }).length;
  const total = activeDays.length;
  return { completed, total, percent: total ? Math.round((completed / total) * 100) : 0 };
}

const defaultNutritionProfile: NutritionProfile = { dailyCalories: 2000, proteinGrams: 120, fiberGrams: 28, carbMaxGrams: 180, objective: 'Mantención', mealDistribution: DEFAULT_MEAL_DISTRIBUTION, allowedFoodIds: DEFAULT_ALLOWED_FOOD_IDS, notes: '' };
const defaultHydrationProfile: HydrationProfile = { dailyMl: 2600, incrementMl: 200, activityLevel: 'Moderada', reminderIntervalHours: 2 };
const defaultReadingProfile: ReadingProfile = { dailyPages: 20, monthlyBooks: 1, notes: '' };
const defaultSleepProfile: SleepProfile = { targetHours: 7.5, bedtime: '23:30', wakeTime: '07:00', breathingInSeconds: 4, breathingOutSeconds: 6, breathingMinutes: 2 };

export function getNutritionProfile(username: string) {
  const stored = readJson<Partial<NutritionProfile>>(`ritmo_nutrition_profile_${username}`, {});
  return {
    ...defaultNutritionProfile,
    ...stored,
    mealDistribution: { ...DEFAULT_MEAL_DISTRIBUTION, ...(stored.mealDistribution || {}) },
    allowedFoodIds: Array.isArray(stored.allowedFoodIds) && stored.allowedFoodIds.length ? stored.allowedFoodIds : DEFAULT_ALLOWED_FOOD_IDS,
  };
}
export function saveNutritionProfile(username: string, profile: NutritionProfile) { writeJson(`ritmo_nutrition_profile_${username}`, profile); }
export function getHydrationProfile(username: string) { const base = readJson<HydrationProfile>(`ritmo_hydration_profile_${username}`, defaultHydrationProfile); return { ...base, dailyMl: getGoals(username).hydrationMl || base.dailyMl }; }
export function saveHydrationProfile(username: string, profile: HydrationProfile) { writeJson(`ritmo_hydration_profile_${username}`, profile); const goals = getGoals(username); setGoals(username, { ...goals, hydrationMl: profile.dailyMl }); }
export function getReadingProfile(username: string) { const base = readJson<ReadingProfile>(`ritmo_reading_profile_${username}`, defaultReadingProfile); return { ...base, dailyPages: getGoals(username).readingPages || base.dailyPages }; }
export function saveReadingProfile(username: string, profile: ReadingProfile) { writeJson(`ritmo_reading_profile_${username}`, profile); const goals = getGoals(username); setGoals(username, { ...goals, readingPages: profile.dailyPages }); }
export function getSleepProfile(username: string) { const base = readJson<SleepProfile>(`ritmo_sleep_profile_${username}`, defaultSleepProfile); return { ...base, targetHours: getGoals(username).sleepHours || base.targetHours }; }
export function saveSleepProfile(username: string, profile: SleepProfile) { writeJson(`ritmo_sleep_profile_${username}`, profile); const goals = getGoals(username); setGoals(username, { ...goals, sleepHours: profile.targetHours }); }
