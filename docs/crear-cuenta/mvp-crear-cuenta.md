# Umbral: MVP del flujo de crear cuenta

Nov 26, 2026 · @Claude · Umbral

## Resumen

Primer MVP del flujo para crear una cuenta nueva en la app Umbral, una trivia móvil donde los jugadores apuestan según la confianza en su conocimiento.

## Alcance del MVP

Este MVP cubre sólo la creación de cuenta. Las pantallas de onboarding y la dinámica del juego ya están diseñadas pero quedan fuera de este primer alcance.

| Incluido | Fuera de alcance (próximos releases) |
| --- | --- |
| Pantallas de registro, ingreso y validación de código | Onboarding screens |
| Flujo de mail + código de 6 dígitos | Inicio de sesión con proveedores (Google, Apple) |
| Apodo y mail required | Opciones de privacidad del mail |
| Aceptación implícita de términos al enviar el código | Pantalla explícita de aceptación de términos | 
| Sesión persistente | Cierre de sesión |  
| Límite de 5 intentos por código, caducidad (10 min) y reenvío (espera de 60 s) | Configurar caducidad y reenvío desde la app (son valores de configuración del servidor) |
| Manejo de casos: A) Ya tiene cuenta, B) Mail no existe, C) Código incorrecto, D) Demasiados intentos, E) Código vencido | Validación de edad |
| Servicio de mails de Supabase | Servicio de mails dedicado (SMTP propio) |
| Sesión activa en más de un teléfono | Eliminar la cuenta (requisito de Apple) |

## Flujo de la primera vez

[embedded content: 90ed2dbc-7b40 · diagrama del flujo de registro]

(El diagrama no se exportó.)

## Pantallas

[embedded content: 09f14811-2082 · las 10 pantallas diseñadas]

(El contenido embebido no se exportó.) Las referencias son 5 pantallas, en `Referencias-y-definiciones/crear-cuenta-nueva/`: Entrada, Crear cuenta (Registro), Iniciar sesión (Ingreso), Ingresar el código (Codigo) y Código incorrecto (CodigoError). A2, B2, D2 y código vencido no son pantallas aparte: son avisos dentro de Registro, Ingreso y Codigo, que se diseñan en los mapas de componentes (26/11/2026).

## Reglas y validaciones

- **Apodo:** alfanumérico, sin espacios, 3 a 15 caracteres. Único globalmente, sin distinguir mayúsculas (se muestra como lo escribió el jugador). Se controla al tocar "Enviar código"; si está ocupado: "Ese apodo ya está en uso. Probá con otro." (Confirmado el 26/11/2026.)
- **Mail:** requerido, se valida el formato. Nunca es visible para otros jugadores (confirmado el 26/11/2026); la ayuda del campo no lo menciona.
- **Errores de formulario** (al tocar "Enviar código", bajo el campo, definidos el 26/11/2026): apodo inválido → "Usá de 3 a 15 letras o números, sin espacios."; mail inválido → "Revisá el mail, por ejemplo vos@mail.com."
- **Mail:** se normaliza antes de enviarse: sin espacios al inicio ni al final y en minúsculas.
- **Código:** 6 dígitos numéricos, teclado numérico. (Corregido el 26/11/2026: "insensible a mayúsculas" aplicaba al mail.)
- **Intentos de código:** hasta 5 por código, después hay que pedir otro código (corregido el 26/11/2026: decía "por mail").
- **Caducidad del código:** 10 minutos, valor de configuración (confirmado el 26/11/2026).
- **Pulsos iniciales:** se acreditan al crear la cuenta (código de registro validado) como movimiento del libro de Pulsos, resuelto por el servidor; monto configurable (hoy 50). Sin festejo (definido el 26/11/2026).
- **Reenvío del código:** espera de 60 s entre envíos (valor de configuración). Al pedir uno nuevo, el anterior deja de valer y el nuevo arranca con 5 intentos (definido el 26/11/2026).

## Sesión persistente

- El usuario queda con sesión iniciada aunque cierre la app (como Instagram o Tinder).
- Implementación: refresh token persistente con rotación + access token de corta duración.
- La sesión se mantiene activa en paralelo si inicia en otro dispositivo.
- Cierre de sesión explícito: fuera del alcance de este MVP.

## Casos borde y errores

A) **Ya tiene cuenta con ese mail** 
- Al enviar el código en Registro, si el mail ya existe → aviso A2 en la misma pantalla, neutro (sin rojo), conservando lo escrito: "Ya tenés una cuenta con este mail."
- El botón principal pasa a "Iniciar sesión" → a Ingreso con el mail precargado. Si el jugador edita el mail, el aviso se va y el principal vuelve a "Enviar código". (26/11/2026)

