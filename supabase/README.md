# Supabase · siguiente etapa

RITMO v1.3 no depende todavía de Supabase. El esquema adjunto es una propuesta para migrar la plataforma a persistencia real multi-dispositivo.

Cuando se conecte Supabase, conviene migrar:
1. Perfiles y roles (usuario / administrador).
2. Metas por usuario.
3. Planes semanales de ejercicio, días y ejercicios.
4. Registros diarios de ejercicio.
5. Lecturas y anotaciones.
6. Sueño.
7. Hidratación y tomas de agua.
8. Alimentación y comidas.

No usar la clave `service_role` en el frontend. La creación/edición de cuentas administrativas debe hacerse mediante una función segura o backend.
