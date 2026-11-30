# Reporte de consistencia entre historias mapeadas (feature `crear-cuenta`)

Los conflictos se resolvieron el 26/11/2026 (PO e implementador) y las resoluciones ya están aplicadas en los 13 `component-map-HX.md` y, donde cambió un texto o un comportamiento, en `docs/crear-cuenta/02-historias/historias.md`. Cada conflicto lleva su línea "Resuelto (PO, 26/11/2026)" o "Resuelto (implementador, 26/11/2026)". Lo que sigue pendiente está en "Sigue abierto", al final.

Generado a partir de: component-map-H1, H2, H3, H4, H5, H6, H7, H8, H9, H10, H11, H12, H13 (13 mapas, todos nuevos; no hay mapeos anteriores de esta feature).
Fecha: 2026-11-26
Contexto aplicado: respuestas del PO del 26/11/2026 ("Preguntas para PO" y "Sigue abierto" de `docs/crear-cuenta/02-historias/historias.md`) como vinculantes; DS `Trivia_DS_completo.md`; token check contra `mobile/src/theme/tokens.ts` y `mobile/src/components/ds/button.tsx`.

Hecho verificado que ayuda a varios conflictos: en `tokens.ts`, `lip-coral` y `coral-deep` tienen el mismo valor (`#d93a52`). Y `Button` solo tiene `brand | neutral | ghost | coral`; `ghost` hoy es transparente y se pinta `surface-2` al presionar.

## Conflictos detectados

### C1: Bloque de aviso en línea (`InlineNotice`): nombre, variantes, forma
- **Historias involucradas**: H4, H5, H6, H8, H9, H10, H12, H13 (H2, H3 lo usan sin nombrarlo)
- **Qué pasa**: el mismo bloque se propone en 8 mapas con tres tonos (neutro `surface-2`, neutro con tilde, rojo `coral-soft`) y con parámetros distintos. Solo H4, H6, H8, H9, H12 le dan el nombre tentativo `InlineNotice`; H2, H3, H5, H10, H13 lo describen como "bloque" sin nombre.
- **En H4** (`component-map-H4.md`): `surface-2`, `radius-lg`, `space-4`, sin ícono (o "i" opcional en `text-muted`); explícitamente sin tilde.
- **En H5** (`component-map-H5.md`): `surface-2`, `radius-md`; aviso de sesión cerrada "sin ícono de tilde"; el bloque informativo de la referencia B sí lleva tilde.
- **En H6** (`component-map-H6.md`): `surface-2`, `radius-md`, ícono "i" nuevo de 24 px en `text-muted`, `space-3` ícono-texto.
- **En H13** (`component-map-H13.md`): `surface-2` con ícono (tilde de `check-icon` "o el que defina H5/H6").
- **En H8** (`component-map-H8.md`): rojo `coral-soft`, `radius-lg`, ícono de exclamación en `danger-text`, título en `danger-text` y texto en `text`.
- **En H9 / H12** (`component-map-H9.md`, `component-map-H12.md`): rojo `coral-soft`; H9 `radius-lg`, H12 `radius-md`; sin título.
- **En H3** (`component-map-H3.md`): rojo `coral-soft`, `radius-md`, texto completo en `danger-text`, sin ícono (alternativa: texto plano sin fondo). **En H10**: copia el de H8, sin título.
- **Por qué importa**: son una sola pieza. Con las propuestas actuales hay `radius-md` vs `radius-lg` para el mismo bloque, ícono vs sin ícono, texto del cuerpo en `text` (H8, H12) vs `danger-text` (H3, H5) y tilde vs "i" vs nada para los neutros. Además `InlineNotice` es un componente nuevo que el DS no define.
- **Opciones**:
  - (a) Un único `InlineNotice` con `tone: 'neutral' | 'danger'`, `icon` opcional y `title` opcional, definido una sola vez.
  - (b) Sin componente: bloque armado en cada pantalla (más divergencia posible).
  - (c) Dos componentes separados (aviso neutro y aviso de error).
- **Recomendación**: (a). Definir `radius-lg` (lo que muestran las referencias B y D, según H4 y H8), cuerpo siempre en `text`, título y ícono de tono en `danger-text` / `text-muted`. Decisión del PO sobre agregar al DS.
- **Resuelto (implementador, 26/11/2026):** se aplica la recomendación. Un solo `InlineNotice` (componente nuevo, se define en `component-map-H8.md`) con `tone: 'neutral' | 'danger'`, `title` opcional e `icon` opcional: `radius-lg`, relleno `space-4`, separación ícono-texto `space-3`, cuerpo en `body` 600 `text`. Neutro: fondo `surface-2`, sin título ni ícono (C2). Danger: fondo `coral-soft`, ícono de exclamación y título (`display` 800) en `danger-text`. Lo usan A2, B2, sesión cerrada, no coincide, D2, vencido y mail no enviado. Sumarlo al DS al implementarlo queda como pendiente (ver "Sigue abierto").

### C2: Ícono de los avisos (no hay exclamación, ni "i", ni error en `ds/`)
- **Historias involucradas**: H2, H3, H4, H5, H6, H8, H9, H12, H13
- **Qué pasa**: el DS solo tiene check, close, help, arrow-left, chevron-down. Cada mapa resuelve distinto.
- **En H8, H9, H12, H2** (los tres últimos "copian" a H8): ícono de exclamación circular nuevo, trazo, `danger-text`.
- **En H3**: reutilizar `close-icon` (cruz) pequeño, o ningún ícono.
- **En H6**: ícono "i" nuevo en `text-muted`. **En H4**: "i" opcional o ninguno. **En H13**: tilde de `check-icon`. **En H5**: tilde en el bloque informativo, sin ícono en la sesión cerrada.
- **Por qué importa**: se piden hasta tres íconos nuevos distintos (exclamación, "i", y reutilizar cruz/tilde), con significados cruzados (tilde = éxito en el DS, se usaría en un aviso de sesión cerrada en H13).
- **Opciones**: (a) crear dos íconos (exclamación para tono `danger`, "i" para `neutral`); (b) crear solo exclamación y no poner ícono en los neutros; (c) sin ícono en ningún aviso nuevo.
- **Recomendación**: (b). La referencia D muestra la exclamación (precedente visual); los neutros de A2/B2/sesión cerrada no necesitan ícono porque el texto basta y la tilde significa "ok". Excluir `close-icon` para error (significa cerrar). Decisión del PO.
- **Resuelto (implementador, 26/11/2026):** se aplica la recomendación. Un único ícono nuevo, `ExclamationIcon` (`exclamation-icon.tsx`, trazo y `currentColor` como los demás de `ds/`), en `danger-text`: va en los avisos `danger` y delante del texto de error de `TextField`. A2, B2 y sesión cerrada van sin ícono. No se crea ícono "i" y `close-icon` no se usa para errores. El bloque informativo "Tus partidas y tus pulsos siguen donde los dejaste." conserva su tilde (`check-icon`) porque así lo dibuja la referencia B.

