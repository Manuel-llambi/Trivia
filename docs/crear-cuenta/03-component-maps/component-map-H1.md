# Component Map: H1 - Ver la pantalla de entrada y elegir cómo seguir

> Revisado el 26/11/2026 contra `_consistency-report.md`: ningún conflicto entre historias toca este mapa. La extensión de `AuraRing` para el "?" no choca con otros mapas y sigue como decisión abierta (ver Riesgos y dudas).

## Resumen de la historia
Como jugador sin sesión iniciada, quiero ver una pantalla de entrada que me explique de qué se trata la app y me deje crear una cuenta o iniciar sesión, para empezar por el camino que me corresponde.

- De arriba abajo: bloque superior oscuro con la ilustración (cuatro opciones A, B, C y D con la B elegida, aro de tramos con "?" en el centro, barra "DUDO" / "SÉ" y el texto "Cuánto sabés y cuánto te animás a respaldarlo."), el nombre "Umbral" en título grande, la bajada y dos botones.
- Bajada corregida por el PO (26/11/2026): "¿Qué tanto confiás en tu conocimiento?".
- "Empezar" (`brand`) lleva a Crear cuenta (H2); "Iniciar sesión" (no `brand`) lleva a Iniciar sesión (H5).
- Solo se ve si no hay sesión válida guardada ni código pendiente que todavía valga (H13).
- La pantalla es estática; la ilustración es decorativa (no se anuncia opción por opción) y no tiene animación definida.
- Android: el botón volver del sistema cierra la app. Volver desde Crear cuenta o Iniciar sesión muestra la pantalla igual.
- Dependencias: ninguna. Prioridad alta.

## Referencias revisadas
- `Referencias-y-definiciones/crear-cuenta-nueva/0. Entrada@2x.png` — vista completa. Bloque `forest` hasta ~44 % de la altura, con esquinas inferiores muy redondeadas; letras A, C y D en círculos translúcidos con borde claro; B en círculo `brand` con labio; aro de 25 tramos (≈17 llenos en `brand`, resto en pista translúcida, empieza arriba y avanza en sentido horario) con "?" blanco grande en el centro; fila "DUDO" / "SÉ" en mayúsculas pequeñas sobre una barra con pista translúcida, un tramo `brand` y un marcador vertical blanco; tagline en blanco y negrita bajo la barra. Debajo, "Umbral" en `display` muy grande (≈56 px), la bajada en `text-muted` y, pegados al borde inferior, "Empezar" (`brand` con labio) y "Iniciar sesión" (cara `surface`, borde `line-strong` y labio neutro). Margen lateral de 20 pt.
- Historias H1 y las respuestas del PO del 26/11/2026 ("Preguntas para PO" y "Sigue abierto"): la 4 (nombre "Umbral") y la 12 (bajada corregida) tocan esta pantalla.
- `docs/crear-cuenta/mvp-crear-cuenta.md`: sección de pantallas y métricas (Entrada → Ingreso frente a Arranque → Registro).
- `Trivia_DS_completo.md`: secciones 1 (principios, voz, color, aura, movimiento, accesibilidad), 2 (tokens), 3 (Button, AuraRing) y 6. La sección 4 no tiene plantilla de Entrada (las plantillas son las del primer flujo).
- Código real: `mobile/src/components/ds/button.tsx` y `aura-ring.tsx` (props verificadas). `mobile/src/theme/tokens.ts` (tokens `forest`, `on-forest`, `on-forest-muted`, `aura-track-on-forest`, `radius-xl`).

## Pantallas involucradas
- **Entrada** (`0. Entrada`) — ruta nueva, sin plantilla del DS (el DS no tiene plantilla de acceso). Se arma con el mismo lenguaje que Inicio (bloque `forest` arriba, resto sobre `bg`) y las plantillas no aplican. Propuesta del mapper donde no hay referencia: ver Gaps.
- Destinos (solo navegación, no se diseñan acá): Crear cuenta (H2) e Iniciar sesión (H5).

## Componentes del DS a usar
- `Button` `brand` "Empezar" — acción principal, única `brand` de la pantalla. Lleva a Crear cuenta.
- `Button` `neutral` "Iniciar sesión" — acción secundaria; coincide con la referencia (cara `surface`, borde `line-strong`, labio neutro). No usar `ghost`: la referencia lleva labio.
- `AuraRing` (`onForest`, `segments` 25, `filled` ≈ 17, tamaño ≈ 154 pt, compact) — aro de la ilustración. Verificado contra `aura-ring.tsx`: `onForest`, `segments` y `filled` existen; es solo visual y oculto al lector de pantalla (`accessibilityElementsHidden`), lo que sirve para una pieza decorativa. Ver extensión del centro "?".
- No hay otro componente del DS que aplique: no se usan `AnswerCard`, `ProgressBar` ni `ConfidenceControl` para la ilustración (ver Gaps).

