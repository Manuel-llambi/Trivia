# Historias de usuario: Crear cuenta e iniciar sesión con mail y código

Fuentes: docs/crear-cuenta/mvp-crear-cuenta.md (secciones "Alcance del MVP", "Flujo de la primera vez", "Pantallas", "Reglas y validaciones", "Sesión persistente", "Casos borde y errores", "Datos y arquitectura", "Pruebas y métricas", "Decisiones resueltas y pendientes"), Referencias-y-definiciones/crear-cuenta-nueva/ (`0. Entrada@2x.png`, `A. Crear cuenta@2x.png`, `B. Iniciar sesión@2x.png`, `C. Ingresar el código@2x.png`, `D. Código incorrecto@2x.png`), Trivia_DS_completo.md (secciones "Principios", "Voz y contenido", "Aura y pulsos", "Movimiento", "Accesibilidad", "Overlay" y "Carga y error"), y las respuestas del PO del 26/11/2026 (sección "Preguntas para PO").

Para esta feature, `docs/crear-cuenta/mvp-crear-cuenta.md` reemplaza a `App de trivia diseño del MVP.md` como fuente de reglas de producto. Las referencias de `Referencias-y-definiciones/crear-cuenta-nueva/` mandan sobre el detalle visual y los textos, salvo donde el PO decidió apartarse el 26/11/2026 (cada caso está anotado en su historia).

Notas generales que aplican a todas las historias:

- La app se llama **Umbral** (nombre definitivo, PO 26/11/2026).
- Los textos de pantalla van en voseo rioplatense, copiados de las referencias o de las respuestas del PO. En pantalla nunca "apostar", "apuesta" ni "monedas".
- Nombres de pantalla usados en este archivo: **Entrada** (`0. Entrada`), **Crear cuenta** (`A. Crear cuenta`, el "Registro" del MVP), **Iniciar sesión** (`B. Iniciar sesión`, el "Ingreso" del MVP), **Código** (`C. Ingresar el código`) y **Código incorrecto** (`D. Código incorrecto`, la "CodigoError" del MVP).
- Las referencias son solo esas 5; el diagrama de flujo embebido del MVP no se exportó. A2, B2, D2 y código vencido no son pantallas aparte ni `Overlay`: son avisos dentro de la misma pantalla (Crear cuenta, Iniciar sesión y Código), conservando lo escrito. Los arma el `component-mapper` con componentes del DS y el PO los revisa en el mapa.
- Fase solo frontend (desde el 23 de noviembre de 2026): las respuestas del servidor (mail existente, apodo ocupado, código válido, intentos, vencimiento, espera de reenvío, envío del mail, sesión) las da un adaptador simulado detrás de un puerto. Las historias describen qué decide el servidor; no dependen de la implementación real de Supabase.
- Valores de configuración (no fijos en el código): caducidad del código (10 minutos), espera de reenvío (60 s), Pulsos iniciales (hoy 50) y dirección de Términos y Política de privacidad.
- El mail se normaliza antes de enviarse: sin espacios al inicio ni al final y todo en minúsculas (`Lucho@Mail.com ` y `lucho@mail.com` son el mismo mail).
- Carga y error de conexión siguen el patrón "Carga y error" del DS: el botón que espera al servidor queda deshabilitado (`surface-2`, sin labio) con el mismo rótulo; el error de conexión es un bloque `surface-2` justo encima del botón que falló, con "No pudimos conectarnos. Revisá tu conexión y probá de nuevo." en `text-muted` y `neutral` "Reintentar", sin rojo ni `coral`.
- Mientras un pedido está en curso, además del botón que espera se deshabilitan los campos, las casillas, el botón volver y los enlaces, y el volver del sistema en Android se ignora: un mail ya enviado no se puede cancelar (PO, 26/11/2026).
- Avisos en pantalla (PO, 26/11/2026): un solo aviso de evento por pantalla (mail no enviado o error de conexión), justo encima del botón principal; el último reemplaza al anterior. En Código, el aviso de estado (no coincide, demasiados intentos, vencido) va bajo las casillas y no se pisa. Nunca más de dos avisos a la vez.
- Los avisos rojos llevan título y texto (PO, 26/11/2026): "Ese código no coincide" / "Revisalo o pedí uno nuevo. Te quedan N intentos."; "Hiciste demasiados intentos" / "Pedí un código nuevo para seguir."; "Ese código venció" / "Pedí uno nuevo para seguir."; "No pudimos mandarte el código" / "Probá de nuevo en unos minutos."
- El rojo (`coral` / `danger-text`) marca solo lo que el jugador tiene que corregir o rehacer: campo de formulario inválido o apodo ocupado, código que no coincide, intentos agotados (D2), código vencido y mail que no se pudo mandar. Siempre con ícono o texto, nunca solo color, y sin culpa. A2, B2 y la sesión cerrada son avisos neutros.
- Botón volver del sistema (Android): en Entrada cierra la app; en el resto de las pantallas del flujo hace lo mismo que el botón volver de la pantalla, salvo con un pedido en curso, donde se ignora.
- Sin estética de casino: ninguna de estas pantallas tiene festejo, confeti, sonido ni vibración (la vibración es exclusiva de `AuraClose`). Toda transición respeta el movimiento reducido.
- Fuera de alcance según el MVP: pantallas de onboarding, ingreso con Google o Apple, opciones de privacidad del mail, pantalla explícita de términos, cierre de sesión, validación de edad, eliminar la cuenta y SMTP propio.

---

## H1: Ver la pantalla de entrada y elegir cómo seguir

- **Descripción**: Como jugador sin sesión iniciada, quiero ver una pantalla de entrada que me explique de qué se trata la app y me deje crear una cuenta o iniciar sesión, para empezar por el camino que me corresponde.
- **Referencias visuales**: `Referencias-y-definiciones/crear-cuenta-nueva/0. Entrada@2x.png`
- **Reglas de producto involucradas**:
  - Alcance del MVP: pantallas de registro, ingreso y validación de código; onboarding fuera de alcance.
  - Pruebas y métricas: proporción de registros (Arranque → Registro) frente a ingresos (Entrada → Ingreso).
- **Criterios de aceptación funcionales**:
  - La pantalla muestra, de arriba abajo: el bloque superior oscuro con la ilustración (cuatro opciones A, B, C y D con la B elegida, aro de tramos con "?" en el centro, barra "DUDO" / "SÉ" y el texto "Cuánto sabés y cuánto te animás a respaldarlo."), el nombre de la app "Umbral" en título grande, la bajada y dos botones.
  - Bajada: "¿Qué tanto confiás en tu conocimiento?" (la referencia dice "Que tanto confias en tu conocimiento?"; el PO lo corrigió el 26/11/2026 y figura en los errores de tipeo de "Voz y contenido" del DS).
  - Botón principal "Empezar": lleva a Crear cuenta (H2).
  - Botón secundario "Iniciar sesión": lleva a Iniciar sesión (H5).
  - Solo se ve si no hay una sesión válida guardada ni un código pendiente que todavía valga (ver H13).
- **Autoridad del servidor**:
  - Ninguna en esta pantalla: es estática. La decisión de mostrarla o saltearla depende de la sesión guardada y del código pendiente (H13).
- **Criterios de experiencia**:
  - Una sola acción fuerte: "Empezar" en `brand`; "Iniciar sesión" en una variante no `brand`.
  - La ilustración es decorativa: no se lee como contenido interactivo y no se anuncia opción por opción en el lector de pantalla.
  - La ilustración es estática en la referencia; no hay animación definida (no se agrega).
