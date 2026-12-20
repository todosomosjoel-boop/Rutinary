# RITMO / Rutinary v1.3

Web-app de hábitos personales con perfiles de Usuario y Administrador.

## Accesos iniciales

**Administrador**
- Usuario: `Diego123`
- Clave: `Diego123`

**Usuario Diego**
- Usuario: `Usuariodiego123`
- Clave: `Usuariodiego123`

**Usuario Leslie**
- Usuario: `Usuarioleslie123`
- Clave: `Usuarioleslie123`

## Novedades v1.3

### Panel administrador modular
El menú administrador ahora separa:
- Dashboard general
- Usuarios
- Ejercicio
- Alimentación
- Hidratación
- Lectura
- Sueño
- Reportes y progreso
- Configuración

### Módulo Ejercicio
- Selección de usuario.
- Plan semanal de lunes a domingo.
- Cada día puede activarse o desactivarse.
- El número de días objetivo se calcula desde los días activos.
- Edición por ejercicio de: nombre, series/ciclos, repeticiones, peso/carga, distancia/tiempo y descanso.
- Objetivo y enfoque por día.
- Duración y objetivo general del plan.
- Biblioteca de ejercicios.
- Historial local de cambios.
- Duplicación a la semana siguiente.
- Si una nueva semana no tiene cambios, hereda automáticamente el último plan disponible.
- El usuario ve el plan asignado por el administrador en su propio módulo Ejercicio.

### Otros módulos administrativos
- Alimentación: metas de calorías, proteína, fibra y carbohidratos + revisión del día.
- Hidratación: meta diaria, incremento de registro, actividad y revisión semanal.
- Lectura: metas de páginas/libros + biblioteca registrada por el usuario.
- Sueño: meta horaria, horario objetivo y configuración del ejercicio de respiración.

## Instalación local

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000`.

## Deploy Vercel

1. Subir el contenido del ZIP al repositorio GitHub.
2. Importar el repositorio en Vercel.
3. Framework: Next.js.
4. Node.js: 22.x.
5. Build command: `npm run build`.

## Persistencia actual

Esta versión continúa usando `localStorage` para funcionar inmediatamente sin servicios externos. Esto significa que los datos viven en el navegador/dispositivo donde fueron registrados.

Para que un administrador pueda ver desde su computador lo registrado por un usuario desde otro teléfono, se debe migrar la persistencia y autenticación a Supabase. Se incluye en `/supabase` una propuesta de esquema para la siguiente etapa; **no es necesario ejecutarla para probar esta versión**.