## Componentes a extender
- `AuraRing` — hoy el centro solo acepta `aura?: number` y lo dibuja con `typography.heading`. La referencia muestra "?" en blanco y grande. Extensión mínima sugerida: aceptar un contenido de centro de texto (por ejemplo `aura?: number | string`, o un `centerLabel` propio) con el tamaño de número proporcional al aro. Alternativa sin tocar el DS: superponer un `Text` "?" absoluto sobre el aro en la ilustración. Decisión para el PO/implementador.

## Gaps
- **Ilustración de Entrada (bloque `forest` completo)** — no existe en el DS. Es decorativa y no interactiva. Sin referencia: la figura sale de la imagen; solo el tagline y la geometría están definidos; el detalle fino (tamaño exacto de las letras, opacidad) lo toma de la imagen. — sin referencia más allá de la imagen, no existe en el DS.
  - **Resolución temporal sugerida**: componente de pantalla propio (`EntradaIlustracion` en `src/components/entrada/`, no del DS), compuesto de:
    - Cuatro círculos de opción (≈ 48 pt): A, C y D con relleno translúcido sobre `forest` y borde claro, texto `on-forest`; B en `brand` con texto `on-brand` y labio `lip-brand`. Es un dibujo, no un `AnswerCard` (sin estados ni presión).
    - Aro: `AuraRing` como arriba.
    - Fila "DUDO" / "SÉ" en `label` (12/16, 800, mayúsculas, 0,08 em) con `on-forest-muted`, sobre una barra de `radius-pill`: pista translúcida (`aura-track-on-forest`), tramo central en `brand` y marcador vertical blanco (`on-forest`). Es una pieza distinta de `ProgressBar` (el relleno no arranca en el borde izquierdo y lleva marcador), por eso no se reutiliza.
    - Tagline "Cuánto sabés y cuánto te animás a respaldarlo." en `body` 700/800 centrado, `on-forest`.
- **Tokens sobre `forest` para los círculos A, C y D** — el DS tiene `aura-track-on-forest` (blanco 20 %) y `aura-pill-line-on-forest` (blanco 14 %), pero no un token para el relleno y el borde de un círculo de opción apagado sobre `forest`. — no existe en el DS.
  - **Resolución temporal sugerida**: relleno con `aura-track-on-forest` y borde con `on-forest-muted` a poca opacidad. No inventar token nuevo hasta que el PO lo apruebe. Como la pieza es decorativa, no exige contraste de texto, pero las letras igual van en `on-forest`.
- **Esquinas inferiores del bloque `forest`** — la referencia redondea las dos esquinas inferiores en grande. El DS no define un encabezado redondeado; el más cercano es `radius-xl` (32 px, "paneles grandes").
  - **Resolución temporal sugerida**: `radius-xl` en las esquinas inferiores del bloque. Verificar contra la imagen (el radio dibujado parece algo mayor, ≈ 36 pt).
- **Bajada: tamaño de texto** — la imagen muestra la bajada algo mayor que `body` 16/24. No hay estilo intermedio.
  - **Resolución temporal sugerida**: `body` en `text-muted`; si el PO quiere el tamaño de la imagen, `heading` (18/24, pero peso 800 es más pesado que la referencia). Pregunta abierta, ver Riesgos.
- **Pantalla sin plantilla del DS** — no hay plantilla de Entrada en la sección 4. — no existe en el DS.
  - **Resolución temporal sugerida**: seguir la imagen (esta mandaría sobre el detalle visual) y, para lo no visible (safe area, teclado ausente), el margen lateral `space-5` y la separación de botones `space-3`.

