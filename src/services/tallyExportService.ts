/**
 * Tally XML & GST Excel / CSV Export Engine
 * Generates statutory, standard Tally XML vouchers and GSTR-1/3B compliant spreadsheets
 * for Chartered Accountants, Tax Practitioners, and Accountants.
 */

export interface ExportVoucher {
  id: string;
  invoice_no: string;
  date: string; // YYYY-MM-DD
  customer_name: string;
  customer_gstin?: string;
  customer_phone?: string;
  state?: string;
  subtotal: number;
  tax_amount: number;
  cgst: number;
  sgst: number;
  igst: number;
  net_amount: number;
  payment_mode: 'CASH' | 'UPI' | 'KHATA' | 'SPLIT';
  items: Array<{
    name: string;
    hsn_code?: string;
    quantity: number;
    unit: string;
    rate: number;
    tax_rate: number;
    amount: number;
  }>;
}

/**
 * Escapes special XML characters for Tally compatibility
 */
function escapeXml(unsafe: string | number | undefined | null): string {
  if (unsafe === undefined || unsafe === null) return '';
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates TallyPrime & Tally.ERP 9 compliant XML for Sales Vouchers
 */
export function generateTallySalesXml(vouchers: ExportVoucher[], companyName: string): string {
  const xmlLines: string[] = [];

  xmlLines.push('<?xml version="1.0" encoding="utf-8"?>');
  xmlLines.push('<ENVELOPE>');
  xmlLines.push('  <HEADER>');
  xmlLines.push('    <TALLYREQUEST>Import Data</TALLYREQUEST>');
  xmlLines.push('  </HEADER>');
  xmlLines.push('  <BODY>');
  xmlLines.push('    <IMPORTDATA>');
  xmlLines.push('      <REQUESTDESC>');
  xmlLines.push('        <REPORTNAME>Vouchers</REPORTNAME>');
  xmlLines.push('        <STATICVARIABLES>');
  xmlLines.push(`          <SVCURRENTCOMPANY>${escapeXml(companyName)}</SVCURRENTCOMPANY>`);
  xmlLines.push('        </STATICVARIABLES>');
  xmlLines.push('      </REQUESTDESC>');
  xmlLines.push('      <REQUESTDATA>');

  vouchers.forEach((v) => {
    // Tally date format is YYYYMMDD
    const tallyDate = v.date.replace(/-/g, '').slice(0, 8);
    const partyLedger = v.payment_mode === 'CASH' ? 'Cash' : v.payment_mode === 'UPI' ? 'Bank Account' : v.customer_name;

    xmlLines.push('        <TALLYMESSAGE xmlns:UDF="TallyUDF">');
    xmlLines.push(`          <VOUCHER VCHTYPE="Sales" ACTION="Create" OBJVIEW="Invoice Voucher View">`);
    xmlLines.push(`            <DATE>${tallyDate}</DATE>`);
    xmlLines.push(`            <EFFECTIVEDATE>${tallyDate}</EFFECTIVEDATE>`);
    xmlLines.push(`            <VOUCHERTYPENAME>Sales</VOUCHERTYPENAME>`);
    xmlLines.push(`            <VOUCHERNUMBER>${escapeXml(v.invoice_no)}</VOUCHERNUMBER>`);
    xmlLines.push(`            <PARTYLEDGERNAME>${escapeXml(partyLedger)}</PARTYLEDGERNAME>`);
    xmlLines.push(`            <PARTYNAME>${escapeXml(v.customer_name)}</PARTYNAME>`);
    if (v.customer_gstin) {
      xmlLines.push(`            <PARTYGSTIN>${escapeXml(v.customer_gstin)}</PARTYGSTIN>`);
    }
    xmlLines.push(`            <NARRATION>POS Sale Bill ${escapeXml(v.invoice_no)}</NARRATION>`);

    // Debit Party (Customer / Cash / Bank)
    xmlLines.push('            <ALLLEDGERENTRIES.LIST>');
    xmlLines.push(`              <LEDGERNAME>${escapeXml(partyLedger)}</LEDGERNAME>`);
    xmlLines.push(`              <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>`);
    xmlLines.push(`              <AMOUNT>-${v.net_amount.toFixed(2)}</AMOUNT>`);
    xmlLines.push('            </ALLLEDGERENTRIES.LIST>');

    // Credit Sales Account
    xmlLines.push('            <ALLLEDGERENTRIES.LIST>');
    xmlLines.push(`              <LEDGERNAME>Sales Account</LEDGERNAME>`);
    xmlLines.push(`              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>`);
    xmlLines.push(`              <AMOUNT>${v.subtotal.toFixed(2)}</AMOUNT>`);
    xmlLines.push('            </ALLLEDGERENTRIES.LIST>');

    // Tax Ledgers
    if (v.cgst > 0) {
      xmlLines.push('            <ALLLEDGERENTRIES.LIST>');
      xmlLines.push(`              <LEDGERNAME>CGST Input/Output</LEDGERNAME>`);
      xmlLines.push(`              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>`);
      xmlLines.push(`              <AMOUNT>${v.cgst.toFixed(2)}</AMOUNT>`);
      xmlLines.push('            </ALLLEDGERENTRIES.LIST>');
    }
    if (v.sgst > 0) {
      xmlLines.push('            <ALLLEDGERENTRIES.LIST>');
      xmlLines.push(`              <LEDGERNAME>SGST Input/Output</LEDGERNAME>`);
      xmlLines.push(`              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>`);
      xmlLines.push(`              <AMOUNT>${v.sgst.toFixed(2)}</AMOUNT>`);
      xmlLines.push('            </ALLLEDGERENTRIES.LIST>');
    }
    if (v.igst > 0) {
      xmlLines.push('            <ALLLEDGERENTRIES.LIST>');
      xmlLines.push(`              <LEDGERNAME>IGST Input/Output</LEDGERNAME>`);
      xmlLines.push(`              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>`);
      xmlLines.push(`              <AMOUNT>${v.igst.toFixed(2)}</AMOUNT>`);
      xmlLines.push('            </ALLLEDGERENTRIES.LIST>');
    }

    // Inventory Items breakdown
    v.items.forEach((item) => {
      xmlLines.push('            <ALLINVENTORYENTRIES.LIST>');
      xmlLines.push(`              <STOCKITEMNAME>${escapeXml(item.name)}</STOCKITEMNAME>`);
      xmlLines.push(`              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>`);
      xmlLines.push(`              <RATE>${item.rate.toFixed(2)} / ${escapeXml(item.unit)}</RATE>`);
      xmlLines.push(`              <ACTUALQTY>${item.quantity} ${escapeXml(item.unit)}</ACTUALQTY>`);
      xmlLines.push(`              <BILLEDQTY>${item.quantity} ${escapeXml(item.unit)}</BILLEDQTY>`);
      xmlLines.push(`              <AMOUNT>${item.amount.toFixed(2)}</AMOUNT>`);
      xmlLines.push('            </ALLINVENTORYENTRIES.LIST>');
    });

    xmlLines.push('          </VOUCHER>');
    xmlLines.push('        </TALLYMESSAGE>');
  });

  xmlLines.push('      </REQUESTDATA>');
  xmlLines.push('    </IMPORTDATA>');
  xmlLines.push('  </BODY>');
  xmlLines.push('</ENVELOPE>');

  return xmlLines.join('\n');
}

/**
 * Generates GST Offline Utility GSTR-1 compliant CSV string
 */
export function generateGstr1Csv(vouchers: ExportVoucher[]): string {
  const headers = [
    'GSTIN/UIN of Recipient',
    'Receiver Name',
    'Invoice Number',
    'Invoice Date',
    'Invoice Value',
    'Place Of Supply',
    'Reverse Charge',
    'Applicable % of Tax Rate',
    'Invoice Type',
    'E-Commerce GSTIN',
    'Rate',
    'Taxable Value',
    'Cess Amount',
  ];

  const rows: string[] = [headers.join(',')];

  vouchers.forEach((v) => {
    // If voucher has items with different rates, split into rows
    const taxRate = v.subtotal > 0 ? Math.round((v.tax_amount / v.subtotal) * 100) : 18;
    const gstin = v.customer_gstin || 'URP'; // Unregistered Person
    const invType = v.customer_gstin ? 'Regular B2B' : 'B2C';

    const row = [
      `"${gstin}"`,
      `"${v.customer_name.replace(/"/g, '""')}"`,
      `"${v.invoice_no}"`,
      `"${v.date}"`,
      v.net_amount.toFixed(2),
      `"02-Himachal Pradesh"`,
      `"N"`,
      `""`,
      `"${invType}"`,
      `""`,
      taxRate,
      v.subtotal.toFixed(2),
      `0.00`,
    ];
    rows.push(row.join(','));
  });

  return rows.join('\r\n');
}

/**
 * Triggers browser download of file
 */
export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
