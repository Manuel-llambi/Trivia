# Progreso de implementación: crear-cuenta

Fase solo frontend: datos simulados detrás de un puerto, sin Supabase.

| Historia | Estado | Pantalla / módulo | Archivos principales | Notas |
| --- | --- | --- | --- | --- |
| H1 - Ver la pantalla de entrada y elegir cómo seguir | hecha | Entrada `mobile/src/app/welcome.tsx` | `src/app/welcome.tsx`, `src/components/welcome/welcome-illustration.tsx`, `src/features/auth/session-source.ts`, `src/features/auth/mock-session-source.ts`, `src/features/auth/use-session-gate.ts`, `src/app/_layout.tsx` (modificado) | Ver detalle abajo. |
| H2 - Completar apodo y mail para crear la cuenta | hecha (sin pedido del código, que es H3) | Crear cuenta `mobile/src/app/sign-up.tsx` | `src/app/sign-up.tsx`, `src/components/ds/text-field.tsx`, `src/components/ds/exclamation-icon.tsx`, `src/components/sign-up/legal-notice.tsx`, `src/features/auth/sign-up-form.ts`, `src/features/auth/use-sign-up-form.ts`, `src/features/auth/auth-config.ts`, `src/features/auth/__tests__/sign-up-form.test.ts`; modificados `src/app/_layout.tsx`, `src/app/welcome.tsx`, `src/components/ds/button.tsx` | Ver detalle abajo. |
| H3 - Pedir el código desde Crear cuenta | hecha (sin A2, que es H4, ni pantalla de Código, que es H7) | Crear cuenta `mobile/src/app/sign-up.tsx` | `src/features/auth/sign-up-code-source.ts`, `src/features/auth/mock-sign-up-code-source.ts`, `src/features/auth/sign-up-code-request.ts`, `src/features/auth/use-sign-up-code-request.ts`, `src/components/ds/inline-notice.tsx`, `src/components/sign-up/connection-error.tsx`, `src/features/auth/__tests__/sign-up-code-request.test.ts`; modificados `src/app/sign-up.tsx`, `src/features/auth/use-sign-up-form.ts` | Ver detalle abajo. |
| H4 - Avisar que el mail ya tiene una cuenta (A2) | hecha (sin destino de "Iniciar sesión", que es H5) | Crear cuenta `mobile/src/app/sign-up.tsx` | `src/features/auth/email-has-account.ts`, `src/features/auth/__tests__/email-has-account.test.ts`; modificados `src/app/sign-up.tsx`, `src/features/auth/use-sign-up-form.ts` | Ver detalle abajo. |
| H5 - Pedir el código desde Iniciar sesión | hecha (sin B2, que es H6, ni pantalla de Código, que es H7) | Iniciar sesión `mobile/src/app/sign-in.tsx` | `src/app/sign-in.tsx`, `src/components/sign-in/sign-in-info.tsx`, `src/features/auth/sign-in-form.ts`, `src/features/auth/use-sign-in-form.ts`, `src/features/auth/sign-in-code-source.ts`, `src/features/auth/mock-sign-in-code-source.ts`, `src/features/auth/sign-in-code-request.ts`, `src/features/auth/use-sign-in-code-request.ts`, `src/features/auth/__tests__/sign-in.test.ts`; modificados `src/app/_layout.tsx`, `src/app/welcome.tsx`, `src/app/sign-up.tsx` | Ver detalle abajo. |
| H6 - Avisar que no hay cuenta con ese mail (B2) | hecha | Iniciar sesión `mobile/src/app/sign-in.tsx` | modificados `src/app/sign-in.tsx`, `src/features/auth/sign-in-form.ts`, `src/features/auth/use-sign-in-form.ts`, `src/features/auth/__tests__/sign-in.test.ts` | Ver detalle abajo. |
| H7 - Ingresar el código de 6 dígitos y entrar | hecha (sin H8 a H13: avisos de código incorrecto, D2 y vencido, reenvío, "Cambiar mail" con foco y retomar Código) | Código `mobile/src/app/code.tsx` | `src/app/code.tsx`, `src/components/ds/code-input.tsx`, `src/features/auth/code-entry.ts`, `src/features/auth/verify-code-source.ts`, `src/features/auth/mock-verify-code-source.ts`, `src/features/auth/use-verify-code.ts`, `src/features/auth/use-resend-countdown.ts`, `src/features/auth/auth-session.tsx`, `src/features/auth/__tests__/code-entry.test.ts`, `src/features/auth/__tests__/verify-code.test.ts`; modificados `src/app/_layout.tsx`, `src/app/sign-up.tsx`, `src/app/sign-in.tsx`, `src/components/ds/button.tsx`, `src/features/auth/use-session-gate.ts` | Ver detalle abajo. |
| H8 - Avisar que el código no coincide | hecha (sin acción de "Pedir un código nuevo", que es H10, ni foco de "Cambiar mail", que es H11) | Código `mobile/src/app/code.tsx` | modificados `src/app/code.tsx`, `src/features/auth/code-entry.ts`, `src/features/auth/mock-verify-code-source.ts`, `src/components/ds/inline-notice.tsx`, `src/components/ds/code-input.tsx`, `src/features/auth/__tests__/code-entry.test.ts`, `src/features/auth/__tests__/verify-code.test.ts` | Ver detalle abajo. |
| H9 - Avisar que se agotaron los intentos (D2) | hecha (sin retomar D2 al reabrir la app, que es H13, ni foco de "Cambiar mail", que es H11) | Código `mobile/src/app/code.tsx` | modificados `src/app/code.tsx`, `src/features/auth/code-entry.ts`, `src/features/auth/__tests__/code-entry.test.ts` | Ver detalle abajo. |
| H10 - Pedir otro código | hecha (sin D2, que es H9, ni vencido, que es H12) | Código `mobile/src/app/code.tsx` | `src/features/auth/resend-code-source.ts`, `src/features/auth/resend-code.ts`, `src/features/auth/mock-resend-code-source.ts`, `src/features/auth/use-resend-code.ts`, `src/features/auth/__tests__/resend-code.test.ts`; modificados `src/app/code.tsx`, `src/features/auth/code-entry.ts`, `src/features/auth/mock-verify-code-source.ts`, `src/features/auth/use-resend-countdown.ts`, `src/features/auth/use-verify-code.ts`, `src/features/auth/__tests__/code-entry.test.ts`, `src/features/auth/__tests__/verify-code.test.ts` | Ver detalle abajo. |
| H11 - Cambiar el mail desde la pantalla del código | hecha (foco del lector de pantalla pendiente de prueba en teléfono; guardar el pendiente al cerrar la app es H13) | Código `mobile/src/app/code.tsx`, Crear cuenta `mobile/src/app/sign-up.tsx`, Iniciar sesión `mobile/src/app/sign-in.tsx` | `src/features/auth/change-email-intent.ts`, `src/features/auth/pending-code.ts`, `src/features/auth/__tests__/change-email-intent.test.ts`, `src/features/auth/__tests__/pending-code.test.ts`; modificados `src/app/code.tsx`, `src/app/sign-up.tsx`, `src/app/sign-in.tsx`, `src/features/auth/mock-verify-code-source.ts`, `src/features/auth/mock-sign-up-code-source.ts`, `src/features/auth/mock-sign-in-code-source.ts`, `src/features/auth/__tests__/verify-code.test.ts`, `src/features/auth/__tests__/sign-up-code-request.test.ts`, `src/features/auth/__tests__/sign-in.test.ts` | Ver detalle abajo. Cambia qué código entra en los escenarios manuales de H7 a H10 (ver "Escenarios que cambian"). |
| H12 - Avisar que el código venció | hecha | Código `mobile/src/app/code.tsx` | modificados `src/app/code.tsx`, `src/features/auth/code-entry.ts`, `src/features/auth/__tests__/code-entry.test.ts` | Ver detalle abajo. Solo con la respuesta del servidor al verificar; `expiresAt` se guarda desde H13. |
| H13 - Seguir con la sesión iniciada al volver a abrir la app | hecha (sesión cerrada en medio del uso conectada solo al Inicio) | Arranque `mobile/src/app/_layout.tsx`; Código, Crear cuenta, Iniciar sesión e Inicio | `src/features/auth/startup-route.ts`, `src/features/auth/session-store.ts`, `src/features/auth/pending-code-store.ts`, `src/features/auth/async-storage-auth-stores.ts`, `src/features/auth/session-closed.ts`, `src/features/auth/mock-session-server.ts`, `src/features/auth/__tests__/startup-route.test.ts`; modificados `src/app/_layout.tsx`, `src/app/code.tsx`, `src/app/sign-up.tsx`, `src/app/sign-in.tsx`, `src/app/index.tsx`, `src/features/auth/pending-code.ts`, `src/features/auth/code-entry.ts`, `src/features/auth/session-source.ts`, `src/features/auth/mock-session-source.ts`, `src/features/auth/use-session-gate.ts`, `src/features/auth/auth-session.tsx`, `src/features/auth/mock-verify-code-source.ts`, `src/features/home/use-home-header.ts`, `src/features/home/use-match-cards.ts`, `src/features/home/mock-home-header-source.ts`, `src/features/home/mock-match-cards-source.ts` y sus pruebas | Ver detalle abajo. Sin `expo-secure-store` en esta fase. |

## H1: detalle (26/11/2026)

### Cómo ver la pantalla

En `mobile/src/features/auth/mock-session-source.ts`, cambiar `MOCK_SESSION_SCENARIO` a `'signed-out'` y recargar la app. Con `'signed-in'` (valor por defecto) la app abre el Inicio como antes, para que el flujo de partida siga accesible.

### Ruteo

- `_layout.tsx` usa dos `Stack.Protected`: el juego (Inicio, Detalle, Sorteo, Pregunta, Resumen, Fin de partida) con `guard={signedIn}` y Entrada con `guard={!signedIn}`. Entrada es la raíz de su pila: el volver de Android cierra la app.
- La pantalla de arranque (splash) sigue visible hasta conocer la sesión (simulada), así Entrada no parpadea antes del Inicio.
- Si la sesión simulada no se puede leer, abre Entrada. H13 lo mantiene: datos ilegibles equivalen a una instalación nueva.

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
- ~~Conectar "Empezar" a Crear cuenta (H2) e "Iniciar sesión" a Iniciar sesión (H5).~~ Hecho: "Empezar" en H2 e "Iniciar sesión" en H5 (27/11/2026).
- ~~H13 reemplaza la decisión simulada: código pendiente, sesión vencida y sin conexión.~~ Hecho en H13 (30/11/2026).
- Revisar en un teléfono chico (iPhone SE) que todo entre. La pantalla se puede desplazar si no entra.

