# Component Map: H10 - Pedir otro código

> Actualizado el 26/11/2026 con las resoluciones de `_consistency-report.md` (PO e implementador).

## Resumen de la historia
Como jugador que no recibió el código o lo perdió, quiero pedir otro cuando la app me lo permita, para poder terminar de entrar.

- La espera de 60 s (valor de configuración) corre desde cada envío (el primero, en H3 o H5, y cada reenvío).
- Mientras corre, "Pedir otro código" está deshabilitado y la línea "Podés pedir otro código en m:ss." descuenta. Al llegar a 0, la línea desaparece y el enlace se habilita.
- Al tocarlo se pide un código nuevo para el mismo mail; la línea muestra "Te mandamos otro código." unos 3 s y después vuelve "Podés pedir otro código en m:ss." con la espera recién empezada; las casillas se vacían. El anterior deja de valer; el nuevo arranca con 5 intentos y 10 minutos de vigencia.
- Lo mismo aplica a "Pedir un código nuevo" en Código incorrecto (H8), D2 (H9) y código vencido (H12).
- Autoridad: el servidor decide cuándo se puede pedir otro código y lo informa; la cuenta regresiva se dibuja contra ese dato. Genera el código nuevo y reinicia intentos y vencimiento.
- Experiencia: cifras tabulares; deshabilitado sin color fuerte; confirmación neutra sin festejo; cargando y error de conexión como en H3 (con todo deshabilitado mientras carga, PO C15); un pedido fallido no reinicia la espera.
- Bordes: salir y volver a la app no reinicia la espera (se dibuja contra la hora del servidor). Si el mail no se puede mandar al reenviar: el jugador sigue en Código con el aviso rojo de título "No pudimos mandarte el código" y texto "Probá de nuevo en unos minutos." (C3), encima del botón principal (C5); el código anterior sigue valiendo y la espera no se reinicia (PO, 26/11/2026).
- Dependencia: H7. Prioridad: media.

Decisiones del PO (26/11/2026, "Preguntas para PO" y "Sigue abierto") que mandan sobre el cuerpo de las historias y sobre las imágenes: ver respuestas 8, 16, 20, 24 y "Sigue abierto" 1, 2 y 3.

## Referencias revisadas
- `Referencias-y-definiciones/crear-cuenta-nueva/C. Ingresar el código@2x.png` — vista con las 6 casillas completas (borde y labio verdes), línea "Podés pedir otro código en 0:42." en `text-muted` pequeña bajo las casillas, botón `brand` "Entrar" y, debajo, enlace de texto "Pedir otro código" centrado (sin caja ni labio, peso `display`). Arriba, botón volver cuadrado y "Cambiar mail" subrayado.
- `Referencias-y-definiciones/crear-cuenta-nueva/D. Código incorrecto@2x.png` — casillas con borde y labio rojos, aviso `coral-soft` con ícono de exclamación, título rojo en negrita y texto; botón `brand` "Pedir un código nuevo" y enlace "Cambiar mail" abajo. No muestra la línea de espera: la agrega H8 por decisión del PO. El texto del aviso de la imagen ("Podés volver a intentarlo cuantas veces quieras.") queda reemplazado por el del PO.
- `Trivia_DS_completo.md` secciones 1, 2, 3 ("Botón", "Carga y error", `Overlay`) y 6.
- `docs/crear-cuenta/mvp-crear-cuenta.md` (reglas de reenvío, 60 s, 5 intentos, caducidad de 10 min, 30 mails/hora).
- `docs/crear-cuenta/03-component-maps/_consistency-report.md` — resoluciones C1, C3 a C6, C13, C15, C16, C17 y puntos 7, 10 y 11 de "A confirmar".
- Código: `mobile/src/components/ds/button.tsx` (props `label`, `variant`, `onPress`, `disabled`, `busy`, `accessibilityLabel`, `icon`, `leadingIcon`). No existe nada de crear-cuenta ni de reenvío en `mobile/src` (las coincidencias de "reenv"/"countdown" son del Inicio y Detalle de partida, sin relación). Componentes verificados contra el DS y el código de `Button`; el resto sin implementación todavía.

## Pantallas involucradas
- Código (H7), estado normal — plantilla del DS: ninguna (el DS no tiene plantilla de autenticación); se arma con tokens y `Button`. Aquí viven el enlace "Pedir otro código" y la línea de espera.
- Código incorrecto (H8), D2 (H9) y código vencido (H12) — mismos estados de Código; en ellos el pedido es el botón principal "Pedir un código nuevo". Son avisos dentro de la pantalla, no pantallas aparte ni `Overlay`.
- Lugares de aviso de Código (C4, C5): aviso de estado bajo las casillas (H8, H9, H12) y aviso de evento encima del botón principal (mail no enviado o conexión, el último reemplaza al anterior). Nunca más de dos.
- Formularios Crear cuenta / Iniciar sesión: solo como origen del primer envío (H3/H5), que arranca la espera.

