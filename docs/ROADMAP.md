# Roadmap basado en el estado del repositorio

No hay fechas, estimaciones ni prioridades aprobadas en las fuentes inspeccionadas. El orden siguiente refleja dependencias de operación y pendientes expresos; no es un compromiso de release.

## 1. Preparar y aceptar un piloto de producción — pendiente

La app y los flujos principales existen en código, pero la checklist de producción no está completada. Antes de usar datos reales falta seleccionar/configurar hosting y PostgreSQL, dominio HTTPS y proxy confiable, secretos y rate limiting, ejecutar migraciones en el entorno destino, compilar/iniciar, y documentar backups, restore, monitoreo y rollback. También requiere ejecutar la checklist funcional con una barbería demo y resolver el riesgo residual de dependencias anotado en `docs/hardening-review.md`.

## 2. Activar recordatorios reales — código disponible; activación pendiente

Antes de habilitar Twilio: disponer de remitente y templates aprobados, configurar credenciales servidor y URL pública exacta, probar envío/callback firmado con un destinatario autorizado, configurar scheduler externo autenticado, alertas y reconciliación de resultados inciertos. El proveedor mock no entrega mensajes; no afirmar que WhatsApp está activo. Ver `docs/reminder-provider.md` y `docs/production-checklist.md`.

## 3. Completar la salida operativa de Tevno Mobile — código disponible; validación/despliegue pendientes

Verificar migraciones en el entorno destino, asociar el proyecto EAS y los identificadores de app, configurar APNs/FCM, generar un development build y probar en dispositivos físicos: auth, permisos, agenda, acciones, cobro, comisiones, push y revocación por sesión. La documentación disponible deja estas pruebas nativas pendientes; no hay evidencia de publicación en tiendas.

## 4. Pagos de reservas públicas — no implementado

`FULL` y `DEPOSIT` están modelados, pero no se publican ni se cobran. La documentación identifica como trabajo previo definir e implementar gateway, intento frente a pago efectivo, idempotencia/webhooks, retención y expiración de slots, y reglas para saldo, comisión, cancelación y reembolso. No habilitar estas opciones en el front hasta que exista ese flujo completo y sus pruebas.

## Decisiones que requieren producto antes de ampliar alcance

- Matriz de permisos de BARBER y selector de barbería para usuarios con varias memberships.
- Pricing/suscripciones, moneda distinta de CLP y otras políticas de reserva pública/gestión de citas.

Estas preguntas aparecen como no definidas en [`PRODUCT_DECISIONS.md`](PRODUCT_DECISIONS.md); requieren decisión explícita, no implementación supuesta.