### Verificación

- `npx tsc --noEmit`: sin errores.
- `npx expo lint`: sin errores ni advertencias.
- `npx jest --runInBand`: 21 suites, 360 pruebas, todas pasan. Con `npm test`, que corre en paralelo, 14 suites se caen porque Jest se queda sin memoria en esta máquina. No es por estos cambios: las 121 pruebas que llegaron a correr pasaron.
- H1 no agrega pruebas automáticas: no tiene lógica pura que probar.

## H2: detalle (27/11/2026)

### Cómo ver la pantalla

Con `MOCK_SESSION_SCENARIO = 'signed-out'` en `mobile/src/features/auth/mock-session-source.ts` la app abre Entrada; "Empezar" lleva a Crear cuenta (ruta `/sign-up`). H2 no necesita datos del servidor para dibujarse, así que no tiene puerto ni adaptador simulado propio: el pedido del código (y su puerto) llega con H3.

### Escenarios para probar a mano

- Tocar "Enviar código" con los dos campos vacíos: los dos campos en rojo con su error y el foco en Apodo.
- Apodo inválido (`Lu`, `Lu cho`, `Lucía`, `Muñeco`, `lu-cho`) con mail válido: solo el error de Apodo.
- Mail inválido (`lucho@`, `luchomail.com`) con apodo válido: solo el error de Mail, con el foco en Mail.
- Editar un campo con error: vuelve a su borde normal y reaparece la ayuda; el otro campo conserva su error.
- `Lucho` y ` Lucho@Mail.com `: válido (el mail se normaliza a `lucho@mail.com`, no es error). Hoy la pantalla se queda donde está: el envío es H3.
- "Siguiente" del teclado en Apodo pasa a Mail; "Enviar" del teclado en Mail valida igual que el botón.
- Mail precargado (H6): abrir `/sign-up?email=lucho@mail.com`.

### Qué hace

- Encabezado con volver `neutral` cuadrado ("Volver"), título "Creá tu cuenta.", bajada, campos Apodo y Mail con sus ayudas, línea legal, "Enviar código" (`brand`, único) y "Ya tengo cuenta" (`ghost` sin subrayado). Sin el enlace de arriba a la derecha ni "No se muestra a otros jugadores." (PO).
- Validación solo al tocar "Enviar código" (funciones puras en `sign-up-form.ts`, con pruebas): apodo `^[A-Za-z0-9]{3,15}$` sin recortar; mail recortado y en minúsculas antes de validar. Se muestran los dos errores a la vez y el foco va al primer campo con error (C16).
- `TextField` nuevo en `components/ds/` según el mapa (C8, C9): reposo `line-strong`, activo `edge` + anillo `focus-ring` de 3 px con separación de 3 px, error con borde `danger-text`, labio `lip-neutral` y `ExclamationIcon` + texto en `danger-text`; deshabilitado `surface-2` sin labio (lo usa H3). `ref` con `focus()`. El error se anuncia como región viva `polite` (Android) y con `announceForAccessibility` (iOS).
- `ExclamationIcon` nuevo en `components/ds/` (C2).
- `Button`: el `ghost` deshabilitado ya no dibuja caja `surface-2` (C6). La prop `underline` no se agregó: solo la usa H7.
- Teclado: `KeyboardAvoidingView` con `behavior="padding"` en las dos plataformas (guía de Expo para edge-to-edge) y todo dentro de un `ScrollView`, así "Enviar código" queda alcanzable con el teclado abierto.
- Volver (botón y volver del sistema): vuelve a Entrada. El formulario conserva lo escrito mientras la pantalla siga montada (vuelta desde Código, H11).

### Decisiones provisorias

- Formato del mail: patrón simple `algo@dominio.tld` sin espacios, un solo `@` y sin etiquetas de dominio vacías. El MVP solo dice "formato válido".
- Apodo con espacios al inicio o al final: es error (no se recorta), por la regla "sin espacios".
- Línea legal en `body-sm` centrada (en la referencia se ve del tamaño de las ayudas).
- Etiquetas "Apodo" y "Mail" en Urbanist 800 con medida `body`: el DS pide `body` 800 y Nunito 800 no está cargada.
- Ícono de error del campo a 18 px (el mapa no fija tamaño).
- Apodo con `autoComplete="off"` y `textContentType="nickname"`; mail con `autoComplete="email"` y `textContentType="emailAddress"`.
- Enlaces "Términos" y "Política de privacidad": `Text` anidado subrayado con `accessibilityRole="link"`. React Native no acepta `hitSlop` en un `Text` anidado, así que el área táctil es la del texto y no llega a `tap-min` (el mapa pedía `hitSlop`). Hoy no importa porque sin dirección no hacen nada; revisar al tener las direcciones. Con dirección abren la página dentro de la app con `expo-web-browser`.
- Direcciones legales en `src/features/auth/auth-config.ts` con valor `null` (sin inventar).
- "Enviar código" con datos válidos no hace nada todavía (límite con H3). "Ya tengo cuenta" se presiona pero no navega (H5).
- Sin animación de transición propia: la pila usa la transición por defecto de Expo Router.

### Pendientes

- H3: pedir el código, estado cargando (campos, volver, enlaces y volver del sistema deshabilitados), apodo ocupado, mail no enviado y error de conexión.
- H4: aviso A2 bajo el campo Mail. H5: destino de "Ya tengo cuenta" (hecho en H5, 27/11/2026). ~~H6: navegar con el mail precargado (la pantalla ya acepta el parámetro `email`).~~ Hecho en H6 (27/11/2026).
- Transición sin animación con movimiento reducido al ir y volver de Código (H3/H11).
- Registrar en el DS `TextField`, `ExclamationIcon` y el `ghost` deshabilitado sin caja.
- Modo oscuro sin referencia: revisar que el campo se distinga del fondo (el labio `lip-neutral` oscuro es casi negro).
- Revisar en un teléfono que el anillo de foco y el labio del campo se vean bien en iOS y Android, y que el teclado no tape "Enviar código".

### Verificación

- `npx tsc --noEmit`: sin errores.
- `npx expo lint`: sin errores ni advertencias.
- `npm test`: 22 suites, 396 pruebas, todas pasan (36 nuevas en `sign-up-form.test.ts`).

## H3: detalle (27/11/2026)

### Cómo ver la pantalla

Igual que H2: con la sesión simulada en `'signed-out'`, "Empezar" lleva a Crear cuenta (`/sign-up`). El pedido del código pasa por el puerto `SignUpCodeSource` (`sign-up-code-source.ts`) con el adaptador simulado `mock-sign-up-code-source.ts`.

### Escenarios simulados

Constantes en `mobile/src/features/auth/mock-sign-up-code-source.ts`:

- `MOCK_SIGN_UP_CODE_SCENARIO = 'by-data'` (por defecto): responde según los datos simulados, en el orden del servidor.
  - Mail en `MOCK_EXISTING_EMAILS` (`ya@mail.com`): mail con cuenta (A2). Gana aunque el apodo también esté ocupado.
  - Apodo en `MOCK_TAKEN_NICKNAMES` (`Lucho`, sin distinguir mayúsculas: `lucho` también): "Ese apodo ya está en uso. Probá con otro." bajo el campo, en rojo, con el foco en Apodo.
  - Cualquier otro: código enviado.
- `'email-not-sent'`: el servicio de mails falla siempre. Aviso rojo "No pudimos mandarte el código" / "Probá de nuevo en unos minutos." encima de "Enviar código", que queda habilitado.
- `MOCK_SIGN_UP_CODE_FAIL = true`: todo envío falla por conexión. Bloque "No pudimos conectarnos. Revisá tu conexión y probá de nuevo." con "Reintentar".
- `MOCK_SIGN_UP_CODE_FAIL_FIRST_ATTEMPTS = 1`: falla solo el primer envío, así "Reintentar" funciona.
- `MOCK_SIGN_UP_CODE_DELAY_MS` (800): cuánto dura el estado cargando.

### Qué hace

- Al tocar "Enviar código" con datos válidos se manda el apodo tal como se escribió y el mail normalizado. Aceptar los términos es implícito: no hay casilla.
- Cargando (C15): "Enviar código" `busy` (`surface-2`, sin labio, mismo rótulo); campos no editables (`surface-2`, sin labio); volver, "Ya tengo cuenta" y los enlaces legales deshabilitados; el volver del sistema en Android se ignora y el gesto de volver de iOS se apaga. Un doble toque no manda un segundo pedido.
- Apodo ocupado: usa el estado de error del `TextField`; al editar el apodo vuelve a la normalidad. El foco va a Apodo cuando el campo vuelve a ser editable (C16).
- Un solo aviso de evento encima de "Enviar código" (C4): mail no enviado (`InlineNotice` `danger`) o error de conexión (bloque "Carga y error"). El último reemplaza al anterior. El foco no se mueve y el aviso se anuncia en forma `polite` (C17).
- "Reintentar" valida y envía de nuevo con lo escrito.
- `InlineNotice` nuevo en `components/ds/` con los dos tonos de C1 (`danger` con ícono y título; `neutral` solo texto, lo usarán H4 y H6).
- Lógica pura en `sign-up-code-request.ts` (transiciones y textos) y la decisión del servidor simulado en `resolveMockSignUpCode`, con pruebas.

### Decisiones provisorias

- Al empezar un pedido se quita el aviso de evento anterior (mail no enviado o conexión); si el pedido vuelve a fallar, aparece de nuevo. La historia dice que el último reemplaza al anterior, pero no qué se ve mientras se envía.
- Sin reintentos automáticos: el DS los reserva para las acciones de la sesión ("Responder" y "Jugar la sesión").
- El aviso rojo va entre la línea legal y "Enviar código" ("justo encima del botón").
- Sin clave de idempotencia en el pedido: el doble toque lo frena la app (un pedido a la vez). Con Supabase real, revisar si hace falta (un mail ya enviado no se puede cancelar).
- La respuesta "enviado" trae `sentAt`, `expiresAt` y `resendAvailableAt` del servidor (10 min y 60 s en el simulado); la app todavía no los guarda (H13).

### Límites (sin implementar)

- **Código enviado (H7):** la app debería ir a Código con el mail, sin festejo y sin animación con movimiento reducido. Como H7 no existe, el formulario vuelve a habilitarse y queda como estaba. El punto de enganche es `onCodeSent` en `src/app/sign-up.tsx`.
- **Mail con cuenta (H4):** debería mostrar A2 bajo el campo Mail. Hoy no se ve nada y el formulario vuelve a habilitarse. El punto de enganche es `onEmailHasAccount`.
- **Guardar la hora de envío para retomar Código (H13):** pendiente.

