# Component Map: H4 - Avisar que el mail ya tiene una cuenta (A2)

> Actualizado el 26/11/2026 con las resoluciones de `_consistency-report.md` (PO e implementador).

## Resumen de la historia

Como jugador que ya tiene cuenta y entró por "Empezar", quiero que la app me avise que mi mail ya está registrado y me lleve a iniciar sesión, para no quedarme trabado.

- Referencia propia: ninguna. Es un estado de `A. Crear cuenta@2x.png` (aviso en la misma pantalla, no pantalla aparte ni `Overlay`; PO 26/11/2026).
- Se muestra en Crear cuenta cuando el servidor responde a H3 que el mail ya tiene cuenta. Apodo y mail siguen escritos.
- Aviso neutro, sin rojo ni culpa: "Ya tenés una cuenta con este mail."
- El botón principal pasa de "Enviar código" a "Iniciar sesión" y lleva a Iniciar sesión (H5) con el mail precargado. No se manda ningún código.
- Mientras A2 está visible se ocultan el enlace "Ya tengo cuenta" y la línea de Términos (PO, C11).
- Si el jugador edita el mail, el aviso se va, el principal vuelve a "Enviar código" y reaparecen el enlace y la línea de Términos. Si edita solo el apodo, el aviso sigue.
- El apodo escrito se descarta: la cuenta existente conserva el suyo (también si el apodo estaba ocupado: manda A2).
- Solo el servidor sabe si el mail existe. Un solo `brand` por pantalla.
- Dependencias: H3 y H5. Prioridad media.

## Referencias revisadas

- `Referencias-y-definiciones/crear-cuenta-nueva/A. Crear cuenta@2x.png` — estructura de la pantalla sobre la que aparece el aviso: botón volver cuadrado, título "Creá tu cuenta.", campos con labio, ayudas en `text-muted`, línea de términos, `brand` "Enviar código" y enlace "Ya tengo cuenta" centrado abajo. Se aplican las decisiones del PO: se quita "Ya tengo cuenta" de arriba a la derecha y "No se muestra a otros jugadores." de la ayuda del mail.
- `Referencias-y-definiciones/crear-cuenta-nueva/B. Iniciar sesión@2x.png` — único precedente visual de un aviso neutro dentro de un formulario: bloque `surface-2` con `radius-lg`, ícono de tilde a la izquierda y texto en `text` ("Tus partidas y tus pulsos siguen donde los dejaste."). Base de la propuesta de A2.
- `Trivia_DS_completo.md` — "Voz y contenido", "Color" (el rojo solo para lo que se corrige), "Carga y error" (bloque `surface-2`, sin rojo, botón deshabilitado con el mismo rótulo), `Button`, tokens y accesibilidad.
- `docs/crear-cuenta/03-component-maps/_consistency-report.md` — resoluciones C1, C2, C6, C11, C12, C17 y punto 13 de "A confirmar".
- `docs/crear-cuenta/mvp-crear-cuenta.md` — no se releyó: la historia ya cita su caso borde A y las respuestas del PO lo superan.
- Código: no existe implementación de esta feature (`mobile/src/lib/supabase.ts` es el único archivo con "auth"). `Button` verificado contra `mobile/src/components/ds/button.tsx` (variantes `brand | neutral | ghost | coral`, `disabled`, `busy`, `accessibilityLabel`, `icon`, `leadingIcon`). No existen `TextField`, `CodeInput` ni un componente de aviso.

## Pantallas involucradas

- Crear cuenta (estado A2) — plantilla del DS: ninguna aplicable (el DS no tiene plantilla de formulario ni de autenticación). Se arma con tokens y `Button`; es el mismo diseño que H2 con un aviso extra en el lugar de aviso de estado (bajo el campo Mail), el principal cambiado y el enlace de pie y la línea de Términos ocultos.

## Componentes del DS a usar

