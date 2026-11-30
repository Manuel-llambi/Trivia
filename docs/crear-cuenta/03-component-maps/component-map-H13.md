# Component Map: H13 - Seguir con la sesión iniciada al volver a abrir la app

> Actualizado el 26/11/2026 con las resoluciones de `_consistency-report.md` (PO e implementador).

## Resumen de la historia
- **Descripción**: Como jugador con cuenta, quiero seguir con la sesión iniciada aunque cierre la app, para no tener que pedir un código cada vez que entro.
- **Referencias visuales**: sin referencia (no tiene pantalla propia; decide qué pantalla se abre).
- **Reglas de producto**: sesión persistente con renovación y rotación; sigue activa en paralelo en otro dispositivo; cierre de sesión explícito fuera de alcance.
- **Criterios de aceptación**:
  - Sesión válida guardada: se salta Entrada y se abre el Inicio.
  - Sin sesión pero con código pedido que todavía vale (menos de 10 minutos): se abre Código con el mail y los intentos restantes guardados (H7); si eran 0, en D2 (PO, punto 3).
  - Sin sesión y sin código vigente: Entrada (H1).
  - Sin conexión y con sesión guardada: se abre el Inicio sin cerrar la sesión; lo que no carga muestra el error de conexión del DS con reintento.
  - Sesión vencida o anulada, al abrir o en medio del uso (en el siguiente pedido de datos): Iniciar sesión (H5) con el mail precargado y el aviso neutro "Tu sesión se cerró. Entrá de nuevo con tu mail."
  - Iniciar sesión en otro teléfono no cierra esta sesión. No hay botón de cerrar sesión.
- **Criterios de experiencia**: sin parpadeo de Entrada antes de saltar al Inicio; aviso de sesión cerrada neutro, sin rojo ni culpa.
- **Casos borde**: reinstalar = sin sesión, Entrada. Sin conexión, sin sesión y con código pendiente: la app decide sola con la hora de envío guardada (menos de 10 min abre Código en el estado guardado; al enviar sin conexión, error de conexión del DS sin descontar intentos; 10 min o más, Entrada) (PO, 26/11/2026).
- **Dependencias**: H1, H5, H7.
- **Prioridad**: alta.

Respuestas del PO (26/11/2026) que mandan: preguntas 22 y 23, "Sigue abierto" 3 y, del reporte de consistencia, C10 y los puntos 3 y 9 de "A confirmar".

## Referencias revisadas
- `Referencias-y-definiciones/crear-cuenta-nueva/0. Entrada@2x.png` — la pantalla que NO debe verse con sesión válida ni parpadear. Bloque superior oscuro con ilustración, "Umbral", bajada, `brand` "Empezar" y botón blanco "Iniciar sesión".
- `Referencias-y-definiciones/crear-cuenta-nueva/B. Iniciar sesión@2x.png` — destino del aviso "Tu sesión se cerró." Tiene campo "Mail", ayuda y un bloque `surface-2` con tilde ("Tus partidas y tus pulsos siguen donde los dejaste."): ese es el lugar que ocupa el aviso neutro (PO, C10). Se quita el enlace superior "Crear cuenta" y "Crear una cuenta" pasa a "Crear cuenta" (PO, preg. 13).
- Las referencias A, C y D no se tomaron: H13 no tiene pantalla propia.
- `docs/crear-cuenta/03-component-maps/_consistency-report.md` — resoluciones C1, C2, C10, C17 y puntos 3, 9, 10 y 12 de "A confirmar".
- DS: "Carga y error", "Overlay", "Voz y contenido", movimiento reducido. MVP de la feature: "Sesión persistente" y "Datos y arquitectura".
- Código: `mobile/src/app/index.tsx` es el Inicio existente. No hay código de auth ni de sesión de cuenta (los `session-*` actuales son sesiones de trivia, no de cuenta): componentes verificados contra el DS, sin implementación todavía. `mobile/src/lib/supabase.ts` existe pero está sin uso en la fase solo frontend.

## Pantallas involucradas
- **Arranque / decisión de ruta** — sin pantalla ni plantilla del DS. Es una puerta que se resuelve antes de dibujar cualquier pantalla.
- **Entrada** (H1) — destino sin sesión ni código vigente. Sin plantilla del DS (tiene referencia).
- **Código** (H7) — destino con código pendiente vigente, en el estado guardado (normal o D2).
- **Iniciar sesión** (H5) — destino con sesión inválida, con aviso neutro. Sin plantilla del DS (tiene referencia).
- **Inicio** — destino con sesión válida; plantilla del DS: Inicio. Sin conexión muestra el patrón "Carga y error".

