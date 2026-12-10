'use client';

import type { jsPDF as JsPDFType } from 'jspdf';
import { ADVISER_CONFIG } from '@/lib/compliance';
import type {
  GenerateCalculatorPdfParams,
  PdfKpiItem,
} from './calculator-pdf-types';
import {
  hasNonLatinScript,
  loadPublicAssetBase64,
  renderTextBadgeAsPng,
} from './svg-chart-capture';

type RgbTuple = [number, number, number];

const COLORS = {
  primary: [11, 46, 138] as RgbTuple,
  primarySoft: [238, 243, 255] as RgbTuple,
  secondary: [10, 22, 40] as RgbTuple,
  growthText: [37, 111, 28] as RgbTuple,
  growthSoft: [235, 247, 233] as RgbTuple,
  gold: [232, 168, 23] as RgbTuple,
  warning: [185, 28, 28] as RgbTuple,
  warningSoft: [254, 242, 242] as RgbTuple,
  mutedText: [71, 85, 105] as RgbTuple,
  surface: [248, 250, 252] as RgbTuple,
  mutedBg: [241, 245, 249] as RgbTuple,
  border: [226, 232, 240] as RgbTuple,
  white: [255, 255, 255] as RgbTuple,
};

const PAGE_WIDTH = 210;
const MARGIN_X = 14;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;
const BOTTOM_SAFE_Y = 274;

function getToneColors(tone: PdfKpiItem['tone'] = 'neutral'): {
  bg: RgbTuple;
  border: RgbTuple;
  label: RgbTuple;
  value: RgbTuple;
  accent: RgbTuple;
} {
  switch (tone) {
    case 'primary':
      return {
        bg: COLORS.primarySoft,
        border: [191, 209, 247],
        label: COLORS.primary,
        value: COLORS.primary,
        accent: COLORS.primary,
      };
    case 'growth':
      return {
        bg: COLORS.growthSoft,
        border: [187, 229, 181],
        label: COLORS.growthText,
        value: COLORS.growthText,
        accent: COLORS.growthText,
      };
    case 'warning':
      return {
        bg: COLORS.warningSoft,
        border: [245, 198, 198],
        label: COLORS.warning,
        value: COLORS.warning,
        accent: COLORS.warning,
      };
    case 'neutral':
    default:
      return {
        bg: COLORS.surface,
        border: COLORS.border,
        label: COLORS.mutedText,
        value: COLORS.secondary,
        accent: COLORS.mutedText,
      };
  }
}

function hexToRgb(hex: string): RgbTuple {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return COLORS.primary;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return COLORS.primary;
  }
  return [r, g, b];
}

function sanitizeFilenameSegment(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return cleaned || 'Client';
}

function ensureSpace(
  doc: JsPDFType,
  cursorY: number,
  neededMm: number,
  topResetY = 16,
): number {
  if (cursorY + neededMm > BOTTOM_SAFE_Y) {
    doc.addPage();
    return topResetY;
  }
  return cursorY;
}

function getLastAutoTableFinalY(doc: JsPDFType, fallbackY: number): number {
  const withTable = doc as unknown as {
    lastAutoTable?: { finalY?: number };
  };
  return withTable.lastAutoTable?.finalY ?? fallbackY;
}

