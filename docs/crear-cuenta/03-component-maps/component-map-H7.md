# Component Map: H7 - Ingresar el código de 6 dígitos y entrar

> Actualizado el 26/11/2026 con las resoluciones de `_consistency-report.md` (PO e implementador). Este mapa es la definición única de `CodeInput` (C13).

## Resumen de la historia
Como jugador que pidió un código, quiero escribir los 6 dígitos que me llegaron y entrar, para quedar con la sesión iniciada.

Resumen de criterios (de `historias.md`, con las respuestas del PO del 26/11/2026 ganando sobre la referencia):
- Encabezado con botón volver y enlace "Cambiar mail" arriba a la derecha (acá se mantiene porque no está repetido).
- Título "Revisá tu mail." y bajada "Te mandamos un código de 6 dígitos a **[mail]**. Puede tardar un minuto." (mail en negrita).
- Seis casillas que solo aceptan dígitos; avance automático al escribir, retroceso al borrar, pegar llena las 6, autocompletado del teclado.
- Debajo: "Podés pedir otro código en m:ss." (espera, H10). Botón principal "Entrar" y enlace "Pedir otro código".
- Al completar el sexto dígito se envía solo; "Entrar" es respaldo (deshabilitado con menos de 6).
- Código válido: en Crear cuenta se crea la cuenta (el servidor acredita los Pulsos iniciales) y en Iniciar sesión se abre la sesión; en ambos casos el destino es el Inicio (`mobile/src/app/index.tsx`, `EmptyHome` si no hay partidas).
- Código que no coincide: H8. Intentos agotados: H9 (D2). Código vencido: H12.
- Cargando: "Entrar" deshabilitado y casillas bloqueadas; también se deshabilitan volver, "Cambiar mail" y "Pedir otro código", y se ignora el volver de Android (PO, C15). Error de conexión: bloque "Carga y error" sobre "Entrar", sin descontar intento ni rojo. Sin festejo, sonido ni vibración. Lector de pantalla: un único campo "Código de 6 dígitos".
- Casos borde: salir a buscar el mail y volver conserva mail y lo escrito; cerrar la app antes de validar retoma en Código si el código vale (H13), con los intentos restantes guardados; un código de un pedido anterior lo rechaza el servidor.

## Referencias revisadas
- `Referencias-y-definiciones/crear-cuenta-nueva/C. Ingresar el código@2x.png` — base visual de H7: botón volver cuadrado `neutral` arriba a la izquierda, "Cambiar mail" subrayado arriba a la derecha, título grande, bajada con mail en negrita, 6 casillas blancas con borde y labio verdes (todas completas), línea de espera en `text-muted`, botón `brand` "Entrar" abajo y enlace de texto "Pedir otro código" centrado debajo.
- `Referencias-y-definiciones/crear-cuenta-nueva/D. Código incorrecto@2x.png` — solo para entender la transición H7 a H8: mismas casillas con borde y labio rojos, bloque `coral-soft` con ícono de exclamación, principal "Pedir un código nuevo" y "Cambiar mail" abajo. No se aplica a H7, pero fija el contrato de la casilla (estado de error) que `CodeInput` debe soportar.
- `Trivia_DS_completo.md` — "Voz y contenido", "Color", "Forma, sombra y espacio", `Button` (incluido volver cuadrado y estado deshabilitado), "Carga y error", `Overlay`, tokens y tabla de contraste (`edge`, `danger-text`).
- `docs/crear-cuenta/03-component-maps/_consistency-report.md` — resoluciones C4, C6, C9, C13, C14, C15, C16 y C17.
- Código: `mobile/src/components/ds/button.tsx` (variantes `brand | neutral | ghost | coral`; props `disabled`, `busy`, `icon`, `accessibilityLabel`). Existen además `overlay.tsx` y `segmented-control.tsx`, pero no hay campo de texto ni de código. Los componentes se verificaron contra el DS y `button.tsx`; la feature todavía no tiene implementación.

