# Component Map: H8 - Avisar que el código no coincide

> Actualizado el 26/11/2026 con las resoluciones de `_consistency-report.md` (PO e implementador). Este mapa es la definición única de `InlineNotice` y de `ExclamationIcon` (C1, C2).

## Resumen de la historia
Como jugador que escribió mal el código, quiero que la app me muestre que no coincide y me deje corregirlo o pedir uno nuevo, para no quedarme afuera por un error de tipeo.

Criterios clave (con las respuestas del PO del 26/11/2026, que ganan sobre la referencia):
- Misma pantalla de Código (H7) con estos cambios: bajada sin "Puede tardar un minuto."; las seis casillas conservan los dígitos y se marcan en rojo (borde y labio); aviso debajo con ícono de exclamación, título "Ese código no coincide" y texto "Revisalo o pedí uno nuevo. Te quedan N intentos." (singular "Te queda 1 intento."); botón principal "Pedir un código nuevo" (H10) y enlace "Cambiar mail" abajo (H11); sin "Cambiar mail" arriba.
- "Pedir un código nuevo" respeta la espera de 60 s: deshabilitado con "Podés pedir otro código en m:ss." bajo el aviso mientras corre; se habilita al terminar.
- Al editar cualquier dígito se quitan el rojo y el aviso y la pantalla vuelve al estado de Código (H7) con "Entrar"; al completar los 6 dígitos se envía solo.
- Al 5º intento incorrecto pasa a D2 (H9).
- El servidor decide si coincide, cuenta los intentos e informa cuántos quedan. Rojo sin culpa, con ícono y texto; N con cifras tabulares; sin vibración ni sacudida.
- Casos borde: queda 1 intento; el código nuevo anula el anterior y arranca con 5 (H10).
- Reglas del MVP de la feature: Casos borde C (hasta 5 intentos por código) y Pruebas y métricas (tasa de error en el primer intento y reintentos).

## Referencias revisadas
- `Referencias-y-definiciones/crear-cuenta-nueva/D. Código incorrecto@2x.png` — estructura: botón volver cuadrado arriba a la izquierda, título "Revisá tu mail.", bajada con mail en negrita, seis casillas con dígitos 482190 y borde y labio rojos, bloque `coral-soft` con ícono de exclamación circular y título en rojo, espacio libre, botón principal verde "Pedir un código nuevo" y enlace "Cambiar mail" centrado abajo. Se apartan de la imagen por decisión del PO: el "Cambiar mail" de arriba a la derecha (se quita) y el texto del aviso (cambia por el de intentos restantes).
- `Referencias-y-definiciones/crear-cuenta-nueva/C. Ingresar el código@2x.png` — estado base al que se vuelve al editar: casillas con borde y labio verdes, línea "Podés pedir otro código en 0:42.", "Entrar" y "Pedir otro código". Sirve para la línea de espera que H8 muestra bajo el aviso.
- `Trivia_DS_completo.md` — principios, voz (voseo), color (`coral`, `coral-soft`, `danger-text`, `edge`), tokens, botones (4 variantes, botón de ícono cuadrado "Volver"), "Carga y error", accesibilidad.
- `docs/crear-cuenta/mvp-crear-cuenta.md` — Casos borde C y D (líneas 69 a 76).
- `docs/crear-cuenta/03-component-maps/_consistency-report.md` — resoluciones C1 a C6, C13, C15, C16 y C17.
- Código: `mobile/src/components/ds/` tiene `button.tsx` (variantes `brand|neutral|ghost|coral`, props `disabled` y `busy`, modo solo ícono con `label` como nombre accesible), `arrow-left-icon.tsx`, `close-icon.tsx`, `check-icon.tsx`, `help-icon.tsx`, entre otros. No hay campo de texto, casillas de código, ícono de exclamación ni bloque de aviso. Verificado contra el DS y el código actual; no hay implementación de la feature todavía.

## Pantallas involucradas
- Código en estado "Código incorrecto" (D. Código incorrecto) — no existe plantilla del DS para formularios de acceso; se arma con los componentes de abajo. Es la misma pantalla que H7, con estado distinto (no es pantalla aparte ni `Overlay`). El aviso ocupa el lugar de aviso de estado bajo las casillas; el lugar de aviso de evento queda encima del botón principal (C4, C5).

