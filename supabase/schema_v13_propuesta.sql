-- RITMO v1.3 · PROPUESTA DE ESQUEMA PARA LA SIGUIENTE ETAPA
-- Este archivo NO es requerido por la versión localStorage actual.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text not null,
  role text not null default 'user' check (role in ('user','admin')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.habit_goals (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  exercise_days integer not null default 4 check (exercise_days between 1 and 7),
  reading_pages integer not null default 20 check (reading_pages >= 0),
  sleep_hours numeric(4,1) not null default 7.5,
  hydration_ml integer not null default 2600,
  food_tracking boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.exercise_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  week_start date not null,
  objective text not null default 'Fuerza y condición general',
  session_minutes integer not null default 40,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, week_start)
);

create table if not exists public.exercise_plan_days (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.exercise_plans(id) on delete cascade,
  day_index integer not null check (day_index between 0 and 6),
  active boolean not null default false,
  focus text not null,
  objective text not null default '',
  unique(plan_id, day_index)
);

create table if not exists public.exercise_plan_items (
  id uuid primary key default gen_random_uuid(),
  day_id uuid not null references public.exercise_plan_days(id) on delete cascade,
  sort_order integer not null default 0,
  exercise_name text not null,
  cycles integer not null default 3,
  repetitions text not null default '10–12',
  load text not null default 'Sin carga',
  distance_time text not null default '—',
  rest_seconds integer not null default 45,
  notes text
);

create table if not exists public.exercise_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  log_date date not null,
  completed boolean not null default false,
  completed_at timestamptz,
  unique(user_id, log_date)
);

create table if not exists public.readings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  reading_type text not null default 'Libro',
  total_pages integer not null,
  current_page integer not null default 0,
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.reading_notes (
  id uuid primary key default gen_random_uuid(),
  reading_id uuid not null references public.readings(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  page_number integer not null default 0,
  note text not null check (char_length(note) <= 500),
  created_at timestamptz not null default now()
);

create table if not exists public.sleep_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  log_date date not null,
  sleep_start time,
  sleep_end time,
  hours numeric(4,1) not null default 0,
  quality integer check (quality between 1 and 5),
  unique(user_id, log_date)
);

create table if not exists public.hydration_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  log_date date not null,
  logged_at timestamptz not null default now(),
  milliliters integer not null
);

create table if not exists public.food_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  log_date date not null,
  meal_name text not null,
  calories numeric(8,1) not null default 0,
  protein_grams numeric(8,1) not null default 0,
  fiber_grams numeric(8,1) not null default 0,
  created_at timestamptz not null default now()
);

-- Antes de producción: habilitar RLS y definir políticas separadas para usuarios y administradores.

-- ===== RITMO v1.5 · PROPUESTA PARA ALIMENTACIÓN =====
-- No requerido mientras la app use localStorage.

create table if not exists public.nutrition_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  daily_calories integer not null default 2000,
  protein_grams integer not null default 120,
  carb_max_grams integer not null default 180,
  objective text not null default 'Mantención' check (objective in ('Mantención','Reducción','Aumento')),
  breakfast_percent integer not null default 25,
  snack_percent integer not null default 10,
  lunch_percent integer not null default 35,
  dinner_percent integer not null default 30,
  notes text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.food_catalog (
  id text primary key,
  name text not null,
  food_group text not null,
  category text not null,
  calories numeric(8,1) not null,
  carbs_grams numeric(8,1) not null default 0,
  fat_grams numeric(8,1) not null default 0,
  protein_grams numeric(8,1) not null default 0,
  portion_grams numeric(8,1) not null,
  portion_measure text not null,
  active boolean not null default true
);

create table if not exists public.user_food_preferences (
  user_id uuid not null references public.profiles(id) on delete cascade,
  food_id text not null references public.food_catalog(id) on delete cascade,
  allowed boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key(user_id, food_id)
);

create table if not exists public.meal_templates (
  id text primary key,
  meal_type text not null check (meal_type in ('Desayuno','Snack','Almuerzo','Cena')),
  name text not null,
  description text not null default '',
  image_path text,
  active boolean not null default true
);

create table if not exists public.meal_template_items (
  template_id text not null references public.meal_templates(id) on delete cascade,
  food_id text not null references public.food_catalog(id),
  exchanges numeric(6,2) not null default 1,
  primary key(template_id, food_id)
);

create table if not exists public.daily_meal_selections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  log_date date not null,
  meal_type text not null check (meal_type in ('Desayuno','Snack','Almuerzo','Cena')),
  template_id text not null references public.meal_templates(id),
  target_calories integer not null,
  completed boolean not null default false,
  completed_at timestamptz,
  unique(user_id, log_date, meal_type)
);