### Pendientes

- Registrar `InlineNotice` en el DS (C1), junto con lo pendiente de H2.
- Revisar en un teléfono el estado cargando (que el teclado se cierre bien al pasar los campos a no editables) y que el aviso rojo y el bloque de conexión no tapen "Enviar código" con el teclado abierto.

### Verificación

- `npx tsc --noEmit`: sin errores.
- `npx expo lint`: sin errores ni advertencias.
- `npm test`: 23 suites, 409 pruebas, todas pasan (13 nuevas en `sign-up-code-request.test.ts`).

## H4: detalle (27/11/2026)

### Cómo ver la pantalla

Con la sesión simulada en `'signed-out'`, "Empezar" lleva a Crear cuenta (`/sign-up`). A2 lo dispara el adaptador simulado de H3, sin cambios: con `MOCK_SIGN_UP_CODE_SCENARIO = 'by-data'` (por defecto), un mail de `MOCK_EXISTING_EMAILS` en `mobile/src/features/auth/mock-sign-up-code-source.ts` responde "el mail ya tiene cuenta". Hoy es `ya@mail.com`.

### Escenarios para probar a mano

- Apodo `Pepe` y mail `ya@mail.com`, "Enviar código": después del cargando aparece bajo la ayuda del Mail el aviso gris "Ya tenés una cuenta con este mail.", el principal dice "Iniciar sesión" y desaparecen la línea de Términos y "Ya tengo cuenta". Apodo y mail siguen escritos.
- Apodo `Lucho` (ocupado) y mail `ya@mail.com`: sale A2, no el error de apodo.
- Mail ` YA@Mail.com `: también A2 (se normaliza antes de enviar).
- Con A2 visible, editar solo el apodo: el aviso sigue.
- Con A2 visible, cambiar el mail (agregar o borrar una letra): el aviso se va, el principal vuelve a "Enviar código" y reaparecen la línea de Términos y "Ya tengo cuenta". Si se vuelve a escribir `ya@mail.com`, A2 no vuelve solo: hay que enviar de nuevo.
- Con A2 visible, agregar espacios o mayúsculas al mail no lo saca (el mail normalizado es el mismo).
- Probar en modo oscuro y con el lector de pantalla: el aviso se anuncia una vez, sin mover el foco.

### Qué hace

- Al recibir "el mail ya tiene cuenta" (`onEmailHasAccount`), la pantalla guarda el mail normalizado que lo disparó y muestra A2 en el lugar de aviso de estado, debajo de la ayuda del campo Mail, con `InlineNotice` `neutral` (sin ícono, sin título, sin rojo; C1, C2, C12). Se muestra de inmediato, sin transición ni vibración, y se anuncia en forma `polite` (C17).
- El principal sigue siendo el único `brand`: pasa a "Iniciar sesión" y no hace pedido al servidor (nunca está en cargando). Se ocultan "Ya tengo cuenta" y la línea de Términos (PO, C11).
- Salida de A2 (punto 13): en cuanto el mail normalizado difiere del que disparó el aviso, se va y no vuelve solo. Lógica pura en `email-has-account.ts` (`showEmailHasAccount`, `updateEmailHasAccount`) con 7 pruebas; el estado vive en `useSignUpForm`.
- El campo Mail no se marca en rojo y conserva su ayuda: A2 no es un error del jugador.
- La app nunca deduce si el mail existe: solo reacciona a la respuesta del puerto.

### Decisiones provisorias

- **"Iniciar sesión" sin destino:** Iniciar sesión (H5) no existe todavía, así que el botón se presiona pero no navega, igual que hizo H1. El punto de enganche es `goToSignIn` en `src/app/sign-up.tsx`; debe llevar a H5 con el mail normalizado de A2 (`form.emailHasAccount`) precargado y sin el apodo.
- **Tecla "Enviar" del teclado en Mail con A2 visible:** hace lo mismo que el principal ("Iniciar sesión"), así nunca manda un código desde A2. La historia no lo dice. El rótulo de la tecla sigue siendo "Enviar".
- **Separación entre la ayuda del Mail y el aviso:** `space-3`, leída de la referencia B (bloque informativo bajo el campo). La ubicación sigue siendo propuesta del mapper, sin referencia propia.
- **Errores de formato y A2:** si con A2 visible el jugador deja el mail inválido, el aviso se va al editar; el error de formato recién aparece al tocar "Enviar código", como en H2.

### Pendientes

- ~~Conectar "Iniciar sesión" a H5 con el mail precargado.~~ Hecho en H5 (27/11/2026): `goToSignIn` reemplaza Crear cuenta por Iniciar sesión con `email` = mail normalizado de A2, sin el apodo.
- **Aviso tapado por el teclado (duda del mapa):** si el teclado queda abierto al volver la respuesta, A2 puede quedar debajo. No se agregó desplazamiento automático porque no hay referencia; revisar en un teléfono.
- El PO revisa la ubicación del aviso al ver la pantalla.
- Privacidad: A2 permite saber si un mail tiene cuenta (decidido por el PO, solo asentado).

### Verificación

- `npx tsc --noEmit`: sin errores.
- `npx expo lint`: sin errores ni advertencias.
- `npx jest --runInBand`: 24 suites, 416 pruebas, todas pasan (7 nuevas en `email-has-account.test.ts`).

## H5: detalle (27/11/2026)

### Cómo ver la pantalla

Con la sesión simulada en `'signed-out'` (`mobile/src/features/auth/mock-session-source.ts`), "Iniciar sesión" en Entrada lleva a Iniciar sesión (ruta `/sign-in`). También se llega desde Crear cuenta con "Ya tengo cuenta" (sin mail) o con el principal de A2 (mail precargado). El pedido del código pasa por el puerto nuevo `SignInCodeSource` (`sign-in-code-source.ts`) con el adaptador simulado `mock-sign-in-code-source.ts`. Es un puerto aparte del de Crear cuenta porque el pedido y las respuestas son distintos (solo mail; "sin cuenta" en lugar de "mail con cuenta" y "apodo ocupado"); comparte la lista de mails registrados, las transiciones de cargando y error y los textos de aviso.

### Escenarios simulados

Constantes en `mobile/src/features/auth/mock-sign-in-code-source.ts`:

- `MOCK_SIGN_IN_CODE_SCENARIO = 'by-data'` (por defecto): un mail de `MOCK_EXISTING_EMAILS` (el mismo de Crear cuenta, hoy `ya@mail.com`) recibe su código; cualquier otro responde "sin cuenta" (B2, H6).
- `'email-not-sent'`: primero se revisa la cuenta; con `ya@mail.com` el servicio de mails falla siempre y aparece el aviso rojo "No pudimos mandarte el código" / "Probá de nuevo en unos minutos." encima de "Enviar código", que queda habilitado.
- `MOCK_SIGN_IN_CODE_FAIL = true`: todo envío falla por conexión. Bloque "No pudimos conectarnos. Revisá tu conexión y probá de nuevo." con "Reintentar".
- `MOCK_SIGN_IN_CODE_FAIL_FIRST_ATTEMPTS = 1`: falla solo el primer envío, así "Reintentar" funciona.
- `MOCK_SIGN_IN_CODE_DELAY_MS` (800): cuánto dura el estado cargando.

### Escenarios para probar a mano

- Tocar "Enviar código" con el campo vacío, o con `lucho@` / `luchomail.com`: "Revisá el mail, por ejemplo vos@mail.com." reemplaza la ayuda, campo en rojo y foco en el campo. Al editarlo vuelve a la normalidad.
- ` YA@Mail.com `: válido; se envía `ya@mail.com` (normalizado). Después del cargando el formulario vuelve a habilitarse (límite con H7).
- `nuevo@mail.com`: el servidor simulado responde "sin cuenta". Hoy no se ve nada (límite con H6).
- Durante el cargando: "Enviar código" `busy`, campo no editable, "Volver" y "Crear cuenta" deshabilitados, volver de Android ignorado y gesto de volver de iOS apagado. Doble toque: un solo pedido.
- Mail precargado: en Crear cuenta, `Pepe` + `ya@mail.com` → A2 → "Iniciar sesión" abre esta pantalla con `ya@mail.com`.
- Sesión cerrada (H13): abrir `/sign-in?email=ya@mail.com&reason=session-closed`. El aviso neutro "Tu sesión se cerró. Entrá de nuevo con tu mail." ocupa el lugar del bloque con tilde.
- "Crear cuenta" (abajo) lleva a Crear cuenta con el mail escrito; "Ya tengo cuenta" de Crear cuenta vuelve acá sin mail. En los dos casos "Volver" termina en Entrada.

### Qué hace

- Encabezado con volver `neutral` cuadrado ("Volver"), título "Volvé a jugar.", bajada, campo Mail (placeholder "vos@mail.com", ayuda "Usá el mail con el que creaste tu cuenta."), un lugar de aviso de estado debajo del campo, aviso de evento encima de "Enviar código" (`brand`, único) y "Crear cuenta" (`ghost` sin subrayado). Sin el enlace de arriba a la derecha (PO).
- Lugar de aviso de estado (C10): bloque informativo con tilde (`SignInInfo`, nuevo en `components/sign-in/`: `surface-2`, `radius-lg`, `CheckIcon` en `text`, texto `body`) o, si se llega con `reason=session-closed`, `InlineNotice` `neutral` de sesión cerrada en su lugar. B2 será la tercera variante (H6). El bloque informativo no es región viva (es contenido fijo); el aviso de sesión cerrada sí se anuncia en forma `polite`.
- Validación de formato solo al tocar "Enviar código" (misma regla que Crear cuenta, `validateSignInEmail`); el mail se manda recortado y en minúsculas.
- Cargando, mail no enviado y error de conexión como en H3, con las mismas transiciones (`beginCodeRequest`, `failCodeRequest`) y `resolveSignInCodeRequest` propio.
- Navegación: Entrada → `router.push('/sign-in')`. Entre Crear cuenta e Iniciar sesión se usa `router.replace`, así la pila queda siempre [Entrada, formulario] y "Volver" termina en Entrada (las dos historias lo piden). Si Iniciar sesión es la raíz de la pila (H13), "Volver" y el volver de Android van a Entrada con `replace`.
- `_layout.tsx`: `sign-in` dentro del grupo protegido sin sesión. `welcome.tsx`: "Iniciar sesión" con destino. `sign-up.tsx`: `goToSignIn` (A2) y "Ya tengo cuenta" con destino.
- 20 pruebas nuevas en `sign-in.test.ts`: validación y normalización, parámetros de llegada, lugar de aviso, transiciones y servidor simulado (orden cuenta antes que servicio de mails, fallas de conexión).