### C3: Título del aviso rojo del código (H8 con título; H9, H10, H12 sin título)
- **Historias involucradas**: H8, H9, H10, H12
- **Qué pasa**: la referencia D tiene título + texto. El PO dio un texto con título solo para H8 ("Ese código no coincide" + "Revisalo o pedí uno nuevo. Te quedan N intentos."). Para D2 y vencido dio una frase. Las historias dicen "igual al de Código incorrecto" (H9) e "igual a D2" (H12).
- **En H8**: título + texto. **En H9**: una frase, sin título, "sujeta a revisión". **En H12**: una frase, sin título. **En H10**: aviso de fallo de envío sin título, "confirmar".
- **Por qué importa**: cuatro avisos rojos del mismo lugar de la pantalla, con dos formas distintas (con título y sin título). Es el mismo patrón de interacción en una misma pantalla.
- **Opciones**: (a) título + texto en todos (hay que inventar títulos para D2, vencido y envío fallido: no definidos por el PO); (b) sin título en todos y H8 junta el título en una frase; (c) dejar H8 con título y los demás sin (se ve la diferencia).
- **Recomendación**: pedir al PO que elija; sin esa respuesta, (c) respeta los textos del PO tal cual y no inventa copy, pero quedan dos formas del mismo bloque (relacionado con C1, que debe soportar `title` opcional). Necesita decisión del PO.
- **Resuelto (PO, 26/11/2026):** todos los avisos rojos llevan título + texto, partiendo las frases del PO sin copy nuevo:
  - No coincide: "Ese código no coincide" / "Revisalo o pedí uno nuevo. Te quedan N intentos."
  - D2: "Hiciste demasiados intentos" / "Pedí un código nuevo para seguir."
  - Vencido: "Ese código venció" / "Pedí uno nuevo para seguir."
  - Mail no enviado: "No pudimos mandarte el código" / "Probá de nuevo en unos minutos."

### C4: Mail no enviado (aviso rojo) y error de conexión ("Carga y error"): qué se muestra cuando coinciden y dónde
- **Historias involucradas**: H3, H5, H8, H9, H10, H11, H12
- **Qué pasa**: el DS define que "Carga y error" es neutro y sin rojo. El PO pidió rojo para el fallo del servicio de mails. Los dos bloques compiten por el mismo lugar y cada mapa los ubica y combina distinto.
- **En H3**: aviso rojo y bloque de conexión "ocupan el mismo lugar sobre el botón; nunca a la vez, el último pedido reemplaza al anterior".
- **En H5**: aviso rojo "bajo el campo (o inmediatamente encima de 'Enviar código')"; conexión encima del botón. No define la coincidencia.
- **En H8**: "dos bloques distintos: el aviso rojo arriba, el de conexión encima del botón" (conviven). Y las casillas rojas se conservan si falla la conexión.
- **En H12**: el bloque de conexión "encima del botón y reemplazando el aviso de vencido mientras dure". En H9: no define convivencia ("ver Riesgos").
- **En H10**: aviso rojo de fallo de envío "bajo las casillas, donde va el de H8", casillas no rojas; conexión encima del botón; "son dos casos distintos".
- **En H11**: solo menciona "Carga y error" sin ubicación para el formulario tras volver.
- **Por qué importa**: tres reglas distintas (reemplazar, convivir, reemplazar por tipo de estado) para el mismo choque. Además en Código hay hasta tres bloques posibles a la vez (aviso de H8/H9/H12 + fallo de envío + conexión + línea de espera).
- **Opciones**:
  - (a) Un único espacio de aviso por pantalla: el último evento reemplaza al anterior (H3).
  - (b) Conviven: aviso de estado (rojo) arriba y conexión encima del botón (H8).
  - (c) Distinguir: en formularios (a), en Código (b).
- **Recomendación**: (a) en todas las pantallas, con la salvedad de que en Código el aviso de estado (no coincide, agotados, vencido) es el estado de la pantalla y no se pisa por el de conexión: conexión reemplaza solo a avisos de eventos de envío. Sin una regla única esto se implementa distinto en cada pantalla. Necesita decisión del PO.
- **Resuelto (PO, 26/11/2026):** opción (a) con la salvedad recomendada. Un solo aviso de evento por pantalla, el último reemplaza al anterior (mail no enviado, conexión). En Código, el aviso de estado (no coincide, demasiados intentos, vencido) no se pisa: el error de conexión aparece aparte, encima del botón. Nunca más de dos avisos a la vez.

### C5: Fallo de envío al pedir código nuevo estando en D2, vencido o "no coincide": qué aviso queda
- **Historias involucradas**: H8, H9, H10, H12
- **Qué pasa**: el PO dijo (Sigue abierto 1) que el jugador sigue en Código y ve el aviso rojo "No pudimos mandarte el código...". En D2 y vencido ya hay un aviso rojo en el mismo lugar.
- **En H9**: "el jugador sigue en D2, aviso rojo 'No pudimos mandarte...'", sin decir si reemplaza o se apila con "Hiciste demasiados intentos...". **En H12**: "el mismo bloque rojo con 'No pudimos mandarte…'" (se entiende que reemplaza). **En H10**: el aviso "bajo las casillas, las casillas no se pintan de rojo" (en el estado normal de Código). **En H8**: no define qué pasa si falla el envío estando en "no coincide".
- **Por qué importa**: en D2 y vencido las casillas están rojas y bloqueadas; H10 dice que en el fallo de envío las casillas no son rojas (porque ahí el código escrito no era el problema). Los estados chocan: ¿casillas rojas o no? ¿Uno o dos avisos?
- **Opciones**: (a) el aviso de fallo de envío reemplaza al aviso del estado y las casillas conservan el estado; (b) se apilan los dos avisos; (c) el fallo reemplaza al aviso y las casillas vuelven a normal (salvo bloqueadas).
- **Recomendación**: (a), con lo mismo en H8, H9 y H12. Necesita decisión del PO (afecta tres mapas).
- **Resuelto (PO, 26/11/2026):** coherente con C4. El aviso de estado (no coincide, demasiados intentos, vencido) se queda y las casillas conservan su estado (rojas o bloqueadas). "No pudimos mandarte el código" va en el espacio de avisos de evento, encima del botón (el mismo lugar del error de conexión). Nunca más de dos avisos.