- **Casos borde**:
  - El jugador vuelve a Entrada con el botón volver desde Crear cuenta o Iniciar sesión: se ve igual.
  - Botón volver del sistema (Android) en Entrada: cierra la app.
- **Dependencias**: ninguna
- **Prioridad**: alta — es la puerta de entrada de los dos caminos.

---

## H2: Completar apodo y mail para crear la cuenta

- **Descripción**: Como jugador nuevo, quiero elegir un apodo y poner mi mail, para crear mi cuenta sin contraseña.
- **Referencias visuales**: `Referencias-y-definiciones/crear-cuenta-nueva/A. Crear cuenta@2x.png`
- **Reglas de producto involucradas**:
  - Reglas y validaciones: apodo de 3 a 15 caracteres alfanuméricos, sin espacios, único globalmente sin distinguir mayúsculas; mail requerido con formato válido y normalizado.
  - Alcance del MVP: apodo y mail obligatorios; aceptación implícita de términos al enviar el código; sin pantalla explícita de términos.
  - Decidido: el mail nunca aparece en ranking, partidas ni perfiles; los demás jugadores solo ven el apodo.
- **Criterios de aceptación funcionales**:
  - Encabezado con botón volver (cuadrado) a la izquierda, sin enlace a la derecha (el PO quitó el "Ya tengo cuenta" de arriba de la referencia el 26/11/2026).
  - Título "Creá tu cuenta." y bajada "Elegí un apodo y poné tu mail. Te mandamos un código de 6 dígitos: no hace falta contraseña."
  - Campo "Apodo" con la ayuda "Es lo que ven tus amigos en el ranking."
  - Campo "Mail" con la ayuda "Solo lo usamos para mandarte el código." (el PO quitó "No se muestra a otros jugadores." de la referencia el 26/11/2026).
  - Abajo: "Al continuar aceptás los Términos y la Política de privacidad." con "Términos" y "Política de privacidad" como enlaces, el botón principal "Enviar código" y el enlace "Ya tengo cuenta".
  - "Ya tengo cuenta" lleva a Iniciar sesión (H5). El botón volver lleva a Entrada (H1).
  - La validación de formato se hace al tocar "Enviar código" (no mientras se escribe):
    - Apodo vacío, corto, largo, con espacios o con símbolos (tildes, "ñ", guiones, emojis): "Usá de 3 a 15 letras o números, sin espacios."
    - Mail vacío o con formato incorrecto: "Revisá el mail, por ejemplo vos@mail.com."
    - El error reemplaza la ayuda bajo el campo y el campo se marca en rojo (estado de error del DS). Al editar ese campo, vuelve a su estado normal con su ayuda.
  - "Enviar código" solo dispara el pedido (H3) si los dos campos son válidos.
  - Si se llega desde B2 (H6), el mail viene precargado y el apodo vacío.
  - Si se vuelve desde Código con el botón volver o "Cambiar mail" (H11), el formulario conserva apodo y mail.
  - Términos y Política de privacidad: cada enlace abrirá una página web dentro de la app, con su dirección en configuración. Los textos todavía no existen: los enlaces se muestran, pero su destino queda pendiente (sin dirección inventada). Mientras no haya dirección, tocarlos no hace nada: se ven subrayados, sin aviso (PO, 26/11/2026).
- **Autoridad del servidor**:
  - La validación de la app es de formato y es de cortesía: la unicidad del apodo y la existencia del mail las decide el servidor al pedir el código (H3, H4).
- **Criterios de experiencia**:
  - Teclado de texto para el apodo y teclado de mail para el mail; el campo de mail no capitaliza la primera letra.
  - Campo activo con borde `edge`, como indica el DS para bordes con significado; campo con error en rojo con su texto.
  - El apodo se muestra como lo escribió el jugador ("Lucho" queda "Lucho"), aunque la unicidad no distinga mayúsculas.
  - Con el teclado abierto, "Enviar código" sigue siendo alcanzable.
  - Un solo `brand` en la pantalla: "Enviar código".
- **Casos borde**:
  - Mail con espacios al inicio o al final, o con mayúsculas: se normaliza antes de enviarse; no es error.
  - Los dos campos inválidos a la vez: cada uno muestra su error.
- **Dependencias**: depende de H1
- **Prioridad**: alta — sin este formulario no hay cuentas nuevas.

---

## H3: Pedir el código desde Crear cuenta

- **Descripción**: Como jugador nuevo, quiero tocar "Enviar código" y que me llegue un código de 6 dígitos a mi mail, para confirmar que el mail es mío y terminar de crear la cuenta.
- **Referencias visuales**: `Referencias-y-definiciones/crear-cuenta-nueva/A. Crear cuenta@2x.png` (botón); estados de carga y aviso sin referencia propia (patrón "Carga y error" del DS y respuestas del PO).
- **Reglas de producto involucradas**:
  - Datos y arquitectura: el código se pide con el apodo como dato de la cuenta (queda guardado como nombre del jugador al crearla).
  - Alcance del MVP: aceptación implícita de términos al enviar el código.
  - Casos borde A: si el mail ya tiene cuenta, aviso A2 (H4).
  - Reglas y validaciones: apodo único globalmente, controlado al tocar "Enviar código".
- **Criterios de aceptación funcionales**:
  - Al tocar "Enviar código" con datos válidos, la app envía apodo y mail (normalizado) al servidor.
  - Si el servidor acepta, la app va a Código (H7) con el mail ingresado.
  - Si el servidor responde que el mail ya tiene cuenta, la app muestra A2 en la misma pantalla (H4).
  - Si el apodo está ocupado (sin distinguir mayúsculas: "Lucho" = "lucho"), el jugador sigue en Crear cuenta y ve bajo el campo, en rojo, "Ese apodo ya está en uso. Probá con otro." Al editar el apodo vuelve a su estado normal.
  - Si el mail no se puede mandar (límite de envío del servicio o falla), el jugador se queda en Crear cuenta (no pasa a Código), con el aviso rojo "No pudimos mandarte el código" / "Probá de nuevo en unos minutos." encima de "Enviar código" (reemplaza al error de conexión si lo había) y "Enviar código" habilitado para reintentar.
  - Al enviar, el jugador acepta los términos de forma implícita; no hay casilla ni paso extra.
- **Autoridad del servidor**:
  - El servidor decide si el mail ya tiene cuenta, si el apodo está libre, genera el código, lo manda por mail y fija su vencimiento (10 minutos) y la espera de reenvío (60 s).
  - La cuenta se considera creada recién cuando el código se valida (H7); hasta entonces la app no muestra al jugador como registrado.
- **Criterios de experiencia**:
  - Cargando: "Enviar código" deshabilitado (`surface-2`, sin labio) con el mismo rótulo; los campos no se pueden editar mientras espera; el botón volver, "Ya tengo cuenta" y los enlaces de Términos y Política quedan deshabilitados y el volver del sistema en Android se ignora (PO, 26/11/2026).
  - Error de conexión: bloque del patrón "Carga y error" encima de "Enviar código", con `neutral` "Reintentar"; los datos escritos se conservan. Es distinto del aviso rojo de mail no enviado: uno es la conexión del teléfono, el otro el servicio de mails.
  - Éxito: transición a Código sin festejo; con movimiento reducido, sin animación de transición.
- **Casos borde**:
  - Doble toque en "Enviar código": se manda un solo pedido.
  - El mail ya tiene cuenta y además el apodo está ocupado: manda A2, porque el apodo escrito se descarta (H4).
- **Dependencias**: depende de H2
- **Prioridad**: alta — es el paso que dispara la creación de cuenta.

---

