# Component Map: H5 - Pedir el código desde Iniciar sesión

> Actualizado el 26/11/2026 con las resoluciones de `_consistency-report.md` (PO e implementador).

## Resumen de la historia
Como jugador con cuenta, quiero poner mi mail y pedir un código, para volver a entrar y encontrar mis partidas y mis pulsos.

Criterios clave (con las respuestas del PO del 26/11/2026, que mandan sobre la referencia):
- Encabezado solo con botón volver a la izquierda (se quitó el "Crear cuenta" de arriba a la derecha). Volver lleva a Entrada (H1).
- Título "Volvé a jugar.", bajada, campo "Mail" (placeholder "vos@mail.com", ayuda "Usá el mail con el que creaste tu cuenta."), bloque informativo con tilde, botón principal "Enviar código" y enlace "Crear cuenta" abajo (no "Crear una cuenta"), que lleva a Crear cuenta (H2).
- Validación al tocar "Enviar código": mail vacío o inválido -> "Revisá el mail, por ejemplo vos@mail.com." reemplaza la ayuda y el campo se marca en rojo; al editar vuelve a normal.
- Mail válido: se envía normalizado (sin espacios en los bordes, minúsculas); si el servidor acepta, va a Código (H7). Si no hay cuenta, B2 en la misma pantalla (H6).
- Mail que no se puede mandar: aviso rojo con título "No pudimos mandarte el código" y texto "Probá de nuevo en unos minutos." (C3), y "Enviar código" habilitado.
- Mail precargado si se llega desde A2 (H4) o por sesión cerrada (H13); en este último caso, además el aviso neutro "Tu sesión se cerró. Entrá de nuevo con tu mail.", que ocupa el lugar del bloque informativo (PO, C10). Al volver desde Código o con "Cambiar mail" (H11), el formulario conserva el mail.
- Cargando y error de conexión como en H3, conservando el mail; mientras carga se deshabilitan también volver y "Crear cuenta", y se ignora el volver de Android (PO, C15). Doble toque: un solo pedido. Teclado de mail, sin mayúscula inicial. Un solo `brand`.
- Autoridad del servidor: decide si el mail tiene cuenta, genera y manda el código, fija vencimiento (10 min) y espera de reenvío (60 s). Se permite más de un dispositivo con sesión.

## Referencias revisadas
- `Referencias-y-definiciones/crear-cuenta-nueva/B. Iniciar sesión@2x.png` — layout: botón volver cuadrado arriba a la izquierda (se ignora el enlace "Crear cuenta" de arriba a la derecha), título grande en `display`, bajada en `text-muted`, etiqueta "Mail", campo blanco con labio y placeholder, ayuda debajo, bloque suave con tilde, `brand` "Enviar código" al pie y enlace de texto "Crear una cuenta" (se corrige a "Crear cuenta").
- `Referencias-y-definiciones/crear-cuenta-nueva/A. Crear cuenta@2x.png` — para confirmar que el campo, la etiqueta y la ayuda son el mismo patrón y que el enlace inferior es texto sin caja.
- `Referencias-y-definiciones/crear-cuenta-nueva/0. Entrada@2x.png` — para confirmar que "Iniciar sesión" en Entrada es el destino de origen y que el volver regresa ahí.
- `docs/crear-cuenta/03-component-maps/_consistency-report.md` — resoluciones C1 a C4, C6, C8 a C10, C15, C16 y C17.
- No hay animaciones ni `cierre_light.png` involucrados.
- Código: existen `Button` (4 variantes, `disabled`, `busy`, `icon`, `leadingIcon`), `ArrowLeftIcon` y `CheckIcon` en `mobile/src/components/ds/`. No existen campo de texto ni casillas de código. Props verificadas contra `button.tsx`.

## Pantallas involucradas
- Iniciar sesión (Ingreso) — plantilla del DS: ninguna de la sección 4 (es una pantalla de formulario fuera del flujo de partida). Se arma con tokens y `Button`, más el componente nuevo `TextField`.
- Estados dentro de la misma pantalla (no son pantallas aparte ni `Overlay`): base, mail precargado, error de validación, cargando, error de conexión, mail no enviado, sesión cerrada (H13), B2 (lo detalla H6).
- Lugares de aviso (C4, C10): un **lugar de aviso de estado** bajo el campo Mail, con tres variantes que se reemplazan entre sí: bloque informativo con tilde (normal), B2 y sesión cerrada. Un **lugar de aviso de evento** justo encima de "Enviar código": mail no enviado o error de conexión, el último reemplaza al anterior. Nunca más de dos avisos a la vez.

