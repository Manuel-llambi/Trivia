# Component Map: H3 - Pedir el código desde Crear cuenta

> Actualizado el 26/11/2026 con las resoluciones de `_consistency-report.md` (PO e implementador).

## Resumen de la historia
Como jugador nuevo, quiero tocar "Enviar código" y que me llegue un código de 6 dígitos a mi mail, para confirmar que el mail es mío y terminar de crear la cuenta.

- Al tocar "Enviar código" con datos válidos (H2), la app envía apodo y mail normalizado al servidor.
- Servidor acepta: va a Código (H7) con el mail ingresado, sin festejo; con movimiento reducido, sin animación de transición.
- Mail ya con cuenta: aviso A2 en la misma pantalla (H4).
- Apodo ocupado (sin distinguir mayúsculas): el jugador sigue en Crear cuenta y ve bajo el campo, en rojo, "Ese apodo ya está en uso. Probá con otro."; al editar el apodo vuelve a normal.
- Mail no enviable (límite o falla del servicio): se queda en Crear cuenta con aviso rojo de título "No pudimos mandarte el código" y texto "Probá de nuevo en unos minutos." (C3) y "Enviar código" habilitado.
- Cargando: botón deshabilitado (`surface-2`, sin labio) con el mismo rótulo; campos, volver y enlaces deshabilitados; el volver de Android se ignora (C15). Error de conexión: bloque "Carga y error" encima del botón con `neutral` "Reintentar", datos conservados.
- Doble toque: un solo pedido. Mail con cuenta y apodo ocupado a la vez: manda A2.
- El servidor decide existencia del mail, unicidad del apodo, genera el código, vence a los 10 min, espera de reenvío 60 s. La cuenta se crea recién al validar el código (H7).
- Aceptación implícita de términos al enviar; sin casilla.
- Dependencia: H2. Prioridad alta.

## Referencias revisadas
- `Referencias-y-definiciones/crear-cuenta-nueva/A. Crear cuenta@2x.png` — vista: botón volver cuadrado, título "Creá tu cuenta.", dos campos con borde y labio `line` (reposo), ayudas, línea de términos con enlaces subrayados, `brand` "Enviar código" y enlace "Ya tengo cuenta". Se aplican los cambios del PO: sin "Ya tengo cuenta" arriba y sin "No se muestra a otros jugadores." en la ayuda del mail.
- `Referencias-y-definiciones/crear-cuenta-nueva/C. Ingresar el código@2x.png` — pantalla destino de la transición (casillas, `brand` "Entrar"); solo contexto, su mapeo es de H7.
- `docs/crear-cuenta/mvp-crear-cuenta.md` y respuestas del PO del 26/11/2026 (preguntas 6, 14, 24 y "Sigue abierto") — mandan sobre las reglas.
- `docs/crear-cuenta/03-component-maps/_consistency-report.md` — resoluciones C1 a C4, C6 a C9, C15, C16 y C17.
- `Trivia_DS_completo.md` — Principios, Voz, tokens, `Button` (deshabilitado, ícono cuadrado), patrón "Carga y error", `Overlay`.
- Código: `mobile/src/components/ds/button.tsx` verificado (props `label`, `variant`, `onPress`, `disabled`, `busy`, `icon`, `accessibilityLabel`; `busy` ya cubre "esperando al servidor"). No existe `TextField` ni `CodeInput` en `mobile/src/components/ds/`. Resto verificado contra el DS.

## Pantallas involucradas
- Crear cuenta (`A. Crear cuenta`) en sus estados de envío: cargando, error de campo (apodo ocupado), aviso rojo de mail no enviado, error de conexión y A2 (el contenido de A2 es de H4). Plantilla del DS: ninguna aplica (el DS no tiene plantilla de formulario); es una pantalla nueva sobre `bg` con margen `space-5`. Es el mismo layout que mapea H2; H3 solo agrega estados.
- Transición hacia Código (H7).

