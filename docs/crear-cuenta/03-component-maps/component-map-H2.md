# Component Map: H2 - Completar apodo y mail para crear la cuenta

> Actualizado el 26/11/2026 con las resoluciones de `_consistency-report.md` (PO e implementador). Este mapa es la definición única de `TextField` (C8).

## Resumen de la historia

**Descripción**: Como jugador nuevo, quiero elegir un apodo y poner mi mail, para crear mi cuenta sin contraseña.

**Referencia visual**: `Referencias-y-definiciones/crear-cuenta-nueva/A. Crear cuenta@2x.png`.

**Reglas de producto** (fuente: `docs/crear-cuenta/mvp-crear-cuenta.md`): apodo de 3 a 15 caracteres alfanuméricos, sin espacios, único globalmente sin distinguir mayúsculas; mail requerido con formato válido y normalizado (sin espacios en los bordes, en minúsculas). Apodo y mail obligatorios; aceptación implícita de términos al enviar el código, sin pantalla de términos. El mail nunca aparece en ranking, partidas ni perfiles.

**Criterios de aceptación** (con las respuestas del PO del 26/11/2026, que mandan sobre la referencia):
- Encabezado con botón volver (cuadrado) a la izquierda, sin enlace a la derecha (se quitó el "Ya tengo cuenta" de arriba).
- Título "Creá tu cuenta." y bajada "Elegí un apodo y poné tu mail. Te mandamos un código de 6 dígitos: no hace falta contraseña."
- Campo "Apodo" con ayuda "Es lo que ven tus amigos en el ranking."
- Campo "Mail" con ayuda "Solo lo usamos para mandarte el código." (se quitó "No se muestra a otros jugadores.").
- Abajo: "Al continuar aceptás los Términos y la Política de privacidad." (dos enlaces), botón principal "Enviar código" y enlace "Ya tengo cuenta". En A2 (H4) se ocultan el enlace "Ya tengo cuenta" y la línea de Términos (PO, C11).
- "Ya tengo cuenta" lleva a Iniciar sesión (H5); volver lleva a Entrada (H1).
- Validación de formato al tocar "Enviar código", no mientras se escribe. Apodo inválido: "Usá de 3 a 15 letras o números, sin espacios." Mail inválido o vacío: "Revisá el mail, por ejemplo vos@mail.com." El error reemplaza la ayuda, el campo se marca en rojo y al editar vuelve a lo normal.
- "Enviar código" solo dispara el pedido (H3) si los dos campos son válidos.
- Si se llega desde B2 (H6): mail precargado y apodo vacío. Si se vuelve desde Código (H11): conserva apodo y mail.
- Términos y Política: enlaces visibles, destino pendiente (dirección en configuración, sin inventar). Mientras no haya dirección, tocarlos no hace nada (PO, punto 8 de "A confirmar").
- Servidor: la validación de la app es de cortesía; unicidad del apodo y existencia del mail las decide el servidor (H3, H4).
- Experiencia: teclado de texto para el apodo, de mail para el mail sin capitalizar; campo activo con borde `edge`; el apodo se muestra como lo escribió el jugador; con teclado abierto "Enviar código" sigue alcanzable; un solo `brand`.
- Casos borde: mail con espacios o mayúsculas se normaliza, no es error; los dos campos inválidos muestran cada uno su error.

## Referencias revisadas

- `Referencias-y-definiciones/crear-cuenta-nueva/A. Crear cuenta@2x.png` — jerarquía y espaciado: botón volver `neutral` cuadrado con labio; título grande en `display`; bajada en `text-muted`; etiqueta del campo en negrita y ayuda en `text-muted` pequeña; campo `surface` con borde `line-strong` de 2 px, radio `radius-md` y labio inferior neutro; bloque inferior anclado abajo con la nota legal centrada (enlaces subrayados), `Button` `brand` de ancho completo y enlace "Ya tengo cuenta" centrado en `display` bajo el botón. Se descartan por decisión del PO: el enlace superior "Ya tengo cuenta" y la frase "No se muestra a otros jugadores.".
- `Trivia_DS_completo.md` secciones 1 (principios, voz, color, movimiento, accesibilidad), 2 (tokens), 3 (`Button`, `Overlay`, "Carga y error") y 4 (plantillas). No hay plantilla de formulario ni de campo de texto.
- `docs/crear-cuenta/mvp-crear-cuenta.md` — reglas de validación, textos y casos borde A.
- `docs/crear-cuenta/03-component-maps/_consistency-report.md` — resoluciones C1, C2, C4, C6, C7, C8, C9, C11, C15, C16 y C17.
- Código: `mobile/src/components/ds/` tiene `Button` (variantes `brand`/`neutral`/`ghost`/`coral`, prop `icon` para el cuadrado, `disabled`, `busy`) y `arrow-left-icon.tsx`. No hay `TextField`, `CodeInput` ni componente de enlace en línea. Props de `Button` verificadas contra el código real.