## Componentes del DS a usar
- `Button` `neutral` con `icon` (`ArrowLeftIcon`), `label`/`accessibilityLabel` "Volver" — encabezado, es el botón de ícono cuadrado del DS (`tap-min`), único estilo de volver en la app. Deshabilitado mientras `busy` (C15).
- `Button` `brand` "Enviar código" — único `brand` de la pantalla. Estados: reposo; `busy` mientras espera al servidor (`surface-2`, sin labio, mismo rótulo, sin spinner); con aviso B2 pasa a "Crear cuenta" (H6).
- `Button` `ghost` sin subrayado "Crear cuenta" — enlace inferior, centrado, `tap-min` (C6). Va a H2 conservando el mail escrito. Deshabilitado mientras hay un pedido en curso (PO, C15), sin caja `surface-2`. Oculto en B2 (PO, C11; ver H6).
- `CheckIcon` — decorativo en el bloque informativo (así lo dibuja la referencia B).
- Bloque de "Carga y error" del DS (`surface-2`, texto en `text-muted`, `neutral` "Reintentar") — error de conexión, en el lugar de aviso de evento encima de "Enviar código".

## Componentes a extender
- `Button` — sin variante nueva: `brand`, `neutral` con `icon`, `ghost` y `busy` alcanzan. Usa la extensión de `ghost` deshabilitado sin caja (C6, definida en H2). "Enviar código" nunca usa `coral`.
- `TextField` (nuevo, definido en `component-map-H2.md`, C8).
- `InlineNotice` (nuevo, definido en `component-map-H8.md`, C1) — tono `neutral` para sesión cerrada y B2; tono `danger` para mail no enviado.

## Gaps
- `TextField` (componente nuevo) — no existe en el DS ni en el código. Aparece en la referencia B y A.
  - **Resuelto (C8, C9)**: se usa la definición única de H2 (etiqueta `body` 800, valor `body` 600, placeholder `text-muted`, ayuda `body-sm`; error con borde `danger-text`, labio `lip-neutral`, texto de error en `danger-text` con `ExclamationIcon`). Para H5: `keyboardType="email-address"`, `autoCapitalize="none"`, `autoCorrect={false}`, `returnKeyType="send"` con `onSubmitEditing` que equivale a tocar el botón.
- Aviso neutro de sesión cerrada y bloque informativo de la tilde — el bloque con tilde tiene referencia; el aviso de sesión cerrada no.
  - **Resuelto (PO, C10; C1, C2)**: el bloque informativo sigue la referencia B (`surface-2`, `radius-lg`, `CheckIcon`, texto `body` en `text`). El aviso de sesión cerrada es `InlineNotice` `neutral` sin ícono y **ocupa el lugar del bloque informativo** (debajo del campo Mail), reemplazándolo mientras está visible. Neutro, sin rojo ni `coral`.
- Aviso rojo de mail no enviado — sin referencia propia (H3, H5, respuesta 24 del PO). El DS no define aviso de error de servicio, y "Carga y error" excluye el rojo.
  - **Resuelto (C1, C3, C4)**: `InlineNotice` `danger` (`coral-soft`, `radius-lg`, `ExclamationIcon` y título en `danger-text`, texto en `text`) con título "No pudimos mandarte el código" y texto "Probá de nuevo en unos minutos.", en el lugar de aviso de evento encima de "Enviar código" (mismo lugar que el bloque de conexión; el último reemplaza al anterior). El rojo es decisión del PO (aceptado en el reporte).
- Enlace con texto — **resuelto (C6)**: `ghost` sin subrayado ("Crear cuenta"), que respeta `tap-min`.

## Tokens relevantes
- Colores: `bg` (pantalla), `surface` (caja del campo), `surface-2` (bloque informativo, aviso de sesión cerrada, bloque de error de conexión, botón `busy`), `text`, `text-muted` (bajada, ayuda, placeholder), `edge` (campo activo), `line-strong` (borde del campo en reposo y del `neutral`), `lip-neutral` (labio del campo y del volver), `brand` con `on-brand` y `lip-brand` ("Enviar código"), `danger-text` (borde, ícono y texto de error del campo; título e ícono del aviso rojo), `coral-soft` (fondo del aviso de mail no enviado).
- Tipografía: título "Volvé a jugar." en `display` (Urbanist 800, tamaño de título de pantalla de las referencias); bajada, valor del campo y textos de aviso en `body` (Nunito 600, 16/24); ayuda en `body-sm` `text-muted`; etiqueta "Mail" en `body` 800 (C8); título del aviso rojo en `display` 800; botones en `display` 17px (ya en `Button`).
- Espaciado y radios: margen lateral `space-5`; `radius-md` (campos, botones); `radius-lg` (bloque informativo y avisos, C1); `tap-min` (52px) para campo, botones y enlace.
- Sombras y labios: `lip-brand` en "Enviar código", `lip-neutral` en volver y en el campo (decorativo, no se hunde; también en error). Sin `shadow-soft` (no hay tarjeta).