## Componentes del DS a usar
- `Button` `brand` "Enviar código" — único `brand` de la pantalla. Estados: reposo, `busy` mientras espera al servidor (`surface-2`, sin labio, mismo rótulo, sin spinner), habilitado tras error para reintentar.
- `Button` `neutral` "Reintentar" — dentro del bloque de error de conexión.
- `Button` `neutral` cuadrado con ícono (volver), `accessibilityLabel` "Volver" — ya existe (`arrow-left-icon`); lleva a Entrada. Deshabilitado mientras hay un pedido en curso (C15).
- `Button` `ghost` sin subrayado "Ya tengo cuenta" — enlace inferior (C6), lleva a Iniciar sesión (H5). Deshabilitado mientras `busy` (C15), sin caja `surface-2` (extensión de `Button` definida en H2).
- Bloque "Carga y error" (patrón del DS, sin componente propio): fondo `surface-2`, texto `text-muted` "No pudimos conectarnos. Revisá tu conexión y probá de nuevo." y `neutral` "Reintentar", en el lugar de aviso de evento justo encima de "Enviar código".
- Íconos: `ExclamationIcon` (nuevo, C2) para el error de campo y el aviso rojo; no se usa `close-icon` para errores.

## Componentes a extender
- `Button` — sin cambios de variante: `busy`/`disabled` ya implementan el patrón de carga. Usa la extensión de `ghost` deshabilitado sin caja (C6, definida en H2).
- `TextField` (nuevo, definido en `component-map-H2.md`, C8) — H3 consume sus estados `error` y deshabilitado (`editable` apagado mientras espera).
- `InlineNotice` (nuevo, definido en `component-map-H8.md`, C1) — tono `danger` para el aviso de mail no enviado.

## Gaps
- **`TextField`** — el DS no tiene campo de texto. **Resuelto (C8, C9)**: se usa la definición única de H2 (etiqueta `body` 800, valor `body` 600, error con borde `danger-text`, labio `lip-neutral`, texto de error en `danger-text` con `ExclamationIcon`). Se descarta lo que proponía este mapa (valor en `display` 800 17 px, etiqueta `label`, borde `coral`).
- **Ícono de error** — **Resuelto (C2)**: `ExclamationIcon` nuevo en `danger-text`, delante del texto "Ese apodo ya está en uso. Probá con otro.". Se descarta `close-icon` (en el DS significa cerrar).
- **Aviso rojo de mail no enviado** — sin referencia. **Resuelto (C1, C3, C4)**: `InlineNotice` `danger` (`coral-soft`, `radius-lg`, `space-4`, `ExclamationIcon` y título en `danger-text`, texto en `text`) con título "No pudimos mandarte el código" y texto "Probá de nuevo en unos minutos.". Va en el lugar de aviso de evento, justo encima de "Enviar código", el mismo del bloque de conexión: un solo aviso de evento por pantalla, el último reemplaza al anterior.
- **Aviso A2** — es de H4; en H3 solo se dispara. Va en el lugar de aviso de estado (bajo el campo Mail), no en el de evento.
- **Fila de términos con enlaces** — **Resuelto (C6, C7)**: `Text` anidado subrayado con `hitSlop` hasta `tap-min`; sin dirección, el toque no hace nada (PO).
- Resolución para el estado "enviado con éxito": ninguno; la transición a Código no tiene estado intermedio propio.

## Tokens relevantes
- Colores: `bg` (fondo), `surface` (campos), `surface-2` (botón cargando, campos deshabilitados, bloque de conexión), `text`, `text-muted`, `edge` (campo activo), `line`/`line-strong` (reposo), `danger-text` (borde, texto e ícono de error del campo; título e ícono del aviso), `coral-soft` (fondo del aviso de mail no enviado), `brand` con `on-brand` y `lip-brand` (Enviar código), `focus-ring`.
- Tipografía: `display` 800 (título "Creá tu cuenta.", rótulo del botón 17 px, título del aviso rojo), `body` 600 (bajada, ayudas, errores, valor de los campos, texto del aviso), etiquetas de campo en `body` 800 (C8). Cifras tabulares no aplican en esta pantalla.
- Espaciado y radios: margen lateral `space-5`, separación entre bloques `space-6`, `space-2` ayuda-campo; `tap-min` 52 px en campos y botones; `radius-md` en campos y botones; `radius-lg` en el aviso rojo (C1); el bloque de conexión mantiene el patrón del DS.
- Sombras y labios: `lip-brand` en el principal (se hunde 4 px al presionar); campos con labio `lip-neutral` estático decorativo (también en error), sin hundimiento; sin `shadow-float` (no hay `Overlay`).

