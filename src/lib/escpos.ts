/**
 * Pure TypeScript ESC/POS Binary Command Encoder
 * Optimized for standard 58mm (32 column) and 80mm (48 column) POS Thermal Receipt Printers
 * (Epson, TVS, NGX, Everycom, Retsol, HOIN, Star Micronics, POS-58/80 USB & Bluetooth printers)
 */

export interface EscPosOptions {
  paperWidth: '58mm' | '80mm';
  cutPaper?: boolean;
  openCashDrawer?: boolean;
  storeName: string;
  storeAddress?: string;
  storePhone?: string;
  storeGstin?: string;
  fssaiLicense?: string;
  pesticideLicense?: string;
  receiptHeader?: string;
  receiptFooter?: string;
  upiVpa?: string;
}

export class EscPosEncoder {
  private buffer: number[] = [];
  private cols: number;

  constructor(paperWidth: '58mm' | '80mm' = '80mm') {
    this.cols = paperWidth === '58mm' ? 32 : 48;
  }

  // --- Core Command Primitives ---

  /** Initialize printer to default state */
  init(): this {
    this.buffer.push(0x1b, 0x40); // ESC @
    return this;
  }

  /** Set text alignment */
  align(alignment: 'left' | 'center' | 'right'): this {
    const val = alignment === 'center' ? 1 : alignment === 'right' ? 2 : 0;
    this.buffer.push(0x1b, 0x61, val); // ESC a n
    return this;
  }

  /** Set text boldness */
  bold(enable: boolean = true): this {
    this.buffer.push(0x1b, 0x45, enable ? 1 : 0); // ESC E n
    return this;
  }

  /** Set double height & double width for store title */
  size(mode: 'normal' | 'double_height' | 'double_width' | 'double_both'): this {
    let val = 0;
    if (mode === 'double_height') val = 0x10;
    if (mode === 'double_width') val = 0x20;
    if (mode === 'double_both') val = 0x30;
    this.buffer.push(0x1d, 0x21, val); // GS ! n
    return this;
  }

  /** Invert white-on-black */
  invert(enable: boolean = true): this {
    this.buffer.push(0x1d, 0x42, enable ? 1 : 0); // GS B n
    return this;
  }

  /** Feed lines */
  feed(lines: number = 1): this {
    for (let i = 0; i < lines; i++) {
      this.buffer.push(0x0a); // LF
    }
    return this;
  }

  /** Print plain text encoded as ASCII/UTF-8 */
  text(str: string): this {
    // Replace Rupee symbol with 'Rs.' for raw POS printers lacking Unicode Rupee font table
    const sanitized = str.replace(/₹/g, 'Rs.');
    for (let i = 0; i < sanitized.length; i++) {
      const code = sanitized.charCodeAt(i);
      if (code < 128) {
        this.buffer.push(code);
      } else {
        // Fallback for non-ASCII
        this.buffer.push(0x20); // space
      }
    }
    return this;
  }

  /** Print a line of text followed by LF */
  line(str: string = ''): this {
    this.text(str);
    this.buffer.push(0x0a);
    return this;
  }

  /** Print a solid horizontal separator line */
  rule(char: string = '-'): this {
    const fillChar = char.charAt(0) || '-';
    this.line(fillChar.repeat(this.cols));
    return this;
  }

  /** Print key-value formatted to touch left and right margins */
  leftRight(left: string, right: string, padChar: string = ' '): this {
    const sanitizedLeft = left.replace(/₹/g, 'Rs.');
    const sanitizedRight = right.replace(/₹/g, 'Rs.');
    const availableSpace = this.cols - sanitizedLeft.length - sanitizedRight.length;
    if (availableSpace <= 0) {
      // If it overflows, print on separate lines
      this.line(sanitizedLeft);
      this.align('right').line(sanitizedRight).align('left');
    } else {
      this.line(sanitizedLeft + padChar.repeat(availableSpace) + sanitizedRight);
    }
    return this;
  }