### Decisiones provisorias

- **"Crear cuenta" de abajo lleva el mail escrito** (tal como está, sin normalizar) a Crear cuenta: lo pide el mapa de H5 ("conservando el mail escrito"); la historia H5 solo dice "lleva a Crear cuenta". Si el campo está vacío no se pasa nada.
- **"Ya tengo cuenta" (Crear cuenta) no lleva el mail**: la historia H5 solo precarga desde A2 y H13. Queda asimétrico con el punto anterior; pregunta para el PO.
- **`replace` en lugar de `push`** entre los dos formularios: el formulario que se deja se desarma (Crear cuenta pierde el apodo, lo que coincide con H4). La transición es la de reemplazo por defecto de Expo Router.
- **Aviso de sesión cerrada**: se ve mientras la pantalla siga abierta (no se va al editar ni al enviar). La historia no dice cuándo se va. B2 lo reemplazará (H6).
- **Separación entre la ayuda del Mail y el lugar de aviso**: `space-4`, leída de la referencia B (~16 pt). En Crear cuenta, A2 usa `space-3` (H4). Unificar si el PO lo pide.
- **Tilde del bloque informativo**: 20 px en `text`, centrada en vertical con el texto, como en la referencia.
- Parámetro `reason=session-closed` como contrato con H13 (`SESSION_CLOSED_REASON` en `sign-in-form.ts`).
- Hook `useSignInCodeRequest` duplica la guardia de un pedido a la vez de `useSignUpCodeRequest` (≈40 líneas). Se puede unificar en un hook genérico si aparece un tercer pedido (H10).

### Límites (sin implementar)

- **Código enviado (H7):** debería ir a Código con el mail, sin festejo. Hoy el formulario vuelve a habilitarse. Punto de enganche: `onCodeSent` en `src/app/sign-in.tsx`.
- ~~**Sin cuenta (B2, H6):** debería mostrar B2 en el lugar de aviso de estado, cambiar el principal a "Crear cuenta" y ocultar el enlace de abajo.~~ Hecho en H6 (27/11/2026).
- **Sesión cerrada (H13):** la pantalla ya acepta `email` y `reason=session-closed`; falta que H13 navegue así.
- ~~**Foco al volver con "Cambiar mail" (H11):** el `ref` del campo ya está; falta el disparador.~~ Hecho en H11 (30/11/2026).

### Pendientes

- Pregunta para el PO: ¿"Ya tengo cuenta" debería llevar el mail escrito a Iniciar sesión, igual que "Crear cuenta" lo lleva a Crear cuenta?
- Pregunta para el PO: ¿cuándo se va el aviso de sesión cerrada (al editar el mail, al enviar, o nunca mientras se esté en la pantalla)?
- Registrar `SignInInfo` (bloque informativo con tilde) en el DS junto con `InlineNotice`.
- Modo oscuro sin referencia: revisar el bloque `surface-2` sobre `bg`.
- Revisar en un teléfono que el teclado no tape "Enviar código" ni los avisos de evento.

### Verificación

- `npx tsc --noEmit`: sin errores (con la ruta `/sign-in` agregada a los tipos generados en `.expo/types/router.d.ts`, que se regeneran solos con `npx expo start`).
- `npx expo lint`: sin errores ni advertencias.
- `npx jest --runInBand`: 25 suites, 436 pruebas, todas pasan (20 nuevas en `sign-in.test.ts`).

## H6: detalle (27/11/2026)

### Cómo ver la pantalla

Con la sesión simulada en `'signed-out'`, "Iniciar sesión" en Entrada lleva a Iniciar sesión (`/sign-in`). B2 lo dispara el adaptador simulado de H5, sin cambios: con `MOCK_SIGN_IN_CODE_SCENARIO = 'by-data'` (por defecto), cualquier mail que no esté en `MOCK_EXISTING_EMAILS` (hoy solo `ya@mail.com`) responde "sin cuenta".

### Escenarios para probar a mano

- `nuevo@mail.com` → "Enviar código": después del cargando, el aviso gris "No encontramos una cuenta con este mail." ocupa el lugar del bloque con tilde, el principal dice "Crear cuenta" y desaparece el enlace "Crear cuenta" de abajo. El mail sigue escrito.
- ` Nuevo@Mail.com `: también B2. "Crear cuenta" lleva a Crear cuenta con `nuevo@mail.com` y el apodo vacío; "Volver" ahí termina en Entrada.
- Con B2 visible, agregar o borrar una letra: vuelven "Enviar código", el bloque con tilde y el enlace de abajo. Si se vuelve a escribir el mismo mail, B2 no vuelve solo. Espacios o mayúsculas no lo sacan.
- Corregir a `ya@mail.com` y enviar: se repite H5 (hoy el formulario vuelve a habilitarse, límite con H7).
- `/sign-in?email=nuevo@mail.com&reason=session-closed` → enviar: B2 reemplaza al aviso de sesión cerrada; al editar el mail vuelve el aviso de sesión cerrada (PO).
- `MOCK_SIGN_IN_CODE_FAIL_FIRST_ATTEMPTS = 1` con `nuevo@mail.com`: primero el bloque de conexión; con "Reintentar", B2 (el aviso de conexión se va).
- Tecla "Enviar" del teclado con B2 visible: hace lo mismo que "Crear cuenta".
- Probar en modo oscuro y con lector de pantalla: el aviso se anuncia una vez, sin mover el foco.

### Qué hace

- Al recibir "sin cuenta" (`onNoAccount`), la pantalla guarda el mail normalizado y el lugar de aviso de estado muestra B2 con `InlineNotice` `neutral` (sin ícono, sin rojo; C1, C2, C12), de inmediato, sin transición ni vibración, anunciado en forma `polite` (C17).
- El principal sigue siendo el único `brand`: pasa a "Crear cuenta", no hace pedido al servidor (nunca está en cargando) y reemplaza Iniciar sesión por Crear cuenta con el mail normalizado de B2. El enlace de abajo se oculta (PO, C11).
- El lugar de aviso tiene tres variantes con prioridad B2 > sesión cerrada > bloque informativo; al irse B2 vuelve lo que había antes (PO, 27/11/2026).
- Salida de B2: misma regla que A2 (`showNoAccount` / `updateNoAccount` en `sign-in-form.ts`, que delegan en `email-has-account.ts`). 7 pruebas nuevas en `sign-in.test.ts`.
- El campo Mail no se marca en rojo y conserva su ayuda.

### Decisiones provisorias

- La tecla "Enviar" del teclado con B2 visible hace lo mismo que "Crear cuenta" (como A2 en H4): nunca se manda un código desde B2.
- El mail precargado en Crear cuenta va normalizado (minúsculas, sin espacios).
- Se mantiene la ayuda "Usá el mail con el que creaste tu cuenta." en B2 (sin referencia).
- Separación entre la ayuda y el aviso: `space-4`, la del lugar de aviso de H5 (A2 usa `space-3`).

### Pendientes

- Confirmar al ver la pantalla que el campo en B2 no debe resaltarse (duda del mapa).
- Aviso tapado por el teclado: si el teclado sigue abierto al llegar B2, el aviso puede quedar debajo (igual que A2). Sin desplazamiento automático por falta de referencia; revisar en un teléfono.
- Privacidad: B2 permite saber si un mail tiene cuenta (decidido por el PO, solo asentado).

### Verificación

- `npx tsc --noEmit`: sin errores.
- `npx expo lint`: sin errores ni advertencias.
- `npx jest --runInBand`: 25 suites, 443 pruebas, todas pasan (7 nuevas en `sign-in.test.ts`).

## H7: detalle (30/11/2026)

### Cómo ver la pantalla

Con `MOCK_SESSION_SCENARIO = 'signed-out'` en `mobile/src/features/auth/mock-session-source.ts`, completar Crear cuenta (H3) o Iniciar sesión (H5, con `ya@mail.com`) y tocar "Enviar código": se abre Código (ruta `/code`). El código se valida por el puerto `VerifyCodeSource` (`verify-code-source.ts`) con el adaptador simulado `mock-verify-code-source.ts`. También se puede abrir directo con `exp://<IP>:8081/--/code?email=lucho@mail.com&flow=sign-up` (sin `resendAvailableAt` no hay línea de espera).

### Escenarios simulados

Constantes en `mobile/src/features/auth/mock-verify-code-source.ts`:

- `MOCK_VERIFY_CODE_SCENARIO = 'by-data'` (por defecto): `MOCK_VALID_CODE` (`123456`) entra; cualquier otro código gasta un intento ("no coincide") y el quinto equivocado responde "intentos agotados". Con 0 intentos se rechaza hasta el código válido.
- `'expired'`: todo código responde "vencido" (H12). `'attempts-exhausted'`: todo código responde "intentos agotados" (D2, H9).
- `MOCK_VERIFY_CODE_FAIL = true`: toda validación falla por conexión. `MOCK_VERIFY_CODE_FAIL_FIRST_ATTEMPTS = 1`: falla solo la primera, así "Reintentar" funciona. Una falla de conexión no gasta intento.
- `MOCK_VERIFY_CODE_DELAY_MS` (800): cuánto dura el cargando.
- El contador de intentos es uno solo por adaptador (no por mail) y el código válido vive solo en el simulado; la pantalla nunca los ve.

### Escenarios para probar a mano

- Crear cuenta con `Pepe` / `pepe@mail.com` → Código con el mail en negrita, foco en la primera casilla con teclado numérico y "Podés pedir otro código en 1:00." descontando.
- Volver, "Cambiar mail" o el volver de Android: Crear cuenta conserva apodo y mail.
- Con 5 dígitos "Entrar" está deshabilitado; borrar retrocede una casilla; pegar `482197` llena las 6.
- `000000`: se envía solo, todo bloqueado unos 800 ms y después se desbloquea sin aviso (límite con H8).
- `123456`: se envía solo y abre el Inicio; el volver de Android no regresa a Código. Igual desde Iniciar sesión con `ya@mail.com`.
- `MOCK_VERIFY_CODE_FAIL_FIRST_ATTEMPTS = 1`: bloque "No pudimos conectarnos..." encima de "Entrar" con los dígitos conservados; "Reintentar" entra.
- Esperar el minuto: la línea desaparece y "Pedir otro código" se habilita (sin acción, H10).
- Modo oscuro, movimiento reducido (ir y volver de Código sin animación) y lector de pantalla (un solo campo "Código de 6 dígitos", espera anunciada cada 15 s).

