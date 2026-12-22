# Entornos y despliegue de Tevno

**Corte de la revisión: 2026-12-05.** Describe el código y la configuración versionada; no consulté consolas de hosting, EAS, Twilio ni bases de datos remotas. Distingue la arquitectura actual del objetivo acordado. No contiene valores secretos.

## 1. Propósito

Registrar cómo se ejecuta Tevno hoy y cómo separar desarrollo, piloto y producción. Los entornos objetivo no deben darse por existentes hasta provisionarlos y verificarlos.

## 2. Arquitectura actual de Tevno

- La web y el backend son **una sola aplicación Next.js App Router**. `src/app` contiene páginas, Server Actions y Route Handlers; las API de móvil, reserva pública, webhooks y cron están dentro del mismo runtime. No hay un servicio/API independiente.
- `src/lib` concentra lógica de servidor y dominio. `prisma/schema.prisma` y `prisma/migrations/` definen persistencia y evolución.
- `mobile/` es una aplicación Expo Router/React Native independiente, con package y lockfile propios. Consume la API Next y no se conecta a PostgreSQL.
- Cada barbería es un tenant; la autorización y los datos se resuelven desde la membresía.
- El código integra Vercel Blob, Twilio WhatsApp y Expo Push. Que exista un adapter o dependencia no demuestra que el servicio esté activado en un entorno desplegado.

## 3. Stack y componentes

- Web/API: Next.js `16.3.8`, React `19.2.8`, TypeScript, NextAuth `4.24.15`.
- Datos: Prisma `6.19.3` y PostgreSQL. `docker-compose.yml` ofrece PostgreSQL 17 para desarrollo local.
- Móvil: Expo SDK `57.0.26`, Expo Router, React Native `0.86.3`; toolchain y lockfile separados.
- No se encontró configuración CI en `.github/workflows/`, `vercel.json` ni una definición versionada de despliegue automático.
- El README raíz sigue siendo el del starter de Next; su mención de Vercel no acredita que ese sea el hosting del producto.

## 4. Configuración actual de web y API

- Desarrollo local: `npm run dev` ejecuta la web y API juntas; el servidor y Prisma usan `DATABASE_URL`.
- Producción exige `APP_URL` HTTPS. `NEXTAUTH_URL`, si se define, debe coincidir. `src/instrumentation.ts` valida la configuración al iniciar.
- `src/lib/runtime-config.ts` exige en producción `DATABASE_URL`, `AUTH_SECRET`, `CRON_SECRET`, HTTPS y `RATE_LIMIT_IP_HEADER`.
- `next.config.ts` usa `.next` normalmente y `.next-e2e` con `E2E_BUILD=1`. Playwright levanta un servidor local distinto en `127.0.0.1:3100`; esto es aislamiento de pruebas, no despliegue.
- La URL de API móvil sirve Route Handlers de la app Next. El objetivo solicita web y API en infraestructura independiente; cumplirlo requiere separar/desplegar el backend o acordar una topología distinta. No se resuelve solo con una variable de entorno.

## 5. Configuración actual de móvil y Expo/EAS

- `EXPO_PUBLIC_API_URL` se incorpora al bundle móvil. El cliente permite HTTP solo en desarrollo y requiere HTTPS fuera de `__DEV__`; no comprueba una lista de hosts permitidos por entorno.
- `mobile/.env.example` usa `http://10.0.2.2:3000` como ejemplo para emulador Android. En un teléfono físico se necesita la IP LAN del equipo; no es una URL de piloto o producción.
- `mobile/app.json` configura el package Android `com.proyecto309.mobile`, un `google-services.json` y un `extra.eas.projectId`. Hay un único archivo Google Services y un único project ID versionados, no variantes por ambiente.
- `mobile/eas.json` define `development` (development client, distribución interna), `preview` (distribución interna y `environment: "preview"`) y `production` (auto-incremento). No declara `EXPO_PUBLIC_API_URL` para cada perfil ni `environment` explícito para development/production; los valores EAS remotos no se pueden verificar desde el repo.
- `preview` no fija explícitamente `android.buildType: "apk"`; confirmar el artefacto de EAS antes de dar el requisito por cumplido. El package Android es único; si piloto y producción debieran instalarse simultáneamente, harían falta identificadores distintos.
- `mobile/README.md` describe etapas M0–M4 y deja pendientes validaciones nativas. Es una guía parcial, no prueba de publicación ni de configuración EAS activa.

## 6. Bases de datos y migraciones

- El esquema consume una única `DATABASE_URL`; las mismas migraciones se versionan para todos los entornos. No hay esquemas ni URLs distintos para desarrollo, piloto y producción.
- El PostgreSQL local de `docker-compose.yml` usa `barberos` como base/usuario/contraseña y un volumen persistente. El puerto `5432` se publica sin limitarlo a loopback: solo es configuración de desarrollo local; no exponerla en redes no confiables ni reutilizarla en servidores.
- Para despliegues, `docs/production-checklist.md` prescribe `npx prisma migrate deploy` y `prisma migrate status`; prohíbe `migrate dev`, `db push` y el seed demo en producción.
- Las migraciones están en el repositorio, pero su estado aplicado en cualquier base remota es desconocido.
- Cada entorno objetivo requiere su propia base y credenciales. Nunca copiar datos reales del piloto a desarrollo.

