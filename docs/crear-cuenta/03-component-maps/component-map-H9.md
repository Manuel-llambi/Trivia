# Component Map: H9 - Avisar que se agotaron los intentos (D2)

> Actualizado el 26/11/2026 con las resoluciones de `_consistency-report.md` (PO e implementador).

## Resumen de la historia
Como jugador que erró el código 5 veces, quiero que la app me diga que hice demasiados intentos y me deje pedir un código nuevo, para poder seguir.

- Estado de la pantalla Código (no es pantalla aparte ni `Overlay`). Se muestra cuando el servidor responde que se agotaron los intentos del código.
- Aviso rojo igual al de Código incorrecto, con título "Hiciste demasiados intentos" y texto "Pedí un código nuevo para seguir." (PO, C3).
- Casillas bloqueadas: no se puede reenviar el código actual.
- Principal "Pedir un código nuevo": respeta la espera de 60 s (deshabilitado con "Podés pedir otro código en m:ss." mientras corre). Al tocarlo pide un código nuevo para el mismo mail y la pantalla vuelve al estado de Código (H7) con casillas vacías y 5 intentos.
- "Cambiar mail" sigue disponible (H11), abajo.
- Servidor: bloquea el código agotado y reinicia los intentos con el código nuevo.
- Casos borde: agotar intentos varias veces seguidas no tiene bloqueo adicional; cerrar la app en D2 y volver con el código vigente retoma en D2 (H13), con o sin conexión, porque la app guarda los intentos restantes que informó el servidor (PO, punto 3).
- Respuestas del PO (26/11/2026) que mandan sobre las referencias: pregunta 13 (se quita el "Cambiar mail" de arriba a la derecha en el estado de error; queda solo el de abajo), 16 (principal respeta la espera de 60 s), 19 (D2 es aviso en la misma pantalla), Sigue abierto 1 (falla de envío al pedir código nuevo) y 2 ("Te mandamos otro código." ~3 s).

## Referencias revisadas
- `Referencias-y-definiciones/crear-cuenta-nueva/D. Código incorrecto@2x.png` — base visual de D2: botón volver cuadrado `neutral`, título "Revisá tu mail.", bajada con el mail en negrita, 6 casillas con borde y labio en rojo, bloque de aviso `coral-soft` con ícono "!" circular, título en rojo en negrita y texto en `text`; principal `brand` "Pedir un código nuevo" y enlace de texto "Cambiar mail" abajo. El "Cambiar mail" de arriba a la derecha se quita (PO, pregunta 13).
- `Referencias-y-definiciones/crear-cuenta-nueva/C. Ingresar el código@2x.png` — estado base de Código al que vuelve la pantalla: casillas con borde y labio verdes, línea "Podés pedir otro código en 0:42." en `text-muted`, `brand` "Entrar" y "Pedir otro código" abajo; "Cambiar mail" arriba.
- No hay referencia propia de D2 (PO, 26/11/2026): es propuesta del mapper sobre la de Código incorrecto.
- No hay animaciones HTML para este flujo.
- `docs/crear-cuenta/03-component-maps/_consistency-report.md` — resoluciones C1 a C6, C13, C15 a C19 y punto 3 de "A confirmar".
- Fuentes: `docs/crear-cuenta/mvp-crear-cuenta.md` (caso D, reenvío de 60 s, 5 intentos por código), `Trivia_DS_completo.md` (tokens, `Button`, "Carga y error", `Overlay` solo para avisos no de error), `mobile/src/components/ds/button.tsx` (props `variant`, `disabled`, `busy`, `accessibilityLabel`, modo solo ícono), `mobile/src/theme/tokens.ts` (no existe token `danger`).
- Código: no existe `TextField` ni `CodeInput`; `Button` sí existe. El resto verificado contra el DS, sin implementación todavía.

## Pantallas involucradas
- Código en estado D2 (`Codigo`, parte del flujo Crear cuenta / Iniciar sesión) — plantilla del DS: ninguna aplica; pantalla de formulario sobre `bg` sin `TabBar`. Misma estructura que Código incorrecto de la referencia. El aviso D2 ocupa el lugar de aviso de estado; el lugar de aviso de evento queda encima del botón principal (C4, C5).

