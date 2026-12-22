# Contexto de producto — Tevno

## Qué es

Tevno es una aplicación para operar una barbería: equipo y servicios, horarios y agenda, clientes, reservas públicas, cobros y comisiones. El producto tiene una aplicación web privada, una experiencia pública de reservas y una app móvil Expo conectada al mismo backend. «barberos» es el nombre técnico del repositorio; la marca en la interfaz es Tevno.

Este resumen describe el código y los documentos presentes en el repositorio. «Implementado» no significa desplegado, aceptado por usuarios ni habilitado en producción.

## Estado funcional comprobable

| Área | Estado en el repositorio |
| --- | --- |
| Web privada | **Implementada en código:** acceso por cuenta y membresía, onboarding de barbería, equipo, servicios, configuración/horarios, agenda, clientes, dashboard, Caja y comisiones. |
| Reserva pública | **Parcial:** publica servicios elegibles con política de pago `NONE`; vuelve a validar disponibilidad al confirmar. No cobra en línea. Las políticas `OPTIONAL`, `FULL` y `DEPOSIT` se guardan, pero esos servicios no aparecen en el flujo público. |
| Cobro y liquidación | **Implementados como registro operacional:** cobrar una cita crea venta, pago y comisión; liquidar registra una liquidación. No hay integración de pago ni transferencia bancaria. |
| Tevno Mobile | **Implementada en código:** Expo incluye acceso, agenda y acciones de citas, creación de citas/bloqueos, cobro y consulta de comisiones; las rutas filtran acceso por rol y profesional asignado. Pruebas nativas en dispositivos y el despliegue móvil no quedan acreditados por el código. |
| Recordatorios | **Parciales para operación real:** hay scheduling, processor, mock y adapter Twilio. Credenciales, remitente/templates aprobados, envío real y scheduler externo requieren activación. |
| Push móvil | **Parcial para operación real:** cliente y endpoints de registro/envío están en el código; EAS/APNs/FCM, build nativo y verificación en dispositivo requieren configuración externa. |
| Producción | **Pendiente/no verificable:** las checklists del repositorio presentan hosting, despliegue, backups/restore, scheduler y aceptación de riesgos como trabajo previo al piloto. No hay evidencia aquí de un despliegue activo ni de migraciones aplicadas a un entorno remoto. |

## Supuestos que sí se pueden sostener

- Una barbería es el tenant. La cuenta y la membresía determinan el tenant; las operaciones no deben confiar en IDs de tenant enviados por el cliente.
- Horarios y fechas operativas se interpretan con la zona horaria de la barbería. El esquema tiene moneda configurable, pero el checkout actual valida CLP y las reglas monetarias descritas en `docs/cash.md` son de pesos enteros.
- El repositorio documenta y prueba aislamiento entre barberías. Para iniciar cambios, seguir las instrucciones técnicas de [`../AGENTS.md`](../AGENTS.md); las reglas funcionales específicas están enlazadas desde los documentos de arquitectura y decisiones.

## Lo que el repositorio no define

No se pudo verificar una declaración formal de cliente objetivo, propuesta de valor más allá de la operación descrita, precios/suscripciones, estrategia comercial, metas de lanzamiento, SLA ni política de retención. No inferirlos ni presentarlos como decisiones tomadas.