## Componentes del DS a usar
- `Button` botón de ícono cuadrado (`neutral`, `tap-min`, `ArrowLeftIcon`, `accessibilityLabel` "Volver") — arriba a la izquierda; vuelve al formulario de origen (H11).
- `Button` `brand` "Pedir un código nuevo" — único botón fuerte de la pantalla. Habilitado cuando la espera de 60 s terminó; mientras corre, `disabled` (`surface-2`, sin labio, mismo rótulo, `text-muted`). Mientras se envía el pedido, `busy`.
- `Button` `ghost` sin subrayado "Cambiar mail" — enlace de pie, centrado (PO, C6). Alto mínimo `tap-min`.
- `Button` `neutral` "Reintentar" dentro del bloque "Carga y error" — solo si falla la conexión al enviar un código corregido o al pedir uno nuevo.
- Bloque "Carga y error" (patrón del DS, `surface-2`, texto en `text-muted`, `neutral` "Reintentar") — error de conexión, en el lugar de aviso de evento encima del botón principal. Sin rojo.
- `CodeInput` (definido en `component-map-H7.md`) e `InlineNotice` (definido acá): ver "Componentes a extender".

## Componentes a extender
- **`CodeInput` (nuevo, definido en H7, C13)** — estados que usa H8:
  - `error`: casillas con los dígitos conservados, borde `coral-deep` y labio `lip-coral`, fondo `surface`, dígitos en `text`. La referencia muestra rojo en borde y labio, sin cambiar el relleno ni el color del dígito.
  - Salida de `error`: al editar cualquier dígito vuelve a `active`/`filled` de H7 (borde y labio verdes en las completas, `edge` en la activa) sin transición animada.
  - Sin sacudida ni vibración al pasar a `error`.
- **`InlineNotice` (nuevo; definición única, C1)** — bloque de aviso dentro de una pantalla. No es `Overlay` ni "Carga y error".
  - Props: `tone: 'neutral' | 'danger'`, `title` opcional, `icon` opcional, texto del cuerpo.
  - Forma común: `radius-lg`, relleno `space-4`, separación ícono-texto `space-3`, cuerpo en `body` 600 `text`, sin labio ni sombra (no es presionable).
  - `danger`: fondo `coral-soft`, `ExclamationIcon` (24 px) y título (`display` 800 chico) en `danger-text` (4,76:1 sobre `coral-soft` en claro, 7,17:1 en oscuro), cuerpo en `text`. Lo usan no coincide (H8), D2 (H9), vencido (H12) y mail no enviado (H3, H5, H9, H10, H12). Siempre con título y texto (PO, C3).
  - `neutral`: fondo `surface-2`, sin título ni ícono (C2). Lo usan A2 (H4), B2 (H6) y sesión cerrada (H5, H13).
  - Accesibilidad: se anuncia como un solo mensaje (título + texto) en región viva `polite` (C17), sin mover el foco.
  - Hay que sumarlo al DS al implementarlo.
- **`ExclamationIcon` (nuevo; definición única, C2)** — `exclamation-icon.tsx`, exclamación circular de trazo con `currentColor`, al estilo de `check-icon.tsx`. Se pinta en `danger-text`. Se usa en `InlineNotice` `danger` y delante del texto de error de `TextField`.
- **`TextField`** — no se usa en H8 (no hay campo de mail en esta pantalla); "Cambiar mail" devuelve el foco a un `TextField` en el formulario de origen (H11).

## Gaps
- **Casillas de código (`CodeInput`)** — no existe en el DS. **Resuelto (C13)**: definido en H7; estado `error` con `coral-deep`/`lip-coral` tomado de la referencia D.
- **Aviso rojo en línea** — el DS no define un bloque de error con rojo fuera del patrón "Carga y error" (que prohíbe rojo) y del `Overlay` (que no es para errores). La referencia D sí lo muestra. **Resuelto (C1)**: `InlineNotice` `danger`. El rojo es decisión del PO, aceptada en el reporte; falta sumarlo al DS.
- **Línea de espera "Podés pedir otro código en m:ss."** — viene de H7/H10; en H8 va bajo el aviso, en `text-muted` con cifras tabulares. No es un componente del DS; es texto.
- **Ícono de exclamación** — **resuelto (C2)**: `ExclamationIcon`, ver arriba.
- **Foco en pantalla de error** — **resuelto (C16)**: el foco queda en `CodeInput` con el teclado abierto y el aviso se anuncia sin mover el foco.