Probado en el teléfono por el usuario el 30/11/2026: el flujo anda; la falta de aviso con código erróneo es esperada (H8).

### Qué hace

- `CodeInput` nuevo en `components/ds/` (definición única en el mapa de H7, C13 y C14): seis casillas `surface`, `radius-md`, borde `border-w`, labio duro de 4 px (sombra en iOS, vista hermana en Android), cifras Urbanist 800 tabulares a 32 px. Aspectos: reposo (`line-strong` + `lip-neutral`), activa (`edge` + `lip-neutral`), completa (`brand-deep` + `lip-brand`), error y bloqueada (`coral-deep` + `lip-coral`). Modos `editing`, `loading` (no editable, conserva el aspecto), `error` (editable, H8) y `locked` (no editable, H9 y H12). Un único `TextInput` con texto transparente encima de las casillas sostiene foco y teclado (`number-pad`; `autoComplete="one-time-code"` + `textContentType="oneTimeCode"`, que RN 0.88 traduce a `oneTimeCode` en iOS y `sms-otp` en Android). `ref` con `focus()` y `clear()`; `onComplete` al sexto dígito.
- Pantalla Código: encabezado con volver `neutral` y "Cambiar mail" `ghost` subrayado, título, bajada con el mail en Urbanist 800, casillas, lugar de aviso de estado (vacío en H7), línea de espera en `body-sm` con cifras tabulares, lugar de aviso de evento, "Entrar" (`brand`, único) y "Pedir otro código" (`ghost`).
- Envío automático al sexto dígito; "Entrar" es respaldo. Un pedido a la vez (`useVerifyCode`).
- Cargando (C15): casillas en `loading`, "Entrar" `busy`, volver, "Cambiar mail" y "Pedir otro código" deshabilitados, volver de Android ignorado y gesto de iOS apagado.
- Error de conexión: `ConnectionError` encima de "Entrar", sin rojo y sin gastar intento; las casillas se desbloquean con los dígitos y el foco no se mueve por código. "Reintentar" reenvía lo escrito.
- Éxito: `signIn()` del contexto nuevo `AuthSessionProvider` (`auth-session.tsx`), sin vibración ni festejo. Los guards de `Stack.Protected` cambian: según la documentación de Expo Router ("Protected routes"), el historial del grupo sin sesión se borra y el router lleva al ancla (el Inicio).
- Cuenta regresiva (`useResendCountdown`) contra `resendAvailableAt` del servidor, releyendo `Date.now()` cada segundo. Anuncio `polite` (en cola) al empezar la espera y como mucho cada 15 s (C17).
- Crear cuenta e Iniciar sesión hacen `router.push('/code', …)` con `email`, `flow`, `resendAvailableAt` y `expiresAt` (`codeRouteParams`). La pantalla `code` va sin animación con movimiento reducido, ida y vuelta.
- `Button`: prop `underline` (solo "Cambiar mail" arriba en Código, C6; no es variante nueva).
- Lógica pura en `code-entry.ts` (limpieza del código, completitud, aspecto de casillas, formato `m:ss`, cadencia de anuncios, transiciones, parámetros de ruta) y servidor simulado en `resolveMockVerifyCode`, con pruebas.

### Decisiones provisorias

- **Foco al entrar a Código** (sigue abierto 4 del reporte): primera casilla con teclado numérico abierto (PO, 30/11/2026).
- ~~**"Cambiar mail"** hace lo mismo que volver hasta H11 (PO, 30/11/2026).~~ H11 agrega el foco en el campo Mail (30/11/2026).
- Cifras de las casillas en `number-md` llevado a 32 px y línea de espera en `body-sm` (aprobado 30/11/2026). Alto de la cara de la casilla: 58, leído de la referencia C (constante del componente, sin token).
- "Cambiar mail" con margen derecho `-space-6` para que el texto quede alineado al margen como en la referencia sin perder área táctil.
- `codeCellLook` devuelve 4 aspectos (`idle`, `active`, `filled`, `error`); cargando y bloqueada son modos del campo, no aspectos. Las transiciones usan `finishVerify()` sin argumentos y la reacción a cada respuesta vive en el hook.
- `flow` desconocido en los parámetros cae en `sign-in` (nunca crea una cuenta por error). Sin horas válidas no hay línea de espera.
- Volver con Código como raíz de la pila (H13): en Crear cuenta abre el formulario vacío; en Iniciar sesión, con el mail.
- La cuenta regresiva no usa región viva en Android (leería cada segundo): usa `announceForAccessibilityWithOptions` con `queue: true` en las dos plataformas.
- El quinto código equivocado responde directamente "intentos agotados" (verificado contra `mvp-crear-cuenta.md`).
- Los rechazos (no coincide, agotado, vencido) solo desbloquean las casillas; el enganche es `onRejected` en `src/app/code.tsx`.

### Límites (sin implementar)

- **Código incorrecto (H8), D2 (H9), vencido (H12):** sin aviso. "Entrar" con el mismo código rechazado vuelve a enviarlo y gasta otro intento.
- **Pedir otro código (H10):** se habilita al llegar a 0 pero no hace nada.
- ~~**"Cambiar mail" con foco en el campo (H11).**~~ Hecho en H11 (30/11/2026).
- **Guardar hora de envío e intentos para retomar Código (H13).**

### Pendientes

- **Pregunta para el PO:** al terminar la espera no se anuncia nada porque no hay texto definido para ese momento (C17 pide anunciar los cambios de estado).
- **Teclado durante la carga:** al pasar las casillas a no editables el teclado puede cerrarse y no vuelve solo tras el error de conexión. Revisar; la alternativa es dejar el campo editable e ignorar lo que se escriba mientras carga.
- **Transición al Inicio con movimiento reducido:** la redirección por el cambio de sesión usa la animación por defecto; no se apagó.
- **Editar un dígito del medio:** con un solo campo solo se borra desde el final. Cumple la historia, pero el PO debería saberlo.
- **Inicio simulado:** no refleja la cuenta nueva (muestra "Manuel" y los datos de la referencia, no el apodo ni los 50 Pulsos iniciales). El PO aceptó que alcanza por ahora.
- **Intentos en H10:** el contador del simulado es uno solo por adaptador; al pedir otro código tiene que volver a 5.
- Revisar en un teléfono que el pegado con pulsación larga funcione sobre el campo transparente y que en Android no se vean manijas de selección.
- Registrar en el DS `CodeInput` con la casilla completa verde (C13, C14) y la prop `underline` de `Button` (C6).

### Verificación

- `npx tsc --noEmit`: sin errores (con `/code` en los tipos generados de `.expo/types/router.d.ts`, regenerados con `npx expo start`).
- `npx expo lint`: sin errores ni advertencias.
- `npx jest --runInBand`: 27 suites, 474 pruebas, todas pasan (31 nuevas: 23 en `code-entry.test.ts` y 8 en `verify-code.test.ts`).

## H8: detalle (30/11/2026)

### Cómo ver la pantalla

Igual que H7: llegar a Código y escribir un código distinto de `123456` (por ejemplo `482190`).

### Escenarios simulados

Constantes en `mobile/src/features/auth/mock-verify-code-source.ts` (además de las de H7):

- `MOCK_VERIFY_CODE_ATTEMPTS_LEFT` (5 por defecto, nunca más que el límite de 5): con cuántos intentos arranca el código. Con 2, un solo error muestra "Te queda 1 intento.".
- Por defecto, cada código equivocado devuelve `mismatch` con 4, 3, 2 y 1 intentos; el quinto responde "intentos agotados" (nunca se ve "Te quedan 0 intentos").

### Escenarios para probar a mano

- `482190`: casillas rojas con los dígitos, aviso "Ese código no coincide" / "Revisalo o pedí uno nuevo. Te quedan 4 intentos.", bajada sin "Puede tardar un minuto.", sin "Cambiar mail" arriba, "Pedir un código nuevo" deshabilitado con "Podés pedir otro código en m:ss." bajo el aviso, "Cambiar mail" al pie sin subrayado. El teclado sigue abierto.
- Borrar un dígito: se van el rojo y el aviso y vuelve "Entrar" deshabilitado. Otro código equivocado: 3, 2 y "Te queda 1 intento.".
- Quinto error: solo se desbloquean las casillas (H9 pendiente).
- `123456` en cualquier momento: entra.
- `MOCK_VERIFY_CODE_FAIL_FIRST_ATTEMPTS = 1`: el bloque de conexión va encima de "Entrar" y no gasta intento.
- Modo oscuro y lector de pantalla: el aviso se anuncia una vez (título y texto) sin mover el foco.

### Qué hace

- `CodeStatus` (`idle` | `mismatch` con intentos) en `code-entry.ts`, con `statusAfterRejection` (solo `mismatch` cambia la pantalla) y `statusAfterEdit` (toda edición vuelve a `idle`), `attemptsLeftText` (plural y singular) y los textos `MISMATCH_TITLE` y `REQUEST_NEW_CODE_LABEL`.
- En "no coincide": `CodeInput` en modo `error`, `InlineNotice` `danger` en el lugar de aviso de estado, línea de espera debajo, `brand` "Pedir un código nuevo" (deshabilitado mientras corre la espera o se verifica) y `ghost` "Cambiar mail" sin subrayado al pie.
- Resuelve el límite de H7: en rojo no hay "Entrar", así que el mismo código rechazado no se puede reenviar sin editarlo.
- `InlineNotice`: cuerpo con cifras tabulares (la N no cambia de ancho).
- Al terminar una verificación que no entra, el foco vuelve a las casillas (C16).

### Arreglo en `CodeInput` (bug visto en el teléfono)

- **Síntoma:** al escribir aparecían números chicos por encima de las casillas.
- **Causa:** el texto del `TextInput` oculto se veía. `'transparent'` se convierte en el color 0, y en la nueva arquitectura de Android (Fabric) 0 es el valor de "sin color" (`HostPlatformColor::UndefinedColor = 0` en `ReactCommon/react/renderer/graphics/platform/android`), así que el texto se pintaba con el color por defecto. Verificado en la fuente de RN 0.88.1.
- **Arreglo:** tinta `#00000001` (alfa 1/255: invisible pero un color real) para `color`, `selectionColor`, `cursorColor` y `underlineColorAndroid`; letra de 1 pt con `lineHeight` 1, `textAlign: 'center'` e `includeFontPadding: false`. La opacidad sigue en 1 para que iOS no saque el campo del lector de pantalla. No se usa `contextMenuHidden`, para no perder el pegado.

### Decisiones provisorias