## Componentes del DS a usar
- `Button` `neutral` solo ícono, `accessibilityLabel` "Volver" — arriba a la izquierda (el botón cuadrado de volver del DS).
- `Button` `brand` "Pedir un código nuevo" — único `brand` de la pantalla. Deshabilitado (`disabled`) mientras corre la espera de 60 s; `busy` mientras se pide el código nuevo (igual que H3).
- `Button` `ghost` sin subrayado "Cambiar mail" — debajo del principal (PO, C6; C19). Una sola vez en el estado de error (se quita el de arriba).
- `Button` `neutral` "Reintentar" — solo en el error de conexión (bloque "Carga y error" del DS).

## Componentes a extender
- `CodeInput` (nuevo, definido en `component-map-H7.md`, C13) — D2 usa el estado `locked`: no editable, sin foco ni teclado, borde `coral-deep` y labio `lip-coral`.
- `InlineNotice` (nuevo, definido en `component-map-H8.md`, C1) — tono `danger` con título y texto.

## Gaps
- `CodeInput` — 6 casillas numéricas. **Resuelto (C13)**: definido en H7. Se corrige lo que proponía este mapa: el borde y el labio rojos no usan `danger` (no existe en `tokens.ts`) sino `coral-deep` + `lip-coral`, y el foco usa `edge` con labio `lip-neutral` (no `lip-brand`). En D2 el campo está en `locked`.
- `TextField` — no se usa en D2; se nombra para coherencia con el resto de los mapas (definido en H2).
- Aviso rojo — **resuelto (C1, C3)**: `InlineNotice` `danger` (`coral-soft`, `radius-lg`, `ExclamationIcon` y título en `danger-text`, texto en `text`), con título "Hiciste demasiados intentos" y texto "Pedí un código nuevo para seguir.". No es `Overlay` ni "Carga y error".
- Ícono "!" de alerta — **resuelto (C2)**: `ExclamationIcon`, definido en H8. El aviso nunca depende solo del color: ícono + título + texto.
- Estado D2 sin referencia propia — sin referencia, propuesta del mapper (este mapa): igual a Código incorrecto, con casillas bloqueadas, sin línea de intentos restantes, y con principal "Pedir un código nuevo".
- Texto sobre la espera: en la referencia de Código incorrecto la línea de cuenta regresiva no existe; PO (pregunta 16) la ubica bajo el aviso. Bajo el bloque de aviso, línea `text-muted` "Podés pedir otro código en m:ss.". — sin referencia, propuesta del mapper.
- Confirmación "Te mandamos otro código." — no aplica en D2: al pedir el código nuevo la pantalla vuelve a Código (H7) y es allí donde la línea de espera se reemplaza unos 3 s por esa confirmación (Sigue abierto 2).

## Tokens relevantes
- Colores: `bg` (fondo); `text` (título y texto del aviso); `text-muted` (bajada, línea de espera); `coral-soft` (fondo del aviso) con `danger-text` (título e ícono, 4,76:1 sobre `coral-soft` en claro); `coral-deep` (borde de casillas) y `lip-coral` (labio; mismo valor `#d93a52`) (C13); `brand` con `on-brand` y `lip-brand` para el principal; `surface-2` y `text-muted` para el principal deshabilitado.
- Tipografía: título "Revisá tu mail." en `display` 800 (grande); bajada en `body` Nunito 600 con el mail en negrita; título del aviso en `display` 800 chico; texto del aviso en `body` 600; cifras del contador en tabulares ("0:42"); dígitos de casillas en `display` 800.
- Espaciado y radios: margen lateral `space-5`; casillas con `radius-md`; aviso con `radius-lg`; botones `radius-md` y alto mínimo `tap-min` (52 px); botón volver cuadrado de `tap-min`.
- Sombras y labios: botones y casillas con labio duro de 4 px (`lip-brand` en el principal, `lip-neutral` en volver, `lip-coral` en las casillas bloqueadas); sin `shadow-soft` en el aviso.

