# Arquitectura actual

## Componentes y límites

- **Web y backend:** una aplicación Next.js App Router (Next 16, React y TypeScript). Las páginas y layouts están en `src/app`; componentes UI en `src/components`; reglas compartidas de dominio y servicios de servidor en `src/lib`.
- **Interfaces de escritura/lectura:** la web usa Server Components, Server Actions y Route Handlers. Los endpoints REST de `/api/mobile/*`, autenticación, webhooks y proceso de recordatorios viven dentro de la misma app; no hay un servicio backend separado.
- **Móvil:** `mobile/` es una app Expo Router/React Native independiente, con lockfile y typecheck propios. Consume la API Next del repositorio; no conecta directamente a PostgreSQL. Reutiliza lógica de dominio del servidor.
- **Persistencia:** PostgreSQL mediante Prisma. Fuente del modelo: `prisma/schema.prisma`; cambios versionados en `prisma/migrations/`; seed demo local en `prisma/seed.ts`.

## Tenancy, identidad y autorización

- `Barbershop` es el tenant. La web autentica con NextAuth (credenciales, sesión JWT); las funciones de `src/lib/auth.ts` obtienen la membership y ofrecen guards de autenticación/rol.
- La app móvil usa sesiones bearer opacas de siete días. El cliente guarda el token en SecureStore; el servidor persiste su hash SHA-256, expiración y revocación en `MobileSession`.
- La pertenencia se resuelve en servidor. Actualmente ambos clientes eligen la membership más antigua; móvil además deriva el perfil BARBER del vínculo `User`–`Barber` y falla cerrado si es ambiguo/inactivo.
- Las consultas y mutaciones deben limitarse al tenant autenticado. Algunas relaciones sensibles usan claves foráneas compuestas para impedir cruces de tenant en PostgreSQL, pero no asumir que toda relación del esquema lo garantiza por sí sola.

## Dominios

- **Agenda y disponibilidad:** `agenda.ts`, `barber-availability.ts`, `appointment-overlap.ts` y `barber-service.ts` concentran zona horaria, jornada, disponibilidad efectiva, descansos, bloqueos, elegibilidad y solapamientos. Agenda web, reserva pública y endpoints móviles reutilizan estos helpers.
- **Finanzas:** `checkout.ts`, `cash.ts`, `sale-balance.ts` y `commissions.ts` separan Appointment, Sale, Payment, Commission y liquidaciones. Valores monetarios se calculan con `Prisma.Decimal`; el UI formatea resultados.
- **Reserva pública:** `/book/[slug]` y `/api/book/[slug]/slots` consultan un catálogo público acotado. La confirmación relee disponibilidad y persiste cliente/cita dentro de una transacción serializable; no integra un gateway.
- **Notificaciones:** `src/lib/notifications/` implementa configuración, providers, processor, webhook y cron autenticado. `appointment-reminders.ts` maneja lifecycle y enlaces públicos. `mobile-push.ts` maneja tokens, envío y recibos Expo. Envíos y tareas programadas dependen de configuración/servicios externos.

## Modelo de datos y evolución

El esquema cubre usuarios/membresías, barberías, barberos y servicios elegibles, clientes, horarios, disponibilidad, citas, recordatorios/accesos públicos, ventas/pagos/comisiones, rate-limit compartido y sesiones/tokens móviles. Las migraciones muestran la evolución desde agenda y disponibilidad hasta reservas públicas, finanzas, recordatorios, branding y móvil. El modelo contiene políticas `FULL`/`DEPOSIT`, pero no existe en el flujo actual la infraestructura de pago que las procese.

Tratar las migraciones como fuente de verdad: crear cambios aditivos mediante migraciones revisadas. Para comandos, restricciones Next.js y pruebas locales, consultar [`../AGENTS.md`](../AGENTS.md). No inferir desde el repositorio si una migración llegó a una base desplegada.

## Verificación

- `npm test` ejecuta las suites de integración secuencialmente; necesitan PostgreSQL local y fixtures temporales.
- `npm run test:e2e` inicia su propio servidor Playwright en `3100` y usa `.next-e2e`.
- La app móvil tiene `npm run typecheck` separado. Los checks móviles de scripts varían: algunos invocan handlers directamente y otros requieren el servidor local.

Para contratos de dominio detallados: [`public-booking.md`](public-booking.md), [`cash.md`](cash.md), [`commissions-settlements.md`](commissions-settlements.md), [`appointment-reminders.md`](appointment-reminders.md), [`reminder-provider.md`](reminder-provider.md), [`mobile-push.md`](mobile-push.md) y [`mobile/README.md`](../mobile/README.md).