### C6: Enlace de texto subrayado: `ghost` vs variante de enlace faltante en el DS
- **Historias involucradas**: H2, H3, H4, H5, H6, H7, H8, H9, H10, H11, H12 ("Cambiar mail", "Ya tengo cuenta", "Crear cuenta", "Pedir otro código", Términos y Política)
- **Qué pasa**: la referencia dibuja enlaces de texto (algunos subrayados). El DS solo tiene cuatro variantes de `Button` y ninguna es enlace. Todos los mapas usan `ghost`, pero con tratamientos distintos del subrayado y del deshabilitado.
- **En H2**: `ghost` para "Ya tengo cuenta" (texto sin caja "equivale a ghost"); legales como texto subrayado en línea con `hitSlop`, sin variante.
- **En H4, H5, H6**: `ghost` sin mencionar subrayado ("se ve distinto de la imagen hasta que se decida", H4).
- **En H7**: `ghost` con "subrayado en el texto como ajuste visual del mapa, sin variante nueva", y, en Extender, "decisión del consistency-checker: prop `underline` o un `TextLink` liviano".
- **En H11**: `ghost`; "el subrayado queda como decisión del PO".
- **En H10**: verificar que un `ghost` deshabilitado no dibuje caja `surface-2` (en `button.tsx` el deshabilitado usa cara `surface-2`); si la dibuja, extensión menor.
- **En H8**: `ghost` "a confirmar en la consistencia entre historias".
- **Por qué importa**: sin una decisión, cada pantalla puede terminar con un enlace distinto (subrayado o no, con o sin caja al estar deshabilitado, con o sin `tap-min`). Cuatro de los mapas lo marcan como "a decidir".
- **Opciones**: (a) `ghost` sin subrayado en todos (sin cambios al DS; se aparta de la referencia); (b) `ghost` más prop `underline` en `Button` (extensión de un componente existente, sin quinta variante); (c) `TextLink` aparte para enlaces en línea y de pie.
- **Recomendación**: (b) para los enlaces de pie y (c) solo para los legales dentro de la frase (no pueden ser `Button`). En cualquier caso, resolver el `ghost` deshabilitado sin caja. Necesita decisión del PO (subrayado sí o no) y del implementador (alcance en `Button`).
- **Resuelto (PO, 26/11/2026):** se sigue la referencia. Enlaces de pie ("Ya tengo cuenta", "Crear cuenta", "Pedir otro código", "Cambiar mail" de Código incorrecto): `ghost` sin subrayado. "Cambiar mail" arriba a la derecha en Código: `ghost` con subrayado (prop `underline`). Términos y Política: texto subrayado en línea con área táctil ampliada (`hitSlop` hasta `tap-min`). El `ghost` deshabilitado no dibuja caja `surface-2`.

### C7: Enlaces legales (Términos, Política de privacidad) sin área táctil de `tap-min`
- **Historias involucradas**: H2, H3
- **Qué pasa**: H2 reconoce que no pueden medir `tap-min` dentro de una frase y propone `hitSlop`, marcando el riesgo. H3 propone "`ghost` inline o `Text` anidado" (dos opciones, mientras H2 descarta `ghost` para estos).
- **Por qué importa**: choca con la regla del DS de `tap-min` para todo control táctil, y las dos historias que dibujan la misma línea la resuelven distinto. El destino de los enlaces sigue pendiente (H2) y no hay respuesta del PO.
- **Opciones**: (a) `Text` anidado con `hitSlop` (H2); (b) línea separada con dos `ghost` a `tap-min`; (c) sin efecto hasta tener destino.
- **Recomendación**: (a) alineado con C6(c), con el destino configurable. Marcar a PO qué pasa al tocar sin destino (nada o aviso).
- **Resuelto (implementador, 26/11/2026):** se aplica la recomendación. "Términos" y "Política de privacidad" son `Text` anidado y subrayado, en `text`, con `accessibilityRole="link"` y `hitSlop` hasta llegar a `tap-min`; la dirección sale de configuración. Sin dirección, tocarlos no hace nada (punto 8 de "A confirmar", resuelto por el PO). Coherente con C6.

### C8: `TextField`: API y tipografía divergentes
- **Historias involucradas**: H2, H3, H5, H6, H11
- **Qué pasa**: las cinco proponen el mismo componente con detalles que no coinciden.
- **En H2**: props `etiqueta, valor, ayuda, error, teclado, editable, onFocus` (para el foco programático); etiqueta `body-sm`/`body` 800; texto de entrada en `body`.
- **En H3**: texto del valor en `display` 800 17 px; etiqueta `label`/body 500-800 (en el DS `label` es 12/16 en mayúsculas, H2 dice explícitamente que no se usa).
- **En H5**: props `label, value, onChangeText, placeholder, helper, error, keyboardType, autoCapitalize, editable, autoFocus`; etiqueta `body` 800; texto del valor en `body`.
- **En H6**: etiqueta `body` 800; sin props.
- **En H11**: necesita foco programático "con una ref o autofoco", propuesta con parámetro de navegación; H2 lo cubre con un `onFocus` (que es un evento, no una orden de foco) y H5 con `autoFocus` pero dice que "Foco automático: no".
- **Por qué importa**: el valor se dibujaría en `display` 800 17 (H3) o `body` (H2, H5), y el contrato de foco no está definido de una forma que sirva para H11 (`onFocus` no enfoca).
- **Opciones**: (a) unificar con `body` 600/800 (H2, H5, H6) y props en inglés estilo H5 más `ref`/`focus()` imperativo; (b) `display` 800 17 para el valor (H3).
- **Recomendación**: (a), y definir en un solo mapa (hoy hay dos propuestas de API, H2 y H5) la lista final de props incluyendo placeholder y un método de foco. Decisión del implementador/PO.
- **Resuelto (implementador, 26/11/2026):** se aplica la recomendación. `TextField` se define una sola vez en `component-map-H2.md`; H3, H4, H5, H6, H11 y H13 lo referencian. Etiqueta en `body` 800 `text`, valor en `body` 600 `text`, placeholder en `text-muted`, ayuda y error en `body-sm`. Props: `label`, `value`, `onChangeText`, `placeholder`, `helper`, `error`, `keyboardType`, `autoCapitalize`, `autoCorrect`, `autoComplete`, `textContentType`, `returnKeyType`, `onSubmitEditing`, `editable`, más un `ref` con `focus()` para el foco programático de H11 (sin `autoFocus` ni `onFocus` como contrato de foco).