## H4: Avisar que el mail ya tiene una cuenta (A2)

- **Descripción**: Como jugador que ya tiene cuenta y entró por "Empezar", quiero que la app me avise que mi mail ya está registrado y me lleve a iniciar sesión, para no quedarme trabado.
- **Referencias visuales**: sin referencia propia; es un estado de `A. Crear cuenta@2x.png` (aviso en la misma pantalla, PO 26/11/2026). Lo diseña el `component-mapper`.
- **Reglas de producto involucradas**:
  - Casos borde A: al enviar el código en Registro, si el mail ya existe, aviso A2 en Crear cuenta con "Ya tenés una cuenta con este mail." y botón "Iniciar sesión", que lleva al ingreso con el mail precargado.
- **Criterios de aceptación funcionales**:
  - Se muestra en Crear cuenta cuando el servidor responde a H3 que el mail ya tiene cuenta. No es pantalla aparte ni `Overlay`; apodo y mail siguen escritos.
  - Aviso: "Ya tenés una cuenta con este mail."
  - El botón principal pasa de "Enviar código" a "Iniciar sesión": lleva a Iniciar sesión (H5) con el mail precargado.
  - Mientras el aviso está visible se ocultan el enlace "Ya tengo cuenta" (repetiría la acción del principal) y la línea de Términos (no se manda código) (PO, 26/11/2026).
  - Si el jugador edita el mail, el aviso se va, el principal vuelve a "Enviar código" y reaparecen el enlace y la línea de Términos.
  - No se manda ningún código desde este paso.
- **Autoridad del servidor**:
  - Solo el servidor sabe si el mail existe; la app nunca lo deduce.
- **Criterios de experiencia**:
  - Aviso neutro, sin rojo ni culpa: no es un error del jugador.
  - Sigue habiendo un solo `brand`: el principal, ahora "Iniciar sesión".
- **Casos borde**:
  - El apodo escrito en Crear cuenta se descarta: la cuenta existente conserva su apodo.
  - El jugador edita solo el apodo: el aviso sigue, porque el mail no cambió.
- **Dependencias**: depende de H3 y H5
- **Prioridad**: media — caso borde frecuente pero no bloquea el camino feliz.

---

## H5: Pedir el código desde Iniciar sesión

- **Descripción**: Como jugador con cuenta, quiero poner mi mail y pedir un código, para volver a entrar y encontrar mis partidas y mis pulsos.
- **Referencias visuales**: `Referencias-y-definiciones/crear-cuenta-nueva/B. Iniciar sesión@2x.png`
- **Reglas de producto involucradas**:
  - Reglas y validaciones: mail requerido con formato válido y normalizado.
  - Casos borde B: si el mail no existe, aviso B2 (H6).
  - Decidido: se permite más de un dispositivo con sesión activa a la vez.
- **Criterios de aceptación funcionales**:
  - Encabezado con botón volver a la izquierda, sin enlace a la derecha (el PO quitó el "Crear cuenta" de arriba de la referencia el 26/11/2026).
  - Título "Volvé a jugar." y bajada "Poné tu mail y te mandamos un código de 6 dígitos para entrar."
  - Campo "Mail" con el texto de ejemplo "vos@mail.com" y la ayuda "Usá el mail con el que creaste tu cuenta."
  - Bloque informativo con ícono de tilde: "Tus partidas y tus pulsos siguen donde los dejaste."
  - Botón principal "Enviar código" y enlace "Crear cuenta" abajo (la referencia dice "Crear una cuenta"; el PO lo unificó a "Crear cuenta" el 26/11/2026).
  - "Crear cuenta" lleva a Crear cuenta (H2). El botón volver lleva a Entrada (H1).
  - Mail vacío o con formato incorrecto, al tocar "Enviar código": "Revisá el mail, por ejemplo vos@mail.com." reemplaza la ayuda y el campo se marca en rojo; al editarlo vuelve a su estado normal.
  - Al tocar "Enviar código" con un mail válido, la app lo envía normalizado al servidor; si el servidor acepta, va a Código (H7) con ese mail.
  - Si el servidor responde que no hay cuenta con ese mail, muestra B2 en la misma pantalla (H6).
  - Si el mail no se puede mandar, el jugador se queda en Iniciar sesión con el aviso rojo "No pudimos mandarte el código" / "Probá de nuevo en unos minutos." encima de "Enviar código" y "Enviar código" habilitado, como en H3.
  - Si se llega desde A2 (H4) o porque la sesión se cerró (H13), el mail viene precargado.
  - Si se llega porque la sesión se cerró (H13), se ve además el aviso neutro "Tu sesión se cerró. Entrá de nuevo con tu mail.", debajo del campo Mail, en el lugar del bloque informativo, que reemplaza mientras está visible (PO, 26/11/2026). Iniciar sesión tiene un solo lugar de aviso con tres variantes: bloque informativo, B2 y sesión cerrada.
  - Si se vuelve desde Código con el botón volver o "Cambiar mail" (H11), el formulario conserva el mail.
- **Autoridad del servidor**:
  - El servidor decide si el mail tiene cuenta, genera y manda el código y fija su vencimiento y la espera de reenvío.
  - Iniciar sesión en un teléfono nuevo no cierra la sesión en los otros.
- **Criterios de experiencia**:
  - Teclado de mail, sin mayúscula inicial.
  - Cargando y error de conexión como en H3, conservando el mail escrito; mientras carga, el botón volver y "Crear cuenta" quedan deshabilitados.
  - El bloque informativo es neutro (fondo suave, sin color fuerte); un solo `brand`: "Enviar código".
- **Casos borde**:
  - Doble toque en "Enviar código": un solo pedido.
  - Mail con mayúsculas o espacios en los bordes: se normaliza; encuentra la misma cuenta.
- **Dependencias**: depende de H1
- **Prioridad**: alta — es el camino de regreso de todo jugador existente.

---

## H6: Avisar que no hay cuenta con ese mail (B2)

- **Descripción**: Como jugador que intentó iniciar sesión con un mail sin cuenta, quiero que la app me lo diga y me ofrezca crear una, para no quedarme esperando un código que no va a llegar.
- **Referencias visuales**: sin referencia propia; es un estado de `B. Iniciar sesión@2x.png` (aviso en la misma pantalla, PO 26/11/2026). Lo diseña el `component-mapper`.
- **Reglas de producto involucradas**:
  - Casos borde B: al enviar el código en Ingreso, si el mail no existe, aviso B2 en Iniciar sesión con "No encontramos una cuenta con este mail." y botón "Crear cuenta", que lleva al registro con el mail precargado.
- **Criterios de aceptación funcionales**:
  - Se muestra en Iniciar sesión cuando el servidor responde a H5 que no hay cuenta con ese mail. No es pantalla aparte ni `Overlay`; el mail sigue escrito.
  - Aviso: "No encontramos una cuenta con este mail."
  - El botón principal pasa de "Enviar código" a "Crear cuenta": lleva a Crear cuenta (H2) con el mail precargado.
  - El aviso ocupa el lugar del bloque informativo "Tus partidas y tus pulsos siguen donde los dejaste." y lo reemplaza mientras está visible (PO, 26/11/2026).
  - Mientras el aviso está visible se oculta el enlace "Crear cuenta" de abajo, que repetiría la acción del principal (PO, 26/11/2026; corrige la versión anterior de esta historia, que lo dejaba visible sin decisión del PO).
  - Si el jugador edita el mail (por ejemplo, para corregir un error de tipeo), el aviso se va, el principal vuelve a "Enviar código" y reaparecen el bloque informativo y el enlace "Crear cuenta".
  - No se manda ningún código desde este paso.
