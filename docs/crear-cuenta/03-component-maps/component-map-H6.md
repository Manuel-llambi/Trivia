# Component Map: H6 - Avisar que no hay cuenta con ese mail (B2)

> Actualizado el 26/11/2026 con las resoluciones de `_consistency-report.md` (PO e implementador).

## Resumen de la historia
Como jugador que intentó iniciar sesión con un mail sin cuenta, quiero que la app me lo diga y me ofrezca crear una, para no quedarme esperando un código que no va a llegar.

- B2 es un **aviso neutro dentro de Iniciar sesión** (no es pantalla aparte ni `Overlay`). Se muestra cuando el servidor responde a H5 que no hay cuenta con ese mail. El mail sigue escrito.
- Aviso: "No encontramos una cuenta con este mail."
- El botón principal pasa de "Enviar código" a "Crear cuenta" y lleva a Crear cuenta (H2) con el mail precargado (apodo vacío).
- Si el jugador edita el mail, el aviso se va y el principal vuelve a "Enviar código".
- No se manda ningún código desde este paso.
- Sin rojo ni culpa. Un solo `brand`: el principal, ahora "Crear cuenta". Mientras B2 está visible, el enlace "Crear cuenta" de abajo se oculta (PO, C11: el PO no había decidido mantenerlo; lo había agregado la actualización de historias).
- Caso borde: el jugador corrige el mail y lo envía; se repite H5 con el mail nuevo.
- Autoridad del servidor: solo el servidor sabe si el mail existe.
- Dependencias: H5 y H2. Prioridad media.

## Referencias revisadas
- `Referencias-y-definiciones/crear-cuenta-nueva/B. Iniciar sesión@2x.png` — estado base sobre el que aparece B2: botón volver cuadrado arriba a la izquierda (el "Crear cuenta" de arriba a la derecha se quitó por decisión del PO), título "Volvé a jugar.", bajada, campo "Mail" con placeholder "vos@mail.com", ayuda "Usá el mail con el que creaste tu cuenta.", bloque informativo `surface-2` con tilde, botón `brand` "Enviar código" anclado abajo y enlace de texto "Crear una cuenta" (unificado a "Crear cuenta").
- `Referencias-y-definiciones/crear-cuenta-nueva/A. Crear cuenta@2x.png` — formato del formulario de destino (Apodo y Mail, campos con borde `line-strong` y labio, ayudas bajo cada campo) para saber cómo llega el mail precargado.
- `docs/crear-cuenta/03-component-maps/_consistency-report.md` — resoluciones C1, C2, C6, C8, C10, C11, C12, C15 y C17.
- B2 **no tiene referencia propia**: es propuesta del mapper (ver Gaps), ajustada por el reporte.
- Código: `mobile/src/components/ds/button.tsx` verificado (4 variantes, `disabled`, `busy`, `icon`, `leadingIcon`). No existen `TextField`, `CodeInput` ni un componente de aviso en el código; el resto se verificó contra el DS, sin implementación todavía.

## Pantallas involucradas
- **Iniciar sesión** (`B. Iniciar sesión`) en estado B2 — plantilla del DS: ninguna (el DS no trae plantilla de formulario de acceso). Se arma con el mismo esqueleto de pantalla `bg` con margen lateral `space-5`, y es propuesta del mapper.
- **Crear cuenta** (`A. Crear cuenta`) — solo como destino de navegación con mail precargado (la pantalla se mapea en H2).

## Componentes del DS a usar
- `Button` (`neutral`, ícono cuadrado "Volver") — encabezado, sin cambios respecto de la referencia.
- `Button` (`brand`) — acción principal anclada abajo. Rótulo "Enviar código" en el estado normal; "Crear cuenta" en B2. Es el único `brand` de la pantalla.
- `Button` (`brand`, `disabled`/`busy`) — "Enviar código" mientras espera al servidor, antes de que llegue B2 (patrón "Carga y error": `surface-2`, sin labio, mismo rótulo, sin spinner).
- Enlace de texto inferior "Crear cuenta" — `Button` `ghost` sin subrayado (C6; alto `tap-min`, texto `text`, sin labio); no es variante nueva. **Oculto mientras B2 está visible** (PO, C11); vuelve al editar el mail.
- Aviso B2 — `InlineNotice` `neutral` (definido en `component-map-H8.md`, C1), sin ícono (C2). Ver Gaps.

## Componentes a extender
- `TextField` (nuevo, definido en `component-map-H2.md`, C8) — campo de Iniciar sesión. Para B2 hace falta que el campo avise que su valor cambió (`onChangeText`) para limpiar el aviso. B2 **no** pone el campo en rojo: el mail es válido, simplemente no tiene cuenta.
- Pantalla Iniciar sesión (contenedor) — estado `noAccount` que reemplaza el rótulo y la acción del principal, el contenido del lugar de aviso de estado y oculta el enlace de pie. No es un componente del DS.

## Gaps
- **`TextField`** — el DS no tiene campo de texto. **Resuelto (C8)**: definición única en H2; acá solo se declara la dependencia.
- **Aviso B2** — sin referencia, propuesta del mapper. **Resuelto (C1, C2, C12)**: `InlineNotice` `neutral`: `surface-2`, `radius-lg`, relleno `space-4`, sin ícono, texto `body` en `text`. Va en el lugar de aviso de estado, debajo del campo Mail. No es un bloque "Carga y error" (ese lleva "Reintentar" y es solo de conexión) ni `Overlay` (el DS lo reserva para decisiones/ayudas y nunca para errores).
- **Ícono del aviso B2** — **resuelto (C2)**: sin ícono. No se crea el ícono "i" que proponía este mapa.
- **Convivencia con el bloque informativo** ("Tus partidas y tus pulsos siguen donde los dejaste.") — **resuelto (PO, C10)**: Iniciar sesión tiene un solo lugar de aviso con tres variantes (bloque normal, B2 y sesión cerrada). B2 **reemplaza** al bloque informativo; al editar el mail vuelve el bloque original.
- **Ayuda del campo en B2** — "Usá el mail con el que creaste tu cuenta." — la historia no dice si se mantiene.
  - **Resolución temporal sugerida**: se mantiene bajo el campo (el mail no es inválido y la ayuda sigue siendo útil para quien tipeó mal).
