# Component Map: H11 - Cambiar el mail desde la pantalla del código

> Actualizado el 26/11/2026 con las resoluciones de `_consistency-report.md` (PO e implementador).

## Resumen de la historia
Como jugador que se equivocó de mail, quiero volver a escribirlo desde la pantalla del código, para que me llegue al mail correcto.

Criterios (con las respuestas del PO del 26/11/2026, que mandan sobre el cuerpo de la historia y las imágenes):
- "Cambiar mail" (arriba a la derecha en Código; abajo en Código incorrecto, D2 y código vencido) y el botón volver llevan los dos al formulario de origen: Crear cuenta (H2) o Iniciar sesión (H5).
- El formulario conserva lo escrito (apodo y mail).
- "Cambiar mail" además pone el foco en el campo del mail con el teclado abierto; el botón volver solo vuelve.
- Si el jugador vuelve sin cambiar nada, el código pedido sigue valiendo. Si cambia el mail y pide otro, el anterior deja de valer.
- Botón volver del sistema (Android) en Código: igual que el botón volver de la pantalla, salvo con un pedido en curso, donde se ignora (PO, C15).
- Transición hacia atrás; con movimiento reducido, sin animación.
- Caso borde: vuelve sin cambiar el mail y toca "Enviar código" otra vez: es un reenvío y rige la espera de 60 s (H10).
- Sin autoridad nueva del servidor: el pedido con el mail corregido es el de H3 o H5.

## Referencias revisadas
- `Referencias-y-definiciones/crear-cuenta-nueva/C. Ingresar el código@2x.png` — encabezado con botón volver cuadrado (izquierda) y enlace subrayado "Cambiar mail" (derecha); botón principal "Entrar" y enlace "Pedir otro código" abajo. Por decisión del PO, acá "Cambiar mail" se mantiene arriba porque no está repetido.
- `Referencias-y-definiciones/crear-cuenta-nueva/D. Código incorrecto@2x.png` — "Cambiar mail" aparece arriba y abajo (enlace de texto centrado bajo el principal "Pedir un código nuevo"). Por decisión del PO queda solo el de abajo.
- `Referencias-y-definiciones/crear-cuenta-nueva/A. Crear cuenta@2x.png` — formulario de destino: campos "Apodo" y "Mail" con etiqueta, campo blanco con borde y labio `line-strong`, ayuda bajo el campo. Se miró para el estado del campo que recibe el foco.
- `docs/crear-cuenta/03-component-maps/_consistency-report.md` — resoluciones C6, C8, C15, C16 y C19.
- Sin referencia: D2, código vencido, y los estados de "Cambiar mail" en esas pantallas (solo hereda D). No hay animación HTML relevante.

Código: existen `Button` (4 variantes, `icon` para el botón cuadrado, `disabled`/`busy`) y `arrow-left-icon.tsx` en `mobile/src/components/ds/`. No existe campo de texto, `CodeInput` ni componente de enlace. Verificado contra `button.tsx`; el resto contra el DS, sin implementación todavía de las pantallas del flujo.

## Pantallas involucradas
- Código (`C`), con sus estados Código incorrecto (H8), D2 (H9) y código vencido (H12): origen de la acción. Plantilla del DS: ninguna aplica (el DS no tiene plantilla de autenticación); se arma con el patrón de encabezado de "Detalle de partida" (botón volver cuadrado + título).
- Crear cuenta (`A`, H2) e Iniciar sesión (`B`, H5): destino. Misma situación de plantilla.
- Es navegación hacia atrás entre pantallas existentes; esta historia no crea pantalla nueva.

## Componentes del DS a usar
- `Button` (`neutral`, `icon`, `label` "Volver") — botón volver cuadrado del encabezado de Código; `accessibilityLabel` "Volver". Único estilo de botón de ícono de navegación según el DS.
- `Button` (`ghost`) — enlace "Cambiar mail" (PO, C6): arriba a la derecha en Código sin error, **con `underline`** (como la referencia C); abajo (bajo el principal) en Código incorrecto, D2 y código vencido, **sin subrayado** (C19). Alto mínimo `tap-min`. Sin labio y con fondo `surface-2` solo al presionar.
- `Button` (`brand`) — el único principal de la pantalla de origen ("Entrar" o "Pedir un código nuevo"); "Cambiar mail" nunca compite con él.
- `Button` (`ghost`, "Pedir otro código") — la otra acción de pie en Código; convive abajo con el principal, no con "Cambiar mail" (arriba).

## Componentes a extender
- `Button` — **resuelto (PO, C6)**: prop `underline` para el "Cambiar mail" de arriba; no es quinta variante. Definida en H2.
- `TextField` (nuevo, definido en `component-map-H2.md`, C8): expone un `ref` con `focus()`. Es lo que permite que "Cambiar mail" abra el teclado en el campo del mail.