## Componentes del DS a usar
- `Button` `brand` (principal, uno por pantalla) — "Entrar" en Código normal; "Pedir un código nuevo" en H8, H9 y H12. Con la espera corriendo se pasa `disabled` (`surface-2`, sin labio, mismo rótulo); durante el pedido, `busy` (sin spinner).
- `Button` `ghost` sin subrayado — "Pedir otro código" en Código normal (PO, C6). Es el enlace de texto de la referencia: sin caja ni labio; deshabilitado se ve en `text-muted` sin caja `surface-2`. Alto táctil `tap-min` aunque el texto sea chico.
- `Button` `ghost` — "Cambiar mail" (H11), solo contexto (arriba con `underline` en Código normal, abajo sin subrayado en H8, H9 y H12).
- `Button` `neutral` icono cuadrado (volver) — encabezado, contexto.
- Bloque "Carga y error" (patrón, no es componente en `ds/`) — error de conexión: `surface-2`, "No pudimos conectarnos. Revisá tu conexión y probá de nuevo." en `text-muted` y `Button` `neutral` "Reintentar", en el lugar de aviso de evento encima del botón principal. Sin rojo.

## Componentes a extender
- `CodeInput` (nuevo, definido en H7, C13) — este mapa solo pide: estado `locked` (H9/H12), estado `error` (H8) y vaciado programático de las 6 casillas tras un reenvío exitoso, devolviendo el foco a la primera.
- `Button` — **resuelto (PO, C6)**: el `ghost` deshabilitado no dibuja caja `surface-2` (extensión menor de `Button`, definida en H2; no es variante nueva).
- `InlineNotice` (nuevo, definido en H8, C1) — tono `danger` para el aviso de mail no enviado.

## Gaps
- Línea de espera / confirmación ("Podés pedir otro código en m:ss." / "Te mandamos otro código.") — no existe como componente en el DS; la espera sí figura en la referencia C — propuesta del mapper: texto `body` pequeño en `text-muted`, una sola línea de estado que alterna entre confirmación y cuenta regresiva. Puede ser solo un `Text` de pantalla, sin componente aparte (nombre tentativo `ResendStatusLine` si se extrae).
  - **Resolución temporal sugerida**: un `Text` en `text-muted` con cifras tabulares, con región viva `polite` (ver accesibilidad).
- Aviso rojo de mail no enviado en Código — sin referencia. **Resuelto (PO, C3, C4, C5)**: `InlineNotice` `danger` con título "No pudimos mandarte el código" y texto "Probá de nuevo en unos minutos.", en el lugar de aviso de evento, **encima del botón principal** (no bajo las casillas como proponía este mapa). En Código normal las casillas no se pintan de rojo (el código escrito no es el problema); en H8, H9 y H12 el aviso de estado y el estado de las casillas se quedan.
- Cuenta regresiva con "Pedir un código nuevo" en H8: sin referencia (la imagen D no la muestra) — definido por el PO en H8; ver Textos. Se ubica bajo el aviso rojo de estado.
- `TextField` y `CodeInput` — no existen en el DS; `CodeInput` se define en H7 y `TextField` en H2. Aquí solo se consumen.
- Estado del pedido fallido en el botón principal — sin referencia: tras el aviso rojo el botón vuelve a habilitarse sin reiniciar la espera. Si la espera original sigue corriendo, queda deshabilitado; si ya terminó, habilitado.

## Tokens relevantes
- Colores: `bg` (fondo), `text` (enlaces y rótulos), `text-muted` (línea de espera, confirmación y enlace deshabilitado), `surface-2` (botón deshabilitado y bloque de error de conexión), `brand` con `on-brand` y `lip-brand`/`brand-deep` (principal), `coral-soft` con `danger-text` (aviso rojo del fallo de envío, título e ícono) y `text` (cuerpo del aviso), `coral-deep`/`lip-coral` (casillas en H8, H9 y H12, C13), `focus-ring` (foco).
- Tipografía: `display` 800 17 px en botones y enlaces; `body` (Nunito 600) en la línea de espera; cifras tabulares (`fontVariant: ['tabular-nums']`) en "m:ss" para que no baile el ancho.
- Espaciado y radios: margen lateral `space-5`; `space-6` entre bloques; `space-2` entre aviso y línea; `radius-md` en botones; `radius-lg` en el aviso (C1); `tap-min` (52 px) en el enlace "Pedir otro código".
- Sombras y labios: `lip-brand` en el principal habilitado; sin labio al estar deshabilitado o `busy`; el enlace `ghost` no lleva labio.

