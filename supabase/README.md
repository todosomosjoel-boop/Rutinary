# Supabase · propuesta futura

RITMO v1.5 **no necesita Supabase** para funcionar: la versión entregada sigue usando `localStorage` para permitir pruebas inmediatas.

El archivo `schema_v13_propuesta.sql` contiene ahora también una propuesta para Alimentación: perfil nutricional, catálogo de alimentos, preferencias individuales, plantillas de comidas y selección diaria.

Cuando se migre a multi-dispositivo será necesario además:
- Supabase Auth para usuarios y administradores.
- RLS para que cada usuario lea/escriba sus datos y los administradores autorizados gestionen planes.
- Migrar el catálogo de 58 alimentos y las 60 plantillas desde `lib/nutrition.ts`.
- Opcionalmente Supabase Storage para imágenes de comidas si en el futuro se reemplazan los SVG animados locales por fotografías/videos.