## Pantallas involucradas
- **Código** (`C. Ingresar el código`) — la plantilla del DS no tiene una para flujos de cuenta (las plantillas son Inicio, Detalle de partida, Sorteo de tema, Pregunta, Fin de partida, Tu aura, Perfil). Se arma con la misma estructura de las pantallas de formulario de esta feature: fondo `bg` (no `forest`), encabezado propio con volver, título, contenido y acción abajo. Sin referencia en el DS: marcar como plantilla de flujo de cuenta.
- Lugares de aviso de Código (C4, C5): bajo las casillas, el **lugar de aviso de estado** (no coincide, D2, vencido) seguido de la línea de espera; justo encima del botón principal, el **lugar de aviso de evento** (error de conexión o mail no enviado, el último reemplaza al anterior). El aviso de estado no se pisa. Nunca más de dos avisos a la vez.
- **Inicio** (destino tras entrar) — plantilla del DS: Inicio. Solo es destino; no se diseña acá.
- Estados vecinos que reutilizan esta misma pantalla (se mapean en sus historias): Código incorrecto (H8), D2 (H9), código vencido (H12), reenvío (H10).

## Componentes del DS a usar
- `Button` `neutral`, forma cuadrada de ícono (`icon`, `accessibilityLabel` "Volver") — volver arriba a la izquierda; mismo que el del DS (único estilo de botón de ícono de navegación).
- `Button` `ghost` con `underline`, rótulo "Cambiar mail" — enlace de arriba a la derecha (PO, C6: subrayado como en la referencia, texto `text`). Mide al menos `tap-min` de alto táctil.
- `Button` `brand` "Entrar" — única acción fuerte de la pantalla. Deshabilitado con menos de 6 dígitos y mientras carga (`disabled` / `busy`: `surface-2`, sin labio, mismo rótulo, sin spinner).
- `Button` `ghost` sin subrayado "Pedir otro código" — enlace de pie (C6); deshabilitado mientras corre la espera: texto `text-muted`, sin caja `surface-2` (extensión de `Button`, definida en H2).
- Bloque "Carga y error" (patrón del DS, no es componente): `surface-2` + `text-muted` + `Button` `neutral` "Reintentar", en el lugar de aviso de evento justo encima de "Entrar", para el error de conexión.

## Componentes a extender
- **`CodeInput` (nuevo; no existe en el DS ni en el código)** — seis casillas que actúan como un solo campo. **Este mapa es su definición única** (C13); ver "Gaps".
- `Button` — **resuelto (PO, C6)**: prop `underline` (solo "Cambiar mail" arriba en Código) y `ghost` deshabilitado sin caja `surface-2`. No es una quinta variante. Definidas en H2.

## Gaps
- **`CodeInput`** — el DS no tiene casillas de código — no existe en el DS.
  - **Resuelto (C13, C14)**: componente nuevo `CodeInput`. Contrato:
    - 6 casillas de al menos `tap-min` de alto, `radius-md`, fondo `surface`, cifra en `display` 800, tabular, tamaño grande (~32 px según referencia), labio duro de 4 px.
    - Estados: `idle` (borde `line-strong`, labio `lip-neutral`); `active` (casilla activa, borde `edge`, labio `lip-neutral`: el labio de foco es igual al de reposo); `filled` (casilla completa, borde `brand-deep` y labio `lip-brand`, como la referencia C; PO, C14); `error` (editable; borde `coral-deep` y labio `lip-coral`, dígitos en `text`, H8); `locked` (no editable, sin foco ni teclado, mismo rojo que `error`; D2 y vencido); `loading` (no editable mientras espera al servidor, conserva el aspecto que tenía). Sin sacudida ni vibración en ningún cambio.
    - El borde rojo va en `coral-deep` y no en `coral`: `coral` sobre `surface` da 2,87:1 y `coral-deep` 4,49:1 (claro) y 3,52:1 (oscuro) (C9, C13).
    - Un solo campo accesible: `accessibilityLabel` "Código de 6 dígitos", valor leído completo; las casillas individuales no se anuncian por separado. Un único input oculto sostiene el foco y el teclado numérico (`inputMode` numérico, `autoComplete` de código de un solo uso para el autocompletado del teclado), de modo que pegar y autocompletar llenen las 6.
    - Emite el valor al completar el sexto dígito (envío automático); al editar cualquier dígito en `error` se quita el rojo (H8). Admite vaciado programático con foco en la primera casilla (H10).
