import { db } from '../lib/db';
import { Product } from '../types/database';

export interface VerifiedOption {
  chemical_name: string;
  formulation: string;
  dosage_per_200l: string;
  matched_sku_hint: string;
  isStocked: boolean;
  matchedProduct?: Product;
}

export interface VerifiedStage {
  stage_id: string;
  stage_name: string;
  target_pests_diseases: string[];
  options: VerifiedOption[];
  coveragePercent: number;
}

export interface VerificationAuditReport {
  title: string;
  season: string;
  totalChemicalsRecommended: number;
  totalChemicalsInStock: number;
  overallCoveragePercent: number;
  stages: VerifiedStage[];
  missingChemicals: string[];
  auditTimestamp: string;
}

// Embedded Dr. YS Parmar UHF Nauni Standard Spray Schedule
const DEFAULT_SCHEDULE = {
  title: 'HP Horticulture & Dr. YS Parmar UHF Nauni Apple Spray Schedule',
  season: '2026',
  stages: [
    {
      stage_id: 'STAGE_1_DORMANCY',
      stage_name: 'Dormant Stage (Dec - Feb)',
      target_pests_diseases: ['San Jose Scale', 'Mites Overwintering Eggs', 'Lichen / Moss'],
      recommended_options: [
        { chemical_name: 'Tree Spray Oil (Horticultural Mineral Oil)', formulation: 'TSO / HMO', dosage_per_200l: '4 to 5 Litres', matched_sku_hint: 'Tree Spray Oil' },
        { chemical_name: 'Copper Oxychloride 50% WP', formulation: 'COC 50% WP', dosage_per_200l: '600 grams', matched_sku_hint: 'Copper' },
      ],
    },
    {
      stage_id: 'STAGE_2_GREEN_TIP',
      stage_name: 'Green Tip Stage (Early to Mid March)',
      target_pests_diseases: ['Primary Apple Scab (Venturia inaequalis)'],
      recommended_options: [
        { chemical_name: 'Dodine 65% WP', formulation: 'WP', dosage_per_200l: '150 grams', matched_sku_hint: 'Dodine' },
        { chemical_name: 'Captan 50% WP', formulation: 'WP', dosage_per_200l: '600 grams', matched_sku_hint: 'Captan' },
        { chemical_name: 'Mancozeb 75% WP', formulation: 'WP', dosage_per_200l: '600 grams', matched_sku_hint: 'Mancozeb' },
      ],
    },
    {
      stage_id: 'STAGE_3_PINK_BUD',
      stage_name: 'Pink Bud Stage (Early April)',
      target_pests_diseases: ['Apple Scab', 'Powdery Mildew', 'Thrips'],
      recommended_options: [
        { chemical_name: 'Difenoconazole 25% EC', formulation: 'Score 25 EC', dosage_per_200l: '30 to 40 ml', matched_sku_hint: 'Score' },
        { chemical_name: 'Hexaconazole 5% EC', formulation: 'Contaf Plus', dosage_per_200l: '100 ml', matched_sku_hint: 'Contaf' },
        { chemical_name: 'Solubor / Boron 20%', formulation: 'Disodium Octaborate', dosage_per_200l: '200 grams', matched_sku_hint: 'Boron' },
      ],
    },
    {
      stage_id: 'STAGE_4_PETAL_FALL',
      stage_name: 'Petal Fall Stage (Late April - Early May)',
      target_pests_diseases: ['Apple Scab', 'Powdery Mildew', 'European Red Mite'],
      recommended_options: [
        { chemical_name: 'Tebuconazole 50% + Trifloxystrobin 25% WG', formulation: 'Nativo 75 WG', dosage_per_200l: '80 grams', matched_sku_hint: 'Nativo' },
        { chemical_name: 'Water Soluble NPK 19:19:19', formulation: 'WSF', dosage_per_200l: '1 kg', matched_sku_hint: '19:19:19' },
      ],
    },
    {
      stage_id: 'STAGE_5_FRUIT_DEVELOPMENT',
      stage_name: 'Fruit Development & Walnut Stage (Late May - June)',
      target_pests_diseases: ['Marssonina Blight', 'Alternaria Leaf Spot'],
      recommended_options: [
        { chemical_name: 'Mancozeb 75% WP', formulation: 'M-45', dosage_per_200l: '600 grams', matched_sku_hint: 'Mancozeb' },
        { chemical_name: 'Water Soluble Calcium Nitrate', formulation: '15.5-0-0 + 18.8% Ca', dosage_per_200l: '1 kg', matched_sku_hint: 'CALCINIT' },
      ],
    },
  ],
};

export const verificationService = {
  async runInventoryAudit(): Promise<VerificationAuditReport> {
    const products = await db.products.toArray();

    let totalRec = 0;
    let totalStocked = 0;
    const missing: string[] = [];

    const verifiedStages: VerifiedStage[] = DEFAULT_SCHEDULE.stages.map((stage) => {
      let stageStocked = 0;

      const verifiedOptions: VerifiedOption[] = stage.recommended_options.map((opt) => {
        totalRec++;

        // Fuzzy find in product catalog
        const match = products.find(
          (p) =>
            p.name.toLowerCase().includes(opt.matched_sku_hint.toLowerCase()) ||
            (p.technical_name && p.technical_name.toLowerCase().includes(opt.matched_sku_hint.toLowerCase())) ||
            p.name.toLowerCase().includes(opt.chemical_name.toLowerCase())
        );

        const isStocked = Boolean(match && (match.current_stock || 0) > 0);
        if (isStocked) {
          totalStocked++;
          stageStocked++;
        } else {
          missing.push(`${stage.stage_name}: ${opt.chemical_name}`);
        }

        return {
          chemical_name: opt.chemical_name,
          formulation: opt.formulation,
          dosage_per_200l: opt.dosage_per_200l,
          matched_sku_hint: opt.matched_sku_hint,
          isStocked,
          matchedProduct: match,
        };
      });

      const coveragePercent =
        verifiedOptions.length > 0 ? Math.round((stageStocked / verifiedOptions.length) * 100) : 0;

      return {
        stage_id: stage.stage_id,
        stage_name: stage.stage_name,
        target_pests_diseases: stage.target_pests_diseases,
        options: verifiedOptions,
        coveragePercent,
      };
    });

    const overallCoveragePercent = totalRec > 0 ? Math.round((totalStocked / totalRec) * 100) : 0;

    return {
      title: DEFAULT_SCHEDULE.title,
      season: DEFAULT_SCHEDULE.season,
      totalChemicalsRecommended: totalRec,
      totalChemicalsInStock: totalStocked,
      overallCoveragePercent,
      stages: verifiedStages,
      missingChemicals: missing,
      auditTimestamp: new Date().toISOString(),
    };
  },
};