- **Autoridad del servidor**:
  - Solo el servidor sabe si el mail existe.
- **Criterios de experiencia**:
  - Aviso neutro, sin rojo ni culpa.
  - Sigue habiendo un solo `brand`: el principal, ahora "Crear cuenta".
- **Casos borde**:
  - El jugador corrige el mail y lo envía: se repite H5 con el mail nuevo.
- **Dependencias**: depende de H5 y H2
- **Prioridad**: media — caso borde, no bloquea el camino feliz.

---

## H7: Ingresar el código de 6 dígitos y entrar

- **Descripción**: Como jugador que pidió un código, quiero escribir los 6 dígitos que me llegaron y entrar, para quedar con la sesión iniciada.
- **Referencias visuales**: `Referencias-y-definiciones/crear-cuenta-nueva/C. Ingresar el código@2x.png`
- **Reglas de producto involucradas**:
  - Reglas y validaciones: código de 6 dígitos numéricos; hasta 5 intentos por código; caducidad de 10 minutos.
  - Sesión persistente: al validar, el jugador queda con sesión iniciada aunque cierre la app.
  - Datos y arquitectura: en el registro, el apodo queda guardado en la cuenta al crearla.
  - Pulsos iniciales: se acreditan al crear la cuenta (código de registro validado), resueltos por el servidor.
- **Criterios de aceptación funcionales**:
  - Encabezado con botón volver y enlace "Cambiar mail" arriba a la derecha (H11); acá se mantiene porque no está repetido.
  - Título "Revisá tu mail." y bajada "Te mandamos un código de 6 dígitos a **[mail]**. Puede tardar un minuto.", con el mail en negrita.
  - Seis casillas, una por dígito, que solo aceptan dígitos:
    - Avance automático a la casilla siguiente al escribir y retroceso a la anterior al borrar.
    - Pegar el código llena las 6 casillas.
    - Se admite el autocompletado del código que ofrece el teclado.
  - Debajo, la espera para pedir otro código (H10): "Podés pedir otro código en m:ss."
  - Botón principal "Entrar" y enlace "Pedir otro código" (H10).
  - Al completar el sexto dígito, el código se envía solo. "Entrar" queda como respaldo: está deshabilitado con menos de 6 dígitos y, con 6, envía el mail y el código al servidor.
  - Código válido en Crear cuenta: la cuenta queda creada con el apodo y el mail, el servidor acredita los Pulsos iniciales (hoy 50) como movimiento "Pulsos iniciales" del libro de Pulsos, y el jugador queda con sesión iniciada.
  - Código válido en Iniciar sesión: el jugador queda con sesión iniciada en su cuenta.
  - Destino después de entrar, para los dos casos: el Inicio (`mobile/src/app/index.tsx`). Un jugador nuevo, sin partidas, ve el estado vacío provisorio que ya existe (`EmptyHome`).
  - Código que no coincide: Código incorrecto (H8).
  - Intentos agotados: D2 (H9). Código vencido: H12.
- **Autoridad del servidor**:
  - El servidor valida el código, cuenta los intentos, controla el vencimiento y crea la sesión. La app nunca conoce el código correcto.
  - El servidor acredita los Pulsos iniciales; la app no calcula ni suma nada. Un registro a medias (código nunca validado) no recibe Pulsos.
  - La sesión resultante (de corta duración, renovable) la entrega el servidor; la app solo la guarda.
- **Criterios de experiencia**:
  - Teclado numérico. Casillas con cifras grandes y tabulares; la casilla activa con borde con significado (`edge`); las casillas completas llevan borde y labio verdes, como la referencia (PO, 26/11/2026: es el mismo verde de "Entrar" y cuenta como un solo color fuerte).
  - Cargando (tras el envío automático o "Entrar"): "Entrar" deshabilitado (`surface-2`, sin labio) con el mismo rótulo y casillas bloqueadas; el botón volver, "Cambiar mail" y "Pedir otro código" quedan deshabilitados y el volver del sistema en Android se ignora.
  - Error de conexión: bloque del patrón "Carga y error" encima de "Entrar", con `neutral` "Reintentar"; no cuenta como intento ni pinta las casillas de rojo.
  - Éxito: sin festejo, confeti, sonido ni vibración. Los Pulsos iniciales no tienen aviso propio: el jugador los ve en el Inicio.
  - Lector de pantalla: las seis casillas se anuncian como un único campo "Código de 6 dígitos".
- **Casos borde**:
  - El jugador sale de la app a buscar el mail y vuelve: la pantalla de Código sigue con el mail y lo escrito.
  - El jugador cierra la app antes de validar: al volver, si el código todavía vale, la app abre directo en Código con el mail y los intentos restantes (los últimos que informó el servidor, guardados por la app); si ya venció, arranca en Entrada (H13).
  - Código de un pedido anterior (después de pedir otro): el anterior dejó de valer; el servidor lo rechaza.
- **Dependencias**: depende de H3 y H5
- **Prioridad**: alta — es el paso que completa registro e ingreso.

---

## H8: Avisar que el código no coincide

- **Descripción**: Como jugador que escribió mal el código, quiero que la app me muestre que no coincide y me deje corregirlo o pedir uno nuevo, para no quedarme afuera por un error de tipeo.
- **Referencias visuales**: `Referencias-y-definiciones/crear-cuenta-nueva/D. Código incorrecto@2x.png`
- **Reglas de producto involucradas**:
  - Casos borde C: si el código no coincide, Código incorrecto; se puede volver a intentar hasta 5 veces por código, con el texto "Revisalo o pedí uno nuevo. Te quedan N intentos."
  - Pruebas y métricas: tasa de error en el primer intento y cantidad de reintentos.
- **Criterios de aceptación funcionales**:
  - Misma pantalla de Código, con estos cambios según la referencia:
    - Bajada sin "Puede tardar un minuto.": "Te mandamos un código de 6 dígitos a **[mail]**."
    - Las seis casillas conservan los dígitos ingresados y se marcan en rojo (borde y labio).
    - Aviso debajo de las casillas, con ícono de exclamación: título "Ese código no coincide" y texto "Revisalo o pedí uno nuevo. Te quedan N intentos." (en singular: "Te queda 1 intento."). Reemplaza "Podés volver a intentarlo cuantas veces quieras." de la referencia (PO, 26/11/2026).
    - Botón principal "Pedir un código nuevo" (H10) y enlace "Cambiar mail" abajo (H11). Sin "Cambiar mail" arriba (el PO lo quitó de la referencia el 26/11/2026).
    - "Pedir un código nuevo" respeta la espera de 60 s: mientras corre está deshabilitado y bajo el aviso se ve "Podés pedir otro código en m:ss."; al terminar, se habilita.
  - Al editar cualquier dígito, se quitan el rojo y el aviso y la pantalla vuelve al estado de Código (H7) con "Entrar"; al completar los 6 dígitos el código se envía solo.
  - Al llegar al 5º intento incorrecto, pasa a D2 (H9).
  - Si falla el envío del código nuevo (mail no enviado o conexión), el aviso "Ese código no coincide" y las casillas rojas se quedan; el aviso del fallo va aparte, encima del botón (PO, 26/11/2026).
- **Autoridad del servidor**:
  - El servidor decide si el código coincide, lleva la cuenta de intentos por código e informa cuántos quedan. La app no cuenta intentos por su cuenta.
- **Criterios de experiencia**:
  - Rojo porque marca el dato ingresado; el texto no culpa al jugador.
  - El error no depende solo del color: lleva ícono y texto.
  - N con cifras tabulares.
  - Sin vibración ni sacudida de casillas.