## Componentes del DS a usar
- `Button` `neutral` "Reintentar" — dentro del bloque de error de conexión del Inicio (y de Código al enviar sin conexión). Ningún `brand` nuevo: cada pantalla destino conserva el suyo.
- Bloque de "Carga y error" (patrón, no componente suelto) — `surface-2`, texto "No pudimos conectarnos. Revisá tu conexión y probá de nuevo." en `text-muted`, sin rojo ni `coral`, sin `Overlay`. Va donde iría el contenido que no cargó (Inicio) o en el lugar de aviso de evento, encima del botón que falló (Código).
- Esqueletos `surface-2` del Inicio mientras carga (patrón DS), sin spinner ni cifras viejas.
- `Button` `brand` deshabilitado (`surface-2`, sin labio, mismo rótulo) en Código mientras espera al servidor.
- Aviso neutro "Tu sesión se cerró…" — `InlineNotice` `neutral` (definido en `component-map-H8.md`, C1), sin ícono (C2).

## Componentes a extender
- Ninguno del DS. H13 no agrega variantes ni props a componentes existentes; consume `InlineNotice`, `TextField` y `CodeInput`, definidos en otros mapas.

## Gaps
- **Aviso neutro de sesión cerrada** — sin referencia propia para este texto. **Resuelto (PO, C10; C1, C2)**: `InlineNotice` `neutral` (`surface-2`, `radius-lg`, sin ícono: la tilde significa "ok" y no hay ícono "i"), texto en `text`. Ocupa el lugar del bloque "Tus partidas y tus pulsos siguen donde los dejaste." (debajo del campo Mail) y lo reemplaza mientras está visible, igual que B2. No usar rojo ni `Overlay`.
- **Estado de arranque (comprobar la sesión al abrir)** — el DS no define splash ni pantalla de espera — sin referencia, propuesta del mapper.
  - **Resolución temporal sugerida**: fondo liso `bg`, sin contenido, sin spinner, mientras se lee la sesión guardada (lectura local: debería ser casi instantánea). Si se usa splash nativo, que lo mantenga visible hasta decidir la ruta, para que no se vea Entrada. Duda: ver "Riesgos y dudas" 1.
- **Navegación al perder la sesión en medio del uso** — comportamiento, no componente: cualquier pantalla con pedido de datos puede desviar a Iniciar sesión. Sin referencia; sin overlay ni aviso previo.
  - **Resolución temporal sugerida**: reemplazar la pila por Iniciar sesión (sin volver a pantallas con datos de la cuenta), con mail precargado y el aviso.
- **`TextField` y `CodeInput`** (nuevos componentes del flujo): H13 no los crea, pero consume `TextField` (Mail precargado en Iniciar sesión, definido en H2) y `CodeInput` (Código retomado, definido en H7).

## Tokens relevantes
- Colores: `bg` (fondo del arranque), `surface-2` (aviso y bloque de error), `text` y `text-muted` (textos), `edge` (campo Mail). Sin `danger-text` ni `coral` en nada propio de H13. El error de conexión tampoco va en rojo.
- Tipografía: `body` (Nunito 600) para el aviso y el error; `label`/`display` según las pantallas destino. Cifras tabulares en los intentos restantes de Código.
- Espaciado y radios: aviso con `radius-lg` y relleno `space-4` (C1); táctiles de al menos `tap-min` (Reintentar).
- Sombras y labios: `neutral` "Reintentar" con labio de 4 px (`lip-*`) que se hunde 4 px; el bloque deshabilitado no tiene labio.

## Patrones de interacción y movimiento
- **Decisión de ruta al abrir** (orden fijo, sin pantallas intermedias): 1) sesión válida guardada, Inicio; 2) sin sesión y código pendiente con menos de 10 min desde la hora de envío guardada, Código en el estado guardado (con los intentos restantes guardados; D2 si eran 0); 3) en otro caso, Entrada. La decisión es local, sin esperar al servidor.
- **Sin parpadeo de Entrada**: no dibujar ninguna pantalla del flujo hasta tener la ruta. Movimiento reducido: sin transición entre el arranque y la pantalla; con movimiento normal, a lo sumo la transición estándar de navegación, nunca un fundido que deje ver Entrada.
- **Sesión que se cierra**: no se anima; el aviso aparece ya en su lugar y se anuncia como región viva `polite` (C17). Sin vibración, sin sonido (la vibración es solo de `AuraClose`).
- **Sin conexión**: el Inicio se abre igual. Cada bloque que no carga muestra el error con "Reintentar" (`neutral`); no hay reintento automático salvo el que ya define el DS para las acciones de la sesión.
- **Iniciar sesión en otro teléfono**: no hay interacción ni aviso; la sesión local sigue.
- **Android, volver del sistema**: en Entrada cierra la app; en el resto, hace lo mismo que el botón volver de la pantalla (PO, preg. 25), salvo con un pedido en curso, donde se ignora (PO, C15). Cuando la ruta viene de una decisión de arranque, Inicio y Entrada son raíz de pila.

