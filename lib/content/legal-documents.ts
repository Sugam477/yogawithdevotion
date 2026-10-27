/*
 * The legal pages. Each is an admin-editable content block; this registry ties
 * its key to its public path and title. Safe to import from client components.
 */

export const LEGAL_DOCUMENTS = {
  privacy: { blockKey: "legal.privacy", path: "/privacy-policy", title: "Privacy policy" },
  terms: { blockKey: "legal.terms", path: "/terms", title: "Terms of use" },
  refunds: { blockKey: "legal.refunds", path: "/refund-policy", title: "Refund & cancellation policy" },
} as const;

export type LegalDocumentName = keyof typeof LEGAL_DOCUMENTS;
export type LegalDocumentBlockKey = (typeof LEGAL_DOCUMENTS)[LegalDocumentName]["blockKey"];

export const LEGAL_DOCUMENT_NAMES = Object.keys(LEGAL_DOCUMENTS) as LegalDocumentName[];
