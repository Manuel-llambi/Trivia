/**
 * "Cambiar mail" (H11): one-shot note from the code screen to the form that asked for the code.
 * Volver and "Cambiar mail" both go back to that form, but only "Cambiar mail" focuses the Mail
 * field with the keyboard open (C8, C16). Código marks it right before going back and the form reads
 * it (and clears it) when it is shown again.
 *
 * A note instead of a route param: going back with params could drop the params the form already
 * had (`reason=session-closed` in Iniciar sesión) and the param would have to be cleared afterwards.
 */

let emailFocusRequested = false;

/** Código, "Cambiar mail": the form shown next focuses its Mail field. */
export function requestEmailFocus(): void {
  emailFocusRequested = true;
}

/** Whether "Cambiar mail" asked for the focus; true only once per request. */
export function consumeEmailFocus(): boolean {
  const requested = emailFocusRequested;
  emailFocusRequested = false;
  return requested;
}