- `Button` `neutral` en forma de ícono cuadrado (volver) — encabezado, lleva a Entrada (H1). `accessibilityLabel` "Volver".
- `Button` `brand` "Iniciar sesión" — único `brand` de la pantalla; reemplaza a "Enviar código" mientras A2 esté activo. Lleva a Iniciar sesión (H5) con el mail precargado.
- `Button` `ghost` "Ya tengo cuenta" — enlace inferior de H2 (sin subrayado, C6). **Oculto mientras A2 está visible** (PO, C11).
- `TextField` (componente nuevo, definido en `component-map-H2.md`) — campos Apodo y Mail de H2, conservando lo escrito.

## Componentes a extender

- `TextField` (nuevo, definido en H2, C8) — lo que H4 necesita de él:
  - Mail editable en A2; editarlo dispara la salida de A2 (el valor normalizado cambió respecto del mail que el servidor dijo que existe).
  - Mostrar su ayuda normal ("Solo lo usamos para mandarte el código.") en A2: el campo **no** se marca en rojo, porque A2 no es un error del jugador.
  - Apodo editable en A2 sin efecto sobre el aviso.
- `CodeInput`: no participa en H4.
- `InlineNotice` (nuevo, definido en `component-map-H8.md`, C1) — A2 usa el tono `neutral`: `surface-2`, `radius-lg`, relleno `space-4`, sin título y sin ícono (C2, C12), texto `body` 600 en `text`.

## Gaps

- Aviso A2 — no hay referencia propia — **resuelto (C1, C2, C12)**: `InlineNotice` `neutral` sin ícono (la tilde significa éxito y no hay ícono "i"). Texto en `text` (13,93:1 sobre `surface-2`), "Ya tenés una cuenta con este mail." Ubicación: lugar de aviso de estado, justo debajo de la ayuda del campo Mail. Sin rojo ni `coral`; el significado lo da el texto, así que cumple "nunca solo color". La ubicación sigue siendo **propuesta del mapper, sin referencia**, ahora alineada con B2 y sesión cerrada.
- Enlace de texto — **resuelto (C6)**: `ghost` sin subrayado para "Ya tengo cuenta"; Términos y Política como texto subrayado en línea con `hitSlop` (H2).
- Dos acciones hacia el mismo destino en A2 — **resuelto (PO, C11)**: "Ya tengo cuenta" se oculta mientras A2 está visible.
- Línea de términos en A2 — **resuelto (PO, C11)**: se oculta en A2 (no se manda código ni se crea cuenta) y vuelve al salir.
- Mail precargado en Iniciar sesión — el destino (H5) debe recibir el mail ya normalizado (minúsculas, sin espacios). Ver Datos.

## Tokens relevantes

- Colores: `bg` (fondo), `surface-2` (bloque del aviso), `text` y `text-muted` (aviso y ayudas), `brand` con `on-brand` y `lip-brand` (principal "Iniciar sesión"), `edge` (borde del campo activo, DS "Color"), `focus-ring` (anillo de 3 px con separación para foco de teclado/lector). **No** `coral`, `coral-soft` ni `danger-text`: A2 es neutro.
- Tipografía: título "Creá tu cuenta." en `display` 800; aviso, bajada y ayudas en `body` 600 (`body-sm` 14/20 para ayudas); etiquetas "Apodo" y "Mail" en `body` 800 (C8); botones en `display` 800 17 px (`Button` ya lo hace).
- Espaciado y radios: margen lateral `space-5`; separación entre campos y aviso de `space-3`/`space-4`; `tap-min` (52 px) en botón, campos, volver y enlaces; `radius-md` en botones y campos, `radius-lg` en el bloque del aviso.
- Sombras y labios: `lip-brand` (principal), `lip-neutral` (volver y campos, según la referencia); el aviso no se presiona: sin labio, con `surface-2` plano.

## Patrones de interacción y movimiento