## Pantallas involucradas

- **Crear cuenta** (`A. Crear cuenta`, "Registro" del MVP) — plantilla del DS: ninguna (el DS no tiene plantilla de formulario; se arma con `Button` más `TextField` nuevo sobre `bg`, no sobre encabezado `forest`). Incluye los estados del formulario: normal, errores de formato, apodo ocupado (H3), mail no enviado (H3), error de conexión (H3), cargando (H3) y A2 (H4, lo diseña H4; acá solo se deja el lugar).
- Lugares de aviso (C4): un **lugar de aviso de estado** bajo la ayuda del campo Mail (lo ocupa A2) y un **lugar de aviso de evento** justo encima de "Enviar código" (mail no enviado o error de conexión; el último reemplaza al anterior). Nunca más de dos avisos a la vez.

## Componentes del DS a usar

- `Button` `neutral` con `icon` (cuadrado `tap-min`, `arrow-left-icon`) — volver, `accessibilityLabel` "Volver". Lleva a Entrada.
- `Button` `brand` — "Enviar código", único `brand` de la pantalla. Cargando: `busy`/`disabled` (`surface-2`, sin labio, mismo rótulo).
- `Button` `ghost` sin subrayado — "Ya tengo cuenta" abajo (C6: enlace de pie). Lleva a Iniciar sesión (H5). Se oculta mientras A2 está visible (C11).
- Bloque de "Carga y error" (patrón, `surface-2`, `text-muted`, `Button` `neutral` "Reintentar") en el lugar de aviso de evento, encima de "Enviar código" — error de conexión (lo detalla H3).

## Componentes a extender

- `Button` — dos extensiones menores, sin quinta variante (C6): el `ghost` deshabilitado no dibuja caja `surface-2` (texto en `text-muted` sobre transparente), y una prop `underline` (solo la usa "Cambiar mail" arriba en Código, H7). En esta pantalla, "Ya tengo cuenta" va sin subrayado.

## Gaps

- **`TextField` (campo de texto)** — no existe en el DS ni en el código. Componente nuevo; **este mapa es su definición única** (C8), H3, H4, H5, H6, H11 y H13 lo consumen. La referencia muestra el reposo:
  - Estructura: etiqueta arriba (`body` 800 en `text`), caja, ayuda o error abajo (`body-sm`).
  - Caja: fondo `surface`, alto mínimo `tap-min`, `radius-md`, borde `border-w` (2 px) en `line-strong` en reposo, labio duro de 4 px `lip-neutral` bajo la caja (como en la referencia; decorativo, no se hunde). Valor en `body` 600, color `text`; placeholder en `text-muted`.
  - Activo (foco): borde `edge` (DS: "campo activo") más anillo `focus-ring` de 3 px con separación. El labio se mantiene.
  - Error (C9): borde `danger-text`, labio `lip-neutral` (sin labio rojo); la ayuda se reemplaza por el texto de error en `danger-text` con `ExclamationIcon` delante (C2). Al editar el campo, vuelve a reposo y reaparece la ayuda. Se eligió `danger-text` porque `coral` sobre `surface` da 2,87:1 y no llega a 3:1 (cálculo del reporte, C9).
  - Deshabilitado (mientras espera al servidor): fondo `surface-2`, sin labio, texto `text-muted`, no editable.
  - Props (C8): `label`, `value`, `onChangeText`, `placeholder`, `helper`, `error`, `keyboardType`, `autoCapitalize`, `autoCorrect`, `autoComplete`, `textContentType`, `returnKeyType`, `onSubmitEditing`, `editable`, y un `ref` con `focus()` para el foco programático (H11).
  - Accesibilidad: la etiqueta visible es el nombre accesible; la ayuda o el error se anuncian como descripción; el error se anuncia como región viva `polite` (C17) y no depende solo del color (texto e ícono).
  - Error y deshabilitado: **sin referencia propia, propuesta del mapper** ajustada por C9. No usar `Overlay` (el DS lo prohíbe para errores).
