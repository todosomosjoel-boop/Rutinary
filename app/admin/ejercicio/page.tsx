'use client';

import { images,saveImage } from '@/lib/cloud';
import { useEffect, useMemo, useState } from 'react';
import AuthGuard from '@/components/AuthGuard';
import AppShell from '@/components/AppShell';
import ProgressBar from '@/components/ProgressBar';
import {
  addDaysToKey,
  createDefaultExercisePlan,
  deleteExercisePlanForWeek,
  duplicateExercisePlan,
  exerciseLibrary,
  formatWeekRange,
  getExercisePlanCompletion,
  getExercisePlanForWeek,
  getExercisePlanHistory,
  getUsers,
  saveExercisePlan,
  weekStartKey,
  type ExercisePlanExercise,
  type WeeklyExercisePlan,
} from '@/lib/storage';

type Tab = 'plan' | 'goals' | 'library' | 'history';

export default function AdminExercisePage() {
  return <AuthGuard adminOnly><AppShell><ExerciseAdmin /></AppShell></AuthGuard>;
}

function ExerciseAdmin() {
  const users = useMemo(() => getUsers().filter(user => user.role === 'user' && user.active), []);
  const [username, setUsername] = useState(users[0]?.username || '');
  const [weekStart, setWeekStart] = useState(() => weekStartKey());
  const [plan, setPlan] = useState<WeeklyExercisePlan | null>(() => username ? getExercisePlanForWeek(username, weekStart) : null);
  const [selectedDay, setSelectedDay] = useState(0);
  const [tab, setTab] = useState<Tab>('plan');
  const [message, setMessage] = useState('');
  const [historyRefresh, setHistoryRefresh] = useState(0);
  const [mediaExerciseId, setMediaExerciseId] = useState<string | null>(null);

  const selectedUser = users.find(user => user.username === username);
  const activeDay = plan?.days[selectedDay];
  const mediaExercise = activeDay?.exercises.find(item => item.id === mediaExerciseId) || null;
  const completion = plan ? getExercisePlanCompletion(username, plan) : { completed: 0, total: 0, percent: 0 };
  const history = useMemo(() => username ? getExercisePlanHistory(username) : [], [username, historyRefresh]);

  useEffect(() => {
    if (!username) return;
    const next = getExercisePlanForWeek(username, weekStart);
    setPlan(next);
    const first = next.days.findIndex(day => day.active);
    setSelectedDay(first >= 0 ? first : 0);
    setMessage('');
  }, [username, weekStart]);

  function updatePlan(mutator: (draft: WeeklyExercisePlan) => WeeklyExercisePlan) {
    setPlan(current => current ? mutator(current) : current);
    setMessage('Cambios pendientes de guardar.');
  }

  function updateDay(dayIndex: number, patch: Partial<WeeklyExercisePlan['days'][number]>) {
    updatePlan(current => ({
      ...current,
      days: current.days.map((day, index) => index === dayIndex ? { ...day, ...patch } : day),
    }));
  }

  function updateExercise(exerciseId: string, patch: Partial<ExercisePlanExercise>) {
    if (!activeDay) return;
    updatePlan(current => ({
      ...current,
      days: current.days.map((day, index) => index === selectedDay
        ? { ...day, exercises: day.exercises.map(item => item.id === exerciseId ? { ...item, ...patch } : item) }
        : day),
    }));
  }

  function removeExercise(exerciseId: string) {
    if (!activeDay) return;
    updateDay(selectedDay, { exercises: activeDay.exercises.filter(item => item.id !== exerciseId) });
  }

  function addExercise(template?: ExercisePlanExercise) {
    if (!plan || !activeDay) return;
    const item: ExercisePlanExercise = template ? {
      ...template,
      id: `ex_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    } : {
      id: `ex_${Date.now()}`,
      name: 'Nuevo ejercicio',
      sets: 3,
      reps: '10–12',
      load: 'Sin carga',
      distance: '—',
      restSeconds: 45,
      imageUrl: '/exercises/custom.svg',
      technique: 'Agrega una indicación breve de técnica para orientar al usuario.',
    };
    updateDay(selectedDay, { exercises: [...activeDay.exercises, item] });
    setTab('plan');
  }

  function toggleDay(index: number) {
    if (!plan) return;
    const day = plan.days[index];
    const activeCount = plan.days.filter(item => item.active).length;
    if (day.active && activeCount <= 1) {
      setMessage('El plan debe conservar al menos un día activo.');
      return;
    }
    updateDay(index, { active: !day.active });
    setSelectedDay(index);
  }

  function save(note = 'Plan semanal actualizado') {
    if (!plan) return;
    saveExercisePlan(username, plan, note);
    const saved = getExercisePlanForWeek(username, weekStart);
    setPlan(saved);
    setHistoryRefresh(value => value + 1);
    setMessage('✓ Plan guardado correctamente.');
  }

  function duplicateNext() {
    if (!plan) return;
    save('Plan guardado antes de duplicar');
    const nextWeek = addDaysToKey(weekStart, 7);
    duplicateExercisePlan(username, plan, nextWeek);
    setWeekStart(nextWeek);
    setMessage('✓ Plan duplicado a la semana siguiente.');
  }

  function resetWeek() {
    if (!plan) return;
    const next = createDefaultExercisePlan(username, weekStart);
    setPlan(next);
    setSelectedDay(next.days.findIndex(day => day.active));
    setMessage('Plan restablecido. Guarda para confirmar el cambio.');
  }

  function removeWeek() {
    if (!plan) return;
    deleteExercisePlanForWeek(username, weekStart);
    const next = getExercisePlanForWeek(username, weekStart);
    setPlan(next);
    setMessage('El plan específico de esta semana se eliminó; se volvió a heredar el plan anterior o la plantilla base.');
  }

  if (!selectedUser || !plan || !activeDay) {
    return <><section className="card empty">No existen usuarios activos para administrar planes.</section><LibraryTab selectedDay="Sin usuario" onAdd={()=>{}} canAdd={false}/></>;
  }

  return (
    <>
      <header className="admin-module-header">
        <div className="admin-module-icon">🏋️</div>
        <div><h1>Administrador · Módulo de Ejercicio</h1><p>Gestiona el plan semanal, las metas y los parámetros de entrenamiento de cada usuario.</p></div>
      </header>

      <section className="card admin-exercise-overview">
        <label className="admin-user-select"><span>Usuario</span><select value={username} onChange={e => setUsername(e.target.value)}>{users.map(user => <option key={user.username} value={user.username}>{user.name} · {user.username}</option>)}</select></label>
        <div className="overview-stat"><span>🎯 Meta del usuario</span><b>Entrenar {plan.days.filter(day => day.active).length} días por semana</b></div>
        <div className="overview-stat"><span>📅 Plan actual</span><b>{formatWeekRange(weekStart)}</b></div>
        <div className="overview-progress"><span>Cumplimiento semanal</span><b>{completion.completed} de {completion.total} días ({completion.percent}%)</b><ProgressBar value={completion.percent} /></div>
      </section>

      <div className="admin-plan-tabs" role="tablist">
        <button className={tab === 'plan' ? 'active' : ''} onClick={() => setTab('plan')}>↗ Plan semanal</button>
        <button className={tab === 'goals' ? 'active' : ''} onClick={() => setTab('goals')}>🎯 Metas y objetivos</button>
        <button className={tab === 'library' ? 'active' : ''} onClick={() => setTab('library')}>▱ Biblioteca de ejercicios</button>
        <button className={tab === 'history' ? 'active' : ''} onClick={() => setTab('history')}>↶ Historial de planes</button>
      </div>

      {tab === 'plan' && (
        <div className="admin-exercise-layout">
          <aside className="admin-plan-left">
            <section className="card plan-config-card">
              <h3>Configuración del plan</h3>
              <label>Días de entrenamiento<input value={`${plan.days.filter(day => day.active).length} días / semana`} readOnly /></label>
              <label>Duración por sesión<select value={plan.sessionMinutes} onChange={e => updatePlan(current => ({ ...current, sessionMinutes: Number(e.target.value) }))}><option value={30}>30 minutos</option><option value={35}>35 minutos</option><option value={40}>40 minutos</option><option value={45}>45 minutos</option><option value={60}>60 minutos</option></select></label>
              <label>Objetivo principal<select value={plan.objective} onChange={e => updatePlan(current => ({ ...current, objective: e.target.value }))}><option>Fuerza y condición general</option><option>Mejorar movilidad</option><option>Resistencia</option><option>Composición corporal</option><option>Actividad general</option></select></label>
              <button className="primary full" onClick={() => save('Configuración semanal guardada')}>✓ Guardar configuración</button>
            </section>

            <section className="card week-summary-card">
              <h3>Resumen de la semana</h3>
              {plan.days.map((day, index) => <button key={day.label} onClick={() => setSelectedDay(index)} className={selectedDay === index ? 'selected' : ''}><span className={day.active ? 'day-dot active' : 'day-dot'}>{day.active ? '✓' : '−'}</span><b>{day.label.slice(0,3)}:</b><span>{day.active ? day.focus : 'Descanso'}</span></button>)}
            </section>
          </aside>

          <section className="admin-plan-center">
            <div className="card weekly-plan-card">
              <div className="row-between admin-week-title"><div><h2>Plan de entrenamiento semanal</h2><p>Activa o desactiva los días y personaliza la rutina de cada uno.</p></div><div className="week-nav"><button onClick={() => setWeekStart(addDaysToKey(weekStart,-7))}>←</button><b>{formatWeekRange(weekStart)}</b><button onClick={() => setWeekStart(addDaysToKey(weekStart,7))}>→</button></div></div>
              <div className="week-day-toggle-grid">
                {plan.days.map((day,index) => (
                  <article key={day.label} className={`${day.active ? 'active' : 'rest'} ${selectedDay === index ? 'selected' : ''}`} onClick={() => setSelectedDay(index)}>
                    <div><b>{day.label.slice(0,3)}</b><label className="switch" onClick={e => e.stopPropagation()}><input type="checkbox" checked={day.active} onChange={() => toggleDay(index)} /><span /></label></div>
                    <strong>{day.active ? iconForFocus(day.focus) : '🛋️'}</strong>
                    <small>{day.active ? day.focus : 'Descanso'}</small>
                  </article>
                ))}
              </div>
            </div>

            <div className="card day-plan-editor">
              <div className="row-between day-editor-heading">
                <div><div className="day-title-line"><span>{iconForFocus(activeDay.focus)}</span><h2>{activeDay.label} · {activeDay.active ? activeDay.focus : 'Descanso'}</h2><em>{activeDay.active ? 'Activo' : 'Inactivo'}</em></div><p>Duración estimada: {plan.sessionMinutes} min · Objetivo: {activeDay.objective}</p></div>
                <select className="focus-select" value={activeDay.focus} onChange={e => updateDay(selectedDay,{ focus:e.target.value })}><option>Tren inferior</option><option>Tren superior</option><option>Zona central</option><option>Cuerpo completo</option><option>Cardio + movilidad</option><option>Movilidad + cardio</option><option>Descanso / movilidad</option></select>
              </div>

              {!activeDay.active ? (
                <div className="inactive-day-message"><b>Este día está desactivado.</b><span>Puedes activarlo desde el interruptor superior si deseas incorporarlo al plan semanal.</span><button className="primary" onClick={() => toggleDay(selectedDay)}>Activar {activeDay.label}</button></div>
              ) : (
                <>
                  <label className="day-objective-input">Objetivo del día<input value={activeDay.objective} onChange={e => updateDay(selectedDay,{ objective:e.target.value })} /></label>
                  <div className="exercise-editor-table-wrap">
                    <table className="exercise-editor-table">
                      <thead><tr><th>#</th><th>Ejercicio</th><th>Multimedia</th><th>Series / ciclos</th><th>Repeticiones</th><th>Peso / carga</th><th>Distancia / tiempo</th><th>Descanso</th><th></th></tr></thead>
                      <tbody>{activeDay.exercises.map((item,index) => (
                        <tr key={item.id}>
                          <td>{index+1}</td>
                          <td><input value={item.name} onChange={e => updateExercise(item.id,{ name:e.target.value })} /></td>
                          <td><button className="admin-media-cell" type="button" onClick={() => setMediaExerciseId(item.id)}><img src={item.imageUrl || '/exercises/custom.svg'} alt="" /><span>{item.demoUrl ? '▶ Demo' : '🖼 Imagen'}</span></button></td>
                          <td><input type="number" min="1" max="20" value={item.sets} onChange={e => updateExercise(item.id,{ sets:Math.max(1,Number(e.target.value)||1) })} /></td>
                          <td><input value={item.reps} onChange={e => updateExercise(item.id,{ reps:e.target.value })} /></td>
                          <td><input value={item.load} onChange={e => updateExercise(item.id,{ load:e.target.value })} /></td>
                          <td><input value={item.distance} onChange={e => updateExercise(item.id,{ distance:e.target.value })} /></td>
                          <td><div className="rest-input"><input type="number" min="0" max="600" value={item.restSeconds} onChange={e => updateExercise(item.id,{ restSeconds:Math.max(0,Number(e.target.value)||0) })} /><span>s</span></div></td>
                          <td><button className="icon-danger" onClick={() => removeExercise(item.id)} aria-label={`Eliminar ${item.name}`}>🗑</button></td>
                        </tr>
                      ))}</tbody>
                    </table>
                  </div>
                  <div className="row-between editor-footer"><button className="soft-button" onClick={() => addExercise()}>＋ Agregar ejercicio</button><b>{activeDay.exercises.reduce((sum,item)=>sum+item.sets,0)} ciclos/series totales</b></div>
                </>
              )}
            </div>
          </section>

          <aside className="admin-plan-right">
            <section className="card action-card"><h3>Acciones del plan</h3><button className="primary full" onClick={() => save()}>✓ Guardar cambios</button><button onClick={duplicateNext}>▣ Duplicar a próxima semana</button><button onClick={resetWeek}>↶ Reiniciar semana</button><button className="danger-outline" onClick={removeWeek}>🗑 Eliminar plan semanal</button></section>
            <section className="card module-tips-card"><h3>💡 Consejos del módulo</h3><p>✓ Activa o desactiva días según la disponibilidad real del usuario.</p><p>✓ Ajusta ciclos, repeticiones, peso y distancias según progreso.</p><p>✓ Si no modificas la semana siguiente, el último plan se mantiene automáticamente.</p><p>✓ Usa la biblioteca para incorporar ejercicios ya configurados.</p></section>
          </aside>
        </div>
      )}

      {tab === 'goals' && <GoalsTab plan={plan} setPlan={setPlan} onSave={() => save('Metas y objetivos actualizados')} />}
      {tab === 'library' && <LibraryTab selectedDay={activeDay.label} onAdd={addExercise} />}
      {tab === 'history' && <HistoryTab history={history} />}

      {mediaExercise && <MediaEditor exercise={mediaExercise} onChange={patch => updateExercise(mediaExercise.id, patch)} onClose={() => setMediaExerciseId(null)} />}

      {message && <div className={`floating-save-message ${message.startsWith('✓') ? 'success' : ''}`}>{message}</div>}
    </>
  );
}

function GoalsTab({ plan, setPlan, onSave }: { plan: WeeklyExercisePlan; setPlan: (plan: WeeklyExercisePlan) => void; onSave: () => void }) {
  const active = plan.days.filter(day => day.active).length;
  return <section className="card module-tab-panel"><div className="row-between"><div><span className="pill">METAS DEL MÓDULO</span><h2>Objetivos de entrenamiento</h2><p>Estos valores se aplican al plan semanal del usuario.</p></div><button className="primary" onClick={onSave}>Guardar metas</button></div><div className="module-settings-grid"><label>Días objetivo por semana<input value={active} readOnly /></label><label>Duración por sesión (min)<input type="number" min="20" max="120" value={plan.sessionMinutes} onChange={e => setPlan({ ...plan, sessionMinutes:Number(e.target.value)||30 })} /></label><label className="wide">Objetivo principal<input value={plan.objective} onChange={e => setPlan({ ...plan, objective:e.target.value })} /></label></div><div className="goal-explanation">La meta de días se calcula desde los interruptores del plan. Para cambiarla, activa o desactiva días en <b>Plan semanal</b>.</div></section>;
}

function LibraryTab({ selectedDay, onAdd, canAdd=true }: { selectedDay: string; onAdd: (exercise: ExercisePlanExercise) => void; canAdd?:boolean }) {
  const [editing,setEditing]=useState<ExercisePlanExercise|null>(null);const [url,setUrl]=useState('');const [file,setFile]=useState<File|undefined>();const [status,setStatus]=useState('');const [busy,setBusy]=useState(false);
  async function save(){if(!editing)return;setBusy(true);try{await saveImage(editing,url,file);setEditing(null);setStatus('Imagen guardada en Supabase.');}catch(e){setStatus(String((e as Error).message||e));}finally{setBusy(false)}}
  const [preview, setPreview] = useState<ExercisePlanExercise | null>(null);
  return <><section className="card module-tab-panel"><div><span className="pill">BIBLIOTECA MULTIMEDIA</span><h2>Ejercicios disponibles</h2><p>Cada ejercicio incluye una referencia visual; algunos incorporan una demostración animada corta. Agrega una variante a: <b>{selectedDay}</b>.</p></div><div className="exercise-library-grid media-library-grid">{exerciseLibrary.map((base,index) => {const item={...base,imageUrl:images.get(base.id)||base.imageUrl};return <article key={`${item.name}-${index}`}><img className="library-exercise-thumb" src={item.imageUrl || '/exercises/custom.svg'} alt={`Referencia de ${item.name}`} /><div><b>{item.name}</b><small>{item.sets} ciclos · {item.reps} · {item.load}</small><span className="media-badge">{item.demoUrl ? '▶ Demostración disponible' : '🖼 Imagen referencial'}</span></div><div className="library-actions"><button className="ghost" onClick={() => setPreview(item)}>Ver</button><button className="ghost" onClick={()=>{setEditing(base);setUrl(base.imageUrl||'');setFile(undefined);setStatus('');}}>Editar imagen</button><button disabled={!canAdd} onClick={() => onAdd(item)}>＋ Agregar</button></div></article>})}</div></section>{status&&<p role="status">{status}</p>}{editing&&<section className="card"><h2>Editar imagen · {editing.name}</h2><label>URL HTTPS<input value={url} onChange={e=>{setUrl(e.target.value);setFile(undefined)}}/></label><label>O cargar archivo (máx. 5 MB)<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={e=>setFile(e.target.files?.[0])}/></label><button disabled={busy} onClick={save}>Guardar imagen</button><button disabled={busy} onClick={()=>setEditing(null)}>Cancelar</button></section>}{preview && <MediaPreview exercise={preview} onClose={() => setPreview(null)} />}</>;
}

function MediaEditor({ exercise, onChange, onClose }: { exercise: ExercisePlanExercise; onChange: (patch: Partial<ExercisePlanExercise>) => void; onClose: () => void }) {
  return <div className="media-modal-backdrop" role="dialog" aria-modal="true" aria-label={`Multimedia de ${exercise.name}`}><div className="media-modal"><div className="row-between"><div><span className="pill">MULTIMEDIA DEL EJERCICIO</span><h2>{exercise.name}</h2></div><button className="modal-close" type="button" onClick={onClose}>×</button></div><div className="media-editor-grid"><div className="media-preview-panel"><img src={exercise.imageUrl || '/exercises/custom.svg'} alt={`Referencia de ${exercise.name}`} /><button className="ghost full" type="button" onClick={() => exercise.demoUrl && window.open(exercise.demoUrl, '_blank', 'noopener,noreferrer')} disabled={!exercise.demoUrl}>{exercise.demoUrl ? '▶ Abrir demostración animada' : 'Sin demostración animada'}</button></div><div className="media-fields"><label>URL de imagen<input value={exercise.imageUrl || ''} onChange={e => onChange({ imageUrl: e.target.value })} placeholder="/exercises/ejercicio.svg o https://..." /></label><label>URL de video o GIF<input value={exercise.demoUrl || ''} onChange={e => onChange({ demoUrl: e.target.value, demoKind: e.target.value.toLowerCase().includes('.mp4') ? 'video' : 'gif' })} placeholder="https://..." /></label><label>Indicaciones de técnica<textarea value={exercise.technique || ''} onChange={e => onChange({ technique: e.target.value })} maxLength={400} /></label><div className="split"><label>Fuente<input value={exercise.mediaSource || ''} onChange={e => onChange({ mediaSource:e.target.value })} /></label><label>Licencia<input value={exercise.mediaLicense || ''} onChange={e => onChange({ mediaLicense:e.target.value })} /></label></div><label>Enlace de la fuente<input value={exercise.mediaSourceUrl || ''} onChange={e => onChange({ mediaSourceUrl:e.target.value })} /></label><button className="primary" type="button" onClick={onClose}>Listo</button></div></div></div></div>;
}

function MediaPreview({ exercise, onClose }: { exercise: ExercisePlanExercise; onClose: () => void }) {
  return <div className="media-modal-backdrop" role="dialog" aria-modal="true"><div className="media-modal preview-only"><div className="row-between"><div><span className="pill">ORIENTACIÓN VISUAL</span><h2>{exercise.name}</h2></div><button className="modal-close" onClick={onClose}>×</button></div><div className="demo-stage">{exercise.demoUrl ? (exercise.demoKind === 'video' ? <video src={exercise.demoUrl} controls muted loop playsInline /> : <img src={exercise.demoUrl} alt={`Demostración de ${exercise.name}`} />) : <img src={exercise.imageUrl || '/exercises/custom.svg'} alt={`Referencia de ${exercise.name}`} />}</div><p className="technique-copy">{exercise.technique}</p>{exercise.mediaSource && <small className="media-source">Fuente: {exercise.mediaSource}{exercise.mediaLicense ? ` · ${exercise.mediaLicense}` : ''}</small>}</div></div>;
}

function HistoryTab({ history }: { history: ReturnType<typeof getExercisePlanHistory> }) {
  return <section className="card module-tab-panel"><div><span className="pill">HISTORIAL</span><h2>Modificaciones guardadas</h2><p>Registro local de los últimos cambios realizados por el administrador.</p></div><div className="plan-history-list">{history.length === 0 && <div className="empty">Aún no hay modificaciones guardadas.</div>}{history.map(item => <article key={item.id}><div><b>{item.note}</b><span>Semana {item.weekStart} · {item.activeDays} días activos · {item.exerciseCount} ejercicios</span></div><time>{new Intl.DateTimeFormat('es-CL',{dateStyle:'medium',timeStyle:'short'}).format(new Date(item.savedAt))}</time></article>)}</div></section>;
}

function iconForFocus(focus: string) {
  if (focus.toLowerCase().includes('inferior')) return '🦵';
  if (focus.toLowerCase().includes('superior')) return '💪';
  if (focus.toLowerCase().includes('central')) return '🎯';
  if (focus.toLowerCase().includes('completo')) return '🏋️';
  if (focus.toLowerCase().includes('movilidad')) return '🚶';
  return '🏃';
}
