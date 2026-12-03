# Keep Inventory — Especificación (borrador, 2026-11-15)

App para digitalizar la hojita del inventario del día de Fanáticos de la Pizza,
que se llena a la hora de cerrar. Repo: alexloza247/KeepInventory (creado y
compartido por Alejandro el 2026-11-15; solo commit inicial hasta ahora).
Fuente de la estructura: foto de la hojita "Actualizado Junio 2025 Op"
(`workspace/user/media_library/image/be/be62a529cbd5785650526485a3be764da0e94ef786e49528293240f6082cde5c.jpg`).

## Encabezado (por inventario / día)
- Sucursal, Turno, Fecha, Hora.

## Secciones y productos (52 en total)

### Cajas (UM = Pieza) — 2
- Caja familiar QP, Caja Chica.
- La hoja trae varias columnas en blanco sin título en esta sección
  (a clarificar qué se anota ahí).

### Tortillas (UM = Pieza) — 4
- Tortilla Familiar, Tortilla Chica, Tortilla Canelo, Tortilla Sartén.
- Columnas en la hoja: C, Q, PP, H, Sup, 3C, P/H, P/S, P/M, Pas, Jam, Mex,
  Cub, DEV, INV, KARDEX.
- A CLARIFICAR: qué significan esas columnas C, Q, PP, H, Sup, 3C, P/H, P/S,
  P/M, Pas, Jam, Mex, Cub (parecen tipos de pizza / desglose) y DEV.

### Ingredientes (UM) — 18
Columnas: Dev/Mer, INV., KARDEX, DIF/T (= INV − KARDEX, a confirmar).
- Adobada cocida (KG), Boneless Porción (Porción), Cajeta (KG),
  Cebolla morada (KG), Chorizo cocido (KG), Glaseado (KG),
  Goma para pasta (KG), Jalapeño en salmuera (KG), Jamón (KG),
  Mantequilla preparada (KG), Pasta p/ Pizza (KG), Pepperoni (KG),
  Piña (KG), Queso (KG), Queso Crema (KG), Salchicha italiana (KG),
  Salchicha polaca (KG), Tocino cocido (KG).

### Salsas (UM = Pieza) — 5
Columnas: INV, KARD (hay una columna en blanco entre UM e INV, a clarificar).
- Salsa Habanera sobre, Salsa tradicional sobre, Salsa catsup botella,
  Salsa Habanera botella, Salsa tradicional botella.

### Aderezos (UM = KG) — 5
Columnas: INV., KARDEX.
- Aderezo Ranch, Aderezo chipotle, Salsa mango habanero, Salsa Buffalo,
  Salsa BB,Q.

### Refrescos (UM = Pieza) — 10
Columnas: INV, KARD.
- Pepsi 400 ml, Pepsi 600 ml, 7 Up 600 ml, Manzana Sol 600 ml,
  Lipton Te 600 ml, Epura Jugo 330 ml, Epura Agua 1 litro,
  Pepsi 2 lts, 7 Up 2 lts, Manzana Sol 2 lts.

### Desechables (UM = PZA) — 8
Columnas: INV, KARDEX.
- Domo negro c/ tapa, Tenedor desechable, Contenedor 2 oz sufle,
  Tapa contenedor 2 oz, Vaso animado ICEE, Vaso regular ICEE,
  Popote, Tapa domo Pet.

## Firmas (al pie de la hoja)
- Firma del Gerente, Firma del Cajero, Firma del Gerente de zona / Auditor.
- A clarificar: ¿firmas digitales en la app, o solo nombres?

## Reglas confirmadas por Alejandro (chat 2026-11-15)
1. Alcance: la misma hojita en el celular para llenarla al cierre;
   calcular sola DIF (INV vs KARDEX), guardar historial por día,
   compartir/exportar. (Confirmado 15:38 local.)