- **Aviso rojo "No pudimos mandarte el código" (H3)** — el DS dice que "Carga y error" no usa rojo, pero el PO decidió rojo para este caso (aceptado en el reporte). **Resuelto (C1, C3, C4)**: `InlineNotice` `danger` (definido en H8) con título "No pudimos mandarte el código" y texto "Probá de nuevo en unos minutos.", en el lugar de aviso de evento encima de "Enviar código"; reemplaza al bloque de conexión y viceversa. Lo detalla H3.
- **Enlace en línea ("Términos", "Política de privacidad")** — el DS no define un enlace de texto subrayado. **Resuelto (C6, C7)**: `Text` anidado subrayado en `text` dentro de la frase en `text-muted`, `accessibilityRole="link"`, `hitSlop` hasta `tap-min`. Dirección en configuración; sin dirección, el toque no hace nada (PO). No es variante de botón.
- **Disposición con teclado abierto** — el DS no define manejo de teclado en formularios. Lo único con campo hoy es el `Overlay` de monto "Otro". **Resolución temporal sugerida**: contenido en `ScrollView` con el bloque inferior (nota legal, "Enviar código", "Ya tengo cuenta") dentro del mismo flujo desplazable y vista que evita el teclado, de modo que "Enviar código" sea alcanzable. Sin referencia con teclado abierto, propuesta del mapper.

## Tokens relevantes

- **Colores**: `bg` (fondo), `surface` (caja del campo), `surface-2` (campo deshabilitado y bloque de conexión), `text`, `text-muted` (bajada, ayuda, nota legal), `line-strong` (borde en reposo del campo), `edge` (campo activo), `danger-text` (borde, texto e ícono de error del campo, C9), `coral-soft` (fondo del aviso de mail no enviado), `brand` / `on-brand` / `lip-brand` (botón "Enviar código"), `lip-neutral` (labio del campo y del botón volver), `focus-ring`. Sin `forest`: la pantalla no tiene encabezado oscuro.
- **Tipografía**: título "Creá tu cuenta." en `display-lg` (36/40, 800, `display`); bajada en `body` (16/24) en `text-muted`; etiquetas "Apodo" y "Mail" en `body` 800 (C8); ayudas y errores en `body-sm` (14/20); valor del campo en `body` 600; botones en `display` 800 17 px (ya implementado en `Button`). Nada de `label` (no hay etiqueta en mayúsculas).
- **Espaciado y radios**: margen lateral `space-5` (20); separación entre campos y bloques `space-6`; etiqueta a caja `space-2`; caja a ayuda `space-2`; título a bajada `space-2`/`space-3`; nota legal a botón `space-3`; botón a "Ya tengo cuenta" `space-2`. Caja `radius-md`; botón `radius-md`; avisos `radius-lg` (C1). Alto de caja y botones ≥ `tap-min` (52).
- **Bordes, sombras y labios**: `border-w` 2 px para el campo; labio de 4 px (`lip-neutral`) bajo el campo, también en error; `lip-brand` en el botón. No hay `shadow-soft` en esta pantalla.

## Patrones de interacción y movimiento