## Gaps
- Enlace de texto subrayado ("Cambiar mail") — **resuelto (PO, C6)**: `ghost` con `underline` arriba, `ghost` sin subrayado abajo. Sin color nuevo.
- `TextField` — no existe en el DS. **Resuelto (C8)**: definido en H2; H11 usa su `ref.focus()`.
- Foco y teclado al volver con "Cambiar mail" — comportamiento sin referencia ni regla del DS. **Resuelto (C8, C16)**: la pantalla de origen recibe un parámetro de navegación (ej. "enfocar mail") y, al montarse, llama a `ref.focus()` del campo Mail; con el botón volver no se enfoca nada. La forma de pasar la intención (parámetro de navegación o estado compartido del flujo) es decisión de implementación.
- Estado de la espera de 60 s al volver y reenviar — los datos viven en el puerto simulado (hora de envío), no en la pantalla; sin referencia. La pantalla Código al reabrirse lee la misma hora de envío.
  - **Resolución temporal sugerida**: el formulario reutiliza el estado de espera del puerto; si la espera corre, "Enviar código" se comporta como en H10 (ver Dudas).
- Error de conexión al reenviar desde el formulario tras volver: lo cubre el patrón "Carga y error" del DS (bloque `surface-2` sobre el botón, `neutral` "Reintentar"), sin rojo, como indica la nota general de las historias. No hay patrón nuevo.

## Tokens relevantes
- Colores: `bg` de la pantalla, `text` para títulos y "Cambiar mail", `text-muted` para la bajada; `surface` + `line-strong` + `lip-neutral` del botón volver; `surface-2` en ghost presionado; `edge` para el campo activo recibiendo el foco; `brand` / `on-brand` / `lip-brand` del principal.
- Tipografía: `display` 800 para título y botones (17 px en `Button`); `body` (Nunito 600) para bajada y ayudas.
- Espaciado y radios: margen lateral `space-5`; `tap-min` (52 px) para volver y "Cambiar mail"; `radius-md` en botones.
- Sombras y labios: `lip-neutral` (volver), `lip-brand` (principal), hundimiento de 4 px al presionar. El enlace `ghost` no tiene labio.

## Patrones de interacción y movimiento
- Presión con labio: el botón volver y el principal se hunden 4 px (100 ms) y vuelven; `ghost` solo pinta `surface-2`. Movimiento reducido: el hundimiento es instantáneo (ya lo resuelve `Button`).
- Transición hacia atrás entre pantallas de Expo Router (deslizamiento estándar). Movimiento reducido: sin animación (animación `none` según `useReducedMotion`).
- Dos acciones, un destino: botón volver y "Cambiar mail" navegan atrás hacia el formulario de origen (Crear cuenta o Iniciar sesión, según cómo se llegó). Se debe recordar el origen en el flujo (parámetro o estado), no deducirlo del mail.
- Con un pedido en curso en Código (PO, C15): botón volver y "Cambiar mail" están deshabilitados y el volver de Android se ignora.
- Foco (C16): solo con "Cambiar mail" se abre el teclado en el campo del mail (teclado de mail, sin capitalizar); con volver no se enfoca nada. Lector de pantalla: el foco de accesibilidad pasa al campo de mail.
- Android: botón volver del sistema en Código = botón volver de la pantalla (sin foco al mail).
- Sin vibración, sonido ni festejo. Nada que dependa solo del color.

## Datos y autoridad del servidor
- Llega del servidor: nada nuevo en esta historia. Los datos que se necesitan (origen del flujo, apodo y mail escritos, hora de envío del código y espera) los guarda la app localmente (puerto simulado en la fase solo frontend). La espera de 60 s sigue contra el dato que dio el servidor.
- La app nunca calcula: la vigencia del código (si vuelve sin cambiar nada, el servidor sigue considerando válido el pedido; la app no lo invalida por su cuenta), la unicidad del apodo ni la existencia del mail. Volver no cancela ni reinicia el código; el código anterior deja de valer solo cuando el servidor genera uno nuevo.
- La normalización del mail (sin espacios, minúsculas) se aplica al enviar, no al volver; el formulario muestra lo escrito.

## Textos de pantalla
- "Cambiar mail" (de las referencias C y D)
- "Volver" (`accessibilityLabel` del botón cuadrado)
- Destino Crear cuenta: "Creá tu cuenta.", "Apodo", "Mail", "Enviar código", "Ya tengo cuenta" (ya definidos en H2; no se repiten acá)
- Código: "Revisá tu mail.", "Te mandamos un código de 6 dígitos a **[mail]**. Puede tardar un minuto.", "Entrar", "Pedir otro código" (H7)
- Código incorrecto, D2, vencido: "Pedir un código nuevo" como principal y "Cambiar mail" abajo (H8, H9, H12)
- Sin errores de tipeo que corregir en estos textos.

## Riesgos y dudas
- Resueltas por el reporte de consistencia (26/11/2026), ya volcadas arriba: subrayado de "Cambiar mail" (PO, C6), posición en D2 y vencido (C19), contrato de foco del `TextField` (C8), controles durante un pedido en curso (PO, C15).
- Al volver sin cambiar nada y tocar "Enviar código", la historia dice que es un reenvío con espera de 60 s: no está definido qué ve el jugador si la espera corre (el botón deshabilitado con la leyenda "Podés pedir otro código en m:ss." de H10, o el mismo formulario con un aviso). No lo resolví en silencio; propuesta provisoria: reutilizar la leyenda y el deshabilitado de H10.
- Si se llega a Código desde la retoma tras cerrar la app (H13) y no hay pantalla de origen en la pila, volver/"Cambiar mail" debe abrir el formulario de origen igualmente: hay que guardar el origen (Crear cuenta o Iniciar sesión) junto con el mail, la hora de envío y los intentos restantes. No está definido en las historias.
- Tras "Cambiar mail" en Iniciar sesión, el apodo no existe; el foco va solo al mail.
