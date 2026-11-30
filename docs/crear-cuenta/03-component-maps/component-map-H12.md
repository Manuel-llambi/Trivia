# Component Map: H12 - Avisar que el código venció

> Actualizado el 26/11/2026 con las resoluciones de `_consistency-report.md` (PO e implementador).

## Resumen de la historia
- **Descripción**: Como jugador que tardó en escribir el código, quiero que la app me avise que venció y me deje pedir uno nuevo, para no seguir probando un código que ya no sirve.
- **Referencias visuales**: sin referencia propia; es un estado de la pantalla Código con el mismo formato que D2 (PO 26/11/2026).
- **Reglas**: caducidad del código de 10 minutos (valor de configuración). Al enviar un código vencido, aviso en Código y botón "Pedir un código nuevo"; no se manda un código nuevo solo.
- **Criterios de aceptación**:
  - Cuando el servidor responde que el código venció, la app no lo trata como "no coincide" ni como "intentos agotados".
  - Aviso rojo, igual a D2, con título "Ese código venció" y texto "Pedí uno nuevo para seguir." (PO, C3).
  - Casillas bloqueadas.
  - Botón principal "Pedir un código nuevo", habilitado (la espera de 60 s ya pasó). Al tocarlo se pide un código nuevo como en H10.
  - El código nuevo no se pide solo.
- **Autoridad del servidor**: el servidor fija la caducidad y decide si un código venció; la app no la calcula.
- **Experiencia**: rojo con ícono y texto, sin culpa; el texto explica qué hacer.
- **Casos borde**: vence en segundo plano, se detecta recién al enviar; si el jugador cierra y reabre la app con el código ya vencido, arranca en Entrada (H13), no en este aviso.
- **Dependencias**: H7 y H10. **Prioridad**: media.

## Referencias revisadas
- `Referencias-y-definiciones/crear-cuenta-nueva/D. Código incorrecto@2x.png` — formato exacto que H12 hereda: encabezado con volver (cuadrado `neutral`) y "Cambiar mail" arriba (el PO lo quitó el 26/11/2026), título "Revisá tu mail.", bajada con el mail en negrita (sin "Puede tardar un minuto."), seis casillas con borde y labio rojos, bloque `coral-soft` con ícono de exclamación en círculo, título en rojo y texto en `text`, botón `brand` "Pedir un código nuevo" y enlace "Cambiar mail" abajo.
- `Referencias-y-definiciones/crear-cuenta-nueva/C. Ingresar el código@2x.png` — estado base de Código (casillas, línea de espera, "Entrar", "Pedir otro código"); H12 sale de este estado.
- `docs/crear-cuenta/03-component-maps/_consistency-report.md` — resoluciones C1 a C6, C13, C15 a C19.
- No hay animaciones ni `cierre_light.png` involucrados.
- Verificado contra el DS y contra `mobile/src/components/ds/` (existen `button.tsx`, `close-icon.tsx`, `check-icon.tsx`, `arrow-left-icon.tsx`, `overlay.tsx`, etc.). No hay campo de texto, casillas de código, ícono de exclamación ni bloque de aviso: son gaps.

## Pantallas involucradas
- Código (`C. Ingresar el código`) en su estado "código vencido" — sin plantilla del DS para formularios; se arma con componentes del DS más los nuevos `CodeInput`, `InlineNotice` y `ExclamationIcon`. Es un estado de la misma pantalla, no una pantalla aparte ni `Overlay`. El aviso de vencido ocupa el lugar de aviso de estado; el lugar de aviso de evento queda encima del botón principal (C4, C5).

