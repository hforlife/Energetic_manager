import {
  drawCoverPage,
  drawDocumentChrome,
  drawInfoPanel,
  drawKpiRow,
  drawPageTitle,
  drawParagraph,
  drawSectionTitle,
  loadPdfLogo,
  loadPdfToolkit,
  PDF_LAYOUT,
  type GeneratedPdf,
  type PdfIdentity,
  type PdfInfoEntry,
  type PdfKpi,
  type PdfTone,
} from '@/lib/pdf';
import { formatDate } from '@/lib/utils/format';
import { sanitizeFileName } from '@/lib/utils/file-name';
import type { InstallationWithRelations } from '../types/installation.types';

export interface BuildInstallationPdfInput {
  installation: InstallationWithRelations;
  identity: PdfIdentity;
}

function statusTone(installation: InstallationWithRelations): PdfTone {
  const status = (installation.status ?? '').toUpperCase();
  if (status.includes('INACTIF') || status.includes('DESACT')) {
    return 'neutral';
  }
  return 'primary';
}

function installationMetadata(
  installation: InstallationWithRelations
): PdfInfoEntry[] {
  return [
    { label: 'Reference', value: `Installation ${installation.installation_number}` },
    { label: 'Statut', value: installation.status ?? '—' },
    { label: 'Type', value: installation.installation_type ?? '—' },
    { label: 'Branchement', value: installation.connection_type ?? '—' },
    {
      label: 'Puissance',
      value:
        installation.contracted_power != null
          ? `${installation.contracted_power} kW`
          : '—',
    },
    { label: 'Date de branchement', value: formatDate(installation.connection_date) },
    { label: 'Abonne', value: installation.subscriber_name ?? installation.subscriber_number ?? '—' },
    { label: 'Adresse', value: installation.address_line ?? '—' },
  ];
}

function installationContext(
  installation: InstallationWithRelations
): PdfInfoEntry[] {
  return [
    { label: 'Numero', value: installation.installation_number },
    { label: 'Statut', value: installation.status ?? '—' },
    { label: 'Type', value: installation.installation_type ?? '—' },
    { label: 'Branchement', value: installation.connection_type ?? '—' },
    { label: 'Abonne', value: installation.subscriber_name ?? installation.subscriber_number ?? '—' },
    { label: 'Adresse', value: installation.address_line ?? '—' },
  ];
}

function installationKpis(
  installation: InstallationWithRelations
): PdfKpi[] {
  return [
    {
      label: 'Installation',
      value: installation.installation_number,
      hint: installation.installation_type,
    },
    { label: 'Statut', value: installation.status ?? '—', tone: statusTone(installation) },
    { label: 'Abonne', value: installation.subscriber_name ?? '—' },
    { label: 'Branchement', value: installation.connection_type ?? '—' },
  ];
}

/**
 * Compose le rapport PDF d'une installation : couverture editee EDM, synthese
 * (KPIs, contexte, description), le tout dans le navigateur.
 */
export async function buildInstallationPdf(
  input: BuildInstallationPdfInput
): Promise<GeneratedPdf> {
  const { jsPDF } = await loadPdfToolkit();
  const logo = await loadPdfLogo();
  const doc = new jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait',
  });

  const { installation } = input;
  const generatedAt = new Date();

  drawCoverPage(doc, {
    identity: input.identity,
    logo,
    documentLabel: "Rapport d'installation",
    title: installation.installation_number,
    reference: `Installation ${installation.installation_number}`,
    statusLabel: installation.status ?? '—',
    statusTone: statusTone(installation),
    summary: installation.description?.trim() || 'Installation declaree.',
    metadata: installationMetadata(installation),
    generatedAt,
  });

  doc.addPage();
  let y = drawPageTitle(doc, {
    title: "Synthèse de l'installation",
    subtitle: `Référence ${installation.installation_number}`,
    startY: PDF_LAYOUT.contentTop,
  });

  y = drawKpiRow(doc, installationKpis(installation), y);
  y = drawInfoPanel(doc, "Contexte de l'installation", installationContext(installation), y);

  if (installation.description?.trim()) {
    drawSectionTitle(doc, 'Description', y);
    drawParagraph(doc, installation.description, y);
  }

  drawDocumentChrome(doc, {
    identity: input.identity,
    logo,
    documentLabel: "Rapport d'installation",
    reference: `Installation ${installation.installation_number}`,
    generatedAt,
  });

  const fileName = `RAPPORT-INSTALLATION-${sanitizeFileName(
    installation.installation_number
  )}.pdf`;

  return {
    blob: doc.output('blob'),
    fileName,
  };
}
