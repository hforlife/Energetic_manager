import type { PdfIdentity } from './builder';

/**
 * Construit l'identite EDM affichee sur les rapports PDF a partir des
 * parametres publics (`general.app_name`, `organization.*`).
 */
export interface PdfIdentityInput {
  appName?: string | null;
  organizationName?: string | null;
  organizationAddress?: string | null;
  organizationPhone?: string | null;
  organizationEmail?: string | null;
}

export function buildPdfIdentity(
  input: PdfIdentityInput
): PdfIdentity {
  const contact = [
    input.organizationAddress,
    input.organizationPhone,
    input.organizationEmail,
  ]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join('  |  ');

  return {
    appName: input.appName?.trim() || 'PGI-EDM',
    organizationName: input.organizationName?.trim() || 'EDM',
    organizationContact: contact,
  };
}