## Tokens relevantes
- Colores: bloque en `forest` con `on-forest` y `on-forest-muted` encima; fondo de pantalla `bg`; "Umbral" en `text`, bajada en `text-muted`; `brand` / `on-brand` / `lip-brand` en "Empezar" y en la opción B; `surface`, `line-strong`, `text` y `lip-neutral` en "Iniciar sesión"; `aura-track-on-forest` para pista del aro y de la barra. Sin `coral` ni `danger-text`: no hay estados de error. Funciona igual en tema claro y oscuro (`forest` cambia a `#2f4034` en oscuro).
- Tipografía: "Umbral" en `display-xl` (56/56, 800, -0,02 em); bajada en `body` (16/24, 600); etiquetas DUDO/SÉ en `label`; letras A/B/C/D en `display` 800; "?" en `display` 800 grande; rótulos de botón en `display` 17 (ya resuelto por `Button`).
- Espaciado y radios: margen lateral `space-5` (20); separación entre los dos botones `space-3`; bloque superior a `radius-xl` abajo; botones `radius-md`; barra y círculos `radius-pill`; separación entre bloques `space-6` / `space-7`; botones pegados abajo con la safe area.
- Sombras y labios: `lip-brand` en "Empezar" y en B; `lip-neutral` en "Iniciar sesión". Sin `shadow-soft` (no hay tarjetas).

## Patrones de interacción y movimiento
- **Presión con labio**: ambos botones usan `Button`, que se hunde 4 px en 100 ms. Movimiento reducido: ya lo resuelve `Button` (salta sin animar).
- **Ilustración**: estática, sin animación (la referencia no define ninguna; no se agrega). No se anima el aro ni la B. Sin movimiento reducido que resolver.
- **Transición hacia Crear cuenta / Iniciar sesión**: navegación normal hacia adelante; con movimiento reducido, sin animación (igual que el resto del flujo; lo fija H3/H11).
- **Botón volver del sistema (Android)**: cierra la app.
- **Sin parpadeo al abrir**: Entrada no debe verse mientras la app comprueba la sesión guardada (H13); mantener la pantalla de carga hasta decidir el destino. La carga usa el patrón "Carga y error" (sin spinner) si hiciera falta.
- Sin vibración, sin sonido, sin festejo: `AuraClose` no se usa acá.

## Datos y autoridad del servidor
- Llega del servidor: nada. La pantalla es estática (el valor de `filled` del aro y la posición de la barra son parte del dibujo, no datos reales; no representan pulsos del jugador).
- Decisión previa de mostrar o saltear Entrada: la toman la sesión guardada y el código pendiente (H13), no esta pantalla.
- La app nunca calcula: pulsos, auras ni nada de economía; el "?" y los tramos llenos son solo ilustración. El aro no debe confundirse con un contador real: no lleva `accessibilityLabel` de aura.

## Textos de pantalla
- "Cuánto sabés y cuánto te animás a respaldarlo."
- "DUDO"
- "SÉ"
- "A", "B", "C", "D"
- "?"
- "Umbral"
- "¿Qué tanto confiás en tu conocimiento?" (corregido: la referencia dice "Que tanto confias en tu conocimiento?")
- "Empezar"
- "Iniciar sesión"
- Accesibilidad: botones con su rótulo como `accessibilityLabel`; la ilustración sin etiqueta propia, oculta al lector, salvo el tagline si se decide que se lea (ver Riesgos).

## Riesgos y dudas
- **Tagline y lector de pantalla**: la historia dice que la ilustración no se anuncia opción por opción. Duda: ¿el texto "Cuánto sabés y cuánto te animás a respaldarlo." (texto real, no dibujo) se lee? Sugerencia: ocultar letras, aro y barra, y dejar legible solo el tagline. Falta confirmación del PO.
- **Cifras del dibujo**: ≈ 17 tramos llenos y la posición del marcador son lectura de la imagen; la historia no los fija. Se toman de la imagen.
- **"?" dentro de `AuraRing`**: hay que decidir entre extender el componente o superponer texto (ver Componentes a extender). Afecta a otros mapas si alguno extiende el mismo componente.
- **Tokens sobre `forest` para los círculos apagados**: sin token propio en el DS; usar los existentes es una aproximación a la imagen.
- **Radio y tamaño de la bajada**: aproximados a la imagen (ver Gaps); verificar con el PO al implementar.
- **Sin referencia en modo oscuro**: la referencia solo existe en tema claro; en oscuro, `forest` y `bg` quedan más parecidos que en claro. Revisar que el bloque superior se siga distinguiendo del fondo.
- **Sin duda de variantes**: dos botones, solo uno `brand`; no se propone variante nueva.
- Fase solo frontend: componentes verificados contra el DS y contra `button.tsx` y `aura-ring.tsx` reales; la pantalla y la ilustración no existen todavía en el código.
