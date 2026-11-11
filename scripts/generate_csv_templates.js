import fs from 'fs';

const products = JSON.parse(fs.readFileSync('products_backup.json', 'utf8'));

const headers = [
  'sku',
  'barcode',
  'name',
  'technical_name',
  'brand',
  'category',
  'unit_measure',
  'pack_size',
  'retail_price',
  'wholesale_cost',
  'gst_rate',
  'current_stock',
  'min_stock_level',
  'batch_no',
  'expiry_date'
];

function escapeCsv(val) {
  if (val === null || val === undefined) return '';
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

const rows = products.map(p => headers.map(h => escapeCsv(p[h])).join(','));
const csvContent = [headers.join(','), ...rows].join('\n');
fs.writeFileSync('products_catalog_backup.csv', csvContent);

const templateRows = [
  headers.join(','),
  ['FERT-191919-1L', '890800000001', '19-19-19 NPK 1L', 'NPK 19-19-19 Water Soluble', 'IFFCO', 'Fertilizer', 'LTR', '1', '450.00', '380.00', '5.00', '20', '5', 'B2026-01', '2027-12-31'].join(','),
  ['FUNG-SCORE-250ML', '890123400001', 'Score 25% EC', 'Difenoconazole 25% EC', 'Syngenta', 'Fungicide', 'ML', '250', '1450.00', '1200.00', '18.00', '15', '3', 'SY-882', '2026-10-31'].join(',')
];
fs.writeFileSync('product_import_template.csv', templateRows.join('\n'));

if (!fs.existsSync('public/templates')) fs.mkdirSync('public/templates', { recursive: true });
fs.writeFileSync('public/templates/product_import_template.csv', templateRows.join('\n'));
fs.writeFileSync('public/templates/products_catalog_backup.csv', csvContent);

console.log('Successfully created CSV backup and template files in root and public/templates/');
