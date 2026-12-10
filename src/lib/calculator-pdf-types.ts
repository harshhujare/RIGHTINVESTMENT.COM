import type {
  BreakdownTableProps,
  ChartLegendItem,
} from '@/components/calculators/CalculatorControls';

export interface PdfKeyValue {
  label: string;
  value: string;
}

export interface PdfKpiItem {
  label: string;
  value: string;
  subtext?: string;
  tone?: 'neutral' | 'primary' | 'growth' | 'warning';
}

export interface PdfSubTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface CalculatorPdfMeta {
  slug: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  inputs: PdfKeyValue[];
  heroKpi: PdfKpiItem;
  secondaryKpis: PdfKpiItem[];
  extraSubTable?: PdfSubTable;
}

export interface ChartImageData {
  dataUrl: string;
  width: number;
  height: number;
}

export interface GenerateCalculatorPdfParams {
  clientName: string;
  clientMobile?: string;
  meta: CalculatorPdfMeta;
  chartTitle: string;
  legendItems: ChartLegendItem[];
  chartImage: ChartImageData | null;
  table: BreakdownTableProps;
  disclaimer: string;
}