- **Color de "casilla completa"** — **resuelto (PO, C14)**: se sigue la referencia C (`brand-deep` + `lip-brand`). Es el mismo verde de marca que "Entrar" y cuenta como un solo color fuerte. Se registra en el DS al implementar `CodeInput`.
- **Enlace de texto** ("Cambiar mail", "Pedir otro código") — **resuelto (PO, C6)**: "Cambiar mail" arriba con `ghost` + `underline`; "Pedir otro código" con `ghost` sin subrayado.
- **Encabezado claro con volver** — el DS tiene encabezados `forest` (Detalle de partida); estas pantallas son sobre `bg` — sin referencia en el DS.
  - **Resolución temporal sugerida:** componer volver + título con tokens, sin crear componente; la referencia manda el aspecto.
- **Estados sin referencia en esta historia:** el aviso rojo de mail no enviado (H10) y "Te mandamos otro código." tienen su propio mapa. En H7 quedan reservados el lugar de aviso de estado y la línea de espera bajo las casillas, y el lugar de aviso de evento encima de "Entrar" (C4, C5).
- **Error de conexión al enviar el código** — el DS sí define el patrón ("Carga y error"); no descuenta intento y no pinta rojo (H7). Alineado con el patrón.
- **Transición a Inicio** — la historia dice sin festejo ni animación especial; no hay referencia de transición. Resolver con la transición estándar de navegación (reducido: sin animación).

## Tokens relevantes
- Colores: fondo `bg`; casillas `surface`; texto `text`, bajada y espera en `text-muted`; mail en negrita en `text`; acción `brand` con `on-brand` y `lip-brand`; casilla activa borde `edge`; completa borde `brand-deep` y labio `lip-brand` (C14); error y bloqueada borde `coral-deep` y labio `lip-coral` (C13); avisos rojos de H8/H9/H12 en `coral-soft` con título e ícono `danger-text` y texto `text`; deshabilitado `surface-2` + `text-muted`; bloque de conexión `surface-2` + `text-muted` (sin rojo); volver `neutral` con `line-strong` y `lip-neutral`.
- Tipografía: título en `display` 800 grande (como la referencia); bajada `body` 600; cifras de las casillas `display` 800 con cifras tabulares; cuenta regresiva `body` con cifras tabulares; botones `display` 800 a 17px (según `button.tsx`).
- Espaciado y radios: margen lateral `space-5`; separación entre casillas `space-2`/`space-3` (a ajustar con la referencia); casillas `radius-md` (16); botón volver `tap-min` cuadrado; todo control táctil de al menos `tap-min` (52).
- Sombras y labios: `lip-neutral` en volver; labio de 4 px duro en casillas (`lip-neutral` en reposo y activa, `lip-brand` completa, `lip-coral` error y bloqueada); `lip-brand` en "Entrar". Sin `shadow-float` (no hay `Overlay`).