## Componentes del DS a usar
- `Button` `brand` — "Pedir un código nuevo", el único `brand` de la pantalla. Habilitado en este estado. Con el pedido en curso: deshabilitado (`surface-2`, sin labio), mismo rótulo, `busy`.
- `Button` botón de ícono cuadrado (`neutral`, `icon`, `accessibilityLabel` "Volver") — encabezado; con `arrow-left-icon`.
- `Button` `ghost` sin subrayado — enlace "Cambiar mail" abajo (H11; PO, C6; C19), sin variante nueva.
- `Button` `neutral` "Reintentar" dentro del bloque "Carga y error" si falla la conexión al pedir el código nuevo.
- Patrón "Carga y error" del DS (bloque `surface-2` con texto en `text-muted`) — error de conexión al pedir el código nuevo, en el lugar de aviso de evento.

## Componentes a extender
- `CodeInput` (nuevo, definido en `component-map-H7.md`, C13) — vencido usa el estado `locked` (no editable, borde `coral-deep` y labio `lip-coral`, conserva los dígitos que había). Compartido con D2 (H9); el mismo rojo que `error` de H8. No hay variante visual propia del vencido (el estado `expired` que proponía este mapa se unifica en `locked`).
- `InlineNotice` (nuevo, definido en `component-map-H8.md`, C1) — tono `danger` con título y texto.

## Gaps
- **`CodeInput`** — **resuelto (C13)**: se descarta la propuesta de este mapa con borde `coral`; el rojo va en `coral-deep` + `lip-coral` por contraste (C9). Reposo `line-strong` + `lip-neutral`, activa `edge`, completa `brand-deep` + `lip-brand` (PO, C14). Se anuncia como un único campo "Código de 6 dígitos".
- **Bloque de aviso rojo (ícono + título + texto)** — **resuelto (C1, C3)**: `InlineNotice` `danger` (`coral-soft`, `radius-lg`, `ExclamationIcon` y título en `danger-text`, texto en `text`), con título "Ese código venció" y texto "Pedí uno nuevo para seguir." (ya no va sin título).
- **Ícono de exclamación en círculo** — **resuelto (C2)**: `ExclamationIcon`, definido en H8.
- **Error del servicio de mails al pedir el código nuevo** — **resuelto (PO, C3, C5)**: el aviso de vencido y las casillas bloqueadas se quedan; `InlineNotice` `danger` "No pudimos mandarte el código" / "Probá de nuevo en unos minutos." va en el lugar de aviso de evento, encima del botón. El código anterior sigue vencido y la espera de 60 s no se reinicia, así que el botón queda habilitado para reintentar.

## Tokens relevantes
- Colores: `bg` fondo; `text` y `text-muted` (bajada, línea de espera); `coral-deep` (borde de casillas) con `lip-coral`; `coral-soft` fondo del aviso con `text` encima; `danger-text` ícono y título (contraste definido sobre `coral-soft`); `brand` con `on-brand` y `lip-brand` en el botón principal; `surface-2` para el botón deshabilitado y el bloque de error de conexión; `surface` en casillas; `edge`, `line-strong` y `focus-ring` (foco de 3 px) en casillas y enlaces.
- Tipografía: título "Revisá tu mail." en `display`; bajada en `body` con el mail en negrita; cifras de las casillas en `display` 800 con cifras tabulares; título del aviso en `display` 800 chico; texto del aviso en `body`; botones en `display` 800.
- Espaciado y radios: margen lateral `space-5`; casillas y botón en `radius-md`; aviso en `radius-lg` (C1); todo control táctil de al menos `tap-min` (52 px).
- Sombras y labios: `lip-brand` (botón), `lip-neutral` (volver), `lip-coral` (casillas en rojo). El botón deshabilitado pierde el labio.

