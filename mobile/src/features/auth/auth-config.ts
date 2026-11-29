/**
 * Configurable values of the sign-up / sign-in flow that the app needs locally.
 *
 * Terms and Privacy policy: each link will open a web page inside the app. The texts do not exist
 * yet (PO, 26/11/2026), so no address is invented: while a value is `null`, tapping the link does
 * nothing (no notice). Both texts are required before publishing to the stores.
 */
export type LegalLinks = {
  terms: string | null;
  privacy: string | null;
};

export const LEGAL_LINKS: LegalLinks = {
  terms: null,
  privacy: null,
};