- **Casos borde**:
  - Queda 1 intento: "Te queda 1 intento."
  - El jugador pide un código nuevo: el anterior deja de valer y el nuevo arranca con 5 intentos (H10).
- **Dependencias**: depende de H7
- **Prioridad**: alta — el error de tipeo es el caso borde más común.

---

## H9: Avisar que se agotaron los intentos (D2)

- **Descripción**: Como jugador que erró el código 5 veces, quiero que la app me diga que hice demasiados intentos y me deje pedir un código nuevo, para poder seguir.
- **Referencias visuales**: sin referencia propia; es un estado de Código con el mismo aviso rojo de `D. Código incorrecto@2x.png` (PO 26/11/2026). Lo diseña el `component-mapper`.
- **Reglas de producto involucradas**:
  - Reglas y validaciones: hasta 5 intentos por código; después hay que pedir otro código.
  - Casos borde D: al agotar el 5º intento, aviso D2 en Código con "Hiciste demasiados intentos, pedí un código nuevo para seguir." y botón "Pedir un código nuevo".
- **Criterios de aceptación funcionales**:
  - Se muestra en Código cuando el servidor responde que se agotaron los intentos del código. No es pantalla aparte ni `Overlay`.
  - Aviso rojo, igual al de Código incorrecto, con título "Hiciste demasiados intentos" y texto "Pedí un código nuevo para seguir." (PO, 26/11/2026: los avisos rojos llevan título y texto).
  - Bajada sin "Puede tardar un minuto.", igual que en Código incorrecto, y "Cambiar mail" abajo.
  - Casillas bloqueadas: el jugador no puede volver a enviar el código actual.
  - Si falla el pedido del código nuevo (mail no enviado o conexión), el aviso D2 y las casillas bloqueadas se quedan; el aviso del fallo va aparte, encima del botón (PO, 26/11/2026).
  - Botón principal "Pedir un código nuevo": respeta la espera de 60 s (deshabilitado con "Podés pedir otro código en m:ss." mientras corre). Al tocarlo, pide un código nuevo para el mismo mail y la pantalla vuelve al estado de Código (H7) con las casillas vacías y 5 intentos.
  - "Cambiar mail" sigue disponible (H11).
- **Autoridad del servidor**:
  - El servidor bloquea el código agotado y reinicia los intentos con el código nuevo.
- **Criterios de experiencia**:
  - Rojo con ícono y texto, sin culpa.
  - Cargando y error de conexión del pedido del código nuevo como en H3.
- **Casos borde**:
  - Agotar intentos varias veces seguidas: no hay regla de bloqueo adicional en el MVP; cada código nuevo arranca con 5.
  - El jugador cierra la app en D2 y vuelve con el código todavía vigente: se retoma en Código (H13) con 0 intentos, o sea, en D2, con o sin conexión, porque la app guarda los intentos restantes que informó el servidor (PO, 26/11/2026).
- **Dependencias**: depende de H8 y H10
- **Prioridad**: media — caso borde con salida clara.

---

## H10: Pedir otro código

- **Descripción**: Como jugador que no recibió el código o lo perdió, quiero pedir otro cuando la app me lo permita, para poder terminar de entrar.
- **Referencias visuales**: `Referencias-y-definiciones/crear-cuenta-nueva/C. Ingresar el código@2x.png` (espera y enlace), `Referencias-y-definiciones/crear-cuenta-nueva/D. Código incorrecto@2x.png` (botón "Pedir un código nuevo").
- **Reglas de producto involucradas**:
  - Reglas y validaciones: espera de 60 s entre envíos (valor de configuración); al pedir uno nuevo, el anterior deja de valer y el nuevo arranca con 5 intentos y 10 minutos de vigencia.
  - Datos y arquitectura: el servicio de mails del proyecto tiene un límite de 30 mails por hora.
- **Criterios de aceptación funcionales**:
  - La espera de 60 s corre desde cada envío (el primero, en H3 o H5, y cada reenvío).
  - Mientras corre, "Pedir otro código" está deshabilitado y la línea "Podés pedir otro código en m:ss." descuenta.
  - Al llegar a 0, la línea desaparece y "Pedir otro código" se habilita.
  - Al tocarlo, se pide un código nuevo para el mismo mail; la línea muestra "Te mandamos otro código." unos 3 segundos y después vuelve "Podés pedir otro código en m:ss." con la espera recién empezada; las casillas se vacían.
  - El código anterior deja de valer; el nuevo arranca con 5 intentos.
  - Lo mismo aplica a "Pedir un código nuevo" en Código incorrecto (H8), D2 (H9) y código vencido (H12).
- **Autoridad del servidor**:
  - El servidor decide cuándo se puede pedir otro código y lo informa; la cuenta regresiva se dibuja contra ese dato, la app no fija la duración.
  - El servidor genera el código nuevo, lo manda y reinicia los intentos y el vencimiento.
- **Criterios de experiencia**:
  - Cifras tabulares en la cuenta regresiva.
  - "Pedir otro código" deshabilitado se ve sin color fuerte.
  - "Te mandamos otro código." es una confirmación neutra, sin festejo.
  - Cargando y error de conexión como en H3; un pedido fallido no reinicia la espera.
- **Casos borde**:
  - El jugador sale y vuelve a la app: la espera sigue contra la hora que dio el servidor, no se reinicia.
  - Mail que no se puede mandar al reenviar desde Código (límite de envío o falla del servicio): el jugador sigue en Código con el aviso rojo "No pudimos mandarte el código" / "Probá de nuevo en unos minutos." encima del botón principal (reemplaza al error de conexión si lo había); si había un aviso de estado (no coincide, demasiados intentos, vencido), se queda con sus casillas. El código anterior sigue valiendo y la espera de 60 s no se reinicia (PO, 26/11/2026).
- **Dependencias**: depende de H7
- **Prioridad**: media — el código suele llegar, pero sin reenvío un mail perdido deja al jugador afuera.

---

## H11: Cambiar el mail desde la pantalla del código

- **Descripción**: Como jugador que se equivocó de mail, quiero volver a escribirlo desde la pantalla del código, para que me llegue al mail correcto.
- **Referencias visuales**: `Referencias-y-definiciones/crear-cuenta-nueva/C. Ingresar el código@2x.png`, `Referencias-y-definiciones/crear-cuenta-nueva/D. Código incorrecto@2x.png`
- **Reglas de producto involucradas**:
  - Sin regla explícita en el MVP; la acción "Cambiar mail" sale de las referencias y su comportamiento lo definió el PO el 26/11/2026.
- **Criterios de aceptación funcionales**:
  - "Cambiar mail" (arriba a la derecha en Código; abajo en Código incorrecto, D2 y código vencido) y el botón volver llevan los dos al formulario de origen: Crear cuenta (H2) o Iniciar sesión (H5).
  - El formulario conserva lo escrito (apodo y mail).
  - "Cambiar mail" además pone el foco en el campo del mail con el teclado abierto; el botón volver solo vuelve.
  - Si el jugador vuelve sin cambiar nada, el código pedido sigue valiendo. Si cambia el mail y pide otro, el anterior deja de valer.
  - Botón volver del sistema (Android) en Código: igual que el botón volver de la pantalla (salvo con un pedido en curso, donde se ignora).
- **Autoridad del servidor**:
  - Ninguna nueva: el pedido con el mail corregido es el de H3 o H5.
- **Criterios de experiencia**:
  - Transición hacia atrás; con movimiento reducido, sin animación.
- **Casos borde**:
  - Vuelve sin cambiar el mail y toca "Enviar código" otra vez: es un reenvío y se rige por la espera de 60 s (H10).
