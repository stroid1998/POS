import fs from 'fs';

const prods = JSON.parse(fs.readFileSync('products_backup.json', 'utf8'));

let correctedFloors = 0;
let correctedBulk = 0;
let quarantinedPlaceholders = 0;
let quarantinedBanned = 0;

const bannedKeywords = ['paraquat', 'gramoxone', 'tagquit', 'carbosulfan', 'marshal', 'zineb', 'dimethoate', 'rogor'];

const cleaned = prods.map(p => {
  const item = { ...p };
  const text = (item.name + ' ' + (item.technical_name || '')).toLowerCase();

  // Floor correction
  if (Number(item.min_selling_price) > Number(item.retail_price)) {
    item.min_selling_price = item.retail_price;
    correctedFloors++;
  }

  // Bulk correction
  if (item.bulk_price && item.wholesale_cost && Number(item.bulk_price) < Number(item.wholesale_cost)) {
    item.bulk_price = item.wholesale_cost;
    correctedBulk++;
  }

  // Placeholders
  if (Number(item.wholesale_cost) === 80 && Number(item.retail_price) === 100) {
    item.is_active = false;
    quarantinedPlaceholders++;
  }

  // Restricted formulations
  if (bannedKeywords.some(kw => text.includes(kw))) {
    item.is_active = false;
    quarantinedBanned++;
  }

  // Batch
  if (item.batch_no && (item.batch_no.startsWith('KE-2026-') || item.batch_no.startsWith('BATCH-'))) {
    item.batch_no = '';
  }
  if (item.expiry_date === '2027-12-31' || item.expiry_date === '2026-12-31') {
    item.expiry_date = '';
  }

  return item;
});

fs.writeFileSync('products_catalog_sanitized.json', JSON.stringify(cleaned, null, 2));

const headers = [
  'sku', 'barcode', 'name', 'technical_name', 'brand', 'category',
  'unit_measure', 'pack_size', 'retail_price', 'wholesale_cost',
  'gst_rate', 'current_stock', 'min_stock_level', 'batch_no', 'expiry_date'
];

function escapeCsv(val) {
  if (val === null || val === undefined) return '';
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

const rows = cleaned.filter(p => p.is_active !== false).map(p => headers.map(h => escapeCsv(p[h])).join(','));
const csvContent = [headers.join(','), ...rows].join('\n');
fs.writeFileSync('public/templates/products_catalog_sanitized.csv', csvContent);
fs.writeFileSync('products_catalog_sanitized.csv', csvContent);

console.log('Sanitization complete:', {
  total: cleaned.length,
  correctedFloors,
  correctedBulk,
  quarantinedPlaceholders,
  quarantinedBanned,
  activeRemaining: cleaned.filter(p => p.is_active !== false).length
});