2. Tortillas por caja: Familiar 3 por caja, Chica 2 por caja,
   Canelo 1, Sartén 1. En la app se capturan cajas y ella multiplica
   sola (Familiar ×3, Chica ×2). (Confirmado 15:40 local; CORREGIDO
   2026-11-15 ~18:22 local: la Chica sin quesear son 2, no 3 — Alejandro
   confirmó que se confundió y la gerenta multiplicaba por 2: 8×2+1=17.)
   REGLA CONFIRMADA v1.1 (2026-11-15 ~16:49 local): cada caja es de UNA
   sola especialidad (nunca mezclan). Por caja según tipo y especialidad:
   SIN QUESEAR (C): Familiar 3, Chica 2, Canelo 1, Sartén 1.
   CON ESPECIALIDAD (las otras 12): Familiar 2, Chica 2, Canelo 1,
   Sartén 1. Ejemplo: 81 cajas de Familiar sin quesear = 243 tortillas
   en la columna C. Las celdas de especialidades guardan las tortillas
   QUE QUEDAN por especialidad; INV de cada tortilla = suma de sus 13
   celdas. En la app: Configuración lleva DOS cantidades por paquete por
   tortilla (sin quesear / con especialidad); el conteo es una cuadrícula
   por especialidad (Cajas + Sueltas) en cada parte; la hoja final calcula
   las celdas (ya no son manuales). Borradores de v1 con conteo general de
   tortillas se ignoran para tortillas (fallback en partTotal) sin romper
   el resto.
3. Orden de conteo: primero lo del cuarto frío, después lo del refri.
   Cada producto tiene dos casillas (cuarto frío + refri) que se suman
   solas para el total INV. (Confirmado 15:42 local.)
4. Productos en bolsa: total = (bolsas × kg por bolsa) + (lectura de la
   báscula − peso del recipiente). Ejemplo: el queso viene en bolsa de
   X kg y aparte hay producto suelto en un recipiente que se pesa.
   (Explicado por Alejandro 15:43 local.)
5. Báscula con recipiente SOLO en cocina (2026-11-15 ~17:08 local): en el
   cuarto frío el producto está en bolsas cerradas, ahí no se pesa con
   recipiente. En la app el campo de báscula solo aparece en la parte de
   Cocina; en Cuarto frío solo envases/bolsas + kg sueltos.
6. Dos tipos de queso, mismo renglón (2026-11-15 ~17:09 local): les traen
   dos tipos de queso, cada uno con su bolsa de peso diferente (ej. 5 kg
   y 3 kg), pero en la hoja final ambos van en la misma casilla "Queso"
   (un solo INV). Generalizado: un no contable puede tener VARIOS tipos
   de bolsa en Configuración (cada uno con su peso y nombre opcional); en
   el conteo sale un campo de bolsas por tipo y el total por parte es la
   suma de todos.
7. Las cajas se calculan solas de las tortillas (2026-11-15 ~18:22 local,
   aprobado por Alejandro: "para que me salga igual que ella"): Caja
   familiar QP = cajas de Tortilla Familiar + Tortilla Sartén; Caja Chica
   = cajas de Tortilla Chica + Tortilla Canelo (la sartén se empaca en
   caja familiar y el canelo en caja chica). Una caja con sueltas cuenta
   como caja Y como sueltas. En la app las filas de cajas de la Hoja
   final son calculadas (INV automático, KARDEX editable, DIF
   automático); en el conteo no tienen campos manuales y en
   Configuración se avisa que se calculan solas. Conteo de prueba:
   familiar 62+3+15+5=85, chica 8+1+3=12.

## Preguntas abiertas (la asistente ya preguntó la primera, 15:43 local)
- ¿El cálculo bolsa + báscula aplica solo al queso o también a otros
  ingredientes? ¿El peso de la bolsa y del recipiente es siempre el mismo
  o cambia?
- ¿Qué significan las columnas de Tortillas (C, Q, PP, H, Sup, 3C, P/H,
  P/S, P/M, Pas, Jam, Mex, Cub) y DEV? ¿Y las columnas en blanco de Cajas
  y de Salsas?
- ¿KARDEX se captura a mano cada día o viene del día anterior / de otro
  registro? ¿DIF/T es INV − KARDEX?
- ¿Qué se hace con las firmas en la app? ¿Exportar/compartir en qué
  formato (PDF, imagen, WhatsApp)?
- Alejandro dijo "hay más cuestiones" — NO construir hasta que termine
  de listarlas y confirme este resumen.

## Estado
CONSTRUIDO 2026-11-15 ~16:30 local: v1 en `index.html` + `README.md` (web app, localStorage, sin APK). Validación local jsdom 42/42, 0 errores JS. Push a main aprobado por Alejandro (commit ca1b5ea4). Columnas de especialidades etiquetadas con su nombre (commit 0b193de4, 22/22 + 42/42). v1.1: regla de tortillas por especialidad (commit por confirmar, harness 52/52). Queda pendiente la pregunta de qué se anota en DEV y Dev/Mer.