### C9: `TextField` en error: color del borde y del labio, ícono
- **Historias involucradas**: H2, H3, H5, H6
- **Qué pasa**: el DS no define el error de campo. Cada mapa propone otra cosa.
- **En H2**: borde `coral` + labio `lip-coral`; texto en `danger-text` con ícono; si el borde `coral` no cumple 3:1, usar `danger-text` como borde (pendiente de verificar en la tabla de contraste).
- **En H3**: borde y labio `coral`/`lip-coral`; texto `danger-text` con ícono de error (`close-icon` o solo texto).
- **En H5**: borde y texto en `danger-text` sobre `bg` (sin `coral`, sin labio rojo); sin ícono, con `accessibilityHint`.
- **En H6**: "rojo" sin token.
- **Por qué importa**: el mismo estado con tres tokens de borde distintos (`coral`, `danger-text`, indefinido). Mientras que `CodeInput` en error usa `lip-coral` (H7, H8, H12) y el campo lo acompañaría.
- **Opciones**: (a) borde y labio `coral`/`lip-coral` (como las casillas de código); (b) borde `danger-text`, sin labio rojo.
- **Recomendación**: (a) para igualar el error de las casillas de código (referencia D) y verificar el contraste `coral` 3:1 contra `surface` en la tabla de la sección 5 del DS antes de implementar; si no pasa, (b). Decisión del PO/implementador.
- **Resuelto (implementador, 26/11/2026):** se aplica la recomendación con su alternativa. La tabla de la sección 5 del DS no trae `coral` sobre `surface`; calculado con los valores de `tokens.ts`, `coral` (`#ff6378`) sobre `surface` claro (`#ffffff`) da 2,87:1 y no llega a 3:1. Por la regla de la recomendación va (b): borde `danger-text` (5,83:1 en claro, 7,29:1 en oscuro), labio `lip-neutral` sin rojo, texto de error en `danger-text` con `ExclamationIcon`. Las casillas de código usan `coral-deep` + `lip-coral` (C13): `coral-deep` da 4,49:1 en claro y 3,52:1 en oscuro sobre `surface`. Conviene sumar estos pares a la tabla de contraste del DS.

### C10: Aviso neutro de sesión cerrada: dónde va y si reemplaza o se apila con el bloque informativo de la referencia B
- **Historias involucradas**: H5, H6, H13
- **Qué pasa**: el aviso "Tu sesión se cerró. Entrá de nuevo con tu mail." (neutro) y B2 comparten pantalla con el bloque informativo "Tus partidas y tus pulsos siguen donde los dejaste." (con tilde).
- **En H5**: sesión cerrada "entre la bajada y el campo", sin tilde; el bloque informativo se apila "sin ocultarse, salvo B2".
- **En H13**: sesión cerrada "entre el campo Mail y el botón", con ícono (tilde o el de H5/H6), y "reemplaza al bloque 'Tus partidas...' mientras el aviso está visible".
- **En H6**: B2 "reemplaza" al bloque informativo (mismo lugar), con "i".
- **Por qué importa**: dos mapas ubican el mismo aviso en lugares distintos (antes del campo / después del campo) y uno lo apila y el otro lo reemplaza. Además "tus partidas siguen donde las dejaste" queda al lado de "tu sesión se cerró": una contradicción que H6 usa como razón para B2 pero no se aplica en H5.
- **Opciones**: (a) reemplaza al bloque informativo en los dos (como B2); (b) se apila arriba del campo; (c) se apila entre campo y botón.
- **Recomendación**: (a) con posición entre campo y botón, igual que B2 y A2. Decisión del PO.
- **Resuelto (PO, 26/11/2026):** opción (a). El aviso de sesión cerrada ocupa el lugar del bloque "Tus partidas y tus pulsos siguen donde los dejaste." (debajo del campo Mail) y lo reemplaza mientras está visible, igual que B2. Iniciar sesión tiene un solo lugar de aviso con tres variantes: bloque normal, B2 y sesión cerrada.

### C11: Simetría A2 (H4) y B2 (H6): qué se oculta y qué se mantiene
- **Historias involucradas**: H2, H4, H5, H6
- **Qué pasa**: en B2 el PO dijo que el enlace inferior "Crear cuenta" sigue presente y hace lo mismo que el principal. En A2 la historia solo dice que cambia el principal.
- **En H4** (propuesta del mapper): oculta el enlace "Ya tengo cuenta" **y** la línea de términos mientras A2 esté activo.
- **En H2**: propone dejar "Ya tengo cuenta" en A2 ("como B2 mantiene 'Crear cuenta'").
- **En H6**: mantiene el enlace "Crear cuenta" (decisión del PO) y reemplaza el bloque informativo por el aviso (propuesta del mapper); acepta el duplicado.
- **Por qué importa**: A2 y B2 son el mismo patrón de interacción; hoy uno oculta el enlace duplicado y el otro lo mantiene por orden del PO. H2 contradice a H4. La línea de términos sí tiene lógica propia (no se manda código), pero en B2 no hay equivalente.
- **Opciones**: (a) mantener el enlace en A2 (igual que B2) y ocultar solo los términos; (b) ocultar el enlace y los términos en A2 (H4); (c) ocultar el enlace duplicado en los dos (cambiaría una decisión del PO).
- **Recomendación**: (a), por simetría con lo que ya decidió el PO para B2 y porque no requiere inventar. Necesita confirmación del PO.
- **Resuelto (PO, 26/11/2026):** opción (c). El PO no había decidido mantener "Crear cuenta" en B2 (lo había agregado la actualización de historias). Mientras A2 o B2 están visibles se oculta el enlace de pie repetido ("Ya tengo cuenta" en A2, "Crear cuenta" en B2), mismo criterio que la pregunta 13. En A2 también se oculta la línea de Términos. Al editar el mail, el aviso se va y todo vuelve.