## 7. Servicios externos e integraciones

- **WhatsApp/Twilio:** hay adapters `mock` y `twilio`; el valor de desarrollo es `mock`, mientras producción requiere proveedor explícito. Para Twilio se validan Account SID, auth token, remitente `whatsapp:+E164`, dos ContentSid y callback HTTPS. El repo no demuestra cuenta/remitente/plantillas reales ni envíos activos.
- **Recordatorios:** existe `/api/internal/reminders/process` con Bearer `CRON_SECRET` y el comando manual `npm run reminders:process`; no hay scheduler configurado. El endpoint también revisa recibos Expo Push.
- **Vercel Blob:** la subida usa el SDK desde servidor y lee `BLOB_READ_WRITE_TOKEN` o `BLOB_STORE_ID`. Los stores/credenciales no se crean automáticamente y deben separarse por entorno.
- **Expo Push:** hay integración en código; `EXPO_ACCESS_TOKEN` es opcional y solo servidor. Credenciales APNs/FCM y builds dependen de la configuración EAS externa.
- Pagos en línea no están implementados; no interpretar `FULL`/`DEPOSIT` como cobros disponibles.

## 8. Arquitectura objetivo: `develop`, `pilot` y `main`

Esta tabla expresa el objetivo solicitado, no el estado desplegado.

| Entorno | Objetivo |
|---|---|
| **Desarrollo — `develop`** | Web/API local; PostgreSQL local exclusivo; Expo Development Build con URL local; WhatsApp `mock`; datos sintéticos; pruebas automatizadas. |
| **Piloto — `pilot`** | Web/API en infraestructura de piloto; PostgreSQL propio; Android EAS Preview/APK conectado solo al API piloto; datos reales autorizados; Twilio controlado y scheduler supervisado; backups propios. |
| **Producción — `main`** | Web con dominio oficial y API de producción; PostgreSQL, secretos, almacenamiento y Twilio propios; app Release conectada solo a producción; backups y despliegues controlados. |

`TEVNO_CONTEXT.MD` menciona `tevno.cl` como dominio considerado, pero su disponibilidad y configuración no están verificadas. La checklist de producción dice que hosting/dominio aún deben definirse.

## 9. Flujo Git y despliegues

- En el snapshot revisado, la rama actual es `main` (`03f4ef6`, igual a la referencia local `origin/main`) y existe la rama local `feature/foundation`; hay referencias remotas `origin/feature/*` y `origin/main`.
- No existen ramas locales o remotas `develop` o `pilot` en las referencias inspeccionadas. No se hizo `fetch` ni se consultaron reglas de protección o PRs en GitHub.
- El árbol de trabajo estaba sucio durante la revisión; preservar y revisar cambios pendientes antes de iniciar una promoción.
- No se encontraron workflows de CI/CD ni definición de despliegue automático. El flujo `develop → pilot → main` requiere crear/configurar ramas, revisiones y promoción de artefactos.
- No hay `vercel.json`. README, dependencia de Blob o metadata local de `.vercel` no prueban que Vercel sea el hosting elegido ni que haya despliegues activos.
- La API objetivo independiente no existe hoy como servicio. Decidir/desarrollar esa separación antes de diseñar el despliegue del piloto.

## 10. Variables y secretos por entorno

Las plantillas versionadas son `.env.example` y `mobile/.env.example`; los archivos `.env*` están ignorados por Git. No guardar secretos en Git ni incluir secretos de servidor en `EXPO_PUBLIC_*`.

