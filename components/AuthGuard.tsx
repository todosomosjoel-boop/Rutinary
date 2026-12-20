'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadCloud } from '@/lib/cloud';

type Props = {
  children: React.ReactNode;
  adminOnly?: boolean;
  userOnly?: boolean;
};

export default function AuthGuard({ children, adminOnly = false, userOnly = false }: Props) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  const [error,setError]=useState('');
  useEffect(() => {
    let cancelled=false;
    loadCloud().then(user=>{if(cancelled)return;if(!user){router.replace('/login');return;}if(adminOnly&&user.role!=='admin'){router.replace('/');return;}if(userOnly&&user.role!=='user'){router.replace('/admin');return;}setReady(true);}).catch(e=>{if(!cancelled)setError(e.message||String(e));});
    return ()=>{cancelled=true;};
  }, [router,adminOnly,userOnly]);
  if(error)return <div className="screen-center">{error}<button onClick={()=>location.reload()}>Reintentar</button></div>;
  if (!ready) return <div className="screen-center">Cargando…</div>;
  return <>{children}</>;
}