- **Cambio de rótulo del principal** — "Enviar código" pasa a "Crear cuenta" — es cambio de contenido, no de variante: el `Button` `brand` conserva su forma. Sin cambios de DS.

## Tokens relevantes
- Colores: `bg` (pantalla), `surface` (campo), `surface-2` (aviso y botón deshabilitado), `text` y `text-muted` (aviso y ayudas), `line-strong` (borde de reposo del campo), `edge` (campo activo), `brand` + `on-brand` + `lip-brand` / `brand-deep` (principal), `lip-neutral` (botón volver y campo), `focus-ring` (foco). **No** se usan `coral`, `coral-soft` ni `danger-text`: B2 es neutro. Tampoco `brand-soft`/`brand-text` en el aviso (el verde queda para el principal).
- Tipografía: título `display-lg` ("Volvé a jugar."), bajada y aviso `body`, ayudas `body-sm` en `text-muted`, etiqueta "Mail" `body` 800 (C8), rótulos de botón `display` 800 a 17px (así lo hace `Button`).
- Espaciado y radios: margen lateral `space-5`; separación entre bloques `space-6`; padding del aviso `space-4`; `radius-md` en campo y botones; `radius-lg` en el aviso (C1); `tap-min` (52px) en botones, enlace y botón volver.
- Sombras y labios: `lip-brand` en el principal, `lip-neutral` en el volver y el campo. El aviso es plano (sin sombra ni labio: no es presionable). El enlace inferior (`ghost`) no lleva labio.

## Patrones de interacción y movimiento
- Aparición de B2: llega la respuesta del servidor; el aviso reemplaza al bloque informativo, el principal cambia de rótulo en el mismo lugar y el enlace "Crear cuenta" de abajo se oculta. Sin sacudida, sin vibración, sin festejo. Cambio instantáneo con y sin movimiento reducido; no se propone animación nueva.
- Salida de B2: en cuanto el valor normalizado del mail cambia, se quita el aviso y vuelven "Enviar código", el bloque informativo y el enlace "Crear cuenta" (mismo criterio que A2, punto 13 del reporte). No hay que esperar a validar de nuevo.
- Presión del principal: labio de 4px, se hunde 4px en 100 ms (comportamiento de `Button`). Movimiento reducido: el hundimiento es instantáneo (ya lo resuelve `Button`).
- "Crear cuenta" (principal): navega a Crear cuenta (H2) con el mail precargado y el apodo vacío.
- Mientras el servidor responde el pedido previo (PO, C15): el principal está deshabilitado (`surface-2`, sin labio, rótulo "Enviar código"), el campo no se edita, el botón volver y el enlace "Crear cuenta" están deshabilitados y el volver de Android se ignora.
- Foco y teclado: el principal sigue alcanzable con el teclado abierto (heredado de H5). Al aparecer B2, el foco no se roba (C16): el aviso se anuncia como región viva `polite` (C17), sin `accessibilityRole="alert"`.
- Error de conexión durante el pedido: NO es B2; se resuelve en H5 con el bloque "Carga y error" en el lugar de aviso de evento, encima de "Enviar código".

## Datos y autoridad del servidor
- Llega del servidor: resultado del pedido de código para ese mail normalizado ("no existe cuenta" dispara B2; "existe" sigue a Código; "no se pudo mandar" es otro aviso, rojo, de H5).
- Se guarda localmente: el mail normalizado (sin espacios, en minúsculas) para precargar Crear cuenta. Es dato de formulario, no de cuenta.
- La app nunca calcula: si el mail tiene cuenta (no lo deduce por formato ni por intentos previos), ni genera ni reenvía códigos desde B2; no consume la espera de 60 s porque no se mandó ningún código.

## Textos de pantalla
- "No encontramos una cuenta con este mail." (aviso B2)
- "Crear cuenta" (principal en B2; también el enlace inferior fuera de B2; la referencia dice "Crear una cuenta", unificado por el PO)
- "Enviar código" (principal fuera de B2)
- "Volvé a jugar."
- "Poné tu mail y te mandamos un código de 6 dígitos para entrar."
- "Mail" (etiqueta); "vos@mail.com" (placeholder)
- "Usá el mail con el que creaste tu cuenta."
- "Tus partidas y tus pulsos siguen donde los dejaste." (bloque informativo, solo fuera de B2, PO C10)
- Accesibilidad: botón volver `accessibilityLabel` "Volver"; el aviso se lee como texto del aviso sin prefijo adicional.

## Riesgos y dudas
- Resueltas por el reporte de consistencia (26/11/2026), ya volcadas arriba: B2 reemplaza al bloque informativo (PO, C10), sin ícono (C2), enlace inferior oculto en B2 (PO, C11), forma y nombre `InlineNotice` (C1, C12), controles durante `busy` (PO, C15).
- **Campo en reposo en B2**: se supone sin marca de error (el mail es válido); no hay referencia. Confirmar al revisar la pantalla que no se resalta el campo.
- **Mail precargado en Crear cuenta**: el mail ya normalizado (minúsculas) puede diferir de lo que el jugador escribió; es consistente con la normalización del PO pero se nota en pantalla.
- **Ayuda del campo en B2**: se mantiene por propuesta del mapper; sin referencia.
