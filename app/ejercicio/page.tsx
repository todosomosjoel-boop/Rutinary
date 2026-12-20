'use client';

import { useEffect, useMemo, useState } from 'react';
import AuthGuard from '@/components/AuthGuard';
import AppShell from '@/components/AppShell';
import PageHeader from '@/components/PageHeader';
import {
  addDaysToKey,
  currentUser,
  getExercisePlanForWeek,
  readJson,
  todayKey,
  weekStartKey,
  writeJson,
  type ExercisePlanExercise,
} from '@/lib/storage';

export default function ExercisePage() {
  return <AuthGuard userOnly><AppShell><Exercise /></AppShell></AuthGuard>;
}

function Exercise() {
  const user = currentUser()!;
  const weekStart = useMemo(() => weekStartKey(), []);
  const plan = useMemo(() => getExercisePlanForWeek(user.username, weekStart), [user.username, weekStart]);
  const today = todayKey();
  const todayIndex = Math.max(0, plan.days.findIndex((_, index) => addDaysToKey(weekStart, index) === today));
  const [selectedIndex, setSelectedIndex] = useState(todayIndex);
  const selectedDay = plan.days[selectedIndex];
  const selectedDate = addDaysToKey(weekStart, selectedIndex);
  const key = `ritmo_exercise_${user.username}_${selectedDate}`;
  const [done, setDone] = useState(false);
  const [timer, setTimer] = useState(0);
  const [activeExercise, setActiveExercise] = useState<string | null>(null);
  const [preview, setPreview] = useState<ExercisePlanExercise | null>(null);

  useEffect(() => {
    setDone(Boolean(readJson<any>(key, { completed: false }).completed));
    setTimer(0);
    setActiveExercise(null);
    setPreview(null);
  }, [key]);

  useEffect(() => {
    if (timer <= 0) return;
    const interval = window.setInterval(() => setTimer(value => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(interval);
  }, [timer]);

  const isFuture = selectedDate > today;
  const totalSeries = selectedDay.exercises.reduce((sum, item) => sum + item.sets, 0);

  function complete() {
    if (isFuture || !selectedDay.active) return;
    const next = !done;
    setDone(next);
    writeJson(key, { completed: next, completedAt: next ? new Date().toISOString() : null, focus: selectedDay.focus, weekStart });
  }

  return (
    <>
      <PageHeader
        eyebrow="PLAN PERSONAL ASIGNADO"
        title={`${selectedDay.label} · ${selectedDay.active ? selectedDay.focus : 'Descanso'}`}
        text="Tu plan semanal se mantiene hasta que sea actualizado. Puedes revisar todos los días de lunes a domingo y ver los parámetros definidos para cada ejercicio."
      />

      <section className="weekly-workout-strip user-weekly-plan" aria-label="Plan semanal">
        {plan.days.map((day, index) => {
          const date = addDaysToKey(weekStart, index);
          const completed = Boolean(readJson<any>(`ritmo_exercise_${user.username}_${date}`, { completed: false }).completed);
          return <button key={day.label} onClick={() => setSelectedIndex(index)} className={`${selectedIndex === index ? 'selected' : ''} ${day.active ? 'planned' : 'rest-day'}`}>
            <span>{day.label.slice(0,3)}</span><b>{day.active ? focusIcon(day.focus) : '🛋️'}</b><small>{day.active ? day.focus : 'Descanso'}</small>{completed && <i>✓</i>}
          </button>;
        })}
      </section>

      {!selectedDay.active ? (
        <section className="card user-rest-card"><div className="rest-hero-icon">🌿</div><h2>Día de descanso</h2><p>Este día no forma parte de tu plan de entrenamiento actual. Puedes aprovecharlo para recuperación, movilidad suave o una caminata tranquila.</p><span className="pill">PLAN DE {plan.days.filter(day => day.active).length} DÍAS / SEMANA</span></section>
      ) : (
        <>
          <div className="stats-row exercise-plan-stats">
            <div className="stat"><span>Duración estimada</span><b>{plan.sessionMinutes}</b><small>minutos</small></div>
            <div className="stat"><span>Ejercicios</span><b>{selectedDay.exercises.length}</b><small>movimientos</small></div>
            <div className="stat"><span>Ciclos / series</span><b>{totalSeries}</b><small>totales</small></div>
          </div>

          <section className="card user-plan-objective"><span className="pill">OBJETIVO DEL DÍA</span><h2>{selectedDay.objective}</h2><p>Objetivo general del plan: {plan.objective}</p></section>

          {timer > 0 && <div className="timer-banner"><span>⏱️ Descanso</span><b>{timer}s</b><span>{activeExercise}</span><button onClick={() => setTimer(0)}>Omitir</button></div>}

          <div className="exercise-list assigned-exercise-list">
            {selectedDay.exercises.map((item, index) => (
              <article className="exercise-card media-exercise-card" key={item.id}>
                <button className="exercise-media-thumb" type="button" onClick={() => setPreview(item)} aria-label={`Ver demostración de ${item.name}`}><img src={item.imageUrl || '/exercises/custom.svg'} alt={`Referencia de ${item.name}`} /><span>{item.demoUrl ? '▶ Demo' : '🔎 Ver'}</span></button>
                <div className="exercise-main"><h3>{index + 1}. {item.name}</h3><div className="chips"><span>🔁 {item.sets} ciclos/series</span><span>🎯 {item.reps}</span><span>🏋️ {item.load}</span>{item.distance && item.distance !== '—' && <span>📏 {item.distance}</span>}<span>⏱️ {item.restSeconds}s descanso</span></div>{item.technique && <p className="technique-inline">💡 {item.technique}</p>}{item.notes && <p className="tip">{item.notes}</p>}<button className="demo-link" type="button" onClick={() => setPreview(item)}>{item.demoUrl ? 'Ver demostración animada' : 'Ver imagen referencial'}</button></div>
                <button className="round-btn" disabled={item.restSeconds <= 0} onClick={() => { setTimer(item.restSeconds); setActiveExercise(item.name); }} title="Iniciar descanso">⏱</button>
              </article>
            ))}
          </div>

          <div className="sticky-action"><button className={`primary full big-btn ${done ? 'done' : ''}`} disabled={isFuture} onClick={complete}>{isFuture ? 'Este entrenamiento corresponde a un día futuro' : done ? '✓ Entrenamiento completado · Desmarcar' : '✓ Marcar entrenamiento como completado'}</button></div>
          {preview && <ExerciseMediaModal exercise={preview} onClose={() => setPreview(null)} />}
        </>
      )}
    </>
  );
}

function ExerciseMediaModal({ exercise, onClose }: { exercise: ExercisePlanExercise; onClose: () => void }) {
  return <div className="media-modal-backdrop" role="dialog" aria-modal="true" aria-label={`Demostración de ${exercise.name}`}><div className="media-modal preview-only"><div className="row-between"><div><span className="pill">CÓMO REALIZARLO</span><h2>{exercise.name}</h2></div><button className="modal-close" onClick={onClose}>×</button></div><div className="demo-stage">{exercise.demoUrl ? (exercise.demoKind === 'video' ? <video src={exercise.demoUrl} controls muted loop playsInline autoPlay /> : <img src={exercise.demoUrl} alt={`Demostración animada de ${exercise.name}`} />) : <img src={exercise.imageUrl || '/exercises/custom.svg'} alt={`Referencia de ${exercise.name}`} />}</div><div className="exercise-demo-data"><span>🔁 {exercise.sets} ciclos/series</span><span>🎯 {exercise.reps}</span><span>🏋️ {exercise.load}</span>{exercise.distance && exercise.distance !== '—' && <span>📏 {exercise.distance}</span>}<span>⏱️ {exercise.restSeconds}s descanso</span></div>{exercise.technique && <p className="technique-copy">💡 {exercise.technique}</p>}{exercise.mediaSource && <small className="media-source">Referencia: {exercise.mediaSource}{exercise.mediaLicense ? ` · ${exercise.mediaLicense}` : ''}</small>}<button className="primary full" onClick={onClose}>Entendido</button></div></div>;
}

function focusIcon(focus: string) {
  if (focus.toLowerCase().includes('inferior')) return '🦵';
  if (focus.toLowerCase().includes('superior')) return '💪';
  if (focus.toLowerCase().includes('central')) return '🎯';
  if (focus.toLowerCase().includes('completo')) return '🏋️';
  if (focus.toLowerCase().includes('movilidad')) return '🚶';
  return '🏃';
}