### C12: A2 y B2 con apariencia distinta (ícono, radio) pese a ser el mismo patrón
- **Historias involucradas**: H4, H6
- **Qué pasa**: A2 `radius-lg` sin ícono (o "i" opcional); B2 `radius-md` con "i" obligatoria. Ambos neutros `surface-2`, mismo lugar. Es un caso concreto de C1 y C2 que afecta al par que el PO pidió revisar.
- **Recomendación**: resolver junto con C1 y C2 (mismo bloque `InlineNotice` neutral); no hace falta decisión aparte.
- **Resuelto (implementador, 26/11/2026):** se aplica la recomendación. A2 y B2 son el mismo `InlineNotice` `neutral`: `surface-2`, `radius-lg`, sin ícono, en el lugar de aviso bajo el campo Mail.

### C13: `CodeInput`: color y estados (completa verde, activa, error, bloqueada, vencida)
- **Historias involucradas**: H7, H8, H9, H10, H12
- **Qué pasa**: el componente es uno solo pero cada mapa lo describe con estados y tokens ligeramente distintos.
- **En H7**: reposo `line-strong`+`lip-neutral`; activa `edge`; **completa** borde `brand-deep` + `lip-brand` (de la referencia C); error `coral`/`danger-text`; bloqueada (cargando). Propone alternativa `edge` si el PO prefiere un solo `brand`.
- **En H9**: reposo, foco (`edge` **con labio `lip-brand`**), error (`danger`), bloqueado; "el labio rojo es un token a confirmar". No menciona "completa".
- **En H8**: error con `coral-deep`/`lip-coral`; al salir, "borde y labio verdes en las completas, `edge` en la activa".
- **En H12**: borde `coral` y labio `lip-coral` para error/bloqueada; estado `expired` propio; completa `brand-deep`.
- **En H10**: borde y labio rojos en H8 y "modo bloqueado (H9/H12)"; vaciado programático con foco a la primera casilla.
- **Por qué importa**: (1) el nombre del estado de "vencido/agotado" cambia (`expired`, bloqueada, `disabled`, error no editable). (2) el labio de foco: `lip-neutral` (H7) vs `lip-brand` (H9). (3) `danger` (H9) no es un token; `coral-deep` y `lip-coral` son el mismo valor (verificado), así que (H8, H12) ya coinciden en color aunque no en nombre. (4) La casilla completa verde convive con el principal `brand`.
- **Opciones**: (a) un solo conjunto de estados: `idle`, `active`, `filled`, `error` (editable), `locked` (no editable; en rojo en D2/vencido), `loading`; (b) estados separados por pantalla.
- **Recomendación**: (a), con labio de foco igual al de reposo (neutro) y rojo con `coral`/`lip-coral` (sin `danger`). Decisión del implementador; el punto del verde va en C14.
- **Resuelto (implementador, 26/11/2026):** se aplica la recomendación. `CodeInput` (se define en `component-map-H7.md`) tiene un solo juego de estados: `idle` (borde `line-strong`, labio `lip-neutral`), `active` (borde `edge`, labio `lip-neutral`), `filled` (borde `brand-deep`, labio `lip-brand`, C14), `error` (editable; borde `coral-deep`, labio `lip-coral`), `locked` (no editable, sin foco ni teclado; mismo rojo en D2 y vencido) y `loading` (no editable mientras espera al servidor, conserva el aspecto que tenía). Dentro de la familia `coral`, el borde va en `coral-deep` y no en `coral` por el contraste calculado en C9 (`coral-deep` y `lip-coral` tienen el mismo valor, `#d93a52`). No se usa `danger` (no es token).

### C14: Casilla completa en verde (`brand-deep` + `lip-brand`) frente a "un color fuerte por pantalla"
- **Historias involucradas**: H7, H8, H12 (H9 no la usa)
- **Qué pasa**: la referencia C pinta las 6 casillas completas con borde y labio verdes, pero la pantalla ya tiene el `Button` `brand` "Entrar". El DS reserva `brand-deep` para la opción elegida y `edge` para borde con significado, y no define "campo completo".
- **En H7**: sigue la imagen (`brand-deep` + `lip-brand`) y lo anota como duda, con alternativa `edge`. **En H8 y H12**: asumen ese verde en el estado normal sin cuestionarlo.
- **Por qué importa**: choca con el principio del DS "un color fuerte por pantalla". En el estado "completa", el verde de las casillas compite con el principal. La referencia manda sobre el detalle visual (prioridad entre fuentes).
- **Opciones**: (a) seguir la referencia (verde); (b) `edge` y sin verde.
- **Recomendación**: (a) por la jerarquía de fuentes (la referencia manda sobre el detalle visual), registrando la excepción en el DS. Necesita decisión del PO.
- **Resuelto (PO, 26/11/2026):** opción (a). Las casillas completas usan `brand-deep` + `lip-brand` como la referencia C; es el mismo verde de marca que "Entrar", así que cuenta como un solo color fuerte. Se registra en el DS al implementar `CodeInput`.