- **Dependencias**: depende de H7
- **Prioridad**: media — evita que un mail mal escrito deje al jugador afuera.

---

## H12: Avisar que el código venció

- **Descripción**: Como jugador que tardó en escribir el código, quiero que la app me avise que venció y me deje pedir uno nuevo, para no seguir probando un código que ya no sirve.
- **Referencias visuales**: sin referencia propia; es un estado de Código con el mismo formato que D2 (PO 26/11/2026). Lo diseña el `component-mapper`.
- **Reglas de producto involucradas**:
  - Reglas y validaciones: caducidad del código de 10 minutos (valor de configuración).
  - Casos borde E: al enviar un código vencido, aviso en Código "Ese código venció. Pedí uno nuevo para seguir." y botón "Pedir un código nuevo"; no se manda un código nuevo solo.
- **Criterios de aceptación funcionales**:
  - Cuando el servidor responde que el código venció, la app no lo trata como código que no coincide ni como intentos agotados.
  - Aviso rojo, igual a D2, con título "Ese código venció" y texto "Pedí uno nuevo para seguir." (PO, 26/11/2026).
  - Bajada sin "Puede tardar un minuto." y "Cambiar mail" abajo, como en D2.
  - Casillas bloqueadas.
  - Si falla el pedido del código nuevo (mail no enviado o conexión), el aviso de vencido y las casillas bloqueadas se quedan; el aviso del fallo va aparte, encima del botón (PO, 26/11/2026).
  - Botón principal "Pedir un código nuevo", habilitado (la espera de 60 s ya pasó). Al tocarlo, se pide un código nuevo como en H10.
  - El código nuevo no se pide solo: hace falta que el jugador toque el botón (por el límite de mails y porque puede no estar mirando).
- **Autoridad del servidor**:
  - El servidor fija la caducidad y decide si un código venció; la app no la calcula.
- **Criterios de experiencia**:
  - Rojo con ícono y texto, sin culpa: el texto explica qué hacer.
- **Casos borde**:
  - Vence mientras la app está en segundo plano: se detecta recién al enviar el código.
  - El jugador cierra la app y la vuelve a abrir con el código ya vencido: arranca en Entrada (H13), no en este aviso.
- **Dependencias**: depende de H7 y H10
- **Prioridad**: media — con formato y texto definidos; menos frecuente que el error de tipeo.

---

## H13: Seguir con la sesión iniciada al volver a abrir la app

- **Descripción**: Como jugador con cuenta, quiero seguir con la sesión iniciada aunque cierre la app, para no tener que pedir un código cada vez que entro.
- **Referencias visuales**: sin referencia (no tiene pantalla propia; decide qué pantalla se abre).
- **Reglas de producto involucradas**:
  - Sesión persistente: el jugador queda con sesión iniciada aunque cierre la app; sesión renovable con rotación; la sesión sigue activa en paralelo en otro dispositivo.
  - Alcance del MVP: cierre de sesión explícito fuera de alcance.
- **Criterios de aceptación funcionales**:
  - Al abrir la app con una sesión válida guardada, no se muestra Entrada: el jugador va directo al Inicio.
  - Sin sesión guardada pero con un código pedido que todavía vale (menos de 10 minutos), la app abre directo en Código con el mail y los intentos restantes (H7). La app guarda, junto con la hora de envío, los intentos restantes cada vez que el servidor responde, y al reabrir retoma el mismo estado, D2 incluido (casillas bloqueadas), con o sin conexión (PO, 26/11/2026).
  - Sin sesión guardada y sin código vigente, la app muestra Entrada (H1).
  - Sin conexión y con sesión guardada: la app abre el Inicio sin cerrar la sesión; lo que no carga muestra el error de conexión del DS ("No pudimos conectarnos. Revisá tu conexión y probá de nuevo.") con reintento.
  - Sesión que deja de valer (vencida o anulada en el servidor), al abrir o en medio del uso: la app lleva a Iniciar sesión (H5) con el mail precargado y el aviso neutro "Tu sesión se cerró. Entrá de nuevo con tu mail." En medio del uso, ocurre en el siguiente pedido de datos.
  - Iniciar sesión en otro teléfono no cierra esta sesión.
  - No hay botón para cerrar sesión en este MVP.
- **Autoridad del servidor**:
  - El servidor emite y renueva la sesión, y decide si sigue siendo válida. La app solo la guarda de forma segura y la presenta: cifrada, con la clave en `expo-secure-store` y la sesión cifrada en `AsyncStorage` (PO, 26/11/2026; aplica al conectar Supabase real, en la fase solo frontend no cambia nada).
  - El servidor decide si el código pendiente todavía vale y cuántos intentos le quedan.
- **Criterios de experiencia**:
  - Mientras la app comprueba la sesión al abrir, no se ve un parpadeo de Entrada antes de saltar al Inicio.
  - El aviso de sesión cerrada es neutro, sin rojo ni culpa, y ocupa el lugar del bloque informativo de Iniciar sesión (H5).
- **Casos borde**:
  - Reinstalar la app: no hay sesión guardada; se ve Entrada.
  - Sin conexión al abrir, sin sesión guardada pero con código pendiente: la app usa la hora de envío guardada. Con menos de 10 minutos abre Código en el estado guardado (D2 si quedaban 0 intentos); al enviar sin conexión, error de conexión del DS sin descontar intentos. Con 10 minutos o más, Entrada (PO, 26/11/2026).
- **Dependencias**: depende de H1, H5 y H7
- **Prioridad**: alta — sin esto, cada apertura obliga a pedir un código.

---

## Resumen

- Total de historias: 13
- Prioridad alta: H1, H2, H3, H5, H7, H8, H13
- Prioridad media: H4, H6, H9, H10, H11, H12
- Prioridad baja: ninguna
- Historias sin referencia propia: H4 (A2), H6 (B2), H9 (D2) y H12 (código vencido) son avisos dentro de pantallas con referencia y los diseña el `component-mapper`; H13 no tiene pantalla propia.

## Notas de arquitectura (no son historias)

- Adaptador: `@supabase/supabase-js` con la sesión en `AsyncStorage` (corregido en el MVP el 26/11/2026); en la fase solo frontend, puerto con datos simulados. La sesión se guarda cifrada: clave en `expo-secure-store` y sesión cifrada en `AsyncStorage`, por el límite de tamaño de `expo-secure-store` (PO, 26/11/2026; aplica al conectar Supabase real).
- El MVP describe la implementación con Supabase Auth (pedido con código de 6 dígitos, apodo como nombre del jugador en los datos de la cuenta, renovación de sesión con rotación, caducidad configurable). En la fase solo frontend esto queda detrás de un puerto con adaptador simulado.
- Unicidad del apodo (post fase solo frontend): necesita una tabla de perfiles con restricción única que no distinga mayúsculas; `user_metadata` no la garantiza.
- Pulsos iniciales: movimiento "Pulsos iniciales" del libro de Pulsos, registrado por el servidor al validar el código de registro.
- El DS no tiene componente de campo de texto ni de casillas de código. La fase de mapeo tendrá que resolverlo contra los tokens (`edge` para campo activo, estado de error en rojo) y las referencias.

## Preguntas para PO

Las 25 preguntas están resueltas (PO, 26/11/2026) y sus respuestas ya están volcadas en las historias. Lo que dejan sin cubrir está en "Sigue abierto".