## Tokens relevantes
- Colores: `bg` (fondo de pantalla), `surface` (casillas), `text` (título, dígitos, texto del aviso), `text-muted` (bajada y línea de espera), `coral-soft` (fondo del aviso), `danger-text` (título e ícono del aviso, 4,76:1 sobre `coral-soft` en light, 7,17:1 en dark), `coral-deep` (borde de las casillas en error) y `lip-coral` (labio; mismo valor), `edge`, `brand`/`on-brand` y `lip-brand` (botón principal), `surface-2` (botón deshabilitado y bloque "Carga y error"). Sin `coral` sólido: no hay botón `coral` en la pantalla.
- Tipografía: título "Revisá tu mail." en `display` 800; mail en negrita (`body` 800 dentro de la bajada); dígitos de las casillas en `display` 800, tabulares y grandes; título del aviso en `display` 800 chico (según la imagen); texto del aviso y bajada en `body` 600; botones en `display` 800; N con cifras tabulares.
- Espaciado y radios: margen lateral `space-5`; casillas con `radius-md` (esquina como en la imagen), aviso con `radius-lg`, botón con `radius-md`; separación entre casillas pequeña y pareja (de `space-1` a `space-2`); todo control táctil de al menos `tap-min` (52 px), incluidas las casillas y "Cambiar mail".
- Sombras y labios: casillas con labio de 4 px (`lip-coral` en error; verde en estado completo H7); botón `brand` con `lip-brand`; botón volver con `lip-neutral`; botón deshabilitado sin labio. Las casillas no se hunden al editarlas (no son botones); el botón sí se hunde 4 px al presionar.

## Patrones de interacción y movimiento
- **Entrada al estado de error**: el servidor responde "no coincide" con los intentos restantes; la pantalla pasa de golpe a error (casillas rojas + aviso + cambio de botón). Sin sacudida, sin vibración. Movimiento reducido: igual (no hay animación).
- **Salir del error**: al editar cualquier dígito (escribir o borrar) se quitan rojo y aviso y vuelve el estado H7 con "Entrar" deshabilitado hasta tener 6 dígitos. Al completar el sexto dígito se envía solo. Movimiento reducido: igual, instantáneo.
- **Botón "Pedir un código nuevo"**: presión con labio de 4 px, se hunde 4 px; deshabilitado mientras corre la espera. Al terminar los 60 s, la línea "Podés pedir otro código en m:ss." desaparece y el botón se habilita (la espera viene del reloj de H10). Cuenta regresiva en `m:ss` tabular, sin animación de relleno.
- **Un solo botón fuerte**: "Entrar" no está en este estado; el único `brand` es "Pedir un código nuevo". Al volver al estado H7, "Entrar" retoma el rol principal y "Pedir otro código" pasa a enlace (H7/H10).
- **Cargando (PO, C15)**: al enviar un código corregido, "Entrar" (ya de vuelta en pantalla) queda deshabilitado con el mismo rótulo y casillas en `loading` (H7). Al pedir uno nuevo, el botón queda `busy` con el mismo rótulo. En los dos casos se deshabilitan volver y "Cambiar mail" y se ignora el volver de Android.
- **Error de conexión (PO, C4)**: bloque "Carga y error" en el lugar de aviso de evento, encima del botón principal, con `neutral` "Reintentar"; no cuenta como intento. El aviso "Ese código no coincide" es aviso de estado: no se pisa y las casillas conservan el rojo hasta que el jugador edite. Nunca más de dos avisos.
- **Mail no enviado al pedir uno nuevo (PO, C5)**: el aviso "Ese código no coincide" y el rojo de las casillas se quedan; `InlineNotice` `danger` "No pudimos mandarte el código" / "Probá de nuevo en unos minutos." va en el lugar de aviso de evento, encima del botón (reemplaza al de conexión si lo hubiera). La espera no se reinicia (H10).
- **Pasaje a D2 (H9)**: al llegar al 5º intento incorrecto el servidor devuelve intentos agotados y la pantalla pasa a D2 en lugar de mostrar "Te quedan 0 intentos". Nunca se muestra "Te quedan 0 intentos".
- **Cambiar mail / volver**: ambos vuelven al formulario de origen conservando lo escrito (H11); "Cambiar mail" además pone el foco en el mail con el teclado abierto. El código pedido sigue valiendo si no se cambia nada.
- **Foco y lector de pantalla (C16, C17)**: foco en `CodeInput`; el aviso se anuncia como región viva `polite`.
- Sonido y vibración: ninguno.

