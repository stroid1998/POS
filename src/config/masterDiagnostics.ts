import { DiagnosticEntity, DiagnosticProblem, DiagnosticRemedy } from '../types/diagnostic';

export const MASTER_DIAGNOSTIC_ENTITIES: DiagnosticEntity[] = [
  {
    id: 'diag-entity-capsicum-001',
    tenant_id: null, // Global
    sector: 'agri',
    name: 'Capsicum (Shimla Mirch)',
    variety_or_model: 'Syngenta Indra / Seminis Asha / Nunhems Orobelle',
    category: 'Vegetable',
    climatic_profile: {
      elevation_range: '1,000m - 2,200m (Polyhouse & Open Field)',
      optimal_months: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
      soil_ph: '6.0 - 6.8 (Well-drained loam)',
      temperature_range: '18°C - 30°C',
    },
    growth_stages: ['Nursery / Seedling', 'Vegetative Growth', 'Flowering & Fruit Set', 'Picking & Harvest'],
    notes: 'Primary cash crop in mid and high hills of Himachal. Susceptible to sucking pests and damping off in high humidity.',
    is_active: true,
  },
  {
    id: 'diag-entity-apple-002',
    tenant_id: null,
    sector: 'agri',
    name: 'Apple (Malus domestica)',
    variety_or_model: 'Royal Delicious, Red Velox, Gala, Dark Baron Gala, Jeromine',
    category: 'Fruit',
    climatic_profile: {
      elevation_range: '1,800m - 2,800m',
      optimal_months: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
      soil_ph: '5.8 - 6.8',
      temperature_range: '-5°C (Chilling) to 26°C (Summer)',
    },
    growth_stages: [
      'Dormant (Dec-Feb)',
      'Silver Tip (Early Mar)',
      'Green Tip (Late Mar)',
      'Pink Bud (Early Apr)',
      'Petal Fall (May)',
      'Fruit Set & Walnut (Jun)',
      'Color & Maturity (Jul-Aug)',
      'Harvest (Aug-Sep)',
    ],
    notes: 'Anchor crop of Upper Shimla. Requires 800-1200 chilling hours below 7°C.',
    is_active: true,
  },
  {
    id: 'diag-entity-tomato-003',
    tenant_id: null,
    sector: 'agri',
    name: 'Tomato (Solanum lycopersicum)',
    variety_or_model: 'Himsona, US-1080, Abhinav',
    category: 'Vegetable',
    climatic_profile: {
      elevation_range: '800m - 1,800m',
      optimal_months: ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
      soil_ph: '6.2 - 6.8',
      temperature_range: '20°C - 32°C',
    },
    growth_stages: ['Transplanting', 'Vegetative', 'First Bloom', 'Fruit Sizing', 'Harvest'],
    notes: 'Major summer cash vegetable. Extreme threat from Early Blight & Fruit Borer.',
    is_active: true,
  },
];

export const MASTER_DIAGNOSTIC_PROBLEMS: DiagnosticProblem[] = [
  // Capsicum Problems
  {
    id: 'diag-prob-capsicum-thrips',
    entity_id: 'diag-entity-capsicum-001',
    problem_name: 'Thrips & Yellow Mites (Leaf Curl & Flower Drop)',
    vernacular_name: 'Kukda Rog / Churda / Murda Rog',
    severity: 'critical',
    affected_stage: 'Flowering & Fruit Set',
    symptoms: [
      'Leaves curl upward like boat or cup',
      'Flower bud dropping and premature abortion',
      'Brown coppery patches on underside of leaves',
      'Stunted growth of apical shoots',
    ],
  },
  {
    id: 'diag-prob-capsicum-anthracnose',
    entity_id: 'diag-entity-capsicum-001',
    problem_name: 'Anthracnose / Ripe Fruit Rot',
    vernacular_name: 'Chittang / Phal Sadand',
    severity: 'moderate',
    affected_stage: 'Picking & Harvest',
    symptoms: [
      'Circular sunken water-soaked spots on mature fruit',
      'Concentric black rings with pink spore masses',
      'Premature fruit drop and rot during rainy spells',
    ],
  },
  // Apple Problems
  {
    id: 'diag-prob-apple-scab',
    entity_id: 'diag-entity-apple-002',
    problem_name: 'Apple Scab (Venturia inaequalis)',
    vernacular_name: 'Scab Rog / Kaala Daag',
    severity: 'critical',
    affected_stage: 'Pink Bud to Fruit Set',
    symptoms: [
      'Olive-green to velvety brown lesions on leaves',
      'Rough, corky, cracked dark lesions on young fruitlets',
      'Severe defoliation after continuous rains',
    ],
  },
  {
    id: 'diag-prob-apple-marssonina',
    entity_id: 'diag-entity-apple-002',
    problem_name: 'Premature Leaf Fall (Marssonina Coronaria)',
    vernacular_name: 'Patta Jhad Rog / Patjhad',
    severity: 'critical',
    affected_stage: 'Color & Maturity (Monsoon)',
    symptoms: [
      'Dark brown circular patches on upper leaf surface',
      'Leaves turn yellow around spots and drop rapidly in July-August',
      'Trees completely naked before fruit harvest',
    ],
  },
];

