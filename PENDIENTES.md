# Pendientes — Keep Inventory

## Sincronización en tiempo real entre sucursales (EN MARCHA desde 2026-11-30 22:49)

**Objetivo:** que los inventarios de los compañeros de la misma sucursal se vean en tiempo real, sin pasar archivos.

**Estado:** Alejandro dijo "vamos a hacer lo del super base" (Supabase) — empezamos. Decisión tomada 2026-11-30 22:52: cuentas individuales por empleado (cada quien con su usuario; se ve quién hizo cada inventario). Proyecto creado 2026-11-30 22:54: "Keep Inventory" (ref edbkdmyiydnscvkenplp, URL https://edbkdmyiydnscvkenplp.supabase.co; publishable key recibida, NO guardar en memoria — va en la config de la app). Tablas creadas (profiles + inventories con RLS por sucursal + realtime) en supabase-setup.sql. **Capa de sincronización construida y subida 2026-11-30 (commit 6b7c1916, sync 56):** index.html carga supabase-js por CDN; app.js trae login/registro por empleado en Configuración → Sincronización, subida al guardar en Historial, bajada y fusión al abrir, tiempo real por sucursal, autor ("por X") en las tarjetas del Historial, borrado sincronizado, local-first (sin sesión o sin internet la app funciona igual). 13/13 pruebas jsdom OK. **Verificado en vivo 2026-11-30 23:17:** Alejandro corrió el SQL actualizado y apagó "Confirm email" (está en Authentication → Sign In / Providers → User Signups, no dentro del panel de Email). Luna probó el flujo completo contra la API real: registro instantáneo con sesión, insert de perfil 201, insert de inventario 201, lectura 200 con la fila, actualización 204, aislamiento entre sucursales (otra sucursal ve []) y borrado 204; datos de prueba limpiados. **Pendiente de Alejandro:** (1) volver a correr supabase-setup.sql actualizado (agrega la tabla branch_configs para la configuración compartida por sucursal + grants; es idempotente); (2) nuevo APK + prueba en teléfono (crear cuenta, guardar inventario, verlo en otro dispositivo; verificar pestañas de Configuración, formulario de cuenta y que un cambio de configuración se refleje en otro teléfono de la misma sucursal). Nota: quedaron 2 usuarios de prueba en Authentication → Users (prueba.sync.20261130@gmail.com sin confirmar y prueba.sync2.20261130@gmail.com); Alejandro puede borrarlos ahí cuando quiera.

**Plan acordado:**
- Usar Supabase (plan gratuito, $0) como base de datos en la nube.
- Diseño local-first: la app sigue guardando en el teléfono (funciona sin internet en la sucursal) y sincroniza cuando hay conexión.
- Cada sucursal = su espacio propio; el historial muestra los inventarios de todos con autor y fecha.
- Enganchar la sincronización en las funciones `load()` (app.js línea 725) y `save()` (línea 816) que ya existen.

**Pendiente de decidir:**
- [ ] Cuentas individuales por empleado vs una cuenta compartida por sucursal.
- [ ] Si la configuración compartida también se sincroniza o solo los inventarios.

**Pasos para arrancar (cuando Alejandro diga):**
1. Alejandro crea la cuenta gratuita de Supabase (Luna lo guía paso a paso).
2. Crear el proyecto y la tabla de inventarios con políticas de acceso por sucursal.
3. Luna construye la capa de sincronización en app.js (subir al guardar, bajar en tiempo real, resolver conflictos).
4. Probar con dos dispositivos en la misma sucursal.
5. Compilar APK nuevo y probar en teléfono.

**Nota:** el exportar/importar de inventarios se quitó (2026-12-01); la sincronización en tiempo real por sucursal cubre ese caso.

## Otros pendientes

- [ ] Prueba en teléfono de la versión web + APK nuevo tras la separación CSS/JS (commit 36c8fe57).
- [ ] Prueba en teléfono: editar desde historial, DIF en PDF, impresión en 1 página Carta con espacio de firmas.
- [ ] Prueba en teléfono (2026-12-03): botones flotantes ocultos en el encabezado, etiquetas de tortillas sin cortar, Descartar borrador en el encabezado, animación y mensajes entre pasos, Resumen en pantalla, paso 5 Confirmación con advertencia, tarjeta de historial en 3 líneas, buscador en Explosión, sin pestaña Compartir ni texto de Configuración.