- **"Pedir un código nuevo"** sin acción hasta H10 (PO, 30/11/2026).
- ~~**"Cambiar mail" del pie** igual que volver hasta H11 (PO, 30/11/2026).~~ H11 agrega el foco en el campo Mail (30/11/2026).
- ~~**Quinto error y vencido** solo desbloquean, sin aviso provisorio, hasta H9 y H12 (PO, 30/11/2026).~~ (hechos en H9 y H12)
- **Desvío del plan (foco):** el plan devolvía el foco dentro de `onRejected`, pero en ese momento el campo todavía no es editable (modo `loading`). Ahora un efecto devuelve el foco cuando `verifying` pasa de verdadero a falso, ya con el campo editable. Cubre también el error de conexión (pendiente de H7 sobre el teclado durante la carga).
- Volver a escribir los mismos 6 dígitos después de editar los reenvía y gasta un intento: lo pide el criterio y decide el servidor.

### Límites (sin implementar)

- Acción de "Pedir un código nuevo" y vuelta a 5 intentos (H10). ~~Foco en el mail al "Cambiar mail" (H11).~~ (hecho en H11) ~~D2 (H9) y vencido (H12).~~ (hechos en H9 y H12)
- Guardar los intentos restantes para retomar Código (H13, PO punto 3).

### Pendientes

- Confirmar en el teléfono (iOS y Android) que ya no se ven números sobre las casillas, que el pegado con pulsación larga sigue funcionando y que el teclado queda abierto tras el error.
- El contador de intentos del simulado es uno solo por adaptador: se conserva al salir y volver a Código; para empezar de cero hay que recargar la app.
- Registrar en el DS `InlineNotice` y `ExclamationIcon` (C1, C2).

### Verificación

- `npx tsc --noEmit`: sin errores.
- `npx expo lint`: sin errores ni advertencias.
- `npx jest --runInBand`: 27 suites, 482 pruebas, todas pasan (8 nuevas: 6 en `code-entry.test.ts` y 2 en `verify-code.test.ts`).

## H9: detalle (30/11/2026)

### Cómo ver la pantalla

Igual que H8: llegar a Código y escribir cinco códigos distintos de `123456` (por ejemplo `482190`). El quinto abre D2. Para llegar más rápido, ver los escenarios simulados.

### Escenarios simulados

No hay constantes nuevas. Se usan las de `mobile/src/features/auth/mock-verify-code-source.ts` (por defecto quedan en `'by-data'` y 5 intentos):

- `'by-data'` (por defecto): el quinto código equivocado responde "intentos agotados".
- `MOCK_VERIFY_CODE_ATTEMPTS_LEFT = 1`: el primer código equivocado ya abre D2.
- `MOCK_VERIFY_CODE_SCENARIO = 'attempts-exhausted'`: cualquier código, incluso `123456`, abre D2.
- Para la salida de D2, las de `mock-resend-code-source.ts` (H10): `'sent'`, `'email-not-sent'` y las de conexión.

### Escenarios para probar a mano

- Entrada a D2: casillas rojas con los dígitos del quinto intento, no editables (tocarlas no abre el teclado), y el teclado se cierra. Aviso "Hiciste demasiados intentos" / "Pedí un código nuevo para seguir." bajo las casillas. Bajada sin "Puede tardar un minuto.", sin "Cambiar mail" arriba, `brand` "Pedir un código nuevo" y "Cambiar mail" al pie sin subrayado. Sin línea de intentos restantes.
- Con la espera corriendo: el botón queda deshabilitado y "Podés pedir otro código en m:ss." aparece bajo el aviso. Si ya pasó el minuto, el botón está habilitado.
- "Pedir un código nuevo" con éxito: `busy`, las casillas siguen rojas y bloqueadas mientras pide. Después vuelve Código normal: casillas vacías, foco en la primera con el teclado abierto, "Te mandamos otro código." y la espera reiniciada. `123456` da "Te quedan 4 intentos." y `654321` entra.
- `'email-not-sent'`: D2 y las casillas bloqueadas se quedan, el aviso "No pudimos mandarte el código" aparece encima del botón, la espera no se reinicia y el teclado no se abre.
- `MOCK_RESEND_CODE_FAIL_FIRST_ATTEMPTS = 1`: el bloque de conexión va encima del botón, D2 se queda y "Reintentar" pide de nuevo.
- Agotar intentos otra vez con el código nuevo: vuelve D2, sin bloqueo extra.
- Volver (botón o Android) y "Cambiar mail": vuelven al formulario como en H8.
- Modo oscuro y lector de pantalla: el aviso se anuncia una vez ("Hiciste demasiados intentos. Pedí un código nuevo para seguir.") sin mover el foco.

### Qué hace

- `code-entry.ts`: `CodeStatus` suma `{ kind: 'exhausted' }`; `statusAfterRejection` lo devuelve para "intentos agotados" (vencido sigue en `idle` hasta H12); `codeInputMode` da siempre `locked` en D2; textos `EXHAUSTED_TITLE` y `EXHAUSTED_BODY`.
- `isRedStatus` (no coincide o D2) reemplaza en la pantalla las condiciones de "no coincide": ocultar "Cambiar mail" de arriba y "Puede tardar un minuto.", y mostrar el pie rojo con "Pedir un código nuevo" (la misma acción `requestNewCode` de H10).
- Al entrar a D2, `Keyboard.dismiss()` en `onRejected`.
- `refocusesAfterRequest` (falsa en D2): el efecto que devuelve el foco al terminar un pedido no lo hace en D2, ni después de la verificación que lleva a D2 ni después de un reenvío fallido. Un reenvío exitoso sí vacía y enfoca.

### Decisiones del PO (30/11/2026)

- Las casillas bloqueadas de D2 muestran los dígitos del quinto intento en rojo, igual que en H8.
- El aviso va en título y texto separados (C3), aunque el MVP (caso D) lo escribe en una sola oración.
- Volver desde D2 deja el código agotado bloqueado. D2 no reaparece porque, para volver a Código, hay que pasar por "Enviar código", que manda un código nuevo. No está escrito en las historias; queda registrado acá.

### Desvíos del plan

- El efecto del foco ahora depende de `[busy, status]` en lugar de solo `[busy]`, para no tener que desactivar la regla de lint `react-hooks/exhaustive-deps`. Un cambio de estado solo no hace nada, porque para entonces `wasBusy` ya es falso.

### Límites (sin implementar)

- Retomar D2 al reabrir la app con los intentos guardados (H13, PO punto 3).
- ~~Foco en el mail al "Cambiar mail" (H11).~~ (hecho en H11) ~~Vencido (H12).~~ (hecho en H12)

### Pendientes

- Confirmar en el teléfono (iOS y Android) que el teclado se cierra al entrar a D2 y no se reabre tras un reenvío fallido.

### Verificación

- `npx tsc --noEmit`: sin errores.
- `npx expo lint`: sin errores ni advertencias.
- `npx jest --runInBand`: 28 suites, 510 pruebas, todas pasan (4 nuevas en `code-entry.test.ts`).

## H10: detalle (30/11/2026)

### Cómo ver la pantalla

Igual que H7: llegar a Código desde Crear cuenta o Iniciar sesión y esperar el minuto. El pedido pasa por el puerto nuevo `ResendCodeSource` (`resend-code-source.ts`) con el adaptador simulado `mock-resend-code-source.ts`. Es un puerto aparte de los de H3 y H5 porque Crear cuenta pediría el apodo y lo volvería a revisar, e Iniciar sesión respondería "sin cuenta" a un mail que se está registrando. Pide solo `{ email, flow }`; con Supabase real, el servidor tiene que recordar el apodo desde el primer envío.

### Escenarios simulados

Constantes en `mobile/src/features/auth/mock-resend-code-source.ts`:

- `MOCK_RESEND_CODE_SCENARIO = 'sent'` (por defecto): manda un código nuevo (vigencia de 10 min y espera de 60 s, valores que el simulado solo repite).
- `'email-not-sent'`: el servicio de mails falla siempre. El código anterior sigue valiendo con los intentos que tenía.
- `MOCK_RESEND_CODE_FAIL = true`: todo pedido falla por conexión. `MOCK_RESEND_CODE_FAIL_FIRST_ATTEMPTS = 1`: falla solo el primero, así "Reintentar" funciona.
- `MOCK_RESEND_CODE_DELAY_MS` (800): cuánto dura el cargando.

En `mock-verify-code-source.ts`, `MOCK_VALID_CODE` pasó a ser `MOCK_VALID_CODES = ['123456', '654321']`. Cada reenvío exitoso llama a `issueNewCode()` del simulado de verificación, que:

- **Rota el código válido** en bucle: 123456 → 654321 → 123456 → … Así se comprueba que el código anterior deja de valer (después del primer reenvío, `123456` da "no coincide" y `654321` entra).
- Vuelve a 5 intentos.
- Vuelve el escenario a `'by-data'`: `'expired'` y `'attempts-exhausted'` solo afectan al primer código, para que D2 y vencido tengan salida.

Un reenvío fallido (mail no enviado o conexión) no llama a `issueNewCode()`.

### Escenarios para probar a mano

- Esperar el minuto y tocar "Pedir otro código": `busy` unos 800 ms con todo deshabilitado (volver, "Cambiar mail", casillas; volver de Android ignorado, gesto de iOS apagado). Después: casillas vacías, foco en la primera con el teclado abierto, "Te mandamos otro código." unos 3 s y "Podés pedir otro código en 1:00.".
- Tras el reenvío: `123456` da "Te quedan 4 intentos."; `654321` entra.
- `482190` y esperar el minuto: "Pedir un código nuevo". Mientras pide, las casillas siguen rojas y no editables; al terminar vuelve Código normal ("Cambiar mail" arriba y "Puede tardar un minuto.").
- `'email-not-sent'`: aviso rojo "No pudimos mandarte el código" / "Probá de nuevo en unos minutos." encima del botón principal. "No coincide" y las casillas rojas se quedan, la espera no se reinicia y el botón queda habilitado. Editar dígitos no lo quita; el próximo pedido sí.
- `MOCK_RESEND_CODE_FAIL_FIRST_ATTEMPTS = 1`: bloque "No pudimos conectarnos..." y "Reintentar" reenvía.
- Un error de conexión al verificar seguido de un reenvío: el bloque viejo se va (el último aviso reemplaza al anterior).
- Lector de pantalla: anuncia "Te mandamos otro código." y después la espera nueva.

Probado en el teléfono por el usuario el 30/11/2026: funciona.

### Qué hace

