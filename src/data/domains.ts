export type DomainKey = 'agriculture' | 'medicine' | 'transport' | 'finance';

export interface IndicatorDefinition {
  id: string;
  label: string;
  description: string;
  unit: string;
  value: number;
  change: number;
  source: 'World Bank' | 'World Bank proxy' | 'Modeled baseline';
  decimals: number;
  lowerIsBetter?: boolean;
  wbIndicator?: string;
  display?: 'currency' | 'percent' | 'integer' | 'decimal';
}

export interface FailureScenario {
  id: string;
  title: string;
  category: string;
  description: string;
  severity: number;
  duration: number;
  affected: string[];
  impacts: Partial<Record<string, number>>;
}

export interface DomainDefinition {
  key: DomainKey;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  accent: string;
  icon: string;
  indicators: IndicatorDefinition[];
  failures: FailureScenario[];
}

export const domains: DomainDefinition[] = [
  {
    key: 'agriculture',
    label: 'Agriculture',
    eyebrow: 'FOOD SYSTEMS',
    title: 'Agriculture & food',
    description: 'Track the signals shaping crop production, food access, and the resilience of supply.',
    accent: '#6e8d5d',
    icon: 'Wheat',
    indicators: [
      { id: 'yield', label: 'Cereal yield', description: 'Harvest output per hectare', unit: 'kg / ha', value: 3_980, change: 1.8, source: 'World Bank', decimals: 0, wbIndicator: 'AG.YLD.CREL.KG', display: 'integer' },
      { id: 'foodInflation', label: 'Food price pressure', description: 'Consumer price inflation, annual', unit: '%', value: 6.4, change: 0.7, source: 'World Bank', decimals: 1, wbIndicator: 'FP.CPI.TOTL.ZG', display: 'percent' },
      { id: 'agriShare', label: 'Agriculture share', description: 'Value added as share of GDP', unit: '% GDP', value: 4.1, change: -0.2, source: 'World Bank', decimals: 1, wbIndicator: 'NV.AGR.TOTL.ZS', display: 'percent' },
      { id: 'water', label: 'Water stress', description: 'Modeled exposure of irrigated production', unit: '/ 100', value: 36, change: 2.1, source: 'Modeled baseline', decimals: 0, lowerIsBetter: true, display: 'integer' },
    ],
    failures: [
      { id: 'drought', title: 'Prolonged drought', category: 'Climate', description: 'Rainfall deficits reduce yields and strain irrigation reserves.', severity: 76, duration: 8, affected: ['agriculture', 'finance'], impacts: { yield: -34, foodInflation: 28, agriShare: -8, water: 48 } },
      { id: 'flood', title: 'Major river flooding', category: 'Natural hazard', description: 'Floodwater damages fields, storage facilities, and rural roads.', severity: 68, duration: 3, affected: ['agriculture', 'transport'], impacts: { yield: -22, foodInflation: 17, agriShare: -5, water: 29 } },
      { id: 'cropDisease', title: 'Crop disease outbreak', category: 'Biosecurity', description: 'A fast-spreading pest or pathogen affects staple crop regions.', severity: 62, duration: 6, affected: ['agriculture', 'medicine'], impacts: { yield: -26, foodInflation: 19, agriShare: -6, water: 8 } },
      { id: 'fertilizer', title: 'Fertilizer supply shock', category: 'Supply chain', description: 'Input shortages and price spikes disrupt planting and crop nutrition.', severity: 58, duration: 5, affected: ['agriculture', 'finance', 'transport'], impacts: { yield: -18, foodInflation: 24, agriShare: -4, water: 4 } },
      { id: 'heatwave', title: 'Extreme heatwave', category: 'Climate', description: 'Heat stress cuts crop productivity while increasing water demand.', severity: 72, duration: 4, affected: ['agriculture', 'medicine', 'transport'], impacts: { yield: -25, foodInflation: 16, agriShare: -5, water: 33 } },
      { id: 'seedDelay', title: 'A few days of seed-delivery delay', category: 'Butterfly effect', description: 'A small planting delay tightens harvest timing, freight schedules, food prices, and financial confidence.', severity: 20, duration: 3, affected: ['agriculture', 'medicine', 'transport', 'finance'], impacts: { yield: -12, foodInflation: 9, agriShare: -3, water: 5, healthSpend: 3, beds: -2, outOfPocket: 4, access: -5, airTravel: -4, fuel: 3, urban: 0, connectivity: -6, inflation: 4, gdp: -2, unemployment: 3, stability: -8, stockMarketCap: -5, stockTraded: 9 } },
    ],
  },
  {
    key: 'medicine',
    label: 'Medicine',
    eyebrow: 'HEALTH SYSTEMS',
    title: 'Medicine & health',
    description: 'Understand capacity, access, and the pressures that can overwhelm essential care.',
    accent: '#4f8f91',
    icon: 'HeartPulse',
    indicators: [
      { id: 'healthSpend', label: 'Health expenditure', description: 'Current health spending per person', unit: 'US$ / person', value: 1_460, change: 4.2, source: 'World Bank', decimals: 0, wbIndicator: 'SH.XPD.CHEX.PC.CD', display: 'currency' },
      { id: 'beds', label: 'Hospital capacity', description: 'Hospital beds per 1,000 people', unit: '/ 1,000 people', value: 2.8, change: 0.1, source: 'World Bank', decimals: 1, wbIndicator: 'SH.MED.BEDS.ZS', display: 'decimal' },
      { id: 'outOfPocket', label: 'Out-of-pocket burden', description: 'Household share of health spending', unit: '%', value: 31, change: 1.3, source: 'World Bank', decimals: 1, lowerIsBetter: true, wbIndicator: 'SH.XPD.OOPC.CH.ZS', display: 'percent' },
      { id: 'access', label: 'Essential care access', description: 'Modeled continuity of essential care', unit: '/ 100', value: 78, change: 0.6, source: 'Modeled baseline', decimals: 0, display: 'integer' },
    ],
    failures: [
      { id: 'pandemic', title: 'Pandemic surge', category: 'Public health', description: 'A rapid rise in cases overwhelms beds, staff, and medicine supply.', severity: 82, duration: 7, affected: ['medicine', 'transport', 'finance'], impacts: { healthSpend: 24, beds: -31, outOfPocket: 22, access: -39 } },
      { id: 'drugShortage', title: 'Essential drug shortage', category: 'Supply chain', description: 'Critical medicines become unavailable across multiple care networks.', severity: 66, duration: 5, affected: ['medicine', 'transport', 'finance'], impacts: { healthSpend: 18, beds: -9, outOfPocket: 27, access: -32 } },
      { id: 'hospitalOutage', title: 'Hospital power outage', category: 'Infrastructure', description: 'An extended grid disruption compromises clinical operations and cold chains.', severity: 71, duration: 2, affected: ['medicine', 'finance'], impacts: { healthSpend: 12, beds: -37, outOfPocket: 9, access: -43 } },
      { id: 'staffStrike', title: 'Healthcare workforce strike', category: 'Workforce', description: 'Staff shortages reduce appointment availability and emergency throughput.', severity: 57, duration: 3, affected: ['medicine', 'transport'], impacts: { healthSpend: 8, beds: -24, outOfPocket: 14, access: -29 } },
      { id: 'coldChain', title: 'Cold-chain failure', category: 'Logistics', description: 'Temperature-controlled storage failure spoils vaccines and biologics.', severity: 63, duration: 2, affected: ['medicine', 'transport'], impacts: { healthSpend: 15, beds: -8, outOfPocket: 18, access: -25 } },
      { id: 'smallColdChainDelay', title: 'Brief cold-chain interruption', category: 'Butterfly effect', description: 'A short refrigeration interruption triggers medicine replacement, delivery changes, and knock-on market pressure.', severity: 18, duration: 2, affected: ['medicine', 'agriculture', 'transport', 'finance'], impacts: { healthSpend: 7, beds: -9, outOfPocket: 8, access: -12, yield: -3, foodInflation: 2, agriShare: -1, water: 2, airTravel: -4, fuel: 2, urban: 0, connectivity: -7, inflation: 3, gdp: -2, unemployment: 2, stability: -7, stockMarketCap: -4, stockTraded: 8 } },
    ],
  },
  {
    key: 'transport',
    label: 'Transport',
    eyebrow: 'MOBILITY NETWORKS',
    title: 'Transport & mobility',
    description: 'Monitor connectivity and explore how network shocks affect movement and trade.',
    accent: '#c48a50',
    icon: 'TrainFront',
    indicators: [
      { id: 'airTravel', label: 'Air travel activity', description: 'Air transport passengers carried', unit: 'passengers', value: 4_280_000_000, change: 7.4, source: 'World Bank', decimals: 0, wbIndicator: 'IS.AIR.PSGR', display: 'integer' },
      { id: 'fuel', label: 'Transport cost pressure', description: 'Consumer price inflation used as a broad cost-pressure proxy', unit: '%', value: 6.4, change: 0.7, source: 'World Bank proxy', decimals: 1, wbIndicator: 'FP.CPI.TOTL.ZG', display: 'percent' },
      { id: 'urban', label: 'Urban population', description: 'Share living in urban areas', unit: '%', value: 57.2, change: 0.8, source: 'World Bank', decimals: 1, wbIndicator: 'SP.URB.TOTL.IN.ZS', display: 'percent' },
      { id: 'connectivity', label: 'Network connectivity', description: 'Modeled transport continuity', unit: '/ 100', value: 84, change: 1.1, source: 'Modeled baseline', decimals: 0, lowerIsBetter: false, display: 'integer' },
    ],
    failures: [
      { id: 'portClosure', title: 'Port closure', category: 'Trade disruption', description: 'A major port shutdown backs up cargo and delays critical imports.', severity: 69, duration: 4, affected: ['transport', 'agriculture', 'medicine', 'finance'], impacts: { airTravel: -16, fuel: 18, urban: 0, connectivity: -38 } },
      { id: 'fuelShock', title: 'Fuel price shock', category: 'Energy', description: 'A sudden energy price spike makes freight and public transit more expensive.', severity: 64, duration: 6, affected: ['transport', 'agriculture', 'finance'], impacts: { airTravel: -19, fuel: 31, urban: 0, connectivity: -25 } },
      { id: 'railFailure', title: 'Rail network failure', category: 'Infrastructure', description: 'Critical rail corridors are unavailable, shifting freight to congested roads.', severity: 58, duration: 3, affected: ['transport', 'agriculture', 'finance'], impacts: { airTravel: -8, fuel: 11, urban: 0, connectivity: -29 } },
      { id: 'airspace', title: 'Airspace disruption', category: 'Security', description: 'Airspace restrictions ground flights and interrupt passenger and cargo links.', severity: 73, duration: 2, affected: ['transport', 'medicine', 'finance'], impacts: { airTravel: -36, fuel: 13, urban: 0, connectivity: -32 } },
      { id: 'cyberGrid', title: 'Transport systems cyberattack', category: 'Cyber incident', description: 'Signaling, dispatch, and booking systems fail across a regional network.', severity: 77, duration: 2, affected: ['transport', 'finance'], impacts: { airTravel: -22, fuel: 8, urban: 0, connectivity: -41 } },
      { id: 'portQueue', title: 'A short port-processing queue', category: 'Butterfly effect', description: 'A brief paperwork backlog delays essential cargo, then ripples into food, care, and market confidence.', severity: 18, duration: 3, affected: ['transport', 'agriculture', 'medicine', 'finance'], impacts: { airTravel: -8, fuel: 7, urban: 0, connectivity: -14, yield: -5, foodInflation: 6, agriShare: -2, water: 2, healthSpend: 4, beds: -3, outOfPocket: 5, access: -7, inflation: 5, gdp: -3, unemployment: 4, stability: -10, stockMarketCap: -7, stockTraded: 12 } },
    ],
  },
  {
    key: 'finance',
    label: 'Financial',
    eyebrow: 'MARKETS & LIVELIHOODS',
    title: 'Financial systems',
    description: 'See how prices, access, and financial continuity respond to disruption.',
    accent: '#7679bb',
    icon: 'ChartNoAxesCombined',
    indicators: [
      { id: 'inflation', label: 'Consumer inflation', description: 'Annual change in consumer prices', unit: '%', value: 5.2, change: 0.4, source: 'World Bank', decimals: 1, lowerIsBetter: true, wbIndicator: 'FP.CPI.TOTL.ZG', display: 'percent' },
      { id: 'gdp', label: 'GDP per capita', description: 'Gross domestic product per person', unit: 'US$ / person', value: 13_600, change: 2.1, source: 'World Bank', decimals: 0, wbIndicator: 'NY.GDP.PCAP.CD', display: 'currency' },
      { id: 'unemployment', label: 'Unemployment', description: 'Modeled ILO estimate, total', unit: '%', value: 5.1, change: -0.2, source: 'World Bank', decimals: 1, lowerIsBetter: true, wbIndicator: 'SL.UEM.TOTL.ZS', display: 'percent' },
      { id: 'stability', label: 'Financial continuity', description: 'Modeled payment and market continuity', unit: '/ 100', value: 88, change: 0.3, source: 'Modeled baseline', decimals: 0, display: 'integer' },
      { id: 'stockMarketCap', label: 'Listed market capitalization', description: 'Total value of domestically listed public companies; annual World Bank observation, not a live index quote', unit: 'US$ · latest year', value: 110_000_000_000_000, change: 2.4, source: 'World Bank', decimals: 0, wbIndicator: 'CM.MKT.LCAP.CD', display: 'currency' },
      { id: 'stockTraded', label: 'Stocks traded · annual value', description: 'Annual value of domestic shares traded; annual World Bank observation, not a live price feed', unit: 'US$ · latest year', value: 82_000_000_000_000, change: 3.1, source: 'World Bank', decimals: 0, wbIndicator: 'CM.MKT.TRAD.CD', display: 'currency' },
    ],
    failures: [
      { id: 'bankRun', title: 'Banking confidence shock', category: 'Financial stability', description: 'Depositor withdrawals strain liquidity and interrupt everyday payments.', severity: 76, duration: 3, affected: ['finance', 'agriculture', 'medicine'], impacts: { inflation: 18, gdp: -7, unemployment: 19, stability: -42, stockMarketCap: -32, stockTraded: 38 } },
      { id: 'marketCrash', title: 'Market crash', category: 'Markets', description: 'A sharp market repricing weakens investment and household balance sheets.', severity: 72, duration: 4, affected: ['finance', 'transport', 'agriculture'], impacts: { inflation: 11, gdp: -10, unemployment: 22, stability: -36, stockMarketCap: -48, stockTraded: 54 } },
      { id: 'paymentOutage', title: 'Payment network outage', category: 'Infrastructure', description: 'Digital payments and settlement services become unavailable.', severity: 61, duration: 1, affected: ['finance', 'transport', 'medicine'], impacts: { inflation: 4, gdp: -2, unemployment: 6, stability: -48, stockMarketCap: -10, stockTraded: -28 } },
      { id: 'currencyShock', title: 'Currency devaluation', category: 'Currency', description: 'A sudden exchange-rate fall raises import costs and inflation pressure.', severity: 69, duration: 6, affected: ['finance', 'agriculture', 'medicine', 'transport'], impacts: { inflation: 29, gdp: -8, unemployment: 12, stability: -29, stockMarketCap: -26, stockTraded: 29 } },
      { id: 'cyberFinance', title: 'Financial sector cyberattack', category: 'Cyber incident', description: 'Core banking and clearing systems face a prolonged cyber incident.', severity: 79, duration: 2, affected: ['finance', 'transport'], impacts: { inflation: 7, gdp: -4, unemployment: 10, stability: -51, stockMarketCap: -35, stockTraded: 34 } },
      { id: 'paymentRipple', title: 'A brief payment queue', category: 'Butterfly effect', description: 'A short local payments backlog delays wages and cargo settlements, then pressures care access and market confidence.', severity: 16, duration: 1, affected: ['finance', 'transport', 'medicine', 'agriculture'], impacts: { inflation: 2, gdp: -1, unemployment: 3, stability: -13, stockMarketCap: -6, stockTraded: 18, airTravel: -1, fuel: 2, urban: 0, connectivity: -6, healthSpend: 2, beds: -5, outOfPocket: 3, access: -8, yield: -2, foodInflation: 2, agriShare: -1, water: 1 } },
    ],
  },
];

export const getDomain = (key: DomainKey) => domains.find((domain) => domain.key === key)!;