## Patrones de interacción y movimiento
- Envío (C15): al tocar "Enviar código" el botón pasa a `busy` y, antes de que responda el servidor, se deshabilitan campos, botón volver, "Ya tengo cuenta" y los enlaces de Términos y Política; el volver del sistema en Android se ignora. Motivo (PO): un mail ya enviado no se puede cancelar. Un segundo toque no genera segundo pedido. Movimiento reducido: el hundimiento del labio ya es instantáneo en `Button`.
- Apodo ocupado: el error aparece bajo el campo reemplazando la ayuda; el campo vuelve a normal al editar. Los controles se rehabilitan al llegar la respuesta. Sin animación; no hay sacudidas ni destello. Foco en el campo Apodo (C16).
- Mail no enviado / conexión: el aviso aparece sin animación en el lugar de aviso de evento (reemplaza al que hubiera) y el botón vuelve a habilitarse; los datos se conservan; el foco no se mueve (C16).
- Éxito: navegación a Código sin festejo, sin vibración, sin sonido. Movimiento reducido: sin animación de transición (cambio instantáneo); con movimiento normal, la transición estándar de navegación del sistema, sin efectos extra.
- Doble toque: se ignora mientras `busy`.
- Teclado abierto: "Enviar código" sigue alcanzable (scroll con teclado).
- Anuncio a lectores de pantalla (C17): errores y avisos como región viva `polite` al aparecer; el estado `busy` ya está en `accessibilityState`.

## Datos y autoridad del servidor
- Llega del servidor (puerto con adaptador simulado en la fase solo frontend): resultado del pedido (`aceptado` / `mail con cuenta` / `apodo ocupado` / `mail no enviable` / error de conexión), instante de envío y vencimiento del código (10 min), espera de reenvío (60 s). La app guarda la hora de envío para retomar Código (H13).
- La app envía: apodo tal como lo escribió y mail normalizado (sin espacios, minúsculas).
- La app nunca calcula: si el mail existe, si el apodo está libre (ni siquiera comparando sin distinguir mayúsculas), el código, su vencimiento, el límite de envíos ni la creación de la cuenta (recién en H7). Tampoco los Pulsos iniciales (50, movimiento del libro en el servidor al validar H7).
- El mail del jugador nunca se muestra a otros jugadores.

## Textos de pantalla
- "Creá tu cuenta."
- "Elegí un apodo y poné tu mail. Te mandamos un código de 6 dígitos: no hace falta contraseña."
- "Apodo" / "Es lo que ven tus amigos en el ranking."
- "Mail" / "Solo lo usamos para mandarte el código." (se quitó "No se muestra a otros jugadores." por decisión del PO)
- "Al continuar aceptás los Términos y la Política de privacidad."
- "Enviar código" (también cargando, mismo rótulo)
- "Ya tengo cuenta"
- "Ese apodo ya está en uso. Probá con otro."
- Aviso rojo: título "No pudimos mandarte el código" y texto "Probá de nuevo en unos minutos." (PO, C3)
- "No pudimos conectarnos. Revisá tu conexión y probá de nuevo." con "Reintentar"
- Accesibilidad: "Volver"; etiquetas de campo "Apodo" y "Mail"; el aviso rojo se anuncia como un solo mensaje "No pudimos mandarte el código. Probá de nuevo en unos minutos."
- Texto de A2 ("Ya tenés una cuenta con este mail.") es de H4.

## Riesgos y dudas
- Resueltas por el reporte de consistencia (26/11/2026), ya volcadas arriba: forma y lugar del aviso de mail no enviado (C1, C3, C4), coincidencia con el bloque de conexión (C4: el último reemplaza al anterior), foco tras apodo ocupado (C16), botón volver mientras `busy` (C15: deshabilitado), ícono de error (C2), API y estilo de `TextField` (C8, C9), enlaces de Términos (C7, punto 8).
- `TextField` y `InlineNotice` son componentes nuevos sin referencia completa: hay que sumarlos al DS al implementarlos.
- Cuando el mail ya existe y el apodo también está ocupado, el servidor responde A2 y el apodo no se marca como ocupado (la historia lo exige); el servidor simulado debe respetar el orden.
- Destino de Términos y Política de privacidad pendiente (H2); no se inventa dirección.