export async function generateCalculatorPdf(
  params: GenerateCalculatorPdfParams,
): Promise<void> {
  const {
    clientName,
    clientMobile,
    meta,
    chartTitle,
    legendItems,
    chartImage,
    table,
    disclaimer,
  } = params;

  const [{ jsPDF }, { default: autoTable }, regularFontB64, boldFontB64, logoB64] =
    await Promise.all([
      import('jspdf'),
      import('jspdf-autotable'),
      loadPublicAssetBase64('/fonts/IBMPlexSans-Regular.ttf'),
      loadPublicAssetBase64('/fonts/IBMPlexSans-Bold.ttf'),
      loadPublicAssetBase64('/logo.png'),
    ]);

  const logoDataUrl = `data:image/png;base64,${logoB64}`;
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  doc.addFileToVFS('IBMPlexSans-Regular.ttf', regularFontB64);
  doc.addFont('IBMPlexSans-Regular.ttf', 'IBMPlexSans', 'normal');
  doc.addFileToVFS('IBMPlexSans-Bold.ttf', boldFontB64);
  doc.addFont('IBMPlexSans-Bold.ttf', 'IBMPlexSans', 'bold');
  doc.setFont('IBMPlexSans', 'normal');

  // ---------------------------------------------------------------------------
  // 1. Top Accent Strip & Brand Header
  // ---------------------------------------------------------------------------
  doc.setFillColor(...COLORS.primary);
  doc.rect(0, 0, PAGE_WIDTH, 3, 'F');
  doc.setFillColor(...COLORS.gold);
  doc.rect(0, 3, PAGE_WIDTH, 0.8, 'F');

  const headerTopY = 9;
  doc.addImage(logoDataUrl, 'PNG', MARGIN_X, headerTopY, 15, 15);

  doc.setFont('IBMPlexSans', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...COLORS.primary);
  doc.text(ADVISER_CONFIG.brandName, MARGIN_X + 18, headerTopY + 6.5);

  doc.setFont('IBMPlexSans', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.mutedText);
  doc.text(
    'Personal Finance & Wealth Guidance',
    MARGIN_X + 18,
    headerTopY + 11.5,
  );

  // Right side: Prepared For + Optional Mobile + Date
  const rightX = PAGE_WIDTH - MARGIN_X;
  const trimmedName = clientName.trim();
  const trimmedMobile = clientMobile?.trim() ?? '';
  const dateLabel = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  doc.setFont('IBMPlexSans', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(...COLORS.mutedText);
  doc.text('PREPARED FOR', rightX, headerTopY + 3, { align: 'right' });

  let rightBlockY = headerTopY + 8.5;
  if (hasNonLatinScript(trimmedName)) {
    const badge = renderTextBadgeAsPng(trimmedName, {
      fontSizePx: 15,
      fontWeight: '700',
      color: '#0A1628',
      maxWidthPx: 260,
    });
    doc.addImage(
      badge.dataUrl,
      'PNG',
      rightX - badge.widthMm,
      headerTopY + 4,
      badge.widthMm,
      badge.heightMm,
    );
    rightBlockY = headerTopY + 4 + badge.heightMm + 3.2;
  } else {
    doc.setFont('IBMPlexSans', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...COLORS.secondary);
    doc.text(trimmedName, rightX, rightBlockY, { align: 'right', maxWidth: 80 });
    rightBlockY += 4.5;
  }

  if (trimmedMobile) {
    doc.setFont('IBMPlexSans', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.primary);
    doc.text(trimmedMobile, rightX, rightBlockY, { align: 'right' });
    rightBlockY += 4.2;
  }

  doc.setFont('IBMPlexSans', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.mutedText);
  doc.text(`Generated on: ${dateLabel}`, rightX, rightBlockY, {
    align: 'right',
  });

  const dividerY = Math.max(headerTopY + 18, rightBlockY + 3.5);
  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.35);
  doc.line(MARGIN_X, dividerY, PAGE_WIDTH - MARGIN_X, dividerY);

  let cursorY = dividerY + 6.5;

  // ---------------------------------------------------------------------------
  // 2. Calculation Title Block
  // ---------------------------------------------------------------------------
  doc.setFont('IBMPlexSans', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.growthText);
  doc.text(meta.categoryLabel.toUpperCase(), MARGIN_X, cursorY);
  cursorY += 5.5;

  doc.setFont('IBMPlexSans', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(...COLORS.secondary);
  const titleLines = doc.splitTextToSize(meta.title, CONTENT_WIDTH) as string[];
  doc.text(titleLines, MARGIN_X, cursorY);
  cursorY += titleLines.length * 6.5;

  doc.setFont('IBMPlexSans', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.mutedText);
  const subtitleLines = doc.splitTextToSize(
    meta.subtitle,
    CONTENT_WIDTH,
  ) as string[];
  doc.text(subtitleLines, MARGIN_X, cursorY);
  cursorY += subtitleLines.length * 4.2 + 3.5;

  // ---------------------------------------------------------------------------
  // 3. Full Detailed Calculation Results (Hero KPI + Secondary KPIs + SubTable)
  // ---------------------------------------------------------------------------
  const heroColors = getToneColors(meta.heroKpi.tone ?? 'primary');
  const heroLabelLines = doc.splitTextToSize(
    meta.heroKpi.label.toUpperCase(),
    CONTENT_WIDTH - 12,
  ) as string[];
  const heroSubLines = meta.heroKpi.subtext
    ? (doc.splitTextToSize(meta.heroKpi.subtext, CONTENT_WIDTH - 12) as string[])
    : [];
  const heroHeight =
    8 + heroLabelLines.length * 3.5 + 8 + heroSubLines.length * 3.8 + 4;

  cursorY = ensureSpace(doc, cursorY, heroHeight + 4);
  doc.setFillColor(...heroColors.bg);
  doc.setDrawColor(...heroColors.border);
  doc.setLineWidth(0.35);
  doc.roundedRect(MARGIN_X, cursorY, CONTENT_WIDTH, heroHeight, 2.5, 2.5, 'FD');

  doc.setFillColor(...heroColors.accent);
  doc.rect(MARGIN_X, cursorY + 1.5, 1.5, heroHeight - 3, 'F');

  let heroTextY = cursorY + 6;
  doc.setFont('IBMPlexSans', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...heroColors.label);
  doc.text(heroLabelLines, MARGIN_X + 5.5, heroTextY);
  heroTextY += heroLabelLines.length * 3.5 + 4.5;

  doc.setFont('IBMPlexSans', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...heroColors.value);
  doc.text(meta.heroKpi.value, MARGIN_X + 5.5, heroTextY);
  heroTextY += 5.5;

  if (heroSubLines.length > 0) {
    doc.setFont('IBMPlexSans', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.mutedText);
    doc.text(heroSubLines, MARGIN_X + 5.5, heroTextY);
  }

  cursorY += heroHeight + 4;

  // Secondary KPI Cards Grid (2 columns, or 3 when exactly 3 cards)
  if (meta.secondaryKpis.length > 0) {
    const cols = meta.secondaryKpis.length === 3 ? 3 : 2;
    const gap = 3.5;
    const cardWidth = (CONTENT_WIDTH - gap * (cols - 1)) / cols;

    for (let i = 0; i < meta.secondaryKpis.length; i += cols) {
      const rowCards = meta.secondaryKpis.slice(i, i + cols);
      const cardMetrics = rowCards.map((card) => {
        const innerW = cardWidth - 7;
        doc.setFontSize(7.5);
        const lLines = doc.splitTextToSize(card.label, innerW) as string[];
        doc.setFontSize(12);
        const vLines = doc.splitTextToSize(card.value, innerW) as string[];
        doc.setFontSize(7.5);
        const sLines = card.subtext
          ? (doc.splitTextToSize(card.subtext, innerW) as string[])
          : [];
        const h =
          5.5 +
          lLines.length * 3.3 +
          2 +
          vLines.length * 4.8 +
          (sLines.length > 0 ? 1.5 + sLines.length * 3.2 : 0) +
          3.5;
        return { card, lLines, vLines, sLines, h };
      });

      const rowHeight = Math.max(...cardMetrics.map((m) => m.h));
      cursorY = ensureSpace(doc, cursorY, rowHeight + 4);

      cardMetrics.forEach((m, idx) => {
        const x = MARGIN_X + idx * (cardWidth + gap);
        const tone = getToneColors(m.card.tone ?? 'neutral');

        doc.setFillColor(...tone.bg);
        doc.setDrawColor(...tone.border);
        doc.setLineWidth(0.3);
        doc.roundedRect(x, cursorY, cardWidth, rowHeight, 2, 2, 'FD');

        let cy = cursorY + 5;
        doc.setFont('IBMPlexSans', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(...tone.label);
        doc.text(m.lLines, x + 3.5, cy);
        cy += m.lLines.length * 3.3 + 2.5;

        doc.setFont('IBMPlexSans', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(...tone.value);
        doc.text(m.vLines, x + 3.5, cy);
        cy += m.vLines.length * 4.8;

        if (m.sLines.length > 0) {
          cy += 0.5;
          doc.setFont('IBMPlexSans', 'normal');
          doc.setFontSize(7.5);
          doc.setTextColor(...COLORS.mutedText);
          doc.text(m.sLines, x + 3.5, cy);
        }
      });

      cursorY += rowHeight + 4;
    }
  }

  // Optional Extra Breakdown Sub-Table (e.g., 3-Way Goal Options, EMI Mid-Tenure, Asset Weights)
  if (meta.extraSubTable && meta.extraSubTable.rows.length > 0) {
    cursorY = ensureSpace(doc, cursorY, 24);
    doc.setFont('IBMPlexSans', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.primary);
    doc.text(meta.extraSubTable.title.toUpperCase(), MARGIN_X, cursorY);
    cursorY += 2.5;

    autoTable(doc, {
      startY: cursorY,
      margin: { left: MARGIN_X, right: MARGIN_X, top: 16, bottom: 22 },
      head: [meta.extraSubTable.headers],
      body: meta.extraSubTable.rows,
      styles: {
        font: 'IBMPlexSans',
        fontSize: 8.5,
        cellPadding: 2.4,
        textColor: COLORS.secondary,
        lineColor: COLORS.border,
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: COLORS.primarySoft,
        textColor: COLORS.primary,
        fontStyle: 'bold',
        fontSize: 8,
      },
      bodyStyles: {
        fillColor: COLORS.white,
        fontStyle: 'bold',
      },
    });

    cursorY = getLastAutoTableFinalY(doc, cursorY) + 5;
  }

  // Input Parameters & Assumptions (2-Column Key-Value Grid)
  if (meta.inputs.length > 0) {
    cursorY = ensureSpace(doc, cursorY, 24);
    doc.setFont('IBMPlexSans', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.primary);
    doc.text('INPUT PARAMETERS & ASSUMPTIONS', MARGIN_X, cursorY);
    cursorY += 2.5;

    const inputPairs: string[][] = [];
    for (let i = 0; i < meta.inputs.length; i += 2) {
      const left = meta.inputs[i];
      const right = meta.inputs[i + 1];
      inputPairs.push([
        left.label,
        left.value,
        right ? right.label : '',
        right ? right.value : '',
      ]);
    }

    autoTable(doc, {
      startY: cursorY,
      margin: { left: MARGIN_X, right: MARGIN_X, top: 16, bottom: 22 },
      body: inputPairs,
      theme: 'grid',
      styles: {
        font: 'IBMPlexSans',
        fontSize: 8,
        cellPadding: { top: 2, right: 2.5, bottom: 2, left: 2.5 },
        textColor: COLORS.secondary,
        lineColor: COLORS.border,
        lineWidth: 0.2,
      },
      columnStyles: {
        0: { cellWidth: 46, textColor: COLORS.mutedText, fillColor: COLORS.surface },
        1: { cellWidth: 45, fontStyle: 'bold', halign: 'right' },
        2: { cellWidth: 46, textColor: COLORS.mutedText, fillColor: COLORS.surface },
        3: { cellWidth: 45, fontStyle: 'bold', halign: 'right' },
      },
    });

    cursorY = getLastAutoTableFinalY(doc, cursorY) + 6;
  }

  // ---------------------------------------------------------------------------
  // 4. Visual Projection Graph Card
  // ---------------------------------------------------------------------------
  if (chartImage) {
    const innerImgWidth = CONTENT_WIDTH - 8;
    const rawHeight = (innerImgWidth * chartImage.height) / chartImage.width;
    const innerImgHeight = Math.min(76, Math.max(46, rawHeight));
    const legendRowHeight = legendItems.length > 0 ? 7 : 0;
    const cardHeight = 10 + legendRowHeight + innerImgHeight + 4;

    cursorY = ensureSpace(doc, cursorY, cardHeight + 4);

    doc.setFillColor(...COLORS.white);
    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.35);
    doc.roundedRect(MARGIN_X, cursorY, CONTENT_WIDTH, cardHeight, 2.5, 2.5, 'FD');

    doc.setFont('IBMPlexSans', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.secondary);
    doc.text(
      `VISUAL BREAKDOWN — ${chartTitle.toUpperCase()}`,
      MARGIN_X + 4,
      cursorY + 6,
    );

    if (legendItems.length > 0) {
      let lx = MARGIN_X + 4;
      const ly = cursorY + 11.2;
      doc.setFont('IBMPlexSans', 'normal');
      doc.setFontSize(7.5);
      legendItems.forEach((item) => {
        const rgb = hexToRgb(item.color);
        doc.setDrawColor(...rgb);
        doc.setLineWidth(0.7);
        if (item.dashed) {
          doc.line(lx, ly - 1, lx + 2.2, ly - 1);
          doc.line(lx + 3.2, ly - 1, lx + 5.4, ly - 1);
        } else {
          doc.line(lx, ly - 1, lx + 5.5, ly - 1);
        }
        lx += 7;
        doc.setTextColor(...COLORS.mutedText);
        doc.text(item.label, lx, ly);
        lx += doc.getTextWidth(item.label) + 5;
      });
    }

    const imgY = cursorY + 9.5 + legendRowHeight;
    doc.addImage(
      chartImage.dataUrl,
      'PNG',
      MARGIN_X + 4,
      imgY,
      innerImgWidth,
      innerImgHeight,
    );

    cursorY += cardHeight + 7;
  }

  // ---------------------------------------------------------------------------
  // 5. Complete Year-by-Year Growth Table (Full Unclipped Schedule)
  // ---------------------------------------------------------------------------
  cursorY = ensureSpace(doc, cursorY, 26);

  doc.setFont('IBMPlexSans', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.primary);
  const tableHeading = `${(table.title ?? 'Year-by-Year Breakdown').toUpperCase()} (${table.rows.length} ${table.rows.length === 1 ? 'ROW' : 'ROWS'})`;
  doc.text(tableHeading, MARGIN_X, cursorY);
  cursorY += 3;

  autoTable(doc, {
    startY: cursorY,
    margin: { left: MARGIN_X, right: MARGIN_X, top: 16, bottom: 22 },
    showHead: 'everyPage',
    head: [table.headers],
    body: table.rows.map((row) => row.cells.map((cell) => String(cell))),
    styles: {
      font: 'IBMPlexSans',
      fontSize: 8.5,
      cellPadding: 2.3,
      textColor: COLORS.secondary,
      lineColor: COLORS.border,
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: COLORS.primary,
      textColor: COLORS.white,
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    alternateRowStyles: {
      fillColor: COLORS.surface,
    },
    didParseCell: (data) => {
      if (data.column.index > 0) {
        data.cell.styles.halign = 'right';
      }
      if (data.section === 'body') {
        if (data.column.index === 0) {
          data.cell.styles.fontStyle = 'bold';
        }
        const rowSpec = table.rows[data.row.index];
        if (rowSpec && rowSpec.highlightCol === data.column.index) {
          data.cell.styles.fontStyle = 'bold';
          data.cell.styles.textColor = COLORS.growthText;
        }
      }
    },
  });

  cursorY = getLastAutoTableFinalY(doc, cursorY) + 7;

  // ---------------------------------------------------------------------------
  // 6. Bottom Sachin Sir Contact Card & Regulatory Disclaimer
  //    (Excludes Role, AMFI ARN-142067, and Office Hours per user request)
  // ---------------------------------------------------------------------------
  doc.setFont('IBMPlexSans', 'normal');
  doc.setFontSize(7.5);
  const disclaimerLines = doc.splitTextToSize(
    disclaimer,
    CONTENT_WIDTH - 8,
  ) as string[];
  const disclaimerHeight = disclaimerLines.length * 3.4 + 6;
  const adviserCardHeight = 26;
  const totalFooterBlockHeight = adviserCardHeight + 4 + disclaimerHeight;

  cursorY = ensureSpace(doc, cursorY, totalFooterBlockHeight);

  // Adviser Contact Card
  doc.setFillColor(...COLORS.primarySoft);
  doc.setDrawColor(...COLORS.primary);
  doc.setLineWidth(0.35);
  doc.roundedRect(
    MARGIN_X,
    cursorY,
    CONTENT_WIDTH,
    adviserCardHeight,
    2.5,
    2.5,
    'FD',
  );

  // Top gold highlight bar inside card
  doc.setFillColor(...COLORS.gold);
  doc.rect(MARGIN_X + 0.5, cursorY, CONTENT_WIDTH - 1, 1.1, 'F');

  doc.addImage(logoDataUrl, 'PNG', MARGIN_X + 4.5, cursorY + 6.5, 13, 13);

  const leftInfoX = MARGIN_X + 21;
  doc.setFont('IBMPlexSans', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.primary);
  doc.text(ADVISER_CONFIG.brandName, leftInfoX, cursorY + 9);

  doc.setFont('IBMPlexSans', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...COLORS.secondary);
  doc.text(ADVISER_CONFIG.adviserName, leftInfoX, cursorY + 14.5);

  doc.setFont('IBMPlexSans', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.mutedText);
  doc.text(ADVISER_CONFIG.officeCityEn, leftInfoX, cursorY + 20);

  const rightInfoX = PAGE_WIDTH - MARGIN_X - 4.5;
  doc.setFont('IBMPlexSans', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.mutedText);
  doc.text('CONNECT FOR PERSONALIZED GUIDANCE', rightInfoX, cursorY + 8, {
    align: 'right',
  });

  doc.setFont('IBMPlexSans', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...COLORS.primary);
  doc.text(
    `Call / WhatsApp: ${ADVISER_CONFIG.phoneDisplay}`,
    rightInfoX,
    cursorY + 14,
    { align: 'right' },
  );

  doc.setFont('IBMPlexSans', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.secondary);
  doc.text(
    `Email: ${ADVISER_CONFIG.emailPlaceholder}`,
    rightInfoX,
    cursorY + 19.5,
    { align: 'right' },
  );

  cursorY += adviserCardHeight + 4;

  // Disclaimer Box
  doc.setFillColor(...COLORS.mutedBg);
  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.25);
  doc.roundedRect(
    MARGIN_X,
    cursorY,
    CONTENT_WIDTH,
    disclaimerHeight,
    2,
    2,
    'FD',
  );
  doc.setFont('IBMPlexSans', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.mutedText);
  doc.text(disclaimerLines, MARGIN_X + 4, cursorY + 4.8);

  // ---------------------------------------------------------------------------
  // 7. Running Footer on All Pages
  // ---------------------------------------------------------------------------
  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.25);
    doc.line(MARGIN_X, 284, PAGE_WIDTH - MARGIN_X, 284);

    doc.setFont('IBMPlexSans', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.mutedText);
    doc.text(
      `${ADVISER_CONFIG.brandName} · ${ADVISER_CONFIG.adviserName} (${ADVISER_CONFIG.phoneDisplay})`,
      MARGIN_X,
      289,
    );

    doc.setFont('IBMPlexSans', 'bold');
    doc.text(`Page ${page} of ${totalPages}`, PAGE_WIDTH - MARGIN_X, 289, {
      align: 'right',
    });
  }

  const safeSlug = sanitizeFilenameSegment(meta.slug);
  const safeClient = sanitizeFilenameSegment(trimmedName);
  doc.save(`Right-Investment-${safeSlug}-${safeClient}.pdf`);
}