## Datos y autoridad del servidor
- Llega del servidor: resultado del envío (`coincide` / `no coincide` / `intentos agotados` / `vencido`), intentos restantes N (de 4 a 1) tras un error, y los datos de la espera de reenvío que alimentan la línea de H10.
- Llega del almacenamiento local (puerto): mail normalizado, dígitos ingresados (se conservan al marcar el error), origen del flujo (Crear cuenta o Iniciar sesión), hora de envío del código y últimos intentos restantes informados por el servidor (se guardan con cada respuesta, PO punto 3, para retomar en H13).
- La app nunca calcula: si el código coincide, cuántos intentos quedan, ni cuándo se agotan; tampoco conoce el código correcto. En la fase solo frontend esto lo simula un adaptador detrás del puerto, con escenarios: código incorrecto con N de 4 a 1, 5º intento incorrecto (a D2), error de conexión, mail no enviado al pedir uno nuevo.
- Mails y tasas de error/reintentos del MVP ("Pruebas y métricas"): eventos a medir cuando exista backend; sin pantalla propia.

## Textos de pantalla
- "Revisá tu mail." (título)
- "Te mandamos un código de 6 dígitos a **[mail]**." (bajada, mail en negrita; sin "Puede tardar un minuto.")
- "Ese código no coincide" (título del aviso)
- "Revisalo o pedí uno nuevo. Te quedan N intentos." (con N de 2 a 4)
- "Revisalo o pedí uno nuevo. Te queda 1 intento." (singular)
- "Podés pedir otro código en m:ss." (bajo el aviso, solo mientras corre la espera)
- "Pedir un código nuevo" (botón `brand`)
- "Cambiar mail" (enlace abajo)
- "No pudimos mandarte el código" / "Probá de nuevo en unos minutos." (solo si falla el envío del código nuevo; PO, C3)
- "No pudimos conectarnos. Revisá tu conexión y probá de nuevo." y "Reintentar" (solo si falla la conexión)
- Accesibilidad: "Volver" (botón); "Código de 6 dígitos" (campo único); el aviso se anuncia como un solo mensaje: "Ese código no coincide. Revisalo o pedí uno nuevo. Te quedan N intentos."
- Correcciones aplicadas: se reemplaza "Podés volver a intentarlo cuantas veces quieras." por el texto de intentos (PO 26/11/2026); se quita "Cambiar mail" de arriba y "Puede tardar un minuto." de la bajada. El texto "Revisalo o pedí uno nuevo." ya está en voseo. En pantalla nunca "apuesta", "apostar" ni "monedas".

## Riesgos y dudas
1. **N tras el 1º error**: la historia dice "Te quedan N intentos" con el servidor informando N. Tras el 1º error se espera "Te quedan 4 intentos"; hay que confirmar que el servidor simulado devuelva N restantes y no intentos usados.
2. Resueltas por el reporte de consistencia (26/11/2026), ya volcadas arriba: error de conexión estando en error (PO, C4: el aviso de estado no se pisa, conexión encima del botón), rojo del aviso (decisión del PO, `InlineNotice` `danger`, C1), token del borde de las casillas (`coral-deep`, C13), foco y lector de pantalla (C16, C17), "Cambiar mail" como `ghost` sin subrayado (PO, C6), fallo de envío estando en "no coincide" (PO, C5).
3. **Espera de 60 s y reapertura**: si el jugador sale y vuelve, la espera se dibuja contra la hora del servidor y los intentos se retoman del último valor guardado (PO, punto 3); depende de H13.