| Alcance | Variables actuales relevantes | Separación requerida |
|---|---|---|
| Web/API | `DATABASE_URL`, `APP_URL`, `NEXTAUTH_URL`, `AUTH_SECRET`, `RATE_LIMIT_IP_HEADER` | Valores distintos por entorno; DB, secreto de sesión y cabecera de proxy configurados en el gestor de secretos/hosting correspondiente. |
| Imágenes | `BLOB_READ_WRITE_TOKEN`, `BLOB_STORE_ID` | Store/credencial independiente por entorno; permisos de servidor solamente. |
| WhatsApp | `NOTIFICATION_PROVIDER`, `REMINDER_PUBLIC_BASE_URL`, `CRON_SECRET`, `MAX_REMINDER_ATTEMPTS`, `PROCESSING_STALE_AFTER_MINUTES`, `REMINDER_RETRY_SECONDS`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM`, `TWILIO_TEMPLATE_FIRST_REMINDER`, `TWILIO_TEMPLATE_FINAL_REMINDER`, `TWILIO_STATUS_CALLBACK_URL` | `mock` en desarrollo; credenciales, número, plantillas, URL y secreto separados para piloto y producción. `CRON_SECRET` debe ser aleatorio, de al menos 32 caracteres y distinto por entorno. |
| Móvil | `EXPO_PUBLIC_API_URL` | URL local, piloto o producción inyectada en cada build EAS y verificada antes de distribuir. `EXPO_ACCESS_TOKEN`, si se usa, es secreto de servidor y nunca de la app. |

El `.env.example` raíz deja Twilio/CRON sin valores y establece `NOTIFICATION_PROVIDER=mock`. No se inspeccionaron valores de `.env`, `.env.local` ni `mobile/.env`; tampoco son visibles las variables remotas de hosting/EAS. No se puede afirmar qué configuración está cargada en producción.

## 11. Estrategia de pruebas

- `npm test` ejecuta suites de integración con PostgreSQL local y fixtures temporales.
- `npm run test:e2e` arranca Next en `127.0.0.1:3100`, usa `.next-e2e` y fuerza `NOTIFICATION_PROVIDER=mock`; no es el pipeline de despliegue.
- `cd mobile && npm run typecheck` valida tipos, pero no sustituye pruebas en Development Build/Preview en dispositivo físico.
- En el piloto, probar la matriz web/API/móvil de la checklist funcional con datos autorizados y backups. Usar cuentas sintéticas para desarrollo; no copiar la base piloto.
- No se encontró configuración CI que ejecute estos pasos automáticamente.

## 12. Seguridad y backups

- Separar bases, secretos, Blob stores y credenciales Twilio. `APP_URL` debe ser HTTPS en producción; `NEXTAUTH_URL`, si se usa, debe coincidir.
- El proxy de confianza debe sobrescribir `RATE_LIMIT_IP_HEADER`. Mantener el callback Twilio con URL HTTPS exacta y preservar query string y formulario para validar su firma.
- Mantener `AUTH_SECRET` y `CRON_SECRET` distintos y fuera del bundle móvil. El endpoint cron requiere `Authorization: Bearer <CRON_SECRET>`.
- La checklist de producción aún marca backups y restauración como pendientes. Sus 14 días de retención y objetivos RPO ≤24 h / RTO ≤4 h son metas propuestas, no una operación verificada.
- Documentar restore probado y rollback compatible antes de aceptar datos del piloto. `docs/hardening-review.md` mantiene una alerta residual de dependencia para resolver/aceptar antes del piloto.

## 13. Checklist de producción

- [ ] Elegir hosting, dominios y topología web/API; preparar infraestructura separada para piloto y producción.
- [ ] Crear `develop`, `pilot` y `main` con promoción, revisión, protección y validaciones CI definidas.
- [ ] Provisionar tres bases PostgreSQL independientes, credenciales mínimas y política TLS; verificar destino antes de migrar.
- [ ] Configurar variables/secretos por entorno; comprobar que `EXPO_PUBLIC_API_URL` del Preview no puede apuntar a producción accidentalmente.
- [ ] Aplicar migraciones con `migrate deploy`, revisar `migrate status` y probar backup/restore en cada entorno.
- [ ] Generar EAS Development, Preview/APK y Production con URL de API comprobada; validar instalación y compatibilidad en dispositivo.
- [ ] Probar login, permisos, agenda, reservas, operaciones móviles y pérdida de conexión en el piloto.
- [ ] Antes de Twilio real: validar remitente, consentimiento, ContentSid, envío a número autorizado, firma/callback, confirmación/cancelación y reconciliación de resultados inciertos.
- [ ] Instalar scheduler externo supervisado, dimensionar lote/timeout, alertas y protección de ingress.
- [ ] Completar backups, restore, monitoreo, redacción de logs y rollback; obtener aprobación del piloto antes de promover a `main`.

## 14. Pendientes para implementar la arquitectura objetivo

1. Crear ramas `develop` y `pilot`, definir revisiones/promoción y configurar CI/CD.
2. Decidir y construir la topología de API piloto/producción: hoy sus endpoints están dentro de Next.
3. Provisionar hosting, dominios, PostgreSQL, secretos, Blob y cuentas/credenciales externas separadas.
4. Asignar `EXPO_PUBLIC_API_URL` por EAS environment, validar explícitamente Development/Preview/Production y confirmar el artefacto APK Preview.
5. Separar conscientemente proyecto EAS, `google-services.json` y/o identificadores de app por entorno si se requieren recursos/builds aislados.
6. Completar y probar cron, Twilio, backups/restauración, monitoreo y el gate de promoción de producción.

## Diferencias documentales a tener presentes

- `TEVNO_CONTEXT.MD` se declara histórico; sus versiones Next `16.3.5` y Prisma `6.16.3` no coinciden con los manifiestos actuales (`16.3.8` y `6.19.3`).
- El README raíz es de `create-next-app`, apunta a `app/page.tsx` y sugiere Vercel; la app real vive en `src/app` y la checklist dice que hosting no está definido.
- `docs/mobile-push.md` registra que faltaba `projectId`, pero ahora `mobile/app.json` sí lo contiene. Eso no prueba que EAS, APNs/FCM o builds estén configurados.
- `docs/production-checklist.md` declara que no equivale a despliegue aprobado y deja hosting, cron, Twilio, backups y restore sin completar.
