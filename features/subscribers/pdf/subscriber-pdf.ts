import type { jsPDF } from 'jspdf';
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
import type { SubscriberWithAddresses } from '../types/subscriber.types';

export interface BuildSubscriberPdfInput {
  subscriber: SubscriberWithAddresses;
  identity: PdfIdentity;
}

function statusTone(subscriber: SubscriberWithAddresses): PdfTone {
  const status = (subscriber.account_status ?? '').toUpperCase();
  if (status === 'INACTIF' || status === 'RESILIE' || status === 'BLOQUE') {
    return 'neutral';
  }
  return 'primary';
}

function subscriberMetadata(subscriber: SubscriberWithAddresses): PdfInfoEntry[] {
  return [
    { label: 'Reference', value: `Abonné ${subscriber.subscriber_number}` },
    { label: 'Type', value: subscriber.customer_type ?? '—' },
    { label: 'Statut', value: subscriber.account_status ?? '—' },
    { label: 'Telephone', value: subscriber.phone ?? '—' },
    { label: 'Email', value: subscriber.email ?? '—' },
    { label: 'Document', value: subscriber.id_document ?? '—' },
  ];
}

function subscriberContext(subscriber: SubscriberWithAddresses): PdfInfoEntry[] {
  const addresses = subscriber.addresses ?? [];

  return [
    { label: 'Numero', value: subscriber.subscriber_number },
    { label: 'Nom', value: `${subscriber.first_name} ${subscriber.last_name}`.trim() },
    { label: 'Type', value: subscriber.customer_type ?? '—' },
    { label: 'Statut', value: subscriber.account_status ?? '—' },
    { label: 'Telephone', value: subscriber.phone ?? '—' },
    { label: 'Email', value: subscriber.email ?? '—' },
    ...(addresses.length > 0
      ? [{ label: 'Adresse(s)', value: addresses.map((address) => address.address_line).join(' | ') }]
      : []),
  ];
}

function subscriberKpis(subscriber: SubscriberWithAddresses): PdfKpi[] {
  const addresses = subscriber.addresses ?? [];

  return [
    {
      label: 'Abonné',
      value: subscriber.subscriber_number,
      hint: `${subscriber.first_name} ${subscriber.last_name}`.trim(),
    },
    { label: 'Type', value: subscriber.customer_type ?? '—', tone: statusTone(subscriber) },
    { label: 'Statut', value: subscriber.account_status ?? '—', tone: statusTone(subscriber) },
    { label: 'Adresse(s)', value: addresses.length > 0 ? String(addresses.length) : '—' },
  ];
}

/**
 * Compose la fiche PDF d'un abonné : couverture editee EDM, synthese
 * (KPIs, contexte, coordonnées), le tout dans le navigateur.
 */
export async function buildSubscriberPdf(
  input: BuildSubscriberPdfInput
): Promise<GeneratedPdf> {
  const { jsPDF } = await loadPdfToolkit();
  const logo = await loadPdfLogo();
  const doc = new jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait',
  });

  const { subscriber } = input;
  const generatedAt = new Date();

  drawCoverPage(doc, {
    identity: input.identity,
    logo,
    documentLabel: "Fiche d'abonné",
    title: subscriber.subscriber_number,
    reference: `Abonné ${subscriber.subscriber_number}`,
    statusLabel: subscriber.account_status ?? '—',
    statusTone: statusTone(subscriber),
    summary: `${subscriber.first_name} ${subscriber.last_name}`.trim(),
    metadata: subscriberMetadata(subscriber),
    generatedAt,
  });

  doc.addPage();
  let y = drawPageTitle(doc, {
    title: "Synthèse de l'abonné",
    subtitle: `Référence ${subscriber.subscriber_number}`,
    startY: PDF_LAYOUT.contentTop,
  });

  y = drawKpiRow(doc, subscriberKpis(subscriber), y);
  y = drawInfoPanel(doc, 'Contexte de l’abonné', subscriberContext(subscriber), y);

  if (subscriber.addresses && subscriber.addresses.length > 0) {
    drawSectionTitle(doc, 'Adresses', y);
    drawParagraph(doc, subscriber.addresses.map((address) => address.address_line).join(' | '), y);
  }

  drawDocumentChrome(doc, {
    identity: input.identity,
    logo,
    documentLabel: "Fiche d'abonné",
    reference: `Abonné ${subscriber.subscriber_number}`,
    generatedAt,
  });

  const fileName = `FICHE-ABONNE-${sanitizeFileName(subscriber.subscriber_number)}.pdf`;

  return {
    blob: doc.output('blob'),
    fileName,
  };
}