- Una sola acción, `requestNewCode`, detrás de "Pedir otro código" (`ghost`, Código normal) y "Pedir un código nuevo" (`brand`, no coincide). El control tocado queda `busy` (sin spinner); "Entrar" se deshabilita.
- Éxito: `statusAfterResend()` vuelve a `idle`, la nueva `resendAvailableAt` del servidor reemplaza la de la ruta, y `confirmationUntil` muestra la confirmación. Cuando termina el cargando, un efecto llama a `CodeInput.clear()` (vacía y enfoca la primera casilla); si el pedido no fue un reenvío exitoso, solo devuelve el foco.
- Fallo: el estado de la pantalla y las casillas quedan como estaban; aparece el aviso de evento.
- Aviso de evento único (C4, C5): `visibleEventNotice` elige entre conexión de la verificación, conexión del reenvío ("Reintentar" repite lo que falló) y mail no enviado. Empezar un pedido borra el aviso del otro (`clearConnectionError()` en `useVerifyCode`, `clearNotice()` en `useResendCode`).
- `codeInputMode` en `code-entry.ts`: durante el reenvío, `loading` desde Código normal y `locked` desde "no coincide".
- `useResendCountdown` acepta `confirmationUntil`: la línea muestra "Te mandamos otro código." mientras dura (`resendLineText`), la anuncia una vez y deja el anuncio de la espera nueva para cuando termina (C17).
- Lógica pura en `resend-code.ts` (reutiliza `beginCodeRequest` / `failCodeRequest` y los textos de `sign-up-code-request.ts`), con pruebas.

### Decisiones del PO (30/11/2026)

- Una respuesta "todavía no" del servidor (espera sin terminar) queda fuera del MVP.
- El anuncio al terminar la espera sigue sin texto (pendiente del PO).
- Tras un reenvío exitoso el simulado cambia el código válido (rotación 123456 / 654321).
- El aviso rojo de mail no enviado se queda al editar dígitos, como en H3.
- Sin regla extra contra el límite de 30 mails por hora.
- No se tocan los hooks de H3 y H5; la unificación es una tarea aparte.
- Casillas durante el reenvío desde "no coincide": `locked` (rojas, no editables).

### Desvíos del plan

- `expiresAt` no se guarda en la pantalla: todavía no lo usa nadie (H12 y H13 lo van a guardar).
- `issueNewCode()` también vuelve el escenario a `'by-data'` (no estaba en el plan).
- La confirmación dura 3 s (`RESEND_CONFIRMATION_MS`), pero la línea se actualiza cada segundo, así que puede verse hasta 1 s más.
- `send()` no hace nada si hay un pedido en curso.

### Listo para H9

H9 solo tiene que agregar `{ kind: 'exhausted' }` a `CodeStatus` y su caso en `statusAfterRejection`, devolver `locked` para ese estado en `codeInputMode`, mostrar el aviso D2 y poner el `brand` "Pedir un código nuevo" con `onPress={requestNewCode}`. Éxito, fallo que conserva el estado, vaciado con foco y vuelta a 5 intentos del simulado ya están. Ojo: el efecto que devuelve el foco al terminar un pedido tiene que respetar D2 (teclado cerrado, sin foco en las casillas, C16).

### Pendientes

- Unificar en un hook genérico la guardia de "un pedido a la vez", hoy repetida en `use-sign-up-code-request.ts`, `use-sign-in-code-request.ts` y `use-resend-code.ts` (tarea aparte).
- `expiresAt` sin guardar hasta H13 (H12 no lo necesita: sigue la respuesta del servidor; también falta guardar `sentAt` e intentos para retomar Código, H13).
- Anuncio al terminar la espera: sin texto definido (pregunta para el PO, viene de H7).

### Verificación

- `npx tsc --noEmit`: sin errores.
- `npx expo lint`: sin errores ni advertencias.
- `npx jest --runInBand`: 28 suites, 506 pruebas, todas pasan (24 nuevas: 15 en `resend-code.test.ts`, 5 en `code-entry.test.ts` y 4 en `verify-code.test.ts`).

## H11: detalle (30/11/2026)

### Cómo ver la pantalla

Con `MOCK_SESSION_SCENARIO = 'signed-out'`, llegar a Código desde Crear cuenta (H3) o Iniciar sesión (H5, con `ya@mail.com`). Todas las constantes de los simulados quedan en sus valores por defecto.

### Qué hace

- **"Cambiar mail"** (arriba en Código; al pie en "no coincide" y D2) vuelve igual que Volver y además pone el foco en el campo Mail con el teclado de mail abierto. Volver, el volver de Android y el gesto de iOS solo vuelven. Durante un pedido sigue todo deshabilitado (C15).
- La intención viaja en un aviso de un solo uso (`change-email-intent.ts`): Código lo marca antes de volver y el formulario lo lee al volver a estar a la vista (`useFocusEffect`). Se descartó pasarlo como parámetro de ruta porque podía borrar los que ya tenía el formulario (`reason=session-closed`).
- **Código pendiente** (`pending-code.ts`, en memoria durante la ejecución): mail normalizado, formulario de origen, apodo enviado (solo Crear cuenta) y `resendAvailableAt` del servidor. Lo guardan los formularios al recibir "enviado", lo actualiza Código después de cada reenvío y se borra al entrar.
- **"Enviar código" con el mismo mail del pendiente** (comparado normalizado y en el mismo formulario):
  - Mientras corre la espera: el botón se deshabilita y arriba de él aparece "Podés pedir otro código en m:ss." (`useResendCountdown`, misma hora del servidor, anuncio `polite` como en H10). La tecla "Enviar" del teclado tampoco manda nada.
  - Terminada la espera: es un reenvío por el puerto de H10 (`mockResendCodeSource`) y abre Código con los tiempos nuevos.
  - Crear cuenta con el mismo mail y otro apodo: respeta la espera; después es un pedido nuevo de H3, que vuelve a revisar el apodo (PO, 30/11/2026).
  - Con otro mail: pedido nuevo de H3 o H5, sin espera.
- El aviso de evento (conexión o mail no enviado) es el del último pedido, sea reenvío o pedido nuevo (C4). "Reintentar" vuelve a decidir con las mismas reglas.
- **Simulado:** cada código enviado desde un formulario llama a `mailCode()` del simulado de verificación. El primero de la ejecución no cambia nada; desde el segundo funciona como `issueNewCode()` (rota el código válido y vuelve a 5 intentos), así se comprueba que el anterior deja de valer.

### Escenarios para probar a mano

- Crear cuenta (`Nuevo` / `nuevo@mail.com`) → Código → "Cambiar mail": Crear cuenta con apodo y mail, foco en Mail y teclado de mail abierto.
- Lo mismo con Volver o con el volver de Android: todo escrito, sin foco ni teclado.
- Iniciar sesión (`ya@mail.com`) → Código → "Cambiar mail": foco en Mail. Desde `/sign-in?email=ya@mail.com&reason=session-closed`, el aviso de sesión cerrada sigue al volver.
- `482190` (no coincide) o cinco códigos mal (D2) → "Cambiar mail" del pie: igual.
- Volver sin cambiar el mail: "Enviar código" deshabilitado con "Podés pedir otro código en 0:4x." arriba. Al llegar a 0 la línea se va; tocar "Enviar código" reenvía (cargando unos 800 ms) y abre Código con "Podés pedir otro código en 1:00.".
- Crear cuenta: volver y cambiar solo el apodo: misma espera. Terminada, con `Lucho` da "apodo ocupado" (pedido nuevo de H3).
- Cambiar el mail (`otro@mail.com`) y enviar: sin espera, Código nuevo con ese mail.
- Pedir otro código en Código y volver: la espera del formulario es la nueva (1:00 desde el reenvío).
- Abrir Código directo (`exp://<IP>:8081/--/code?email=lucho@mail.com&flow=sign-up`) → "Cambiar mail": abre Crear cuenta con el foco en Mail.
- Movimiento reducido: ida y vuelta sin animación. Probar también en modo oscuro.

### Escenarios que cambian (H7 a H10)

Antes, todo envío desde un formulario aceptaba `123456`. Ahora:

- **Primer envío de la ejecución** (desde Crear cuenta o Iniciar sesión): entra `123456`, como antes.
- **Segundo envío desde un formulario** (volver y mandar otro mail, o el mismo después de la espera): entra `654321` y `123456` da "no coincide". El tercero vuelve a `123456`, y así en bucle.
- Los reenvíos desde Código (H10) cuentan en la misma rotación.
- Para volver al principio, recargar la app (el estado del simulado vive en memoria).
- `'expired'` y `'attempts-exhausted'` de `MOCK_VERIFY_CODE_SCENARIO` solo afectan al primer código de la ejecución.

### Decisiones provisorias

- **Lugar de la línea de espera en los formularios:** arriba de "Enviar código", después del lugar de aviso de evento. Sin referencia; en Código va bajo las casillas.
- **La espera se aplica por mail y formulario:** si con el mismo mail se pasa al otro formulario ("Ya tengo cuenta", "Crear cuenta"), es un pedido nuevo sin espera.
- **Pendiente sin apodo conocido** (Código abierto por enlace o retomado): en Crear cuenta, terminada la espera, es un pedido nuevo de H3.
- El pendiente vive en memoria; persistirlo (con `sentAt`, intentos y origen) es H13.

### Pendientes

- **Foco del lector de pantalla:** no hay evidencia de que `TextInput.focus()` mueva el foco de VoiceOver y TalkBack al campo. Probar en teléfono; si no alcanza, agregar `AccessibilityInfo.setAccessibilityFocus` al `focus()` de `TextField`.
- Confirmar en teléfono que el teclado de mail abre bien al terminar la transición hacia atrás (iOS y Android) y sin parpadeo del teclado numérico.
- Pregunta para el PO: lugar de la línea "Podés pedir otro código en m:ss." en los formularios.

### Verificación

- `npx tsc --noEmit`: sin errores.
- `npx expo lint`: sin errores ni advertencias.
- `npx jest --runInBand`: 30 suites, 531 pruebas, todas pasan (21 nuevas: 13 en `pending-code.test.ts`, 3 en `change-email-intent.test.ts`, 3 en `verify-code.test.ts`, 1 en `sign-up-code-request.test.ts` y 1 en `sign-in.test.ts`).

## H12: detalle (30/11/2026)

### Cómo ver la pantalla

En `mobile/src/features/auth/mock-verify-code-source.ts`, cambiar `MOCK_VERIFY_CODE_SCENARIO` a `'expired'`, llegar a Código y escribir cualquier código (incluso `123456`). Para verlo como en producción, **esperar 60 s antes de escribir el código**: con el servidor real el código vence a los 10 minutos, cuando la espera de reenvío ya terminó. Si se escribe antes, el botón queda deshabilitado y se ve "Podés pedir otro código en m:ss." (misma regla que D2, PO 30/11/2026). Volver a dejar `'by-data'` al terminar.