### C15: Comportamiento de los controles mientras hay un pedido en curso (`busy`)
- **Historias involucradas**: H2, H3, H5, H6
- **Qué pasa**: la regla del DS es que el botón que espera queda deshabilitado con el mismo rótulo. Pero qué pasa con los demás controles no coincide.
- **En H3**: campos no editables; botón volver deshabilitado "igual que el resto" (a confirmar). **En H2**: campos no editables; no dice nada de volver ni de "Ya tengo cuenta".
- **En H5**: el enlace "Crear cuenta" queda activo y navegar cancela la respuesta pendiente (a confirmar), pero "Enviar código" `busy`.
- **En H6**: campo no se edita; el enlace "Crear cuenta" no se menciona.
- **Por qué importa**: en Crear cuenta el volver y "Ya tengo cuenta" se deshabilitan (H3) y en Iniciar sesión el equivalente queda activo (H5), con riesgo de pedido huérfano.
- **Opciones**: (a) todo deshabilitado salvo nada (H3); (b) navegación activa y se cancela el pedido (H5).
- **Recomendación**: una sola regla para las dos pantallas; (b) es más amable (no atrapa al jugador), pero requiere cancelar en la capa de datos. A decidir (PO).
- **Resuelto (PO, 26/11/2026):** opción (a) en todas las pantallas. Mientras un pedido está en curso, el botón queda `busy` y se deshabilitan campos, botón volver y enlaces; el volver del sistema en Android se ignora. Motivo: un mail ya enviado no se puede cancelar, y salir a mitad dejaría un código vigente que la app no registra.

### C16: Foco tras un error o un cambio de estado
- **Historias involucradas**: H2, H3, H5, H8, H9, H10, H11
- **Qué pasa**: cada mapa propone su propia regla.
- **En H2**: foco al primer campo con error al tocar "Enviar código" (a confirmar). **En H3**: "foco al primer elemento con error" (sugerencia); tras apodo ocupado, foco en el campo (a confirmar). **En H5**: sin foco automático al entrar; sin definir en error.
- **En H8**: foco queda en `CodeInput`; el aviso se anuncia sin mover el foco. **En H9**: el teclado numérico se cierra y las casillas no reciben foco. **En H10**: tras el reenvío, foco a la primera casilla con teclado abierto.
- **Por qué importa**: reglas de foco independientes, algunas mutuamente en tensión (H8 mantiene foco en casillas con error editable; H9 lo quita en D2; H10 lo reabre). Ninguna tiene respuesta del PO.
- **Recomendación**: listar la regla de foco por estado en un solo lugar. Dejarlo como "a confirmar" del PO (ver sección A confirmar).
- **Resuelto (implementador, 26/11/2026):** se aplica la recomendación. Esta es la regla única de foco; los mapas la referencian:
  - Al entrar a Crear cuenta o Iniciar sesión: sin foco automático. Excepción: si se llega con "Cambiar mail", foco en el campo Mail con el teclado abierto (H11, con `ref.focus()`).
  - Errores de formato al tocar "Enviar código": se muestran todos a la vez y el foco va al primer campo con error (H2).
  - Apodo ocupado (respuesta del servidor): foco en el campo Apodo (H3).
  - Avisos (A2, B2, sesión cerrada, mail no enviado, error de conexión): el foco no se mueve y el teclado no se cierra a la fuerza; se anuncian como región viva `polite` (C17).
  - Código, "no coincide" (H8): el foco sigue en `CodeInput` con el teclado abierto.
  - Código, D2 y vencido (H9, H12): el teclado se cierra y las casillas no reciben foco.
  - Código, reenvío exitoso (H10, y al salir de D2 o vencido): casillas vacías, foco en la primera con el teclado numérico abierto.
  - Código, error de conexión: el foco no se mueve; las casillas se desbloquean (H7).
  - Mientras hay un pedido en curso (C15), nada recibe foco nuevo.

### C17: Anuncio para lectores de pantalla de avisos y de la cuenta regresiva
- **Historias involucradas**: H3, H4, H5, H6, H7, H8, H10
- **Qué pasa**: H4 y H5 piden `accessibilityRole="alert"` (que es asertivo) mientras H3, H4, H6, H8 piden región viva "polite". H4 combina `alert` con `polite`. La cuenta regresiva: H7 "a definir", H10 "al cambiar de estado y como mucho cada 10 a 15 s".
- **Por qué importa**: mismo patrón con dos niveles de urgencia; el DS no define nada.
- **Recomendación**: `polite` en todos los avisos (ninguno es urgente) y cuenta regresiva según H10. A confirmar.
- **Resuelto (implementador, 26/11/2026):** se aplica la recomendación. Todos los avisos (neutros, rojos, conexión y errores de campo) se anuncian como región viva `polite` (`accessibilityLiveRegion="polite"` en Android, `AccessibilityInfo.announceForAccessibility` en iOS); no se usa `accessibilityRole="alert"`. La línea de espera se anuncia al cambiar de estado (aparece la espera, "Te mandamos otro código.", "ya se puede pedir otro") y, mientras descuenta, como mucho cada 15 s (valor ajustable).

### C18: Bajada de Código: con o sin "Puede tardar un minuto." en los estados de error
- **Historias involucradas**: H7, H8, H9, H12
- **Qué pasa**: el PO fija la bajada sin "Puede tardar un minuto." solo para H8 (Código incorrecto). H9 y H12 la omiten por analogía con la imagen D, sin respuesta del PO propia.
- **Por qué importa**: texto divergente entre estados de la misma pantalla.
- **Recomendación**: confirmar con el PO que se omite también en D2 y vencido (probable, pero está inferido).
- **Resuelto (implementador, 26/11/2026):** se omite "Puede tardar un minuto." en D2 y vencido, igual que en Código incorrecto. Base: el PO dijo que D2 es "igual al de Código incorrecto" y que vencido tiene "el mismo formato que D2" (respuestas 19 y 20). Si el PO quiere otra bajada, es un cambio de texto puntual.

### C19: Estado de "Cambiar mail" abajo vs arriba y simetría del encabezado
- **Historias involucradas**: H7, H8, H9, H11, H12
- **Qué pasa**: coherente (arriba en Código normal; abajo en error, D2, vencido). Solo H11 y H12 señalan que D2 y vencido no tienen referencia y heredan la posición de D. No hay divergencia, pero depende de la asunción del mapper. Va a "A confirmar".
- **Resuelto (implementador, 26/11/2026):** se mantiene la asunción: en D2 y vencido "Cambiar mail" va abajo, como en Código incorrecto (mismo formato, respuestas 19 y 20 del PO y pregunta 13). Abajo es `ghost` sin subrayado; arriba, en Código normal, `ghost` con `underline` (C6).