## Patrones de interacción y movimiento
- Entrada al estado vencido: el servidor responde "venció" al enviar el código (envío automático al sexto dígito o "Entrar"). El estado se pinta de inmediato; sin vibración ni sacudida de casillas. Movimiento reducido: igual, no hay animación propia.
- Cambio de estado del botón: "Entrar" (con 6 dígitos) pasa a "Pedir un código nuevo" `brand`. Sin transición animada.
- Presión: el `Button` se hunde 4 px sobre su labio, como el resto del DS; con movimiento reducido, sin hundimiento animado.
- Al tocar "Pedir un código nuevo" (PO, C15): pide el código nuevo como H10: botón `busy` con el mismo rótulo mientras espera, con volver y "Cambiar mail" deshabilitados y el volver de Android ignorado; al salir bien, la pantalla vuelve al estado base de Código con casillas vacías y desbloqueadas, 5 intentos, la línea "Te mandamos otro código." unos 3 s y luego "Podés pedir otro código en m:ss." con 60 s. Foco en la primera casilla con el teclado abierto (C16).
- Error de conexión al pedir (PO, C4): bloque "Carga y error" en el lugar de aviso de evento, encima del botón; el aviso de vencido no se pisa. Nunca más de dos avisos.
- Casillas bloqueadas (C16): no aceptan foco ni escritura ni pegado, y el autocompletado del teclado no las llena; el teclado se cierra.
- "Cambiar mail" y volver (H11): llevan al formulario de origen; el código vencido no se vuelve a mostrar al regresar a Código sin pedir otro (el servidor responde "venció" de nuevo si se intenta enviar; tema a confirmar).
- Anuncio al lector de pantalla (C17): el aviso se anuncia al aparecer como región viva `polite`, como un solo mensaje "Ese código venció. Pedí uno nuevo para seguir."
- Sin festejo, confeti, sonido ni vibración.

## Datos y autoridad del servidor
- Llega del servidor: que el código venció (distinto de "no coincide" y de "intentos agotados"); la hora desde la que se puede pedir otro código (la espera de 60 s ya pasó); el resultado del pedido del código nuevo, con intentos y vencimiento reiniciados; el error de mail no enviado.
- La app nunca calcula: si un código venció (ni siquiera con la hora local de los 10 minutos, salvo la decisión de H13 de abrir en Código o Entrada con la hora de envío guardada), ni los intentos, ni la validez del código. Tampoco conoce el código correcto. No pide el código nuevo sola.

## Textos de pantalla
- "Revisá tu mail." (título, referencia C/D)
- "Te mandamos un código de 6 dígitos a **[mail]**." (bajada, sin "Puede tardar un minuto.", como en la referencia D, C18; mail en negrita)
- Aviso rojo: título "Ese código venció" y texto "Pedí uno nuevo para seguir." (PO, C3)
- "Pedir un código nuevo" (botón principal)
- "Cambiar mail" (enlace abajo)
- "Volver" (`accessibilityLabel` del botón de ícono)
- "Código de 6 dígitos" (nombre accesible del campo)
- "Te mandamos otro código." (confirmación de 3 s tras pedir uno nuevo, H10)
- "Podés pedir otro código en m:ss." (espera tras pedir uno nuevo, H10)
- Mail no enviado: título "No pudimos mandarte el código" y texto "Probá de nuevo en unos minutos." (PO, C3)
- "No pudimos conectarnos. Revisá tu conexión y probá de nuevo." y "Reintentar" (error de conexión, patrón "Carga y error")
- No hubo errores de tipeo que corregir en estos textos.

## Riesgos y dudas
- Resueltas por el reporte de consistencia (26/11/2026), ya volcadas arriba: título del aviso de vencido (PO, C3), aviso rojo como pieza única `InlineNotice` (C1), rojo en el vencimiento (decisión del PO, aceptada; falta sumarlo a "Voz y contenido" del DS), bloque de conexión frente al aviso de vencido (PO, C4: no lo reemplaza, va encima del botón), estado `expired` unificado en `locked` (C13), bajada (C18), posición de "Cambiar mail" (C19).
- Qué pasa si el jugador vuelve de "Cambiar mail" sin cambiar nada y el código ya venció: se asume que la pantalla Código conserva el estado vencido porque el servidor lo vuelve a responder al enviar; no está especificado.
- La línea "Podés pedir otro código en m:ss." no se muestra en el estado vencido (la espera ya pasó); no hay línea de espera hasta que se pida el código nuevo.