1. **Pantallas sin referencia**: el MVP habla de 13 pantallas (10 diseñadas) y de un diagrama de flujo embebido, pero solo llegaron 5 referencias y el diagrama no se exportó. Faltan A2 (H4), B2 (H6), D2 (H9), código vencido (H12) y la pantalla posterior a entrar. ¿Se pueden exportar las 10 diseñadas y el diagrama?
   - **Resuelta (PO, 26/11/2026):** las referencias son solo esas 5; el "13 pantallas, 10 diseñadas" del MVP está desactualizado. A2, B2, D2 y código vencido las arma el `component-mapper` con componentes del DS y los textos del MVP, y el PO las revisa en el mapa. La pantalla posterior a entrar depende de la pregunta 10.
2. **Adaptador**: el MVP dice "supabase-auth-helpers para Next.js 13", pero la app es Expo / React Native. ¿Se corrige el documento?
   - **Resuelta (PO, 26/11/2026):** sí. El MVP de la feature ya dice `@supabase/supabase-js` con sesión en `AsyncStorage`; en la fase solo frontend, puerto con datos simulados.
3. **Código numérico e "insensible a mayúsculas"**: el código es de 6 dígitos numéricos, así que no tiene mayúsculas. ¿La regla de mayúsculas iba para el mail? ¿El mail se normaliza (minúsculas, sin espacios)?
   - **Resuelta (PO, 26/11/2026):** la regla de mayúsculas es para el mail. El mail se normaliza antes de enviarse (sin espacios al inicio ni al final, todo en minúsculas), así `Lucho@Mail.com ` y `lucho@mail.com` son el mismo mail. El código usa teclado numérico y solo acepta dígitos.
4. **Nombre de la app**: la referencia y el MVP dicen "Umbral"; el repo usa el nombre provisorio "Trivia confianza". ¿Qué nombre va en Entrada?
   - **Resuelta (PO, 26/11/2026):** "Umbral" es el nombre definitivo de la app y va en Entrada.
5. **Texto del caso C**: el MVP tacha "Podés volver a intentarlo cuantas veces quieras." y pide cambiarlo. ¿Cuál es el texto nuevo? ¿Se muestran los intentos que quedan?
   - **Resuelta (PO, 26/11/2026):** texto "Revisalo o pedí uno nuevo. Te quedan N intentos." con N = intentos restantes; en singular "Te queda 1 intento." (N con cifras tabulares).
6. **Apodo**: ¿es único globalmente? ¿Largo 3 a 15 confirmado? ¿Qué ve el jugador si el apodo está ocupado (texto y en qué momento: al escribir o al tocar "Enviar código")? ¿Se distinguen mayúsculas ("Lucho" y "lucho")?
   - **Resuelta (PO, 26/11/2026):** único globalmente; 3 a 15 caracteres alfanuméricos sin espacios; la unicidad no distingue mayúsculas ("Lucho" = "lucho"), pero se muestra como lo escribió el jugador. Se controla al tocar "Enviar código": si está ocupado, el jugador sigue en Crear cuenta y ve bajo el campo "Ese apodo ya está en uso. Probá con otro." Nota técnica (post fase solo frontend): la unicidad necesita una tabla de perfiles con restricción única; `user_metadata` no la garantiza.
7. **Caducidad del código**: ¿10 minutos confirmados?
   - **Resuelta (PO, 26/11/2026):** 10 minutos, como valor de configuración (no fijo en el código).
8. **Reenvío**: ¿cuánto dura la espera ("0:42" en la referencia)? ¿Qué muestra la línea al llegar a 0? ¿Hay confirmación de "te mandamos otro código"? ¿El código anterior deja de valer?
   - **Resuelta (PO, 26/11/2026):** espera de 60 s desde cada envío (valor de configuración). Mientras corre, "Pedir otro código" está deshabilitado y la línea "Podés pedir otro código en m:ss." descuenta. Al llegar a 0 la línea desaparece y el botón se habilita. Al tocarlo, la línea muestra "Te mandamos otro código." y la espera vuelve a empezar. El código anterior deja de valer y el nuevo arranca con 5 intentos.
9. **Mail nunca visible para otros jugadores**: la ayuda de Crear cuenta lo promete ("No se muestra a otros jugadores."). ¿Confirmado?
   - **Resuelta (PO, 26/11/2026):** confirmado como regla: el mail nunca aparece en ranking, partidas ni perfiles; los demás solo ven el apodo. La frase "No se muestra a otros jugadores." se quita de la ayuda del campo (se aparta de la referencia por decisión del PO); queda "Solo lo usamos para mandarte el código."
10. **Destino después de entrar**: ¿el jugador nuevo y el que vuelve van al Inicio? (El onboarding está fuera de alcance.)
   - **Resuelta (PO, 26/11/2026):** sí, tanto el jugador nuevo como el que vuelve van al Inicio (`mobile/src/app/index.tsx`).
11. **Pulsos iniciales**: el MVP general tiene "Pulsos iniciales" configurables; el MVP de esta feature no dice cuándo se acreditan. ¿Se acreditan al crear la cuenta?
   - **Resuelta (PO, 26/11/2026):** se acreditan al crear la cuenta (cuando se valida el código de registro), como movimiento "Pulsos iniciales" en el libro de Pulsos, resuelto por el servidor. Monto: el valor de configuración (hoy 50). Sin festejo ni aviso: el jugador los ve en el Inicio. Un registro a medias no recibe Pulsos.
12. **Bajada de Entrada**: la referencia dice "Que tanto confias en tu conocimiento?" (sin tildes ni signo de apertura) y no figura en la lista de errores de tipeo del DS. ¿Se corrige a "¿Qué tanto confiás en tu conocimiento?" y se suma a "Voz y contenido"?
   - **Resuelta (PO, 26/11/2026):** sí. Queda "¿Qué tanto confiás en tu conocimiento?" y ya figura en la lista de errores de tipeo de "Voz y contenido" del DS.
13. **Enlaces duplicados**: Crear cuenta tiene "Ya tengo cuenta" arriba y abajo; Iniciar sesión, "Crear cuenta" arriba y "Crear una cuenta" abajo; Código incorrecto, "Cambiar mail" arriba y abajo. ¿Quedan los dos? ¿"Crear cuenta" o "Crear una cuenta"?
   - **Resuelta (PO, 26/11/2026):** se quita el enlace de arriba a la derecha en Crear cuenta, Iniciar sesión y Código incorrecto; queda solo el de abajo. En Código (sin error) "Cambiar mail" sigue arriba porque no está repetido (abajo va "Pedir otro código"). Se usa "Crear cuenta", no "Crear una cuenta".
14. **Términos y Política de privacidad**: ¿a dónde llevan los enlaces? ¿Existen los textos?
   - **Resuelta (PO, 26/11/2026):** cada enlace abrirá una página web dentro de la app, con su dirección en configuración. Los textos todavía no existen: los enlaces se muestran pero su destino queda **pendiente** (sin dirección inventada). Antes de publicar en las tiendas hace falta tenerlos.
15. **Errores de validación de formulario**: no hay textos para apodo inválido ni mail con formato incorrecto. ¿Cuáles son y dónde se muestran?
   - **Resuelta (PO, 26/11/2026):** se valida al tocar "Enviar código". El error reemplaza la ayuda bajo el campo y el campo se marca en rojo (estado de error del DS); al editar el campo vuelve a su estado normal. Apodo inválido (vacío, corto, largo, espacios o símbolos): "Usá de 3 a 15 letras o números, sin espacios." Mail vacío o con formato incorrecto: "Revisá el mail, por ejemplo vos@mail.com." Aplica en Crear cuenta (apodo y mail) e Iniciar sesión (mail).