- **Presión con labio**: `Button` ya lo resuelve (se hunde 4 px en 100 ms). El `TextField` no se hunde; solo cambia de borde al enfocar. Movimiento reducido: el `Button` ya aplica el hundimiento instantáneo; el campo no anima.
- **Cambio de estado del campo** (reposo, activo, error): sin transición animada, instantáneo en ambos modos. Al tocar "Enviar código" con errores, no hay sacudida ni vibración (la vibración es exclusiva de `AuraClose`).
- **Validar al tocar "Enviar código"** (C16 y punto 2 de "A confirmar", resueltos): si hay errores, se muestran los de los dos campos a la vez y el foco va al primer campo con error. No se filtran caracteres al escribir. El error se anuncia como región viva `polite` (C17).
- **Edición**: al editar el campo con error, se quita el rojo y reaparece la ayuda. Al editar el mail con A2 activo, el aviso se va y vuelven "Enviar código", "Ya tengo cuenta" y la línea de Términos (H4, C11).
- **Teclado**: apodo `default`, sin autocorrección ni capitalización automática impuesta (se muestra tal cual); mail `email-address`, `autoCapitalize="none"`, sin autocorrección; el "next/done" del apodo pasa al mail y el del mail intenta enviar (propuesta del mapper).
- **Cargando (C15)**: "Enviar código" con `busy`/`disabled` (mismo rótulo, sin spinner); campos no editables; botón volver, "Ya tengo cuenta" y los enlaces de Términos y Política deshabilitados; el volver del sistema en Android se ignora. Doble toque: un solo pedido (el botón deshabilitado lo garantiza; la idempotencia la cuida la capa de datos).
- **Transiciones de pantalla**: volver y avanzar a Código sin animación con movimiento reducido (H3/H11).
- **Botón volver del sistema (Android)**: igual que el botón volver (Entrada), salvo con un pedido en curso, donde se ignora (C15).

## Datos y autoridad del servidor

- Llega del servidor (vía puerto simulado, fase solo frontend): en esta historia, nada se necesita para dibujar la pantalla. Las respuestas al pedir el código (mail existente, apodo ocupado, envío aceptado o fallido) pertenecen a H3/H4.
- Datos locales de la pantalla: apodo y mail escritos; mail precargado (desde H6), formulario conservado (desde H11); dirección de Términos y de Política (configuración, pendiente).
- La app hace solo la validación de formato (cortesía) y la normalización del mail (recorte y minúsculas) antes de enviar. El apodo se envía y se muestra como lo escribió.
- La app nunca decide: unicidad del apodo, si el mail ya tiene cuenta, generación o validez del código, cuenta creada ni Pulsos iniciales (los acredita el servidor en H7).

## Textos de pantalla

- "Creá tu cuenta."
- "Elegí un apodo y poné tu mail. Te mandamos un código de 6 dígitos: no hace falta contraseña."
- "Apodo"
- "Es lo que ven tus amigos en el ranking."
- "Mail"
- "Solo lo usamos para mandarte el código." (se quitó "No se muestra a otros jugadores." por decisión del PO)
- "Al continuar aceptás los Términos y la Política de privacidad." ("Términos" y "Política de privacidad" como enlaces; oculta en A2)
- "Enviar código"
- "Ya tengo cuenta" (oculto en A2)
- Error de apodo: "Usá de 3 a 15 letras o números, sin espacios."
- Error de mail: "Revisá el mail, por ejemplo vos@mail.com."
- `accessibilityLabel` de volver: "Volver"
- Textos de otras historias que conviven en esta pantalla (se definen en H3/H4): "Ese apodo ya está en uso. Probá con otro."; aviso rojo con título "No pudimos mandarte el código" y texto "Probá de nuevo en unos minutos." (C3); "No pudimos conectarnos. Revisá tu conexión y probá de nuevo." y "Reintentar"; "Ya tenés una cuenta con este mail." con "Iniciar sesión".

## Riesgos y dudas

- Resueltas por el reporte de consistencia (26/11/2026), ya volcadas arriba: enlaces legales sin destino (no hacen nada, PO), "Ya tengo cuenta" en A2 (se oculta, PO C11), color del error del campo (C9), estilo de etiqueta y API del campo (C8), validar sin filtrar caracteres y foco al primer error (punto 2 y C16), foco programático (`ref.focus()`, C8), `TextField` compartido con H5 (definido acá).
- **Sin implementación del campo**: componentes verificados contra el DS y `components/ds/` real; `TextField` y `CodeInput` no existen todavía en el código.
- **Contraste del borde en reposo**: `line-strong` es decorativo según el DS; el límite del campo lo marcan el labio y el fondo `surface` sobre `bg`. En modo oscuro conviene verificar que el campo sea distinguible del fondo.
- **Registro en el DS**: `TextField`, `ExclamationIcon` y las extensiones de `Button` hay que sumarlos al DS al implementarlos (ver "Sigue abierto" del reporte).
