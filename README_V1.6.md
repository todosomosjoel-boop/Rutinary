# Rutinary V1.6 — versión candidata

1. En Supabase SQL Editor ejecutar **Rutinary_V1.6_DATOS.sql** (archivo separado). Requiere las 19 tablas y políticas instaladas previamente. No ejecutar el esquema antiguo de V1.5.
2. Mantener las variables Vercel NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY. No usar service_role en el navegador.
3. Respaldar el repositorio V1.5 y los datos locales antes de reemplazar archivos. Subir el contenido de este ZIP a una rama de prueba de GitHub y desplegar en Vercel. Instalar dependencias con npm install y ejecutar npm run typecheck y npm run build.
4. Ingresar con correo y contraseña de Supabase Auth, seleccionando Administrador. Los accesos de demostración anteriores ya no existen. Los usuarios nuevos se registran con correo y deben ser autorizados en Usuarios. Para crear administradores adicionales o eliminar definitivamente cuentas, utilizar Authentication de Supabase y gestionar el perfil. El panel permite cambiar nombre, rol y estado, no contraseñas.
5. En el dominio y navegador originales, entrar como administrador, ir a Usuarios → Importar datos V1.5, indicar el nombre de usuario anterior exacto y seleccionar la cuenta destino correcta. Crear previamente las cuentas necesarias. La importación no borra los datos locales ni copia contraseñas ni sobrescribe registros existentes. Revisar el destino antes de confirmar. Repetir por usuario y navegador. No importar registros de terceros sin autorización.
6. Ejercicio → Biblioteca → Editar imagen. Elegir URL HTTPS o archivo JPEG/PNG/WebP/GIF hasta 5 MB. Las imágenes privadas usan URL firmada de una hora, renovada al entrar a una página protegida. No se eliminan automáticamente archivos anteriores.

## Arquitectura y límites
Se usa habit_state (JSON por usuario y clave) para preservar los formatos V1.5 de hábitos, metas, planes e históricos. Las tablas normalizadas de registros no se rellenan en esta versión; las bibliotecas SQL se cargan como catálogo inicial, y la UI de alimentación mantiene sus definiciones originales empaquetadas. Las imágenes de ejercicios sí se consultan y modifican en Supabase. Los datos de trabajo se mantienen en memoria y se sincronizan en segundo plano; esperar a que desaparezca el aviso de cambios pendientes antes de cerrar la pestaña. Si falla, pulsar Reintentar. No hay sincronización en vivo ni resolución de conflictos entre pestañas; evitar editar simultáneamente el mismo registro.

## Pruebas antes de producción
- Login admin y usuario activo; rechazo de cuenta inactiva y acceso de usuario a rutas admin.
- Registrar cada hábito, recargar y comprobar en otro navegador; probar planes y metas asignados.
- Subir imagen y probar URL externa, recargar y comprobar en cuenta de usuario.
- Verificar aislamiento RLS con dos cuentas distintas y que usuario no puede editar biblioteca.
- Importar una cuenta de prueba y verificar históricos antes de importar las demás.

Se realizó comprobación sintáctica TypeScript, no compilación completa ni pruebas contra la instancia real. No sustituir producción hasta verificar estos pasos.
