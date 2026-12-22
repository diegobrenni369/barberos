# Decisiones de producto verificables

Este documento registra comportamiento codificado o decisiones expresas en documentación existente; no constituye autorización para ampliar alcance. Los detalles de cada dominio permanecen en los documentos enlazados.

## Decisiones vigentes en el producto

- **Barbería como tenant.** Usuario y membresía definen el espacio de trabajo; el formulario o la app no eligen el tenant. Si una cuenta tiene varias membresías, web y móvil usan la primera por fecha de creación. No hay selector de barbería implementado.
- **Roles con capacidades distintas.** Existen `OWNER` y `BARBER`. Caja, comisiones/liquidaciones y administración web requieren OWNER. En móvil, BARBER se limita al profesional asignado y puede acceder a sus vistas de operación; liquidar comisiones sigue siendo exclusivo de OWNER. No asumir una matriz de permisos adicional.
- **Zona horaria del negocio.** La barbería es la fuente de verdad para fechas/horas, disponibilidad y reportes. La zona inicial es `America/Santiago`; la UI pública usa español de Chile. No usar la zona del navegador para resolver citas.
- **Estados de cita y confirmación del cliente son conceptos separados.** La reserva pública crea `SCHEDULED`; una confirmación desde enlace registra `customerConfirmedAt` y cambia a `CONFIRMED`. `COMPLETED`, `CANCELLED` y `NO_SHOW` tienen semántica operacional, no financiera.
- **Reserva pública sin pago en línea.** Solo se exponen servicios activos habilitados para reserva, con profesionales activos asociados y política `NONE`. El horizonte es de 90 días; el motor compartido valida horario, pausas, bloqueos y conflictos. Las otras políticas de pago se pueden configurar, pero no se publican ni cobran.
- **Cobro presencial ligado a cita.** No hay venta libre en Caja. El checkout registra atómicamente una venta con snapshots, un pago y una comisión, y completa la cita. Cobra el precio acordado en la cita, no el catálogo actual. El dinero se registra en CLP enteros; el flujo no mueve dinero externamente.
- **Liquidación significa registro, no transferencia.** La liquidación de comisiones marca las comisiones incluidas como pagadas y conserva snapshots históricos. No realiza transferencia bancaria ni crea un `Payment`.
- **Recordatorios.** Los offsets implementados son 24 h y 2 h antes; el único canal programado es WhatsApp. Confirmar una cita desde el enlace no modifica por sí solo el estado operacional. Mock no entrega mensajes reales; activar Twilio requiere preparación externa.
- **Enlaces de gestión.** Son credenciales bearer aleatorias, con hash almacenado, expiración y revocación por cambios relevantes. La pantalla de confirmación de una reserva recién creada no ofrece por sí misma un enlace recuperable: el flujo de gestión se entrega mediante recordatorios procesados.
- **Push móvil best-effort.** Los eventos operativos se envían a dispositivos registrados y se deduplican por dispositivo/evento; no son un inbox ni una garantía de entrega.

## Decisiones o alcance aún no definidos

- Política completa de acceso para BARBER fuera de las capacidades que ya aplica cada ruta.
- Si una cuenta debe poder cambiar de barbería cuando tiene varias membresías.
- Pasarela, depósito, retención de horario, reembolsos, pagos parciales en línea y su efecto en comisiones.
- Precios, planes, suscripciones, onboarding comercial y metas/fecha de lanzamiento.
- Políticas adicionales de cancelación o reprogramación pública y entrega alternativa del enlace de gestión.
- Soporte operativo de monedas distintas de CLP.

No tratar los puntos anteriores como funcionalidades comprometidas. Véase [`ROADMAP.md`](ROADMAP.md) para el trabajo futuro que sí está expresamente señalado en las checklists y notas existentes.