B) **Intentó ingresar con un mail que no existe**
- Al enviar el código en Ingreso, si el mail no existe → aviso B2 en la misma pantalla, neutro, conservando lo escrito: "No encontramos una cuenta con este mail."  
- El botón principal pasa a "Crear cuenta" → a Registro con el mail precargado. Si el jugador edita el mail, el aviso se va y el principal vuelve a "Enviar código". (26/11/2026)

C) **El código ingresado es incorrecto**
- En cualquier intento, si el código no coincide → estado CodigoError de la pantalla Codigo (casillas y aviso en rojo).
- Se puede volver a intentar hasta 5 veces.
- Texto: "Revisalo o pedí uno nuevo. Te quedan N intentos." (singular: "Te queda 1 intento."). Definido el 26/11/2026; reemplaza "Podés volver a intentarlo cuantas veces quieras."

D) **Agotó los 5 intentos para un código**
- Al agotar el 5to intento incorrecto → aviso D2 en Codigo, rojo como el de CodigoError: "Hiciste demasiados intentos, pedí un código nuevo para seguir."
- Casillas bloqueadas. Botón "Pedir un código nuevo", que respeta la espera de 60 s; el código nuevo arranca con 5 intentos. (26/11/2026)

E) **El código expiró**
- Definido el 26/11/2026: no se manda un código nuevo solo. Al enviar un código vencido, aviso en Codigo "Ese código venció. Pedí uno nuevo para seguir.", casillas bloqueadas y botón "Pedir un código nuevo" (mismo formato que D2).

## Datos y arquitectura

- **Proveedor de identidad:** Supabase Auth. 
- **Método:** `signInWithOtp` con template `{{ .Token }}` y `data` el apodo (displayName).
- **Metadata:** el apodo queda en `user.user_metadata.name` al crear la cuenta.
- **Tablas:** `auth.users` (incluye metadata), `auth.identities`, `auth.refresh_tokens`.
- **Adaptador:** `@supabase/supabase-js` (cliente de `mobile/src/lib/supabase.ts`), con `autoRefreshToken` activo. La sesión se guarda cifrada: clave en `expo-secure-store` y sesión cifrada en `AsyncStorage` (decidido el 26/11/2026; hoy `mobile/src/lib/supabase.ts` usa `AsyncStorage` sin cifrar y se cambia al conectar Supabase real). En la fase solo frontend la autenticación va detrás de un puerto con datos simulados. (Corregido el 26/11/2026: decía supabase-auth-helpers para Next.js 13.)
- **Mails transaccionales:** servicio de Supabase (30 mails/hora por proyecto; no sé si se pueden volver a mandar).
- **Tokens:** rotate refresh en cada use (RLS requiere acceso al JWT sin `service_role`).
- **Caducidad:** `signInWithOtp` recibe `expires_in`, `verifyOtp` responde `expiresIn`.

## Pruebas y métricas

**Casos de prueba**
- Flujo feliz de registro completo con código correcto a la primera.
- Flujo feliz de ingreso con código correcto.
- Registro con mail repetido (caso A), eligiendo "Iniciar sesión".
- Ingreso con mail inexistente (caso B), eligiendo "Crear cuenta".
- Código incorrecto una vez (caso C) y reintento con el código correcto.
- Agotar los 5 intentos (caso D). 
- Verificar apodo y mail en Supabase y sesión activa en dos dispositivos.
- Probar servicio de mails con cuenta propia (no enviará al usuario).

**Métricas**
- Tasa de error en primer intento de código (C).  
- Cantidad de reintentos hasta ingresar el código correcto.
- Proporción de registros (Arranque → Registro) vs ingresos (Entrada → Ingreso).
- De los que llegan a Registro o Ingreso, % que completan con código (Codigo → #).
- Tiempo entre envío y validación del código.

## Decisiones resueltas y pendientes

Decidido:
- Sólo mail + código, sin acceso con proveedores.
- Aceptación implícita de términos.
- Permitir más de un dispositivo con sesión activa a la vez.
- Apodo: 3 a 15 caracteres alfanuméricos, único globalmente sin distinguir mayúsculas (26/11/2026).
- Mail del usuario nunca visible a otros jugadores (26/11/2026).
- Caducidad del código (10 min) y reenvío (espera de 60 s), como valores de configuración (26/11/2026).
- A2, B2, D2 y código vencido: avisos en la misma pantalla, no pantallas aparte (26/11/2026).
- Si el mail no se puede mandar (límite o falla del servicio): el jugador se queda en el formulario con el aviso "No pudimos mandarte el código. Probá de nuevo en unos minutos." (26/11/2026).

Pendiente de definir o implementar:
- Validación de edad al crear cuenta.
- Configurar servicio de mails propio (30/h puede no alcanzar).
- Cierre de sesión explícito.
- Eliminar la cuenta (requisito de Apple).
- Textos de Términos y Política de privacidad (no existen todavía; los enlaces de Crear cuenta abrirán una página web con dirección en configuración).