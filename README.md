# RITMO / Rutinary v1.4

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

## Novedades v1.4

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


## RITMO v1.5 · Multimedia de ejercicios

- Cada ejercicio incorpora una imagen referencial local dentro de `public/exercises/`.
- Los ejercicios con una demostración adecuada pueden mostrar un GIF/video corto desde el botón **Ver demostración**.
- El administrador puede editar por ejercicio: URL de imagen, URL de video/GIF, indicación técnica, fuente y licencia.
- Las demostraciones animadas precargadas de esta versión corresponden a material del **Centers for Disease Control and Prevention (CDC)** distribuido como obra del gobierno federal de Estados Unidos y marcado como **dominio público** en Wikimedia Commons.
- La app sigue funcionando sin Supabase. Para permitir que un administrador suba archivos directamente desde cualquier dispositivo en producción, la próxima integración recomendada es **Supabase Storage** (`exercise-media/images` y `exercise-media/videos`) más una tabla de biblioteca de ejercicios.

### Nota de orientación
Las imágenes y animaciones son apoyo visual general y no sustituyen evaluación profesional, especialmente ante dolor, lesión o restricciones médicas.


## Alimentación v1.5
- Base alimentaria estructurada desde el PDF entregado por el usuario.
- 4 grupos de selección de alimentos.
- 15 desayunos, 15 snacks, 15 almuerzos y 15 cenas.
- Ajuste automático de cantidades según meta calórica y distribución por comida.
- Porciones expresadas en gramos y medidas caseras.
- Ilustraciones SVG animadas para desayuno, snack, almuerzo y cena.
- Vista usuario con cambio de alternativa y registro de comida realizada.
- Vista administrador con configuración individual por usuario y monitoreo diario.