### Escenarios simulados

No hay constantes nuevas.

- `MOCK_VERIFY_CODE_SCENARIO = 'expired'`: cualquier código responde "vencido". Después de un código nuevo (`issueNewCode()`), el simulado vuelve a `'by-data'` y el código válido pasa a `654321`.
- Para la salida del vencido, las de `mock-resend-code-source.ts` (H10): `'sent'`, `'email-not-sent'` y `MOCK_RESEND_CODE_FAIL_FIRST_ATTEMPTS = 1` (conexión).

### Escenarios para probar a mano

- Entrada al vencido: casillas rojas con los dígitos, no editables (tocarlas no abre el teclado), y el teclado se cierra. Aviso "Ese código venció" / "Pedí uno nuevo para seguir." bajo las casillas. Bajada sin "Puede tardar un minuto.", sin "Cambiar mail" arriba, `brand` "Pedir un código nuevo" y "Cambiar mail" al pie sin subrayado. Sin vibración ni animación.
- "Pedir un código nuevo" con éxito: `busy`, las casillas siguen rojas y bloqueadas mientras pide. Después vuelve Código normal: casillas vacías, foco en la primera con el teclado abierto, "Te mandamos otro código." y la espera reiniciada. `654321` entra.
- `'email-not-sent'`: el vencido y las casillas bloqueadas se quedan, "No pudimos mandarte el código" aparece encima del botón, la espera no se reinicia y el teclado no se abre.
- Conexión: el bloque de conexión va encima del botón, el vencido se queda y "Reintentar" pide de nuevo.
- Volver (botón o Android) y "Cambiar mail": vuelven al formulario como en D2.
- Modo oscuro y lector de pantalla: el aviso se anuncia una vez ("Ese código venció. Pedí uno nuevo para seguir.") sin mover el foco.

### Qué hace

- `code-entry.ts`: `CodeStatus` suma `{ kind: 'expired' }`; `statusAfterRejection` lo devuelve para "vencido" (ya no vuelve a `idle`). Nueva `isLockedStatus` (D2 o vencido), que usan `isRedStatus`, `refocusesAfterRequest` y `codeInputMode` (siempre `locked`). Textos `EXPIRED_TITLE` y `EXPIRED_BODY`.
- `code.tsx`: el aviso de vencido va en el lugar de aviso de estado; `Keyboard.dismiss()` al entrar a D2 o al vencido.

### Decisiones

- **El vencido se muestra solo cuando el servidor responde "vencido" al verificar**, nunca al llegar la hora de `expiresAt` con la pantalla abierta (historia H12: "se detecta recién al enviar"; MVP caso E; la app no calcula la caducidad). Por eso `expiresAt` sigue sin guardarse en la pantalla (H13).
- **El código pendiente (`pending-code.ts`) no cambia al vencer:** no guarda la caducidad y la espera ya pasó, así que "Enviar código" con el mismo mail desde el formulario es un reenvío que manda un código nuevo.
- **Sin excepción en la app para la espera (PO, 30/11/2026):** el vencido sigue la regla de D2 (botón deshabilitado y línea de espera mientras corre). Solo se nota con el simulado.
- Volver desde el vencido no lo hace reaparecer: para volver a Código hay que pasar por "Enviar código", que manda un código nuevo (igual que D2).

### Pendientes

- Sumar el rojo del vencimiento a "Voz y contenido" del DS (lo marca el mapa).
- Confirmar en el teléfono (iOS y Android) que el teclado se cierra al entrar al vencido y no se reabre tras un reenvío fallido.

### Verificación

- `npx tsc --noEmit`: sin errores.
- `npx expo lint`: sin errores ni advertencias.
- `npx jest --runInBand`: 30 suites, 533 pruebas, todas pasan (2 nuevas en `code-entry.test.ts` y 1 reemplazada).

## H13: detalle (30/11/2026)

### Cómo probar

`MOCK_SESSION_SCENARIO` en `mobile/src/features/auth/mock-session-source.ts`. El valor por defecto, `'stored'`, usa lo que el teléfono guardó de verdad (`AsyncStorage`): la sesión al entrar con un código y el código pendiente con cada pedido y cada respuesta del servidor. Los demás valores fuerzan un caso sin leer lo guardado: `'signed-in'`, `'signed-out'`, `'pending-code'`, `'pending-code-exhausted'` (D2), `'pending-code-expired'`, `'session-closed'` y `'offline'`.

Antes de H13 el valor por defecto era `'signed-out'`. Con `'stored'`, la primera vez (o tras reinstalar) abre Entrada; después de entrar con un código abre el Inicio en cada apertura. Para volver a ver Entrada: borrar los datos de Expo Go o usar `'signed-out'`.

### Qué hace

- Decisión al abrir (`decideStartupRoute`), local y sin esperar al servidor: sesión guardada, Inicio; si no, código pendiente cuyo `expiresAt` (del servidor) todavía no pasó, Código en el estado guardado; si no, Entrada. Sin constante de 10 min en la app (PO, 30/11/2026).
- Código retomado: es la raíz de la pila, con mail, origen y horas guardadas. Con `attemptsLeft === 0` abre D2 bloqueado con casillas vacías en rojo; con cualquier otro valor, Código normal sin aviso (los intentos se ven en el próximo error; PO, 30/11/2026). Sin conexión funciona igual y al enviar muestra el error del DS sin gastar intentos.
- El pendiente se guarda con cada envío (formularios y reenvío, que reinician hora e intentos) y con cada respuesta del servidor al verificar (`pendingAfterVerify`). Al entrar se borra.
- Sesión cerrada: un pedido de datos que responde "sesión cerrada" (`SessionClosedError`) llama a `closeSession()`. Se borra la sesión y las pantallas del juego redirigen a Iniciar sesión con el mail y "Tu sesión se cerró. Entrá de nuevo con tu mail." Solo esa respuesta cierra la sesión; un error de conexión nunca.
- Sin conexión con sesión: el Inicio abre igual y cada bloque muestra su error con "Reintentar".

### Ruteo (paso 5)

Verificado en la documentación de Expo Router SDK 58 ("Protected routes") y en el código instalado de `expo-router`: `Stack.Protected` acepta `redirectTo` desde SDK 58, y una pantalla protegida dibuja un `Redirect` (un reemplazo). El grupo del juego usa `redirectTo` con el destino que decidió H13 (Entrada, Código retomado o Iniciar sesión con el aviso). Así ese destino queda como raíz de la pila y Entrada nunca se dibuja antes. Se descartó `router.replace` bajo el splash: Entrada se habría montado debajo y habría que sincronizar a mano cuándo ocultar el splash. El splash nativo sigue visible hasta conocer el destino, sin pantalla extra.

### Escenarios para probar a mano

1. `'stored'`: Entrada → Iniciar sesión → mail → Código. Cerrar la app del todo (sacarla de recientes) y abrirla: Código con el mismo mail y la espera de reenvío que quedaba.
2. Con el código abierto, poner un código equivocado (por ejemplo `000000`) dos veces, cerrar y abrir: Código normal sin aviso. Otro código equivocado muestra "Te quedan 2 intentos."
3. Agotar los intentos (D2), cerrar y abrir: D2 bloqueado con casillas vacías. "Pedir un código nuevo" sale de D2.
4. Entrar con el código vigente (`123456` el primero), cerrar y abrir: Inicio sin parpadeo de Entrada.
5. Modo avión con sesión guardada (o `'offline'`): Inicio con los bloques en error y "Reintentar". Con código pendiente: Código retomado; al enviar, error de conexión sin gastar intentos (con el simulado de verificación hay que forzarlo con `MOCK_VERIFY_CODE_FAIL`).
6. Esperar más de 10 min con un código pendiente (o usar `'pending-code-expired'`): Entrada.
7. `'session-closed'`: el Inicio abre y, al responder el primer pedido, pasa a Iniciar sesión con `ya@mail.com` y el aviso neutro. Entrar de nuevo con un código vuelve al Inicio.
8. `'offline'`: "Reintentar" sigue fallando y la sesión no se cierra.
9. Modo oscuro y movimiento reducido: sin transición extra al abrir.

### Decisiones

- **Sin `expo-secure-store` en esta fase** (PO, 30/11/2026). La sesión simulada es un marcador más el mail, sin token, en `AsyncStorage` detrás del puerto `SessionStore`. El esquema cifrado (clave en `expo-secure-store` y sesión cifrada en `AsyncStorage`) se aplica al conectar Supabase.
- Datos guardados ilegibles o de otra versión se leen como "nada guardado" (Entrada).
- Un error al escribir en el teléfono no cambia la pantalla: solo se pierde la retoma al reabrir.
- El simulado de verificación retoma el código con los intentos guardados (`resumeCode`), así los intentos siguen contándose desde el último valor.
- La respuesta "vencido" del servidor deja el pendiente como estaba: su `expiresAt` ya pasó, así que no se retoma.

### Desvíos del plan

- Sin paso 0 ni marcador de instalación (sin SecureStore no hacen falta).
- Paso 5 con `redirectTo` en lugar de `router.replace`.
- D2 retomado sin los últimos dígitos (no se guardan): diferencia con H9, aprobada.

### Pendientes

- **Al conectar SecureStore real:** en iOS el llavero puede sobrevivir a una desinstalación (documentación de Expo SDK 58). Para cumplir "reinstalar = Entrada" habrá que resolverlo, por ejemplo con un marcador de instalación en `AsyncStorage` que borre el llavero si falta.
- Sesión cerrada en medio del uso: conectada solo al Inicio (encabezado y tarjetas). Falta en los demás puertos del juego: Detalle de partida, Sorteo de tema, Pregunta, Resumen del día y Fin de partida (incluido `usePendingMatchEnds` del Inicio).
- Qué pasa con una respuesta en curso cuando la sesión se cierra (riesgo 4 del mapa): sin definir; hoy no se manda nada y se va a Iniciar sesión.
- Probar en un teléfono que Código retomado como raíz no muestre transición y que el volver de Android abra el formulario de origen.
- Con `'stored'`, el Inicio usa la cuenta simulada de siempre ("Manuel"), aunque se haya entrado con otro mail.

### Verificación

- `npx tsc --noEmit`: sin errores.
- `npx expo lint`: sin errores ni advertencias.
- `npx jest --runInBand`: 31 suites, 566 pruebas, todas pasan (nuevas o ampliadas: `startup-route.test.ts`, `pending-code.test.ts`, `code-entry.test.ts`, `verify-code.test.ts`).
