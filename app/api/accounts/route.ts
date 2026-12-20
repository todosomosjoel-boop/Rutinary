import {NextRequest,NextResponse} from 'next/server';
import {createClient} from '@supabase/supabase-js';
import {validUsername,validPassword,loginEmail,credentialHelp} from '@/lib/credentials';
export const runtime='nodejs';
export async function POST(req:NextRequest){
 const fail=(message:string,status=400)=>NextResponse.json({error:message},{status});
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key)return fail('Falta configurar la clave privada de Supabase en Vercel.',503);
 const token=req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];if(!token)return fail('No autorizado.',401);
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const auth=await db.auth.getUser(token);if(auth.error||!auth.data.user)return fail('No autorizado.',401);
 const profile=await db.from('profiles').select('role,active').eq('id',auth.data.user.id).single();
 if(profile.error||profile.data?.role!=='admin'||!profile.data.active)return fail('Acceso restringido.',403);
 let body;try{body=await req.json();}catch{return fail('Solicitud inválida.');}
 const {username,password,name,role}=body||{};
 if(typeof username!=='string'||typeof password!=='string'||!validUsername(username)||!validPassword(password)||!['admin','user'].includes(role))return fail(credentialHelp);
 const created=await db.auth.admin.createUser({email:loginEmail(username),password,email_confirm:true,user_metadata:{display_name:typeof name==='string'&&name.trim()?name.trim().slice(0,100):username,username}});
 if(created.error||!created.data.user)return fail(created.error?.message||'No se pudo crear la cuenta.');
 const id=created.data.user.id;
 const result=await db.from('profiles').update({username:username.toLowerCase(),display_name:typeof name==='string'&&name.trim()?name.trim().slice(0,100):username,role,active:true}).eq('id',id).select('id').single();
 if(result.error){await db.auth.admin.deleteUser(id);return fail('No se pudo configurar el perfil.',500);}
 return NextResponse.json({ok:true});
}
