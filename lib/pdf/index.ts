export {
  drawFooter,
  drawHeader,
  drawInfoGrid,
  drawParagraph,
  drawSectionHeading,
  drawTitleBlock,
  ensureSpace,
  lastTableY,
  tableStyles,
} from './builder';
export type { PdfIdentity, PdfInfoEntry } from './builder';
export { loadPdfToolkit } from './client';
export type { PdfToolkit } from './client';
export { drawBrandMark, loadPdfLogo } from './branding';
export {
  drawCallout,
  drawCoverPage,
  drawDocumentChrome,
  drawInfoPanel,
  drawKpiRow,
  drawPageFooter,
  drawPageHeader,
  drawPageTitle,
  drawSectionTitle,
  drawSignatureBlock,
  drawStatusBadge,
  toneColors,
} from './components';
export type {
  PdfCoverOptions,
  PdfDocumentChromeOptions,
  PdfFooterOptions,
  PdfHeaderOptions,
  PdfKpi,
  PdfSignatory,
  PdfTone,
} from './components';
export { buildReportPdf, drawHistoriesTable, drawTextSection } from './report-composer';
export type {
  GeneratedPdf,
  PdfReportAgent,
  PdfReportHistory,
  PdfReportMission,
  PdfReportModel,
} from './report-composer';
export { drawHtmlContent } from './rich-text';
export { buildPdfIdentity } from './identity';
export type { PdfIdentityInput } from './identity';
export {
  PDF_COLORS,
  PDF_CONTENT_WIDTH,
  PDF_LAYOUT,
  pdfColor,
} from './theme';
export type { PdfColor } from './theme';