## Violaciones de reglas del DS o del MVP

- **H2, H3, H5, H8, H9, H10, H12** (aviso rojo en pantalla): el DS dice que "Carga y error" no usa rojo y que `Overlay` nunca se usa para errores. Los mapas usan `coral-soft` + `danger-text` para avisos de error del jugador o del servicio de mails. No es violación estricta porque el PO lo decidió (respuestas 24 y Sigue abierto 1), pero el DS no lo lista como caso de rojo; H12 lo señala. Sección 1 "Color" del DS (`coral` solo para lo que se corrige): sumar el caso a "Voz y contenido". Evitar el rojo en el fallo de envío de mail por servicio podría chocar con "sin culpa": el texto "No pudimos mandarte el código" no culpa, ok.
  - **Aceptado (decisión del PO, 26/11/2026):** el rojo del aviso de mail no enviado y de los avisos de Código es decisión del PO (respuesta 24, Sigue abierto 1 y C3). No se corrige en los mapas; queda pendiente sumar el caso a "Color" / "Voz y contenido" del DS.
- **H2** (enlaces legales sin `tap-min`): cualquier control táctil mide al menos `tap-min` (52 px) según el DS (accesibilidad); el mapa lo reconoce y usa `hitSlop`. Riesgo ya señalado (ver C7). **Resuelto** con C6 y C7: `hitSlop` hasta `tap-min`.
- **H7, H8, H12** (casilla completa verde junto a `brand` "Entrar"): "un color fuerte por pantalla" (sección 1 del DS); ver C14. **Resuelto por el PO** en C14 (cuenta como un solo color fuerte).
- **H9** (`danger` como borde): no existe token `danger` (sí `danger-text`, `coral`, `coral-deep`, `lip-coral`). Mapear a un token existente al implementar (ver C13). **Corregido en el mapa:** borde `coral-deep` y labio `lip-coral`.
- **H3** (`close-icon` como ícono de error): la cruz tiene otro significado en el DS (cerrar); ver C2. **Corregido en el mapa:** `ExclamationIcon`.
- **H1** (`AuraRing` con "?" en `aura?: number | string`): no es violación; extensión de un componente existente. Solo H1 la pide; no hay choque. Sigue como decisión abierta del mapa H1.
- **Sin violaciones** de: más de un `Button` `brand` por pantalla (todos los mapas cuidan uno por estado; verificado en A2/B2, en el estado "no coincide" donde "Entrar" desaparece y en D2/vencido), variantes de botón fuera de las cuatro, signo en pulsos (no hay montos en esta feature), festejos fuera de `AuraClose` (ninguno; todos dicen sin festejo ni vibración), "apuesta/monedas" en textos (ninguno), la app calculando economía o recibiendo respuestas correctas (no aplica; los Pulsos iniciales los acredita el servidor), animaciones sin versión para movimiento reducido (todas las transiciones son instantáneas o dicen "sin animación con movimiento reducido").

## A confirmar

1. **Foco automático** (C16): sin respuesta del PO sobre qué recibe el foco tras errores; H5 dice "no" al entrar, H11 pide foco en el mail solo con "Cambiar mail".
   - **Resuelto (implementador, 26/11/2026):** se aplica la regla única de C16.
2. **Validación en Crear cuenta**: H2 propone que "Enviar código" con errores lleve el foco al primer campo con error y que no se filtren caracteres al escribir. Sin respuesta del PO.
   - **Resuelto (implementador, 26/11/2026):** se aplica la propuesta de H2: se valida solo al tocar "Enviar código", sin filtrar caracteres al escribir, y el foco va al primer campo con error.
3. **Retomar en D2 sin conexión** (H9, H13): el estado D2 (0 intentos) lo sabe el servidor; sin conexión, la app solo decide por la hora de envío. Probable: casillas normales y D2 al enviar. Pendiente del PO.
   - **Resuelto (PO, 26/11/2026):** la app guarda, junto con la hora de envío, los intentos restantes cada vez que el servidor responde. Al reabrir retoma el mismo estado, D2 incluido (casillas bloqueadas), con o sin conexión.
4. **Posición de "Cambiar mail" en D2 y vencido** (C19): heredada de la referencia D, sin referencia propia.
   - **Resuelto (implementador, 26/11/2026):** ver C19.
5. **Bajada sin "Puede tardar un minuto." en D2 y vencido** (C18).
   - **Resuelto (implementador, 26/11/2026):** ver C18.
6. **Si "Reintentar" reenvía el código ya escrito o solo desbloquea** (H7).
   - **Resuelto (PO, 26/11/2026):** "Reintentar" vuelve a enviar el código ya escrito en las casillas; un envío fallido por conexión no descuenta intentos.
   - Sigue abierto: el reporte no da recomendación. Ver "Sigue abierto".
7. **Frecuencia de anuncio de la cuenta regresiva** (H7 "a definir", H10 propuesta).
   - **Resuelto (implementador, 26/11/2026):** ver C17.
8. **Qué pasa al tocar Términos y Política sin dirección** (H2, H3): nada o un aviso.
   - **Resuelto (PO, 26/11/2026):** mientras no haya dirección, tocarlos no hace nada (se ven subrayados, sin aviso). Los textos son obligatorios antes de publicar en las tiendas.
9. **Almacenamiento de la sesión** (H13): el MVP indica `AsyncStorage`; la historia pide "guardarla de forma segura" (`expo-secure-store`). Discrepancia señalada por H13.
   - **Resuelto (PO, 26/11/2026):** la sesión se guarda cifrada: clave en `expo-secure-store` y la sesión cifrada en `AsyncStorage` (por el límite de tamaño de `expo-secure-store`). Aplica al conectar Supabase real; en la fase solo frontend no cambia nada.
10. **Valores de configuración**: H13 compara la hora de envío con 10 minutos "configurable" en la app; H10 deja los 60 s en configuración; H8, H9, H12 mencionan "5 intentos", "5º intento" y "30 mails por hora" como datos del servidor. Confirmar que ninguno se fije como constante en la app (en la fase solo frontend, que vengan del adaptador simulado o de configuración) y de dónde sale el 10 min de H13.
   - **Resuelto (implementador, 26/11/2026):** ningún valor queda fijo en la app. Los 10 min de H13 son la caducidad del código, valor de configuración (Notas generales de `historias.md` y Sigue abierto 3 del PO); los 60 s, los 5 intentos y los 30 mails por hora vienen del servidor (en la fase solo frontend, del adaptador simulado o de configuración).
