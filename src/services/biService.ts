import { BiExecutiveSummary } from '../types/bi';

const SEASON_LABELS: Record<'FULL_2026' | 'PRE_BLOOM' | 'SUMMER_COVER' | 'HARVEST', string> = {
  FULL_2026: 'Apple Season 2026 (Full Year)',
  PRE_BLOOM: 'Pre-Bloom Season (Feb - Apr 2026)',
  SUMMER_COVER: 'Summer Cover Season (May - Jul 2026)',
  HARVEST: 'Harvest Season (Aug - Oct 2026)',
};

export const biService = {
  getExecutiveSummary(seasonFilter: 'FULL_2026' | 'PRE_BLOOM' | 'SUMMER_COVER' | 'HARVEST' = 'FULL_2026'): BiExecutiveSummary {
    return {
      seasonName: SEASON_LABELS[seasonFilter],
      totalTurnover: 0,
      blendedMarginPercent: 0,
      totalOrders: 0,
      activeGrowersCount: 0,
      totalKhataCreditOutstanding: 0,
      cashRealizationPercent: 0,
      stages: [],
      categories: [],
      villages: [],
      topProducts: [],
    };
  },

  exportCsv(summary: BiExecutiveSummary): void {
    const rows = [
      ['Kanwar Enterprises - Business Intelligence & Agronomy Analytics Report'],
      ['Season', summary.seasonName],
      ['Generated On', new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })],
      ['Total Turnover (INR)', summary.totalTurnover.toString()],
      ['Blended Gross Margin (%)', summary.blendedMarginPercent.toString()],
      ['Total Orders', summary.totalOrders.toString()],
      ['Active Apple Growers', summary.activeGrowersCount.toString()],
      ['Khata Credit Outstanding (INR)', summary.totalKhataCreditOutstanding.toString()],
      ['Cash Realization (%)', summary.cashRealizationPercent.toString()],
      [],
      ['Phenological Stage', 'Primary Chemicals', 'Revenue (INR)', 'Margin (%)', 'Orders'],
      ...summary.stages.map((s) => [s.label, `"${s.primaryChemicals}"`, s.revenue.toString(), s.marginPercent.toString(), s.orderCount.toString()]),
      [],
      ['Category Breakdown', 'Revenue (INR)', 'Margin (%)', 'Units Sold', 'Top Brand'],
      ...summary.categories.map((c) => [c.category, c.revenue.toString(), c.grossMarginPercent.toString(), c.unitsSold.toString(), c.topBrand]),
      [],
      ['Village / Region', 'Altitude (m)', 'Revenue (INR)', 'Active Growers', 'Avg Order Value (INR)', 'Revenue %'],
      ...summary.villages.map((v) => [v.village, v.altitudeMeters.toString(), v.revenue.toString(), v.activeGrowers.toString(), v.avgOrderValue.toString(), v.percentageOfTotal.toString()]),
      [],
      ['High Velocity Product', 'Brand', 'Category', 'Units Sold', 'Revenue (INR)', 'Current Stock', 'Days Left', 'Stockout Risk'],
      ...summary.topProducts.map((p) => [p.name, p.brand, p.category, p.unitsSold.toString(), p.revenue.toString(), p.currentStock.toString(), p.daysOfInventoryLeft.toString(), p.runoutRisk]),
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Kanwar_BI_Analytics_${summary.seasonName.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },
};