## Datos y autoridad del servidor
- **Llega del servidor**: la sesión emitida y renovada (con rotación), si sigue siendo válida (o fue anulada) y, para el código pendiente, cuántos intentos le quedan.
- **Guardado local**:
  - Sesión (PO, punto 9): se guarda cifrada; la clave en `expo-secure-store` y la sesión cifrada en `AsyncStorage` (por el límite de tamaño de `expo-secure-store`). Aplica al conectar Supabase real; en la fase solo frontend no cambia nada (puerto con adaptador simulado).
  - Código pendiente (PO, Sigue abierto 3 y punto 3): mail, hora de envío y los intentos restantes, que se actualizan cada vez que el servidor responde. Al reabrir se retoma el mismo estado, D2 incluido, con o sin conexión.
  - Mail de la cuenta (punto 12): si la app lo conserva al anularse la sesión, se precarga en Iniciar sesión; si no, el campo queda vacío y el aviso se muestra igual.
- **La app nunca calcula**: si la sesión vale, su renovación o caducidad, ni los intentos restantes (solo guarda el último valor que informó el servidor). Solo compara la hora de envío con la caducidad del código (10 min, valor de configuración; punto 10) para elegir entre Código y Entrada; el servidor sigue siendo quien valida el código al enviarlo.
- En la fase solo frontend, todo detrás de un puerto con adaptador simulado (escenarios sugeridos: sesión válida, sin sesión, código pendiente vigente, código pendiente en D2, código pendiente vencido, sesión anulada, sin conexión).

## Textos de pantalla
- "Tu sesión se cerró. Entrá de nuevo con tu mail." (aviso neutro en Iniciar sesión; copiado de la respuesta 23 del PO)
- "No pudimos conectarnos. Revisá tu conexión y probá de nuevo." (error de conexión del DS)
- "Reintentar" (`neutral`)
- Textos de las pantallas destino (propios de H1, H5, H7, sin cambios por H13): "Umbral", "¿Qué tanto confiás en tu conocimiento?" (corregido el tipeo de la referencia), "Empezar", "Iniciar sesión", "Crear cuenta" (no "Crear una cuenta"), "Entrar", "Pedir otro código", "Cambiar mail".
- Ninguna palabra de "apuesta", "apostar" o "monedas".

## Riesgos y dudas
1. **Pantalla de arranque**: sin referencia, el fondo liso `bg` es la propuesta más conservadora. Si la lectura de la sesión tarda (o hay que esperar a renovar con el servidor), ¿se muestra solo el fondo o hay splash con marca "Umbral"? Conviene decisión del PO.
2. **Sesión vencida con renovación fallida por falta de conexión**: no es lo mismo "el servidor dice que ya no vale" que "no pude renovar por falta de red". La historia solo cubre lo primero con Iniciar sesión; lo segundo debe tratarse como sin conexión (mantener la sesión). Debe quedar claro en el puerto: solo un rechazo explícito del servidor cierra la sesión.
3. Resueltas por el reporte de consistencia (26/11/2026), ya volcadas arriba: dónde se guarda la sesión (PO, punto 9: cifrada), ícono y lugar del aviso de sesión cerrada (PO, C10; C2), retomar D2 sin conexión (PO, punto 3), mail precargado (punto 12), origen de los 10 min (punto 10).
4. **Aviso en medio del uso**: la historia no dice si se pierde lo que el jugador estaba haciendo (por ejemplo, una respuesta en curso). Se supone que no se manda nada y se lleva a Iniciar sesión; sin texto adicional.
5. **Código pendiente con mail cambiado**: si el jugador vuelve al formulario y cambia el mail, el código anterior deja de valer (PO preg. 21); la hora y los intentos guardados deben reiniciarse con cada nuevo envío. Confirmar que el guardado se actualiza con cada envío.
