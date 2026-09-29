import { BiExecutiveSummary } from '../types/bi';

export const biService = {
  getExecutiveSummary(seasonFilter: 'FULL_2026' | 'PRE_BLOOM' | 'SUMMER_COVER' | 'HARVEST' = 'FULL_2026'): BiExecutiveSummary {
    if (seasonFilter === 'PRE_BLOOM') {
      return {
        seasonName: 'Pre-Bloom Season (Feb - Apr 2026)',
        totalTurnover: 3420000,
        blendedMarginPercent: 17.8,
        totalOrders: 642,
        activeGrowersCount: 380,
        totalKhataCreditOutstanding: 1450000,
        cashRealizationPercent: 57.6,
        stages: [
          {
            stage: 'DORMANCY',
            label: 'Dormancy (Dec - Feb)',
            months: 'Dec - Feb',
            primaryChemicals: 'TSO (Tree Spray Oil), Copper Oxychloride',
            revenue: 1280000,
            marginPercent: 19.5,
            orderCount: 240,
          },
          {
            stage: 'GREEN_TIP',
            label: 'Green Tip (Mar)',
            months: 'March',
            primaryChemicals: 'Dodine 65% WP, Captan 50% WP',
            revenue: 1120000,
            marginPercent: 17.2,
            orderCount: 215,
          },
          {
            stage: 'PINK_BUD',
            label: 'Pink Bud (Early Apr)',
            months: 'Early April',
            primaryChemicals: 'Difenoconazole (Score), Boron 20%',
            revenue: 1020000,
            marginPercent: 16.8,
            orderCount: 187,
          },
        ],
        categories: [
          { category: 'Fungicides & Scab Control', revenue: 1450000, grossMarginPercent: 18.2, unitsSold: 980, topBrand: 'Bayer / Syngenta' },
          { category: 'Horticultural Spray Oils', revenue: 980000, grossMarginPercent: 19.5, unitsSold: 420, topBrand: 'HPCL / IndianOil' },
          { category: 'Micronutrients & Boron', revenue: 540000, grossMarginPercent: 21.0, unitsSold: 310, topBrand: 'Aries Agro' },
          { category: 'Pruning & Spray Equipment', revenue: 450000, grossMarginPercent: 14.5, unitsSold: 125, topBrand: 'ARS Japan / Aspee' },
        ],
        villages: [
          { village: 'Theog (Shali Bazar & Basin)', altitudeMeters: 2200, revenue: 1100000, activeGrowers: 120, avgOrderValue: 9166, percentageOfTotal: 32.2 },
          { village: 'Sandhu Valley', altitudeMeters: 2050, revenue: 850000, activeGrowers: 95, avgOrderValue: 8947, percentageOfTotal: 24.8 },
          { village: 'Matiana Ridge', altitudeMeters: 2450, revenue: 620000, activeGrowers: 72, avgOrderValue: 8611, percentageOfTotal: 18.1 },
          { village: 'Narkanda & Thanedhar', altitudeMeters: 2708, revenue: 510000, activeGrowers: 58, avgOrderValue: 8793, percentageOfTotal: 14.9 },
          { village: 'Kotkhai Belt', altitudeMeters: 1880, revenue: 340000, activeGrowers: 35, avgOrderValue: 9714, percentageOfTotal: 10.0 },
        ],
        topProducts: [
          { id: 'p-1', name: 'Bayer Nativo 75 WG (500g)', brand: 'Bayer CropScience', category: 'Fungicide', unitsSold: 340, revenue: 646000, currentStock: 25, daysOfInventoryLeft: 5, runoutRisk: 'CRITICAL' },
          { id: 'p-2', name: 'HPCL Tree Spray Oil (200L Drum)', brand: 'HPCL', category: 'Spray Oil', unitsSold: 65, revenue: 845000, currentStock: 12, daysOfInventoryLeft: 8, runoutRisk: 'WARNING' },
          { id: 'p-3', name: 'Dodine 65% WP (Syllit 500g)', brand: 'UPL Limited', category: 'Fungicide', unitsSold: 280, revenue: 392000, currentStock: 90, daysOfInventoryLeft: 22, runoutRisk: 'HEALTHY' },
          { id: 'p-4', name: 'Boron 20% Disodium Octaborate (1kg)', brand: 'Aries Agro', category: 'Micronutrient', unitsSold: 220, revenue: 110000, currentStock: 45, daysOfInventoryLeft: 14, runoutRisk: 'HEALTHY' },
          { id: 'p-5', name: 'Captan 50% WP (1kg)', brand: 'Rallis India', category: 'Fungicide', unitsSold: 190, revenue: 133000, currentStock: 18, daysOfInventoryLeft: 6, runoutRisk: 'CRITICAL' },
        ],
      };
    }

    // Default: FULL 2026 SEASON
    return {
      seasonName: 'Apple Season 2026 (Full Year Projected)',
      totalTurnover: 8650000,
      blendedMarginPercent: 16.4,
      totalOrders: 1845,
      activeGrowersCount: 720,
      totalKhataCreditOutstanding: 3250000,
      cashRealizationPercent: 62.4,
      stages: [
        {
          stage: 'DORMANCY',
          label: 'Dormancy (Dec - Feb)',
          months: 'Dec - Feb',
          primaryChemicals: 'TSO (Tree Spray Oil), Copper Oxychloride',
          revenue: 1280000,
          marginPercent: 19.5,
          orderCount: 240,
        },
        {
          stage: 'GREEN_TIP',
          label: 'Green Tip (Mar)',
          months: 'March',
          primaryChemicals: 'Dodine 65% WP, Captan 50% WP',
          revenue: 1120000,
          marginPercent: 17.2,
          orderCount: 215,
        },
        {
          stage: 'PINK_BUD',
          label: 'Pink Bud (Early Apr)',
          months: 'Early April',
          primaryChemicals: 'Difenoconazole (Score), Boron 20%',
          revenue: 1020000,
          marginPercent: 16.8,
          orderCount: 187,
        },
        {
          stage: 'PETAL_FALL',
          label: 'Petal Fall (May)',
          months: 'May',
          primaryChemicals: 'Hexaconazole, Water Soluble 19:19:19',
          revenue: 1480000,
          marginPercent: 15.6,
          orderCount: 310,
        },
        {
          stage: 'FRUIT_GROWTH',
          label: 'Fruit Growth & Cover Sprays (Jun - Jul)',
          months: 'June - July',
          primaryChemicals: 'Bayer Nativo, Calcium Nitrate, SOP 0:0:50',
          revenue: 2350000,
          marginPercent: 15.1,
          orderCount: 540,
        },
        {
          stage: 'HARVEST',
          label: 'Coloring & Harvest (Aug - Sep)',
          months: 'August - September',
          primaryChemicals: 'Potassium Schoenites, Fruit Trays & Anti-Hail Repair',
          revenue: 1400000,
          marginPercent: 18.0,
          orderCount: 353,
        },
      ],
      categories: [
        { category: 'Fungicides (Scab, Marssonina, Premature Defoliation)', revenue: 3650000, grossMarginPercent: 17.4, unitsSold: 2840, topBrand: 'Bayer CropScience' },
        { category: 'Water Soluble Fertilizers (19:19:19, 0:52:34, 0:0:50)', revenue: 2150000, grossMarginPercent: 13.8, unitsSold: 1920, topBrand: 'Yara / Mahadhan' },
        { category: 'Horticultural Spray Oils (TSO)', revenue: 1100000, grossMarginPercent: 19.5, unitsSold: 490, topBrand: 'HPCL / IndianOil' },
        { category: 'Insecticides & Mite Controllers (Chlorpyrifos, Propargite)', revenue: 950000, grossMarginPercent: 16.2, unitsSold: 810, topBrand: 'Syngenta' },
        { category: 'Micronutrients & Biostimulants (Chelated Zinc, Boron, Calcium)', revenue: 800000, grossMarginPercent: 22.0, unitsSold: 640, topBrand: 'Aries Agro' },
      ],
      villages: [
        { village: 'Theog (Shali Bazar & Basin)', altitudeMeters: 2200, revenue: 2650000, activeGrowers: 220, avgOrderValue: 12045, percentageOfTotal: 30.6 },
        { village: 'Sandhu & Giri Ganga', altitudeMeters: 2050, revenue: 1850000, activeGrowers: 165, avgOrderValue: 11212, percentageOfTotal: 21.4 },
        { village: 'Narkanda & Thanedhar Ridge', altitudeMeters: 2708, revenue: 1450000, activeGrowers: 135, avgOrderValue: 10740, percentageOfTotal: 16.8 },
        { village: 'Kotkhai & Guma Apple Valley', altitudeMeters: 1880, revenue: 1250000, activeGrowers: 98, avgOrderValue: 12755, percentageOfTotal: 14.5 },
        { village: 'Matiana & Shilaroo', altitudeMeters: 2450, revenue: 950000, activeGrowers: 85, avgOrderValue: 11176, percentageOfTotal: 11.0 },
        { village: 'Rohru & Jubbal Belt', altitudeMeters: 1525, revenue: 500000, activeGrowers: 42, avgOrderValue: 11904, percentageOfTotal: 5.7 },
      ],
      topProducts: [
        { id: 'p-1', name: 'Bayer Nativo 75 WG (500g)', brand: 'Bayer CropScience', category: 'Fungicide', unitsSold: 780, revenue: 1482000, currentStock: 25, daysOfInventoryLeft: 4, runoutRisk: 'CRITICAL' },
        { id: 'p-6', name: 'YaraLiva CALCINIT 25kg Bag', brand: 'Yara Fertilisers', category: 'Water Soluble', unitsSold: 620, revenue: 992000, currentStock: 48, daysOfInventoryLeft: 7, runoutRisk: 'WARNING' },
        { id: 'p-2', name: 'HPCL Tree Spray Oil (200L Drum)', brand: 'HPCL', category: 'Spray Oil', unitsSold: 72, revenue: 936000, currentStock: 12, daysOfInventoryLeft: 8, runoutRisk: 'WARNING' },
        { id: 'p-7', name: 'Mahadhan 00:00:50 SOP 25kg', brand: 'Mahadhan', category: 'Water Soluble', unitsSold: 410, revenue: 779000, currentStock: 80, daysOfInventoryLeft: 18, runoutRisk: 'HEALTHY' },
        { id: 'p-8', name: 'Syngenta Score 250 EC (500ml)', brand: 'Syngenta', category: 'Fungicide', unitsSold: 360, revenue: 612000, currentStock: 14, daysOfInventoryLeft: 5, runoutRisk: 'CRITICAL' },
        { id: 'p-3', name: 'Dodine 65% WP (Syllit 500g)', brand: 'UPL Limited', category: 'Fungicide', unitsSold: 310, revenue: 434000, currentStock: 90, daysOfInventoryLeft: 25, runoutRisk: 'HEALTHY' },
      ],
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