11. **Textos con tipeo de la referencia**: ya corregidos de forma coherente en todos los mapas ("¿Qué tanto confiás en tu conocimiento?", "Crear cuenta" en vez de "Crear una cuenta"). H10 dice "decisión del PO, sin tilde corregida" para el texto "No pudimos mandarte el código. Probá de nuevo en unos minutos."; el texto es idéntico en H3, H5, H9, H10 y H12, así que solo aclarar esa nota.
   - **Resuelto (implementador, 26/11/2026):** se quitó la nota confusa de H10. Por C3 el texto ahora va partido en título "No pudimos mandarte el código" y texto "Probá de nuevo en unos minutos.", igual en todos los mapas.
12. **Mail precargado**: H5 y H6 coinciden (normalizado); H13 depende de conservar el mail de la sesión anulada (si no está, campo vacío).
   - **Resuelto (implementador, 26/11/2026):** se aplica lo de H13: si la app conserva el mail de la sesión anulada, lo precarga; si no, el campo queda vacío y el aviso de sesión cerrada se muestra igual.
13. **Revertir el mail en A2** (H4): "cualquier cambio de valor normalizado respecto del mail enviado" frente a "cualquier edición"; propuesta del mapper.
   - **Resuelto (implementador, 26/11/2026):** se aplica la propuesta del mapper: A2 (y B2) se van en cuanto el valor normalizado del mail difiere del que disparó el aviso, y no vuelven solos aunque el jugador reescriba el mismo mail (hace falta enviar de nuevo).

## Sin conflictos detectados (revisado explícitamente)

- Textos de pantalla: "Creá tu cuenta.", "Volvé a jugar.", "Revisá tu mail.", errores de apodo y mail, "Ya tenés una cuenta con este mail.", "No encontramos una cuenta con este mail.", "Tu sesión se cerró. Entrá de nuevo con tu mail.", "Hiciste demasiados intentos...", "Ese código venció...", "Te mandamos otro código.", "Podés pedir otro código en m:ss.", "Pedir otro código" (enlace) / "Pedir un código nuevo" (principal), "Cambiar mail" y el error de conexión del DS: idénticos entre mapas. Sin "Libre" vs "Otro" ni "Pulsos/pulsos" divergentes.
- Autoridad del servidor: todos los mapas asignan al servidor (existencia del mail, unicidad del apodo, código, intentos, vencimiento, espera de 60 s, Pulsos iniciales) y a la app solo la validación de formato, la normalización del mail y la decisión local Código/Entrada de H13 (reconocida por H9, H12 y H13). Sin divergencia.
- Botón volver `neutral` cuadrado con `ArrowLeftIcon` y `accessibilityLabel` "Volver": igual en todas las pantallas.
- Un `Button` `brand` por pantalla y rótulo cambiante ("Enviar código" → "Iniciar sesión" / "Crear cuenta"; "Entrar" → "Pedir un código nuevo"): coherente.
- Movimiento reducido: todos los estados cambian sin animación; sin vibración ni sonido.
- Error de conexión: el mismo bloque "Carga y error" (`surface-2`, `text-muted`, `neutral` "Reintentar") encima del botón que falló en H3, H5, H7, H8, H9, H10, H12 (la divergencia es solo de coincidencia con avisos, ver C4).

## Resumen
- Historias revisadas: 13 (H1 a H13)
- Conflictos: 19 (C1 a C19; de ellos, C12 y C19 se resuelven con otros conflictos o son solo una asunción, C14 y C3 son decisión de producto)
- Violaciones de reglas: 5 puntos (ninguno es una violación dura; 2 son casos de DS que el PO ya decidió: rojo en aviso de servicio y casilla verde)
- A confirmar: 13
- Requieren decisión del PO: C3, C4, C5, C6 (subrayado), C10, C11, C14, C15 y los puntos 3, 8 y 9 de "A confirmar". El resto (C1, C2, C7, C8, C9, C13, C16, C17) puede cerrarlo el implementador con la recomendación indicada.
- Estado al 26/11/2026: los 19 conflictos están resueltos (PO: C3, C4, C5, C6, C10, C11, C14, C15; implementador: C1, C2, C7, C8, C9, C12, C13, C16, C17, C18, C19) y aplicados a los mapas. De "A confirmar" queda abierto solo el punto 6.

## Sigue abierto

1. ~~**"Reintentar" en Código** (punto 6, H7)~~: resuelto por el PO el 26/11/2026 (reenvía el código ya escrito, sin descontar intentos).
2. **Registrar en el DS** al implementar: `InlineNotice` (C1), `TextField` (C8, C9), `CodeInput` con la casilla completa verde (C13, C14), `ExclamationIcon` (C2), la prop `underline` y el `ghost` deshabilitado sin caja en `Button` (C6), el rojo en avisos de mail no enviado y de Código ("Color" / "Voz y contenido") y los pares de contraste `coral` y `coral-deep` sobre `surface` en la tabla de la sección 5.
3. **Textos de Términos y Política de privacidad**: siguen sin dirección; tocarlos no hace nada hasta tenerla. Son obligatorios antes de publicar en las tiendas.
4. **Foco al entrar a Código** (H7): ningún mapa lo define y la regla de C16 no lo cubre. A decidir al implementar o con el PO.
5. **Dudas propias de cada mapa que no son conflictos entre historias** (siguen marcadas en sus "Riesgos y dudas"): H1 (lectura del tagline, "?" del `AuraRing`, tamaño de la bajada, contraste en oscuro); H4 (aviso tapado por el teclado); H7 (Inicio simulado con los Pulsos iniciales); H8 (que el simulado devuelva intentos restantes y no usados); H10 (reintentos rápidos contra el límite de 30 mails por hora); H11 ("Enviar código" con la espera corriendo al volver sin cambiar el mail; guardar el origen del flujo al retomar); H12 (estado al volver de "Cambiar mail" con el código vencido); H13 (pantalla de arranque o splash, sesión perdida a mitad de una acción).