## Patrones de interacción y movimiento
- Cuenta regresiva: avanza en pasos de 1 s sin animación, contra la hora de fin que da el servidor (no una duración fija en la app). Si la app vuelve de segundo plano se recalcula contra esa hora. Movimiento reducido: igual (no hay animación; es solo texto).
- Fin de la espera: la línea desaparece y "Pedir otro código" se habilita sin transición. Movimiento reducido: igual.
- Pedido (PO, C15): al tocar, el control pasa a `busy` (deshabilitado, mismo rótulo, sin spinner) y se deshabilitan volver, "Cambiar mail", el otro control de pedido y las casillas; el volver de Android se ignora. Al responder el servidor con éxito, se vacían las casillas, el foco va a la primera con el teclado numérico abierto (C16), la línea muestra "Te mandamos otro código." unos 3 s y vuelve la cuenta regresiva reiniciada.
- Presión con labio: el principal se hunde 4 px (100 ms); con movimiento reducido el hundimiento es instantáneo (ya implementado en `Button`). El enlace `ghost` solo cambia a `surface-2` al presionar.
- Sin festejo, sin vibración, sin sonido: la confirmación es solo texto neutro.
- Error de conexión (PO, C4): bloque "Carga y error" en el lugar de aviso de evento, encima del botón principal, con "Reintentar" (`neutral`); no reinicia la espera ni cuenta como intento. El pedido fallido puede ser de conexión (bloque neutro) o de envío del mail (aviso rojo del PO): son dos casos distintos que comparten el lugar de aviso de evento; el último reemplaza al anterior.
- Accesibilidad (C17): la línea de espera es una región viva `polite`; se anuncia al cambiar de estado (aparece la espera, "Te mandamos otro código.", ya se puede pedir otro) y, mientras descuenta, como mucho cada 15 s. Enlace con `accessibilityRole="button"` y estado `disabled`; mientras está deshabilitado, el motivo lo da la línea contigua. El aviso rojo no depende solo del color: ícono, título y texto.

## Datos y autoridad del servidor
- Llega del servidor: hora a partir de la cual se puede pedir otro código (o segundos restantes), resultado del pedido (éxito, límite/falla de envío, error de conexión), nueva hora de fin de espera, intentos restantes (5), vigencia del código nuevo.
- La app guarda la hora de envío del último código y los intentos restantes informados (para H13, PO punto 3) y la hora de fin de espera para que no se reinicie al salir y volver.
- La app nunca calcula: si se puede pedir otro código (solo dibuja la cuenta regresiva contra el dato del servidor), cuántos intentos quedan, la validez del código anterior, ni la caducidad de 10 min; no fija los 60 s (punto 10 del reporte). En la fase solo frontend, un puerto con adaptador simulado entrega estos datos.

## Textos de pantalla
- "Pedir otro código" (enlace, Código normal)
- "Podés pedir otro código en m:ss." (con cifras tabulares, ej. "0:42")
- "Te mandamos otro código." (unos 3 s)
- "Pedir un código nuevo" (botón principal en H8, H9 y H12)
- Aviso rojo en Código: título "No pudimos mandarte el código" y texto "Probá de nuevo en unos minutos." (PO, C3; mismo texto en H3, H5, H8, H9 y H12)
- "No pudimos conectarnos. Revisá tu conexión y probá de nuevo." y "Reintentar" (error de conexión del DS)
- Accesibilidad sugerida: etiqueta del enlace "Pedir otro código"; estado deshabilitado anuncia la línea de espera.
- Sin errores de tipeo que corregir en estos textos; voseo ya aplicado. Nunca "apuesta" ni "monedas" (no aplica).

## Riesgos y dudas
- Resueltas por el reporte de consistencia (26/11/2026), ya volcadas arriba: `ghost` deshabilitado sin caja (PO, C6), frecuencia de anuncio de la cuenta regresiva (C17), título del aviso de fallo de envío (PO, C3), lugar del aviso de fallo de envío (PO, C4, C5), foco y teclado tras el reenvío (C16), nota del texto "sin tilde corregida" (punto 11, quitada).
- Posición de la línea de espera: en la referencia C va entre las casillas y el espacio libre; en H8 el PO la ubica bajo el aviso rojo. En H8 y H9 la línea convive con el aviso; en H12 no hay espera (ya pasó) y la línea no se ve.
- Cuando falla el envío (no el de conexión), la espera "no se reinicia" y el botón puede quedar habilitado de inmediato: el límite de 30 mails/hora puede hacer que reintentar rápido vuelva a fallar. No hay regla de espera adicional definida.
- Pedido desde D2/H12 con casillas bloqueadas: al éxito vuelve al estado normal de Código (H7) con casillas vacías y desbloqueadas.
