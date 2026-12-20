export const technicalDomain='yopsqdwoubtgoyqkjjip.supabase.co';
export function validUsername(value:string){return /^[A-Za-z0-9]+$/.test(value)&&validPassword(value)&&value.length<=40;}
export function validPassword(value:string){return (value.match(/[A-Za-z]/g)||[]).length>=7&&/[A-Z]/.test(value)&&/[0-9]/.test(value)&&value.length<=72;}
export function loginEmail(value:string){const v=value.trim();return v.includes('@')?v.toLowerCase():`${v.toLowerCase()}@${technicalDomain}`;}
export const credentialHelp='Mínimo 7 letras, una mayúscula y un número (mínimo 8 caracteres en total).';
