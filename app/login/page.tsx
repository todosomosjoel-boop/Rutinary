'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@/lib/storage';
import { db,loadCloud,signIn } from '@/lib/cloud';

import {validUsername,validPassword,loginEmail,credentialHelp} from '@/lib/credentials';

type AccessRole = User['role'];
type Mode = 'login' | 'register';

export default function LoginPage() {
  const router = useRouter();
  const [accessRole, setAccessRole] = useState<AccessRole>('user');
  const [mode, setMode] = useState<Mode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation,setConfirmation]=useState('');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadCloud().then(active=>{if(active)router.replace(active.role==='admin'?'/admin':'/');}).catch(e=>setMessage(e.message));
  }, [router]);

  function changeRole(role: AccessRole) {
    setAccessRole(role);
    setMode('login');
    setUsername('');
    setPassword('');
    setMessage('');
  }

  async function submit(e: FormEvent) {
    e.preventDefault();setMessage('');try {
      if(mode==='login'){await signIn(username.trim(),password,accessRole);router.replace(accessRole==='admin'?'/admin':'/');return;}
      if(!validUsername(username)||!validPassword(password))throw new Error(credentialHelp);
      if(password!==confirmation)throw new Error('Las contraseñas no coinciden.');
      const r=await db().auth.signUp({email:loginEmail(username),password,options:{data:{display_name:name.trim()||username,username}}});if(r.error)throw r.error;await db().auth.signOut();setMode('login');setPassword('');setMessage('Cuenta creada. Espera autorización del administrador.');
    }catch(e){setMessage(e instanceof Error?e.message:String((e as {message?:string}).message||e));}
  }
  const success = message.startsWith('Cuenta creada');

  return (
    <div className="login-page">
      <section className="login-hero">
        <div className="brand big"><div className="brand-dot" />RITMO</div>
        <h1>Construye una rutina que sí puedas sostener.</h1>
        <p>Ejercicio, lectura, sueño, hidratación y alimentación en un solo lugar.</p>
        <div className="hero-grid">
          <div>🏋️<b>Muévete</b></div><div>📚<b>Aprende</b></div><div>😴<b>Descansa</b></div><div>💧<b>Hidrátate</b></div>
        </div>
      </section>

      <section className="login-panel">
        <form className="auth-card" onSubmit={submit}>
          <div className="access-role-heading">
            <span>TIPO DE ACCESO</span>
            <h2>¿Cómo quieres ingresar?</h2>
          </div>

          <div className="role-access-grid">
            <button type="button" className={accessRole === 'user' ? 'selected' : ''} onClick={() => changeRole('user')}>
              <span className="role-access-icon">👤</span>
              <b>Usuario</b>
              <small>Hábitos, metas y progreso personal</small>
            </button>
            <button type="button" className={accessRole === 'admin' ? 'selected' : ''} onClick={() => changeRole('admin')}>
              <span className="role-access-icon">⚙️</span>
              <b>Administrador</b>
              <small>Seguimiento y gestión de cuentas</small>
            </button>
          </div>

          {accessRole === 'user' && (
            <div className="segmented">
              <button type="button" className={mode === 'login' ? 'selected' : ''} onClick={() => { setMode('login'); setMessage(''); }}>Ingresar</button>
              <button type="button" className={mode === 'register' ? 'selected' : ''} onClick={() => { setMode('register'); setMessage(''); }}>Crear cuenta</button>
            </div>
          )}

          <div className="auth-title-block">
            <h2>{mode === 'register' ? 'Crear cuenta de usuario' : accessRole === 'admin' ? 'Acceso administrador' : 'Bienvenido de vuelta'}</h2>
            <p className="auth-helper">
              {mode === 'register'
                ? 'Las cuentas creadas desde aquí son perfiles de usuario. Los administradores se crean desde el panel administrativo.'
                : accessRole === 'admin'
                  ? 'Este acceso es exclusivo para la administración de la plataforma.'
                  : 'Ingresa a tu espacio personal de hábitos y metas.'}
            </p>
          </div>

          {mode === 'register' && <label>Nombre (opcional)<input value={name} onChange={e => setName(e.target.value)} placeholder="Tu nombre" /></label>}
          <label>{accessRole==='admin'&&mode==='login'?'Usuario o correo de administrador existente':'Nombre de usuario'}<input type="text" value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" /></label>
          <label>Contraseña<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>

          {mode==='register'&&<><small>{credentialHelp} Usuario sin espacios ni símbolos.</small><label>Confirmar contraseña<input type="password" value={confirmation} onChange={e=>setConfirmation(e.target.value)} autoComplete="new-password"/></label></>}
          {message && <div className={success ? 'notice success' : 'notice error'}>{message}</div>}
          <button className="primary full">{mode === 'register' ? 'Crear mi cuenta' : accessRole === 'admin' ? 'Ingresar como administrador' : 'Ingresar'}</button>

        </form>
      </section>
    </div>
  );
}