  /**
   * Print a 3 or 4-column row formatted with fixed column widths
   * 58mm: Item (16), Qty (4), Rate (5), Amount (7) = 32
   * 80mm: Item (22), HSN (6), Qty (5), Rate (7), Amount (8) = 48
   */
  tableRow(item: string, qty: string, rate: string, amount: string, hsn: string = ''): this {
    const cleanItem = item.replace(/₹/g, 'Rs.').replace(/\n/g, ' ');
    const cleanQty = qty.replace(/₹/g, 'Rs.');
    const cleanRate = rate.replace(/₹/g, 'Rs.');
    const cleanAmt = amount.replace(/₹/g, 'Rs.');

    if (this.cols === 32) {
      // 58mm format: Item(15) + Qty(4) + Rate(5) + Amt(8) = 32
      const itemCol = cleanItem.slice(0, 15).padEnd(15);
      const qtyCol = cleanQty.slice(0, 4).padStart(4);
      const rateCol = cleanRate.slice(0, 5).padStart(5);
      const amtCol = cleanAmt.slice(0, 8).padStart(8);
      this.line(`${itemCol}${qtyCol}${rateCol}${amtCol}`);
    } else {
      // 80mm format: Item(22) + HSN(6) + Qty(5) + Rate(7) + Amt(8) = 48
      const itemCol = cleanItem.slice(0, 22).padEnd(22);
      const hsnCol = hsn.slice(0, 6).padEnd(6);
      const qtyCol = cleanQty.slice(0, 5).padStart(5);
      const rateCol = cleanRate.slice(0, 7).padStart(7);
      const amtCol = cleanAmt.slice(0, 8).padStart(8);
      this.line(`${itemCol}${hsnCol}${qtyCol}${rateCol}${amtCol}`);
    }
    return this;
  }

  /** Native ESC/POS Hardware QR Code Generation (Model 2) */
  qrCode(content: string): this {
    const dataLen = content.length + 3;
    const pL = dataLen % 256;
    const pH = Math.floor(dataLen / 256);

    // Set QR Model (Model 2)
    this.buffer.push(0x1d, 0x28, 0x6b, 0x04, 0x00, 0x31, 0x41, 0x32, 0x00);
    // Set QR Size (4 dots per module)
    this.buffer.push(0x1d, 0x28, 0x6b, 0x03, 0x00, 0x31, 0x43, 0x04);
    // Set Error Correction Level (Level M: ~15% correction)
    this.buffer.push(0x1d, 0x28, 0x6b, 0x03, 0x00, 0x31, 0x45, 0x31);
    // Store QR data
    this.buffer.push(0x1d, 0x28, 0x6b, pL, pH, 0x31, 0x50, 0x30);
    for (let i = 0; i < content.length; i++) {
      this.buffer.push(content.charCodeAt(i));
    }
    // Print QR code from buffer
    this.buffer.push(0x1d, 0x28, 0x6b, 0x03, 0x00, 0x31, 0x51, 0x30);
    return this;
  }

  /** Trigger cash drawer kick on pin 2 or pin 5 */
  openCashDrawer(): this {
    this.buffer.push(0x1b, 0x70, 0x00, 0x19, 0xfa); // ESC p 0 25 250
    return this;
  }

  /** Partial paper cut with feed */
  cut(partial: boolean = true): this {
    this.feed(3);
    this.buffer.push(0x1d, 0x56, partial ? 0x42 : 0x41, 0x00); // GS V m n
    return this;
  }

  /** Return the final Uint8Array byte sequence */
  encode(): Uint8Array {
    return new Uint8Array(this.buffer);
  }
}

/**
 * Builds a complete ESC/POS receipt byte sequence from a CompletedSale object
 */
