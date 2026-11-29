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
- ~~Conectar "Empezar" a Crear cuenta (H2) e "Iniciar sesión" a Iniciar sesión (H5).~~ Hecho: "Empezar" en H2 e "Iniciar sesión" en H5 (27/11/2026).
- H13 reemplaza la decisión simulada: código pendiente, sesión vencida y sin conexión.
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
- **Foco al volver con "Cambiar mail" (H11):** el `ref` del campo ya está; falta el disparador.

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
