# Tevno — Contexto y continuidad del proyecto

**Proyecto:** Tevno  
**Repositorio conocido:** `barberos`  
**Documento:** Contexto general para retomar el desarrollo  
**Fecha:** 4 de diciembre de 2026

> **Nota:** Este documento recoge decisiones y antecedentes de desarrollo registrados anteriormente. No representa una auditoría del repositorio actual. OpenCode debe contrastar toda esta información con el código, Git y la base de datos antes de realizar modificaciones.

---

# 1. Visión general

Tevno es una plataforma web para la gestión de barberías.

El objetivo es ofrecer una alternativa más sencilla, moderna y elegante a soluciones como AgendaPro, enfocándose en las necesidades operativas de una barbería.

La plataforma debe permitir gestionar:

- Agenda y reservas.
- Barberos.
- Clientes.
- Servicios.
- Horarios y disponibilidad.
- Ventas y pagos.
- Caja y comisiones.
- Reservas públicas en línea.

La propuesta de valor no consiste en tener la mayor cantidad de funcionalidades, sino en resolver eficientemente las tareas cotidianas del negocio.

**Enfoque actual:** construir un MVP funcional, validar su utilidad y posteriormente evolucionar el producto.

No convertir prematuramente el proyecto en un ERP ni en una plataforma empresarial compleja.

# 2. Marca e identidad

Nombre comercial: **Tevno**.

Preferencias de marca:

- Estética tecnológica y premium.
- Identidad minimalista.
- Uso predominante de blanco y negro.
- Diseño sobrio y moderno.
- Nombre corto y fácil de pronunciar en español.

Se trabajó previamente con archivos originales del logo, incluyendo:

- Isotipo T.
- Wordmark Tevno.
- Logo completo.
- Versiones blancas y negras.

No inventar ni rediseñar el logo existente cuando se necesiten nuevas piezas gráficas. Reutilizar los archivos originales.

Dominio considerado: `tevno.cl`. Su disponibilidad debe verificarse nuevamente antes de cualquier gestión.

# 3. Arquitectura tecnológica

La arquitectura conocida del proyecto es:

| Componente | Tecnología |
|---|---|
| Frontend | Next.js App Router |
| Lenguaje | TypeScript estricto |
| Estilos | Tailwind CSS |
| Componentes UI | shadcn/ui |
| Diseño de pantallas | shadcn/ui Blocks |
| ORM | Prisma |
| Base de datos | PostgreSQL |
| Autenticación | Auth.js |

Versiones registradas anteriormente:

- Next.js 16.3.5.
- Prisma 6.16.3.

Estas versiones deben verificarse en el repositorio.

La estructura debe respetar la arquitectura existente. No introducir cambios tecnológicos ni dependencias nuevas sin una justificación concreta.

# 4. Diseño y experiencia de usuario

Este es uno de los aspectos más importantes del proyecto.

El usuario ha solicitado expresamente que toda la aplicación utilice el lenguaje visual de shadcn/ui Blocks.

Esto incluye:

- App Shell.
- Sidebar.
- Topbar.
- Dashboard.
- Agenda.
- Clientes.
- Servicios.
- Barberos.
- Configuración.
- Módulos financieros.

### Criterios visuales

- Diseño moderno, premium y minimalista.
- Componentes compactos y bien proporcionados.
- Buena jerarquía visual.
- Espaciado consistente.
- Colores de estado sutiles.
- Tarjetas elegantes y no excesivamente grandes.
- Tipografía proporcionada.
- Alineaciones correctas.
- Diseño adaptable a escritorio y dispositivos móviles.

Evitar interfaces genéricas generadas automáticamente sin suficiente criterio visual.

Una pantalla no se considera terminada solamente porque compile. Debe revisarse visualmente.

# 5. Módulos principales

## 5.1 Dashboard

Panel principal de gestión de la barbería.

Debe permitir acceder rápidamente a la información operativa relevante.

Su evolución debe mantenerse alineada con el lenguaje visual general de Tevno.

## 5.2 Barberos

Gestión de los profesionales de la barbería.

Incluye su información, estado y relación con:

- Servicios.
- Horarios.
- Disponibilidad.
- Reservas.
- Comisiones.

## 5.3 Servicios

Administración de los servicios ofrecidos por la barbería.

Los servicios participan en la reserva, duración de las citas y cálculo de importes.

## 5.4 Clientes