## Patrones de interacción y movimiento
- Presión con labio: `Button` se hunde 4px; los campos no. Movimiento reducido: el hundido es instantáneo (ya resuelto en `Button`).
- Cargando (PO, C15): "Enviar código" `busy`, campo no editable, botón volver y "Crear cuenta" deshabilitados, volver del sistema de Android ignorado; sin spinner. El doble toque no genera otro pedido (el estado `busy` lo bloquea además de la guardia lógica).
- Validación al tocar "Enviar código" (no al escribir): el error reemplaza la ayuda, campo con borde `danger-text`; al editar se limpia sin animación. Foco al campo con error (C16). No hay movimiento; no requiere versión reducida.
- Avisos: aparecen sin animación en su lugar; el foco no se mueve y se anuncian como región viva `polite` (C16, C17), sin `accessibilityRole="alert"`.
- Transición a Código: sin festejo y sin animación de transición con movimiento reducido (como H3).
- Teclado: `email-address`, sin mayúscula inicial, sin autocorrección; `returnKeyType` "send" que equivale a tocar el botón. Foco automático al entrar: no (C16); sí con "Cambiar mail" (H11, `ref.focus()`).
- Android atrás del sistema: igual que el botón volver (a Entrada), salvo con un pedido en curso, donde se ignora (C15).

## Datos y autoridad del servidor
- Llega del servidor: si el mail tiene cuenta, éxito del envío o motivo del fallo (sin cuenta, no se pudo mandar, sin conexión), vencimiento del código (10 min) y espera de reenvío (60 s).
- Llega del dispositivo/navegación: mail precargado (desde A2, H13 o al volver desde Código), motivo de llegada (sesión cerrada).
- La app nunca calcula: si el mail existe, la creación o validez del código, su vencimiento ni los intentos. Solo valida el formato del mail y lo normaliza antes de enviar (recorte de espacios y minúsculas). No hay Pulsos en esta pantalla.

## Textos de pantalla
- "Volvé a jugar."
- "Poné tu mail y te mandamos un código de 6 dígitos para entrar."
- "Mail" (etiqueta)
- "vos@mail.com" (placeholder)
- "Usá el mail con el que creaste tu cuenta." (ayuda)
- "Revisá el mail, por ejemplo vos@mail.com." (error de formato; reemplaza la ayuda)
- "Tus partidas y tus pulsos siguen donde los dejaste." (bloque informativo, con tilde; se reemplaza por B2 o por el aviso de sesión cerrada)
- "Enviar código" (botón principal; "Crear cuenta" cuando aparece B2, H6)
- "Crear cuenta" (enlace inferior; la referencia dice "Crear una cuenta", unificado por el PO; oculto en B2)
- "Volver" (accessibilityLabel del botón de ícono)
- "Tu sesión se cerró. Entrá de nuevo con tu mail." (aviso neutro, solo si se llega por H13)
- Aviso rojo: título "No pudimos mandarte el código" y texto "Probá de nuevo en unos minutos." (PO, C3)
- "No pudimos conectarnos. Revisá tu conexión y probá de nuevo." con "Reintentar" (error de conexión del DS)
- "No encontramos una cuenta con este mail." (B2, lo detalla H6)
- Correcciones: el enlace "Crear cuenta" de arriba a la derecha de la referencia se quitó (PO); "Crear una cuenta" pasa a "Crear cuenta".

## Riesgos y dudas
1. Resueltas por el reporte de consistencia (26/11/2026), ya volcadas arriba: rojo para el aviso de servicio (decisión del PO, aceptada) y su lugar (C4), foco automático (C16), enlace "Crear cuenta" durante `busy` (PO, C15: deshabilitado), ubicación del aviso de sesión cerrada y convivencia con el bloque informativo (PO, C10), forma de los avisos (C1, C2), API de `TextField` (C8, C9).
2. **Modo oscuro**: la referencia solo existe en light; los tokens `-dark` del DS cubren campo y bloques, pero no hay captura de la pantalla en dark.
3. **Implementación**: componentes verificados contra el DS y `button.tsx`; `TextField` e `InlineNotice` aún no existen y no hay pantalla implementada.
