# Progreso de implementación: crear-cuenta

Fase solo frontend: datos simulados detrás de un puerto, sin Supabase.

| Historia | Estado | Pantalla / módulo | Archivos principales | Notas |
| --- | --- | --- | --- | --- |
| H1 - Ver la pantalla de entrada y elegir cómo seguir | hecha | Entrada `mobile/src/app/welcome.tsx` | `src/app/welcome.tsx`, `src/components/welcome/welcome-illustration.tsx`, `src/features/auth/session-source.ts`, `src/features/auth/mock-session-source.ts`, `src/features/auth/use-session-gate.ts`, `src/app/_layout.tsx` (modificado) | Ver detalle abajo. |

## H1: detalle (26/11/2026)

### Cómo ver la pantalla

En `mobile/src/features/auth/mock-session-source.ts`, cambiar `MOCK_SESSION_SCENARIO` a `'signed-out'` y recargar la app. Con `'signed-in'` (valor por defecto) la app abre el Inicio como antes, para que el flujo de partida siga accesible.

### Ruteo

- `_layout.tsx` usa dos `Stack.Protected`: el juego (Inicio, Detalle, Sorteo, Pregunta, Resumen, Fin de partida) con `guard={signedIn}` y Entrada con `guard={!signedIn}`. Entrada es la raíz de su pila: el volver de Android cierra la app.
- La pantalla de arranque (splash) sigue visible hasta conocer la sesión (simulada), así Entrada no parpadea antes del Inicio.
- Si la sesión simulada no se puede leer, abre Entrada. Es provisorio hasta H13.

### Decisiones provisorias (aprobadas el 26/11/2026)

- Tagline en Urbanist 800 con la medida de `body` (16/24). Solo están cargadas Urbanist 800 y Nunito 600, y la referencia lo muestra en negrita.
- Bajada en `body` (`text-muted`). La referencia la muestra algo más grande.
- Esquinas inferiores del bloque `forest` en `radius-xl` (32). La imagen parece redondear unos 36.
- Círculos A, C y D: relleno `aura-track-on-forest` y borde `on-forest-muted` al 50 %. No se creó un token nuevo.
- "?" superpuesto sobre `AuraRing` dentro de la ilustración. No se tocó `aura-ring.tsx`.
- Ilustración oculta al lector de pantalla salvo el tagline, que se lee. "Umbral" se anuncia como encabezado.
- Botones "Empezar" y "Iniciar sesión" sin destino: se presionan pero no navegan. Se conectan en H2 y H5.
- Geometría de la ilustración (círculos de 48, aro de 154 con 17 de 25 tramos llenos, barra con tramo `brand` del 40 al 74 % y marcador al 62 %) leída de la imagen. Es un dibujo, no datos.

### Pendientes

- **Pregunta para el PO:** ¿el tagline "Cuánto sabés y cuánto te animás a respaldarlo." se lee con el lector de pantalla, o queda oculto como el resto de la ilustración? Hoy se lee.
- **Modo oscuro:** no hay referencia. `forest` (#2f4034) queda cerca de `bg`. Revisar en el teléfono que el bloque superior se siga distinguiendo.
- Confirmar con el PO el peso del tagline, el tamaño de la bajada y el radio del bloque.
- Conectar "Empezar" a Crear cuenta (H2) e "Iniciar sesión" a Iniciar sesión (H5).
- H13 reemplaza la decisión simulada: código pendiente, sesión vencida y sin conexión.
- Revisar en un teléfono chico (iPhone SE) que todo entre. La pantalla se puede desplazar si no entra.

### Verificación

- `npx tsc --noEmit`: sin errores.
- `npx expo lint`: sin errores ni advertencias.
- `npx jest --runInBand`: 21 suites, 360 pruebas, todas pasan. Con `npm test`, que corre en paralelo, 14 suites se caen porque Jest se queda sin memoria en esta máquina. No es por estos cambios: las 121 pruebas que llegaron a correr pasaron.
- H1 no agrega pruebas automáticas: no tiene lógica pura que probar.