Gestión de información de clientes y su historial de reservas.

## 5.5 Agenda

La agenda es uno de los módulos centrales del producto.

Su experiencia debe ser comparable en claridad a AgendaPro, pero con una interfaz más sencilla y elegante.

Características trabajadas anteriormente:

- Visualización de reservas por barbero.
- Organización temporal de las citas.
- Vistas de día, tres días y semana.
- Interacciones contextuales.
- Vista rápida de reservas mediante HoverCard.
- Drag and drop.
- Selección y modificación de reservas.
- Navegación temporal mediante panel lateral.

### Preferencias de interacción

- Preferir HoverCard o Quick View cuando sea conveniente.
- Evitar obligar al usuario a abrir otra pantalla para consultar información sencilla.
- La aparición de Quick View debe tener un pequeño retraso, aproximadamente 550 ms.
- Evitar que la vista rápida interfiera con drag and drop o selección.
- Mantener placeholders de movimiento discretos.
- No permitir modificaciones visuales que no se persistan correctamente.

### Actualización de la agenda

Se había definido este comportamiento:

- Actualización al entrar a la agenda.
- Actualización al recuperar el foco de la aplicación.
- Polling silencioso cada 30 segundos mientras la agenda esté visible.
- Sin WebSockets para este comportamiento.
- Preservar fecha, filtros, barbero seleccionado y posición de scroll.
- Evitar parpadeos o reinicios visuales durante la actualización.

Comprobar qué partes están implementadas actualmente.

# 6. Modelo de negocio y reglas funcionales

## 6.1 Disponibilidad

La disponibilidad combina:

1. Horario general de la barbería.
2. Horario particular de cada barbero.
3. Descansos recurrentes.
4. Bloqueos excepcionales.
5. Reservas existentes.

Decisiones anteriores:

- Cada barbero puede tener horarios diferentes.
- El almuerzo es opcional.
- No asumir que todos tienen un descanso a la misma hora.
- Los descansos recurrentes pueden clasificarse como almuerzo, colación o descanso.
- Los bloqueos excepcionales deben tener categorías controladas, no texto libre.
- Se debe respetar la zona horaria de la barbería.

## 6.2 Citas

Estados definidos anteriormente:

- `SCHEDULED`
- `CONFIRMED`
- `COMPLETED`
- `CANCELLED`
- `NO_SHOW`

No cambiar estos estados sin revisar todas sus dependencias.

## 6.3 Ventas y pagos

Se definió una relación:

`Sale → Payment`

Una venta puede tener varios pagos.

Reglas importantes:

- El estado financiero es independiente del estado de la cita.
- Una cita confirmada puede tener una venta asociada antes de completarse, según el flujo existente.
- No asumir que una cita completada está pagada.
- No asumir que una cita confirmada está pagada.

## 6.4 Comisiones

Las comisiones deben calcularse sobre el monto neto después de descuentos, respetando las reglas configuradas.

No duplicar la lógica de cálculo entre diferentes módulos.

# 7. Reservas públicas

Se trabajó anteriormente en una funcionalidad de reservas públicas.

Ruta conocida:

`/book/[slug]`

Objetivo: permitir que un cliente reserve una hora sin iniciar sesión en el panel administrativo.

Decisiones funcionales:

- No mostrar navegación administrativa en la página pública.
- Utilizar el canal de reserva correspondiente.
- Crear la cita con el estado definido para las reservas públicas.
- No crear automáticamente una venta.
- No crear automáticamente un pago.
- No generar comisiones automáticamente.

Parámetros considerados:

- Slots de 30 minutos.
- Horizonte máximo de 90 días.
- Opción de seleccionar cualquier barbero.
- Selección basada en disponibilidad real.
- Protección contra reservas duplicadas y concurrencia.

Se había considerado utilizar transacciones con aislamiento `SERIALIZABLE` y reintentos.

También se habían definido posibles políticas de pago:

- `NONE`
- `OPTIONAL`
- `FULL`
- `DEPOSIT`

Para la primera fase pública se había decidido habilitar únicamente `NONE`.

Verificar el estado real de esta funcionalidad antes de continuar.

# 8. Evolución futura

Estas funcionalidades se consideran parte de la evolución del producto, no necesariamente del MVP actual.

### Reducción de inasistencias

Una prioridad futura identificada fue reducir los `NO_SHOW` mediante:

- Recordatorios automáticos.
- Confirmación de asistencia.
- Cancelación por parte del cliente.
- Reglas de cancelación.

### Notificaciones internas

Se ha considerado desarrollar posteriormente una aplicación móvil interna para propietarios y barberos.

Posibles notificaciones:

- Nueva reserva.
- Cancelación.
- Reprogramación.
- Cambios importantes en la agenda.

No implementar estas funcionalidades anticipadamente.

# 9. Historial de desarrollo conocido

Se trabajó utilizando GitHub, ramas por funcionalidad y Pull Requests.

Referencias históricas:

| Rama | Contexto |
|---|---|
| `feature/barbers-services` | Barberos y servicios |
| `feature/barber-availability` | Disponibilidad |
| `feature/cash-sales` | Ventas y caja |
| `feature/agenda-advanced-ux` | Mejoras de experiencia de agenda |
| `feature/online-booking` | Reservas públicas |

También se mencionaron:

- PR #1: `barbers-services`.
- PR #4: `barber-availability`.

Estas referencias son históricas. No asumir que las ramas siguen existiendo o que los PR están fusionados.

# 10. Forma de trabajar

El usuario prefiere trabajar con OpenCode mediante tareas pequeñas y secuenciales.

Criterios:

- No entregar prompts gigantes para implementar múltiples módulos.
- Inspeccionar primero el código.
- Comprender la arquitectura antes de modificar.
- Mantener el alcance acotado.
- No hacer refactorizaciones innecesarias.
- No introducir dependencias por conveniencia.
- No implementar funcionalidades futuras sin autorización.
- Priorizar el valor funcional y visual del MVP.

El proceso recomendado:

1. Inspeccionar.
2. Diagnosticar.
3. Proponer una tarea pequeña.
4. Implementar.
5. Validar.
6. Revisar visualmente cuando corresponda.
7. Informar los resultados.

# 11. Situación técnica pendiente de verificar

Antes de retomar el desarrollo, es necesario conocer el estado real del repositorio.

Comprobar:

- Rama actual.
- Cambios sin commit.
- Últimos commits.
- Ramas locales y remotas.
- PR abiertos y fusionados.
- Versiones de dependencias.
- Estado de Prisma y migraciones.
- Estado de la agenda.
- Estado de disponibilidad.
- Estado de reservas públicas.
- Estado de ventas y pagos.
- Errores conocidos.

No asumir que el contexto histórico equivale al estado actual.

# 12. Primer paso para retomar el desarrollo

La primera tarea debería ser una auditoría de solo lectura.

OpenCode debe identificar qué está realmente implementado y qué quedó pendiente.

No modificar archivos todavía.

### Prompt inicial para OpenCode Go

```text
Lee AGENTS.md y TEVNO_CONTEXT.md.

Vamos a retomar el desarrollo de Tevno desde el estado real del repositorio.

Por ahora realiza solamente una auditoría. No modifiques archivos, no instales dependencias y no ejecutes migraciones.

Inspecciona:

1. Raíz del repositorio y estado de Git.
2. Rama actual y últimos commits.
3. Ramas locales y remotas relevantes.
4. package.json y lockfile.
5. Esquema Prisma y migraciones.
6. Estructura de rutas y componentes.
7. Estado del dashboard.
8. Estado de la agenda.
9. Estado de barberos, servicios y clientes.
10. Estado de disponibilidad.
11. Estado de reservas públicas.
12. Estado de ventas, pagos y comisiones.

Compara lo encontrado con el contexto documentado.

Clasifica los resultados en:

- Implementado y verificado.
- Parcialmente implementado.
- Pendiente.
- Información histórica que ya no coincide con el código.

No inventes funcionalidades ni asumas que los PR históricos están fusionados.

Al terminar, entrega:

1. Resumen del estado actual.
2. Arquitectura real detectada.
3. Funcionalidades terminadas.
4. Funcionalidades pendientes.
5. Problemas técnicos relevantes.
6. Una única recomendación para continuar el MVP.

Espera mi aprobación antes de modificar código.
```

---

# 13. Principio rector

Tevno debe evolucionar como un producto real para barberías.

La prioridad es una aplicación:

- Simple de utilizar.
- Visualmente cuidada.
- Rápida en las operaciones cotidianas.
- Consistente en todos sus módulos.
- Con reglas de negocio confiables.

**No construir más de lo necesario. Construir bien lo que realmente aporta valor.**