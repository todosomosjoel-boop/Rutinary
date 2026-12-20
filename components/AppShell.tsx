'use client';

import { useEffect,useState } from 'react';
import { retry,syncStatus } from '@/lib/cloud';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { currentUser, logout } from '@/lib/storage';

type NavItem = readonly [string, string, string];

const userItems: readonly NavItem[] = [
  ['/', '☀️', 'Mi día'],
  ['/ejercicio', '🏋️', 'Ejercicio'],
  ['/lectura', '📚', 'Lectura'],
  ['/sueno', '😴', 'Sueño'],
  ['/hidratacion', '💧', 'Hidratación'],
  ['/alimentacion', '🥗', 'Alimentación'],
  ['/progreso', '📈', 'Progreso'],
];

const adminCore: readonly NavItem[] = [
  ['/admin', '▣', 'Dashboard general'],
  ['/admin/cuentas', '👥', 'Usuarios'],
];

const adminModules: readonly NavItem[] = [
  ['/admin/ejercicio', '🏋️', 'Ejercicio'],
  ['/admin/alimentacion', '🍏', 'Alimentación'],
  ['/admin/hidratacion', '💧', 'Hidratación'],
  ['/admin/lectura', '📖', 'Lectura'],
  ['/admin/sueno', '🛏️', 'Sueño'],
];

const adminBottom: readonly NavItem[] = [
  ['/admin/reportes', '📊', 'Reportes y progreso'],
  ['/admin/configuracion', '⚙️', 'Configuración'],
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const user = typeof window !== 'undefined' ? currentUser() : null;
  const admin = user?.role === 'admin';

  function isActive(href: string) {
    return href === '/admin' ? path === href : path === href || path.startsWith(`${href}/`);
  }

  const [pending,setPending]=useState(syncStatus);
  useEffect(()=>{const f=()=>setPending(syncStatus());window.addEventListener('rutinary-sync',f);f();return ()=>window.removeEventListener('rutinary-sync',f);},[]);
  useEffect(()=>{const f=(e:BeforeUnloadEvent)=>{if(syncStatus()){e.preventDefault();e.returnValue='';}};window.addEventListener('beforeunload',f);return ()=>window.removeEventListener('beforeunload',f);},[]);
  async function signOut() {try{await logout();router.replace('/login');}catch(e){alert(String(e));}}


  function renderItems(items: readonly NavItem[]) {
    return items.map(([href, icon, label]) => (
      <Link key={href} href={href} className={`nav-item ${isActive(href) ? 'active' : ''}`}>
        <span>{icon}</span><span>{label}</span>
      </Link>
    ));
  }

  const adminAll = [...adminCore, ...adminModules, ...adminBottom];

  return (
    <div className={`app-layout ${admin ? 'admin-layout' : ''}`}>
      <aside className="sidebar">
        <div className="brand"><div className="brand-dot" />RITMO</div>
        <div className="tagline">{admin ? 'Hábitos y Bienestar.' : 'Pequeños hábitos. Días mejores.'}</div>

        {admin ? (
          <nav className="admin-sidebar-nav">
            <div className="admin-mode-label">⚙️ <b>Administrador</b></div>
            {renderItems(adminCore)}
            <div className="nav-divider" />
            <div className="nav-section-title">Módulos de hábitos</div>
            {renderItems(adminModules)}
            <div className="nav-divider" />
            {renderItems(adminBottom)}
          </nav>
        ) : <nav>{renderItems(userItems)}</nav>}

        <div className="sidebar-bottom">{pending>0&&<button onClick={retry}>Cambios pendientes: {pending} · Reintentar</button>}
          <div className="mini-profile">
            <div className="avatar">{user?.name?.[0] || 'U'}</div>
            <div className="mini-profile-copy"><b title={user?.name}>{user?.name}</b><small>{admin ? 'Administrador' : 'Usuario'}</small></div>
          </div>
          <button className="ghost danger" onClick={signOut}>Cerrar sesión</button>
          {admin && <small className="version-tag">RITMO v1.6.2</small>}
        </div>
      </aside>

      <header className="mobile-topbar">
        <div><div className="brand"><div className="brand-dot" />RITMO</div><small>{admin ? 'Administrador' : user?.name}</small></div>
        <button className="mobile-logout" onClick={signOut} aria-label="Cerrar sesión">Salir</button>
      </header>

      <main className="main-content">{children}</main>

      {admin ? (
        <nav className="mobile-nav admin-module-mobile" aria-label="Navegación administrador">
          {adminAll.map(([href, icon, label]) => (
            <Link key={href} href={href} className={isActive(href) ? 'active' : ''} title={label} aria-label={label}><span>{icon}</span></Link>
          ))}
        </nav>
      ) : (
        <nav className="mobile-nav" aria-label="Navegación móvil">
          {userItems.map(([href, icon, label]) => (
            <Link key={href} href={href} className={path === href ? 'active' : ''} aria-label={label} title={label}><span>{icon}</span></Link>
          ))}
        </nav>
      )}
    </div>
  );
}