## Patrones de interacción y movimiento
- Entrada a D2: el servidor responde "intentos agotados" al 5º intento incorrecto (o se retoma con 0 intentos guardados): casillas pasan a `locked` en rojo, aparece el aviso, el principal cambia a "Pedir un código nuevo". Sin transición especial; el aviso se anuncia como región viva `polite` (C17), sin `role="alert"`.
- Casillas bloqueadas (C16): no reciben foco ni teclado; el teclado numérico se cierra al entrar a D2. No se permite pegar ni autocompletar.
- Principal con espera: deshabilitado hasta que la cuenta regresiva llegue a 0; al llegar a 0 la línea desaparece y el botón se habilita (PO, pregunta 8). La espera de 60 s cuenta desde el último envío de código; si el jugador llega a D2 después de más de 60 s, el botón ya está habilitado.
- Pedir código nuevo (PO, C15): `busy` mientras se envía; volver y "Cambiar mail" deshabilitados y volver de Android ignorado durante el pedido. Éxito: la pantalla vuelve a Código (H7) con casillas vacías, 5 intentos, espera de 60 s reiniciada y foco en la primera casilla con el teclado abierto (C16).
- Falla de envío (límite o servicio) (PO, C5): el jugador sigue en D2; el aviso "Hiciste demasiados intentos" y las casillas bloqueadas se quedan; `InlineNotice` `danger` "No pudimos mandarte el código" / "Probá de nuevo en unos minutos." aparece en el lugar de aviso de evento, encima del botón. El código agotado sigue bloqueado, la espera no se reinicia y puede reintentar enseguida. Nunca más de dos avisos.
- Error de conexión al pedir (PO, C4): bloque "Carga y error" del DS ("No pudimos conectarnos. Revisá tu conexión y probá de nuevo.", sin rojo) con "Reintentar" `neutral`, en el mismo lugar de aviso de evento (reemplaza al de mail no enviado si estaba). El aviso D2 no se pisa.
- Presión: `Button` hunde 4 px y pierde el labio al presionar (como el resto del DS). Deshabilitado no se hunde.
- "Cambiar mail": vuelve al formulario de origen conservando apodo y mail, con foco en el campo del mail y teclado abierto (H11).
- Volver: vuelve al formulario sin cambiar nada; el código agotado sigue sin valer (queda bloqueado). El Android back hace lo mismo que el botón volver (PO, pregunta 25), salvo con un pedido en curso (C15).
- Movimiento reducido: no hay animación en este estado; la cuenta regresiva solo cambia el texto. Nada que sustituir. Sin vibración (reservada para `AuraClose`).

## Datos y autoridad del servidor
- Llega del servidor: que se agotaron los intentos del código; resultado del pedido de código nuevo (enviado, límite, falla); los datos de reenvío (hora del último envío) para la espera de 60 s; el mail al que se mandó el código.
- Se guarda localmente (PO, punto 3): junto con la hora de envío, los intentos restantes cada vez que el servidor responde. Al reabrir la app se retoma el mismo estado, D2 incluido (casillas bloqueadas), con o sin conexión.
- La app nunca calcula: la cantidad de intentos restantes ni el bloqueo (solo muestra el último estado que dijo el servidor); la validez ni la caducidad del código (salvo la decisión local de abrir Código u Entrada al arrancar según la hora de envío guardada, PO Sigue abierto 3); el reinicio de intentos; la regla de 30 mails por hora. En la fase solo frontend: puerto con datos simulados que devuelve "intentos agotados", "código nuevo enviado" y "mail no enviado".

## Textos de pantalla
- "Revisá tu mail." (título, de la referencia)
- "Te mandamos un código de 6 dígitos a" + mail en negrita + "." (de la referencia; sin "Puede tardar un minuto.", igual a Código incorrecto, C18)
- Aviso rojo: título "Hiciste demasiados intentos" y texto "Pedí un código nuevo para seguir." (PO, C3)
- "Pedir un código nuevo" (principal)
- "Podés pedir otro código en m:ss." (mientras corre la espera; PO pregunta 16)
- "Cambiar mail" (ghost)
- "Volver" (accessibilityLabel del botón de ícono)
- Falla de envío: título "No pudimos mandarte el código" y texto "Probá de nuevo en unos minutos." (PO, C3)
- "No pudimos conectarnos. Revisá tu conexión y probá de nuevo." con botón "Reintentar" (error de conexión del DS)
- Accesibilidad: el aviso se anuncia como un solo mensaje "Hiciste demasiados intentos. Pedí un código nuevo para seguir."

## Riesgos y dudas
- Resueltas por el reporte de consistencia (26/11/2026), ya volcadas arriba: título del aviso (PO, C3), error de conexión frente al aviso rojo (PO, C4 y C5), labio rojo de las casillas (`lip-coral`, C13) y token `danger` inexistente (corregido a `coral-deep`), retomar D2 sin conexión (PO, punto 3), bajada sin "Puede tardar un minuto." (C18), posición de "Cambiar mail" (C19).
- Posición de la línea de espera bajo el aviso: la dice el PO (pregunta 16), pero D2 no tiene referencia propia; propuesta del mapper.
- `ghost` "Cambiar mail" tiene `tap-min` de alto aunque la referencia lo dibuje como texto sin caja; respetar el alto táctil.
- Términos y política no aplican a esta pantalla.