## Patrones de interacción y movimiento
- **Presión con labio:** el botón se hunde 4 px en 100 ms (ya en `Button`). Las casillas no son presionables por separado: tocar cualquiera da el foco al campo único. Movimiento reducido: sin animación (hundido instantáneo, ya cubierto en `Button`).
- **Escritura:** el avance y el retroceso automáticos son cambio de foco, sin animación. Si se agrega transición al borde activo, con movimiento reducido es instantánea.
- **Envío automático (PO, C15):** al sexto dígito, `CodeInput` pasa a `loading` y "Entrar" a deshabilitado; volver, "Cambiar mail" y "Pedir otro código" se deshabilitan y el volver de Android se ignora mientras dura el pedido. Sin spinner. Respuesta: éxito navega al Inicio; fallo de conexión muestra el bloque "Carga y error" encima de "Entrar" y desbloquea las casillas; el valor escrito se conserva y el foco no se mueve (C16).
- **Cuenta regresiva de espera:** línea "Podés pedir otro código en m:ss." con cifras tabulares, descuenta contra el dato del servidor; al llegar a 0 la línea desaparece y "Pedir otro código" se habilita (H10). Lector de pantalla (C17): región viva `polite`, se anuncia al cambiar de estado y, mientras descuenta, como mucho cada 15 s.
- **Volver:** transición hacia atrás; con movimiento reducido, sin animación. El botón del sistema (Android) hace lo mismo que el volver de la pantalla, salvo con un pedido en curso (C15).
- **Éxito:** sin festejo, confeti, sonido ni vibración (la vibración es exclusiva de `AuraClose`). Con y sin movimiento reducido, solo se navega al Inicio.

## Datos y autoridad del servidor
- Llega del servidor: validez del código (coincide, vencido, intentos agotados), intentos restantes, vencimiento, hora desde la que se puede pedir otro código, creación de cuenta, acreditación de Pulsos iniciales (movimiento "Pulsos iniciales"), sesión.
- Datos que la pantalla necesita de la app: mail normalizado (de H3 o H5), origen (Crear cuenta o Iniciar sesión, para el volver y "Cambiar mail"), hora de envío y últimos intentos restantes informados por el servidor, guardados localmente (para retomar en H13, también sin conexión; PO, punto 3), lo escrito en las casillas.
- La app nunca calcula: si el código es correcto, cuántos intentos quedan (solo guarda el último valor que informó el servidor), si venció, cuándo se puede reenviar (la cuenta regresiva se dibuja contra la hora del servidor), la acreditación de Pulsos ni la sesión.

## Textos de pantalla
- "Revisá tu mail."
- "Te mandamos un código de 6 dígitos a **[mail]**. Puede tardar un minuto." (mail en negrita)
- "Código de 6 dígitos" (`accessibilityLabel` del campo)
- "Podés pedir otro código en m:ss."
- "Entrar"
- "Pedir otro código"
- "Cambiar mail"
- "Volver" (`accessibilityLabel` del botón cuadrado)
- "No pudimos conectarnos. Revisá tu conexión y probá de nuevo." (patrón "Carga y error")
- "Reintentar"
- Los textos de la referencia no llevan errores de tipeo en esta pantalla; no hubo correcciones.

## Riesgos y dudas
- Resueltas por el reporte de consistencia (26/11/2026), ya volcadas arriba: casilla completa en verde (PO, C14), estados y tokens de `CodeInput` (C13), labio de foco neutro (C13), subrayado de "Cambiar mail" (PO, C6), anuncio de la cuenta regresiva (C17), lugares de aviso (C4, C5), controles durante la carga (PO, C15), nombres `CodeInput` / `TextField` (C8, C13).
- **Estado de las casillas mientras escribe:** la referencia solo muestra el estado "completo"; reposo (`line-strong`) y activa (`edge`) siguen siendo propuesta del mapper, sin referencia.
- **"Reintentar" tras fallo de conexión** (resuelto por el PO el 26/11/2026, punto 6 del reporte): las casillas conservan los dígitos y "Reintentar" vuelve a enviar el código ya escrito; el envío fallido por conexión no descuenta intentos.
- **Foco al entrar a Código** (sigue abierto en el reporte): ningún mapa lo define; a decidir al implementar o con el PO.
- **Enlace "Cambiar mail" arriba:** coexistencia con H8/H9/H12, donde el enlace pasa abajo y se quita de arriba. `CodeInput` y el encabezado deben aceptar esa variación (decisión de composición, no de componente).
- **Transición a Inicio sin mostrar Pulsos iniciales:** el jugador nuevo los ve en el Inicio (`EmptyHome`), sin aviso; confirmar que el Inicio simulado ya refleja el saldo inicial.