export function buildEscPosReceipt(
  sale: any,
  options: EscPosOptions
): Uint8Array {
  const is58 = options.paperWidth === '58mm';
  const encoder = new EscPosEncoder(options.paperWidth);

  encoder.init();

  // Kick cash drawer if configured
  if (options.openCashDrawer) {
    encoder.openCashDrawer();
  }

  // --- Header ---
  encoder.align('center');
  encoder.bold(true).size('double_height').line(options.storeName.toUpperCase()).size('normal').bold(false);

  if (options.storeAddress) {
    encoder.line(options.storeAddress);
  }
  if (options.storePhone) {
    encoder.line(`Tel: ${options.storePhone}`);
  }
  if (options.storeGstin) {
    encoder.bold(true).line(`GSTIN: ${options.storeGstin}`).bold(false);
  }
  if (options.pesticideLicense) {
    encoder.line(`Agri/Drug Lic: ${options.pesticideLicense}`);
  }

  encoder.rule('=');
  encoder.bold(true).line('TAX INVOICE / BILL OF SUPPLY').bold(false);
  encoder.rule('-');

  // --- Meta details ---
  encoder.align('left');
  const invoiceNo = sale.order?.invoice_no || sale.order?.client_order_id?.slice(0, 8) || 'INV-001';
  const dateStr = new Date(sale.order?.created_at || Date.now()).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  encoder.leftRight(`Bill: #${invoiceNo}`, `Date: ${dateStr}`);

  if (sale.customer?.name) {
    encoder.line(`Customer: ${sale.customer.name} ${sale.customer.village ? `(${sale.customer.village})` : ''}`);
    if (sale.customer.phone) {
      encoder.line(`Phone: ${sale.customer.phone}`);
    }
  } else {
    encoder.line('Customer: Counter Cash Sale');
  }

  encoder.rule('-');

  // --- Table Header ---
  encoder.bold(true);
  if (is58) {
    encoder.tableRow('ITEM', 'QTY', 'RATE', 'TOTAL');
  } else {
    encoder.tableRow('ITEM DESCRIPTION', 'HSN', 'QTY', 'RATE', 'TOTAL');
  }
  encoder.bold(false);
  encoder.rule('-');

  // --- Items ---
  const items = sale.items || [];
  for (const it of items) {
    const name = it.product?.name || it.product_name || 'Item';
    const qty = `${it.quantity} ${it.selected_unit || it.product?.unit_measure || ''}`.trim();
    const rate = `Rs.${Math.round(it.unit_price)}`;
    const amt = `Rs.${Math.round(it.total_amount)}`;
    const hsn = it.product?.hsn_code || '3808';

    encoder.tableRow(name, qty, rate, amt, hsn);

    // If item has a batch or expiry, print below item line
    if (it.batch_no || it.product?.expiry_date) {
      const batchInfo = `  [B:${it.batch_no || 'NA'} Exp:${it.product?.expiry_date || 'NA'}]`;
      encoder.line(batchInfo);
    }
  }

  encoder.rule('-');

  // --- Totals ---
  const subtotal = sale.order?.subtotal || items.reduce((s: number, i: any) => s + (i.total_amount || 0), 0);
  const discount = sale.order?.discount_amount || 0;
  const netAmount = sale.order?.net_amount || subtotal - discount;
  const paymentMode = sale.order?.payment_mode || 'CASH';

  encoder.leftRight('Sub Total:', `Rs.${Math.round(subtotal)}`);
  if (discount > 0) {
    encoder.leftRight('Discount Applied:', `-Rs.${Math.round(discount)}`);
  }
  if (sale.order?.round_off_amount) {
    encoder.leftRight('Round Off:', `Rs.${sale.order.round_off_amount > 0 ? '+' : ''}${sale.order.round_off_amount}`);
  }

  encoder.rule('=');
  encoder.bold(true).size('double_height');
  encoder.leftRight('GRAND TOTAL:', `Rs.${Math.round(netAmount)}`);
  encoder.size('normal').bold(false);
  encoder.rule('=');

  // Payment Status
  encoder.bold(true);
  encoder.leftRight(`Payment Mode:`, `${paymentMode.toUpperCase()}`);
  encoder.bold(false);

  // If Khata/Credit sale, print customer's remaining debt balance
  if (paymentMode === 'KHATA') {
    const outstanding = (sale.customer?.current_balance || 0) + netAmount;
    encoder.rule('-');
    encoder.bold(true);
    encoder.leftRight('Total Outstanding Balance:', `Rs.${Math.round(outstanding)}`);
    encoder.bold(false);
  }

  // --- Dynamic UPI QR Code (Native Hardware QR) ---
  if (options.upiVpa && netAmount > 0) {
    encoder.rule('-');
    encoder.align('center');
    encoder.bold(true).line('Scan & Pay via any UPI App').bold(false);
    
    // NPCI compliant UPI string
    const upiPayload = `upi://pay?pa=${options.upiVpa}&pn=${encodeURIComponent(options.storeName)}&am=${netAmount}&cu=INR&tn=Bill-${invoiceNo}`;
    encoder.qrCode(upiPayload);
    encoder.line(`UPI ID: ${options.upiVpa}`);
  }

  // --- Footer Notice ---
  encoder.align('center');
  encoder.feed(1);
  encoder.line(options.receiptFooter || 'Thank you for your business!');
  encoder.line('Goods once sold cannot be returned without bill.');
  encoder.line('*** DukaanHQ Cloud POS ***');

  // Cut Paper
  if (options.cutPaper !== false) {
    encoder.cut(true);
  }

  return encoder.encode();
}