16. **Reintento en Código incorrecto**: la referencia no tiene botón "Entrar" y el principal pasa a ser "Pedir un código nuevo". ¿Cómo reenvía el jugador un código corregido (se envía solo al completar los 6 dígitos)? ¿Al editar se quita el rojo y el aviso? ¿Cómo convive "Pedir un código nuevo" con la espera de reenvío?
   - **Resuelta (PO, 26/11/2026, junto con la 17):** al editar cualquier dígito se quitan el rojo y el aviso, y la pantalla vuelve al estado de Código con "Entrar"; al completar los 6 dígitos se envía solo. "Pedir un código nuevo" respeta la espera de 60 s: mientras corre está deshabilitado y bajo el aviso se ve "Podés pedir otro código en m:ss.".
17. **Casillas del código**: ¿avance automático entre casillas, pegar el código o autocompletarlo desde el mail, y envío automático al sexto dígito? ¿"Entrar" está deshabilitado con menos de 6 dígitos?
   - **Resuelta (PO, 26/11/2026):** avance automático al escribir y retroceso al borrar; pegar el código llena las 6 casillas; se admite el autocompletado del teclado. Envío automático al sexto dígito; "Entrar" queda como respaldo y está deshabilitado con menos de 6 dígitos.
18. **Límite de intentos**: el MVP dice "5 por mail" en las reglas y "5 intentos para un código" en el caso D. ¿Cuál es?
   - **Resuelta (PO, 26/11/2026):** 5 intentos por código. Cada código nuevo arranca con 5 (ver la 8).
19. **Formato de A2, B2 y D2**: ¿pantallas aparte, avisos en la misma pantalla u `Overlay`? Al pasar de A2 a Iniciar sesión o de B2 a Crear cuenta, ¿el mail va precargado? ¿B2 ofrece también corregir el mail?
   - **Resuelta (PO, 26/11/2026):** no son pantallas aparte ni `Overlay`, sino un aviso en la misma pantalla (como Código incorrecto), conservando lo escrito.
     - A2 (en Crear cuenta): aviso neutro, sin rojo, "Ya tenés una cuenta con este mail."; el principal pasa a "Iniciar sesión" y lleva a Iniciar sesión con el mail precargado.
     - B2 (en Iniciar sesión): aviso neutro "No encontramos una cuenta con este mail."; el principal pasa a "Crear cuenta" y lleva a Crear cuenta con el mail precargado.
     - En A2 y B2, si el jugador edita el mail, el aviso se va y el principal vuelve a "Enviar código".
     - D2 (en Código): aviso rojo igual al de Código incorrecto, "Hiciste demasiados intentos, pedí un código nuevo para seguir."; casillas bloqueadas; principal "Pedir un código nuevo", que respeta la espera de 60 s.
20. **Código vencido**: ¿el código nuevo se pide solo o el jugador toca un botón? ¿Qué texto lo explica?
   - **Resuelta (PO, 26/11/2026):** no se manda solo (por el límite de mails y porque el jugador puede no estar mirando). Al enviar un código vencido, aviso rojo igual a D2: "Ese código venció. Pedí uno nuevo para seguir."; casillas bloqueadas; principal "Pedir un código nuevo" (la espera de 60 s ya pasó, queda habilitado).
21. **Volver y "Cambiar mail"**: en Código, ¿el botón volver y "Cambiar mail" hacen lo mismo? ¿Los formularios conservan lo escrito?
   - **Resuelta (PO, 26/11/2026):** los dos vuelven al formulario de origen (Crear cuenta o Iniciar sesión), que conserva apodo y mail. "Cambiar mail" además pone el foco en el campo del mail con el teclado abierto; volver solo vuelve. Si el jugador vuelve sin cambiar nada, el código pedido sigue valiendo; si cambia el mail y pide otro, el anterior deja de valer (ver la 8).
22. **Cerrar la app antes de validar el código**: al volver, ¿se retoma en Código o se arranca en Entrada?
   - **Resuelta (PO, 26/11/2026):** se retoma. Si el código pedido todavía vale (menos de 10 minutos), la app abre directo en Código con el mail y los intentos restantes. Si ya venció, arranca en Entrada.
23. **Sesión inválida o sin conexión al abrir**: ¿qué ve el jugador si la sesión deja de valer en medio del uso o si abre la app sin conexión con sesión guardada?
   - **Resuelta (PO, 26/11/2026):** sin conexión y con sesión guardada, la app abre el Inicio sin cerrar la sesión; lo que no carga muestra el error de conexión del DS ("No pudimos conectarnos. Revisá tu conexión y probá de nuevo.") con reintento. Si la sesión deja de valer (vencida o anulada en el servidor), la app lleva a Iniciar sesión con el mail precargado y el aviso neutro "Tu sesión se cerró. Entrá de nuevo con tu mail."; en medio del uso, ocurre en el siguiente pedido de datos.
24. **Límite de mails (30 por hora)**: el MVP marca que puede no alcanzar. ¿Qué ve el jugador si el mail no se puede mandar?
   - **Resuelta (PO, 26/11/2026):** por límite de envío o falla del servicio, el jugador se queda en el formulario (no pasa a Código), con aviso rojo "No pudimos mandarte el código. Probá de nuevo en unos minutos." y "Enviar código" habilitado para reintentar. Configurar un servicio de mails propio sigue pendiente en el MVP.
25. **Volver del sistema en Entrada (Android)**: ¿cierra la app?
   - **Resuelta (PO, 26/11/2026):** sí, en Entrada cierra la app. En el resto de las pantallas del flujo hace lo mismo que el botón volver de la pantalla.

## Sigue abierto

Huecos que dejan las respuestas del 26/11/2026; no bloquean el mapeo, pero el `component-mapper` no debería resolverlos en silencio.

1. **Mail que no se puede mandar al reenviar desde Código**: la respuesta 24 cubre los formularios. Si falla "Pedir otro código" o "Pedir un código nuevo" en Código (límite de envío o falla del servicio), ¿se muestra el mismo aviso rojo "No pudimos mandarte el código. Probá de nuevo en unos minutos."? ¿Dónde, y la espera de 60 s se reinicia o no?
   - **Resuelta (PO, 26/11/2026):** igual que en los formularios: el jugador sigue en Código y ve el aviso rojo "No pudimos mandarte el código. Probá de nuevo en unos minutos.". El código anterior sigue valiendo (el nuevo no salió) y la espera de 60 s no se reinicia, así puede reintentar enseguida.
2. **"Te mandamos otro código." y la cuenta regresiva**: la respuesta 8 dice que la línea muestra la confirmación y que la espera vuelve a empezar. ¿La confirmación se ve un momento y después vuelve "Podés pedir otro código en m:ss.", o queda la confirmación hasta que la espera termina?
   - **Resuelta (PO, 26/11/2026):** "Te mandamos otro código." se ve unos 3 segundos y después vuelve "Podés pedir otro código en m:ss." con la cuenta regresiva.
3. **Abrir sin conexión con un código pendiente**: la respuesta 22 retoma en Código si el código vale, pero eso lo decide el servidor. Sin conexión, ¿se abre Código con los datos guardados (y el error de conexión al enviar) o Entrada?
   - **Resuelta (PO, 26/11/2026):** la app guarda la hora de envío del código y decide sola, sin servidor. Si pasaron menos de 10 minutos, abre Código aunque no haya conexión; al enviar sin conexión se ve el error del DS "No pudimos conectarnos. Revisá tu conexión y probá de nuevo." y no se descuenta ningún intento. Si pasaron 10 minutos o más, abre Entrada.

Las 3 quedaron resueltas el 26/11/2026; no queda nada abierto en esta lista.