export const MASTER_DIAGNOSTIC_REMEDIES: DiagnosticRemedy[] = [
  // Capsicum Thrips Cures
  {
    id: 'diag-rem-capsicum-thrips-std',
    problem_id: 'diag-prob-capsicum-thrips',
    entity_id: 'diag-entity-capsicum-001',
    tenant_id: null,
    remedy_type: 'standard_protocol',
    title: 'Pegasus 50 WP Standard Foliar Wash',
    description: 'Broad spectrum mite and thrips knockdown. Systemic translaminar action.',
    dosage_instructions: '1.25 grams per Liter of water. Ensure thorough underside coverage.',
    recommended_product_ids: ['a0000000-0000-0000-0000-000000000006'], // Omite / Miticide
    recommended_products_payload: [
      { name: 'Pegasus 50 WP (Diafenthiuron)', brand: 'Syngenta', dosage: '250g / 200L Drum', pack_size: '250 GM', estimated_price: 1350 },
      { name: 'Multiplex Boron 20%', brand: 'Multiplex', dosage: '200g / Drum', pack_size: '1 KG', estimated_price: 380 },
    ],
    verified_by_operator: true,
  },
  {
    id: 'diag-rem-capsicum-thrips-hack',
    problem_id: 'diag-prob-capsicum-thrips',
    entity_id: 'diag-entity-capsicum-001',
    tenant_id: '00000000-0000-0000-0000-000000000001', // Kanwar Enterprises proprietary store discovery
    remedy_type: 'field_tested_hack',
    title: 'Evening Dual Cocktail + Silicon Spreader Hack',
    description: 'Discovered in Sandhu-Theog belt. Standard daytime sprays fail because thrips hide under leaves in peak heat. Spraying strictly post-4:30 PM with organosilicon adjuvant achieved 95% kill rate in 48 hours.',
    dosage_instructions: 'Diafenthiuron 50% (1g/L) + Acetamiprid 20% (0.5g/L) + Silicon Spreader (0.3ml/L). Post-4:30 PM only.',
    recommended_product_ids: ['a0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000009'],
    recommended_products_payload: [
      { name: 'Coragen (Chlorantraniliprole 18.5% SC)', brand: 'FMC', dosage: '60ml / Drum', pack_size: '60 ML', estimated_price: 1220 },
      { name: 'Multiplex Boron 20%', brand: 'Multiplex', dosage: '200g / Drum', pack_size: '1 KG', estimated_price: 380 },
    ],
    farmer_attribution: 'Field-tested by Ramesh Verma & Virender Kanwar (Sandhu)',
    efficacy_rating: 5,
    verified_by_operator: true,
  },
  // Apple Scab Cures
  {
    id: 'diag-rem-apple-scab-std',
    problem_id: 'diag-prob-apple-scab',
    entity_id: 'diag-entity-apple-002',
    tenant_id: null,
    remedy_type: 'standard_protocol',
    title: 'Difenoconazole + Mancozeb Post-Rain Protective Shield',
    description: 'Curative and protective dual fungicide spray within 72 hours of rain infection period.',
    dosage_instructions: 'Score 25% EC (30ml) + Indofil M-45 (600g) per 200 Liter water drum.',
    recommended_product_ids: ['a0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003'],
    recommended_products_payload: [
      { name: 'Score 25% EC (Difenoconazole)', brand: 'Syngenta', dosage: '30ml / Drum', pack_size: '250 ML', estimated_price: 1450 },
      { name: 'Indofil M-45 (Mancozeb 75% WP)', brand: 'Indofil', dosage: '600g / Drum', pack_size: '1 KG', estimated_price: 420 },
    ],
    verified_by_operator: true,
  },
];