- Aparición del aviso: el aviso, el cambio de rótulo del principal ("Enviar código" → "Iniciar sesión") y la desaparición de "Ya tengo cuenta" y de la línea de Términos se muestran de inmediato, sin transición. Movimiento reducido: igual (no hay animación que sustituir). No hay festejo, vibración ni sonido.
- Presión: `Button` con labio de 4 px que se hunde 4 px (comportamiento ya implementado; con movimiento reducido se salta la animación).
- Salida de A2 (punto 13, resuelto): el aviso se va en cuanto el valor normalizado del mail difiere del que disparó A2; el principal vuelve a "Enviar código" y reaparecen el enlace y la línea de Términos. Si el jugador después reescribe el mismo mail, A2 no vuelve solo: hace falta enviar de nuevo.
- Editar solo el apodo: el aviso sigue.
- "Iniciar sesión" (principal): navega a H5 con el mail precargado; el mail va normalizado. Apodo no viaja. El principal no pasa por estado de carga (no hay pedido al servidor).
- Volver: lleva a Entrada (H1); Android back hace lo mismo.
- Teclado abierto: el principal sigue alcanzable (regla de H2); el aviso no debe quedar tapado, ver Riesgos.
- Accesibilidad (C16, C17): el aviso se anuncia al aparecer como región viva `polite` (`accessibilityLiveRegion="polite"` en Android, anuncio equivalente en iOS), sin `accessibilityRole="alert"`. Sin mover el foco ni cerrar el teclado de manera forzada. El principal cambia de `accessibilityLabel` junto con el rótulo. El estado no depende solo del color (es texto en un bloque).

## Datos y autoridad del servidor

- Llega del servidor: la respuesta al pedido de H3 que dice que el mail ya tiene cuenta (A2). Nada más.
- Lo que guarda la app en pantalla: apodo y mail tal como los escribió el jugador; el mail normalizado que disparó A2, para saber cuándo cambió.
- La app nunca calcula: si el mail existe (no lo deduce de formato ni de intentos previos), ni que el apodo esté ocupado cuando el mail ya existe (A2 gana), ni manda código desde este estado.
- Fase solo frontend: la respuesta A2 la da el adaptador simulado detrás del puerto de autenticación. Sugerencia de escenario simulado para pruebas: un mail fijo conocido que devuelve "ya existe".
- Privacidad: revelar "ya existe una cuenta con este mail" permite enumerar mails. Decidido por el PO en la historia, se deja solo asentado.

## Textos de pantalla

- "Creá tu cuenta." (referencia A)
- "Elegí un apodo y poné tu mail. Te mandamos un código de 6 dígitos: no hace falta contraseña." (referencia A)
- "Apodo" / "Mail" (referencia A)
- "Es lo que ven tus amigos en el ranking." (referencia A)
- "Solo lo usamos para mandarte el código." (referencia A, sin "No se muestra a otros jugadores." por decisión del PO)
- "Ya tenés una cuenta con este mail." (aviso A2, PO 26/11/2026)
- "Iniciar sesión" (principal en A2)
- "Enviar código" (principal fuera de A2)
- "Ya tengo cuenta" (enlace inferior; oculto en A2, PO C11)
- "Al continuar aceptás los Términos y la Política de privacidad." (oculta en A2, PO C11)
- accessibilityLabel "Volver"

## Riesgos y dudas

- Resueltas por el reporte de consistencia (26/11/2026), ya volcadas arriba: ocultar "Ya tengo cuenta" y la línea de Términos en A2 (PO, C11), forma del aviso y nombre `InlineNotice` (C1, C2, C12), anuncio `polite` (C17), criterio de salida al editar el mail (punto 13), subrayado de enlaces (C6).
- La ubicación del aviso A2 sigue siendo **propuesta del mapper, sin referencia**; el PO la revisa al ver la pantalla.
- Entrada del aviso mientras el teclado está abierto: el aviso se muestra debajo del campo Mail, que puede quedar tapado por el teclado. Se sugiere desplazar la vista para que el aviso quede visible, pero no hay referencia.
- Feedback de error: H4 no tiene error propio. Si el pedido de H3 falla por conexión se usa "Carga y error" (bloque `surface-2` con "Reintentar") justo encima de "Enviar código", ya dicho en H3; no aplica a "Iniciar sesión" porque no hace pedido.
