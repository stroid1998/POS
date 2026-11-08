export type InvoiceThemeId = 'classic_gst' | 'modern_emerald' | 'executive_dark' | 'minimal_compact' | 'retail_thermal';

export interface InvoiceTemplateStyle {
  id: InvoiceThemeId;
  name: string;
  description: string;
  badge: string;
  headerBg: string;
  headerText: string;
  accentBorder: string;
  tableHeaderBg: string;
  tableHeaderText: string;
  zebraBg: string;
  totalBoxBg: string;
  totalBoxText: string;
  fontFamily: string;
}

export const INVOICE_THEMES: Record<InvoiceThemeId, InvoiceTemplateStyle> = {
  classic_gst: {
    id: 'classic_gst',
    name: 'Government Statutory GST (Classic)',
    description: 'Statutory two-tone layout optimized for tax audits, CIBRC pesticide licensing, and B2B ITC claims',
    badge: 'Standard',
    headerBg: 'bg-slate-900',
    headerText: 'text-white',
    accentBorder: 'border-slate-300',
    tableHeaderBg: 'bg-slate-100',
    tableHeaderText: 'text-slate-800',
    zebraBg: 'bg-slate-50/50',
    totalBoxBg: 'bg-slate-100',
    totalBoxText: 'text-slate-900',
    fontFamily: 'font-sans',
  },
  modern_emerald: {
    id: 'modern_emerald',
    name: 'Agri & Organic Emerald (Modern)',
    description: 'Vibrant green theme tailored for agricultural inputs, horticulture, nurseries, and organic stores',
    badge: 'Agri Sector',
    headerBg: 'bg-emerald-700',
    headerText: 'text-white',
    accentBorder: 'border-emerald-200',
    tableHeaderBg: 'bg-emerald-50',
    tableHeaderText: 'text-emerald-950',
    zebraBg: 'bg-emerald-50/20',
    totalBoxBg: 'bg-emerald-100/70',
    totalBoxText: 'text-emerald-950',
    fontFamily: 'font-sans',
  },
  executive_dark: {
    id: 'executive_dark',
    name: 'Executive Midnight & Gold (Luxury)',
    description: 'Sleek luxury design for electronics, jewelers, high-end hardware, and corporate suppliers',
    badge: 'Premium',
    headerBg: 'bg-slate-950 border-b-2 border-amber-500',
    headerText: 'text-amber-400',
    accentBorder: 'border-amber-500/30',
    tableHeaderBg: 'bg-slate-900',
    tableHeaderText: 'text-amber-300',
    zebraBg: 'bg-slate-900/10',
    totalBoxBg: 'bg-slate-900 border border-amber-500/40',
    totalBoxText: 'text-amber-300',
    fontFamily: 'font-sans',
  },
  minimal_compact: {
    id: 'minimal_compact',
    name: 'Clean Clinical Cyan (Pharmacy & Clinic)',
    description: 'Crisp medical-grade design for chemists, doctors, pathology labs, and healthcare retail',
    badge: 'Pharmacy',
    headerBg: 'bg-cyan-800',
    headerText: 'text-white',
    accentBorder: 'border-cyan-200',
    tableHeaderBg: 'bg-cyan-50',
    tableHeaderText: 'text-cyan-950',
    zebraBg: 'bg-cyan-50/30',
    totalBoxBg: 'bg-cyan-100/60',
    totalBoxText: 'text-cyan-900',
    fontFamily: 'font-sans',
  },
  retail_thermal: {
    id: 'retail_thermal',
    name: 'Fast POS Thermal Slip (58mm / 80mm)',
    description: 'Ultra high-contrast black & white layout designed for instant roll printing and zero ink waste',
    badge: 'POS Thermal',
    headerBg: 'bg-black',
    headerText: 'text-white',
    accentBorder: 'border-black',
    tableHeaderBg: 'bg-white border-b-2 border-black',
    tableHeaderText: 'text-black font-mono',
    zebraBg: 'bg-white',
    totalBoxBg: 'bg-white border-2 border-black',
    totalBoxText: 'text-black font-mono',
    fontFamily: 'font-mono',
  },
};
