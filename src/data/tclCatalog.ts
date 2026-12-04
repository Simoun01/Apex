/* ============================================================================
   TCL product catalogue — Apex Mechanical & Cooling is a TCL dealer, so TCL is
   the only brand on this site.

   Every figure below is transcribed from the TCL CoolPro brochure pages the
   owner supplied (Inverter Series split / window / floor-standing, and the
   CoolPro Industrial+ single-split cassette, floor-ceiling and ducted tables,
   plus the Multi Split outdoor table). Capacities, efficiencies, refrigerant
   charges, pipe sizes and dimensions are the manufacturer's published values.

   Anything NOT in those tables — indicative peso prices, part-level prices —
   is marked as an estimate wherever it is shown. Do not add a model here
   unless it appears on a TCL data sheet.
   ============================================================================ */

import type { UnitKind } from './airconBrands';

export interface TclModel {
  /** Manufacturer model name exactly as printed */
  model: string;
  /** Horsepower as TCL rates it */
  hp: number;
  /** Nominal cooling capacity. Btu/h for the Industrial+ tables, kJ/h for the
   *  Inverter Series split / window / floor tables — `capacityUnit` says which. */
  capacity: number;
  capacityUnit: 'btu/h' | 'kJ/h';
  /** CSPF (residential, W/W) or EER (commercial, W/W) */
  eff: number;
  effUnit: 'CSPF' | 'EER';
  /** Refrigerant charge as printed, e.g. "R32/480g" or "R32/2.10kg" */
  charge: string;
  /** Connecting pipe, gas / liquid, inches */
  pipeGas?: string;
  pipeLiquid?: string;
  /** Net dimensions, as printed */
  indoorMm?: string;
  outdoorMm?: string;
  panelMm?: string;
  /** Matching outdoor unit model, where the table names one */
  outdoorModel?: string;
  /** Max power consumption (W) and max current (A), Industrial+ tables */
  watts?: number;
  amps?: number;
  /** Energy label as printed */
  label?: string;
  /** Marked on the brochure as not yet released */
  comingSoon?: string;
}

export interface TclSeries {
  id: string;
  /** Series name as printed, e.g. "CoolPro | FreshIN 3.0" */
  name: string;
  kind: UnitKind;
  /** The inverter badge printed on that page */
  inverterBadge: 'AI Full DC Inverter' | 'Full DC Inverter';
  /** Feature bullets, taken from that series' own page */
  features: string[];
  /** Warranty block printed on the page this series appears on */
  warranty: string;
  models: TclModel[];
}

const RES_WARRANTY = '10 yrs compressor · 3 yrs outdoor PCB · 1 yr parts & service';
const WINDOW_WARRANTY = '10 yrs compressor · 1 yr parts & service';
const FLOOR_WARRANTY = '10 yrs compressor · 1 yr parts & service';
const COMMERCIAL_WARRANTY = '10 yrs compressor · 1 yr parts & service (CoolPro Industrial+)';

/* ── Wall-mounted split, Inverter Series ─────────────────────────────────── */

export const TCL_SERIES: TclSeries[] = [
  {
    id: 'freshin3',
    name: 'CoolPro | FreshIN 3.0',
    kind: 'wall',
    inverterBadge: 'AI Full DC Inverter',
    features: [
      'QuadruPuri Filters',
      'Visible Air Quality',
      'Energy Consumption Monitoring',
      'Dual Voice Command',
      '16 dB Low Noise Operation',
      'Self Cleaning',
    ],
    warranty: RES_WARRANTY,
    models: [
      { model: 'TAC-11CSD/P7', hp: 1, capacity: 11000, capacityUnit: 'kJ/h', eff: 7.11, effUnit: 'CSPF', charge: 'R32/480g', pipeGas: '3/8"', pipeLiquid: '1/4"', indoorMm: '920 × 208 × 313', outdoorMm: '777 × 290 × 498', label: '5-Star' },
      { model: 'TAC-14CSD/P7', hp: 1.5, capacity: 14000, capacityUnit: 'kJ/h', eff: 6.74, effUnit: 'CSPF', charge: 'R32/480g', pipeGas: '3/8"', pipeLiquid: '1/4"', indoorMm: '920 × 208 × 313', outdoorMm: '777 × 290 × 498', label: '5-Star' },
      { model: 'TAC-19CSD/P7', hp: 2, capacity: 19500, capacityUnit: 'kJ/h', eff: 7.02, effUnit: 'CSPF', charge: 'R32/530g', pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '920 × 208 × 313', outdoorMm: '853 × 349 × 602', label: '5-Star' },
    ],
  },
  {
    id: 'voxin',
    name: 'CoolPro | VoxIN',
    kind: 'wall',
    inverterBadge: 'AI Full DC Inverter',
    features: [
      'Energy Consumption Monitoring',
      'Self Cleaning',
      '23 dB Low Noise Operation',
      'Dual Voice Command',
      '10 m Long Distance Air Supply',
      'Offline Voice Command',
    ],
    warranty: RES_WARRANTY,
    models: [
      { model: 'TAC-10CSD/WEI', hp: 1, capacity: 10000, capacityUnit: 'kJ/h', eff: 6.36, effUnit: 'CSPF', charge: 'R32/480g', pipeGas: '3/8"', pipeLiquid: '1/4"', indoorMm: '808 × 209 × 305', outdoorMm: '777 × 290 × 498', label: '5-Star' },
      { model: 'TAC-13CSD/WEI', hp: 1.5, capacity: 13800, capacityUnit: 'kJ/h', eff: 6.23, effUnit: 'CSPF', charge: 'R32/480g', pipeGas: '3/8"', pipeLiquid: '1/4"', indoorMm: '808 × 209 × 305', outdoorMm: '777 × 290 × 498', label: '5-Star' },
      { model: 'TAC-19CSD/WEI', hp: 2, capacity: 19000, capacityUnit: 'kJ/h', eff: 5.67, effUnit: 'CSPF', charge: 'R32/530g', pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '909 × 209 × 305', outdoorMm: '853 × 349 × 602', label: '5-Star' },
      { model: 'TAC-25CSD/WEI', hp: 2.5, capacity: 25320, capacityUnit: 'kJ/h', eff: 6.52, effUnit: 'CSPF', charge: 'R32/810g', pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '1096 × 222 × 333', outdoorMm: '920 × 380 × 699', label: '5-Star' },
    ],
  },
  {
    id: 'breezein-plus',
    name: 'CoolPro | BreezeIN+',
    kind: 'wall',
    inverterBadge: 'AI Full DC Inverter',
    features: [
      'Gentle Wind Air Deflector',
      'Golden Titanium Fin',
      'Corrosion-Proof Copper U Bends',
      '4 Way Air Flow',
      'High-Stability DC PCB with Double-Sided Conformal Protection',
      '27 dB Low Noise Operation',
    ],
    warranty: RES_WARRANTY,
    models: [
      { model: 'TAC-BR10CSV/TA', hp: 1, capacity: 9500, capacityUnit: 'kJ/h', eff: 5.17, effUnit: 'CSPF', charge: 'R32/300g', pipeGas: '3/8"', pipeLiquid: '1/4"', indoorMm: '790 × 192 × 275', outdoorMm: '712 × 276 × 459', label: '5-Star' },
      { model: 'TAC-BR13CSV/TA', hp: 1.5, capacity: 12660, capacityUnit: 'kJ/h', eff: 5.56, effUnit: 'CSPF', charge: 'R32/360g', pipeGas: '3/8"', pipeLiquid: '1/4"', indoorMm: '790 × 192 × 275', outdoorMm: '712 × 276 × 459', label: '5-Star' },
      { model: 'TAC-BR19CSV/TA', hp: 2, capacity: 18990, capacityUnit: 'kJ/h', eff: 5.58, effUnit: 'CSPF', charge: 'R32/500g', pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '920 × 195 × 306', outdoorMm: '795 × 305 × 549', label: '5-Star' },
      { model: 'TAC-BR25CSV/TA', hp: 2.5, capacity: 25320, capacityUnit: 'kJ/h', eff: 6.03, effUnit: 'CSPF', charge: 'R32/750g', pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '1100 × 222 × 333', outdoorMm: '853 × 349 × 602', label: '5-Star' },
      { model: 'TAC-BR30CSV/TA', hp: 3, capacity: 31650, capacityUnit: 'kJ/h', eff: 5.86, effUnit: 'CSPF', charge: 'R32/1270g', pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '1100 × 222 × 333', outdoorMm: '967 × 421 × 803', label: '5-Star' },
    ],
  },
  {
    id: 'breezein',
    name: 'CoolPro | BreezeIN',
    kind: 'wall',
    inverterBadge: 'AI Full DC Inverter',
    features: [
      'Self Cleaning',
      'Ultra High Cooling',
      'Golden Titanium Fin',
      'Filter Cleaning Reminder',
      'Gen Mode',
      '27 dB Low Noise Operation',
    ],
    warranty: RES_WARRANTY,
    models: [
      { model: 'TAC-10CSD/KEI2', hp: 1, capacity: 10000, capacityUnit: 'kJ/h', eff: 4.9, effUnit: 'CSPF', charge: 'R32/300g', pipeGas: '3/8"', pipeLiquid: '1/4"', indoorMm: '790 × 192 × 275', outdoorMm: '712 × 276 × 459', label: '5-Star' },
      { model: 'TAC-13CSD/KEI2', hp: 1.5, capacity: 13000, capacityUnit: 'kJ/h', eff: 4.92, effUnit: 'CSPF', charge: 'R32/360g', pipeGas: '3/8"', pipeLiquid: '1/4"', indoorMm: '790 × 192 × 275', outdoorMm: '712 × 276 × 459', label: '5-Star' },
      { model: 'TAC-19CSD/KEI2', hp: 2, capacity: 19600, capacityUnit: 'kJ/h', eff: 5.18, effUnit: 'CSPF', charge: 'R32/500g', pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '920 × 195 × 306', outdoorMm: '795 × 305 × 549', label: '5-Star' },
      { model: 'TAC-25CSD/KEI2', hp: 2.5, capacity: 26300, capacityUnit: 'kJ/h', eff: 5.72, effUnit: 'CSPF', charge: 'R32/750g', pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '1100 × 222 × 333', outdoorMm: '853 × 349 × 602', label: '5-Star' },
      { model: 'TAC-30CSD/KEI2', hp: 3, capacity: 30000, capacityUnit: 'kJ/h', eff: 5.86, effUnit: 'CSPF', charge: 'R32/1270g', pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '1100 × 222 × 333', outdoorMm: '967 × 421 × 803', label: '5-Star' },
    ],
  },
  {
    id: 'obsidian-plus',
    name: 'CoolPro | Obsidian+',
    kind: 'wall',
    inverterBadge: 'Full DC Inverter',
    features: [
      '±0.5 °C Precise Temperature Control',
      'Rapid Cooling in 30s',
      'IoT Connect Intelligent Control',
      'Black mirror finish',
    ],
    warranty: RES_WARRANTY,
    models: [
      { model: 'TAC-09CSA/BEI', hp: 1, capacity: 10000, capacityUnit: 'kJ/h', eff: 4.57, effUnit: 'CSPF', charge: 'R32/370g', pipeGas: '3/8"', pipeLiquid: '1/4"', indoorMm: '777 × 201 × 250', outdoorMm: '712 × 276 × 459' },
      { model: 'TAC-12CSA/BEI', hp: 1.5, capacity: 12660, capacityUnit: 'kJ/h', eff: 4.46, effUnit: 'CSPF', charge: 'R32/370g', pipeGas: '3/8"', pipeLiquid: '1/4"', indoorMm: '777 × 201 × 250', outdoorMm: '712 × 276 × 459' },
      { model: 'TAC-18CSA/BEI', hp: 2, capacity: 18990, capacityUnit: 'kJ/h', eff: 5.0, effUnit: 'CSPF', charge: 'R32/640g', pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '910 × 206 × 294', outdoorMm: '795 × 305 × 549' },
      { model: 'TAC-24CSA/BEI', hp: 2.5, capacity: 25320, capacityUnit: 'kJ/h', eff: 5.45, effUnit: 'CSPF', charge: 'R32/690g', pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '1010 × 220 × 315', outdoorMm: '853 × 349 × 602' },
    ],
  },

  /* ── Window type, Inverter Series ──────────────────────────────────────── */
  {
    id: 'quietin',
    name: 'CoolPro | QuietIN',
    kind: 'window',
    inverterBadge: 'AI Full DC Inverter',
    features: [
      '42 dB Low Noise Operation',
      'Golden Titanium Fin',
      'Energy Consumption Monitoring',
      'Filter Cleaning Reminder',
      'High-Stability DC PCB with Double-Sided Protection',
    ],
    warranty: WINDOW_WARRANTY,
    models: [
      { model: 'TAC-09CWI/IJE2', hp: 1, capacity: 9360, capacityUnit: 'kJ/h', eff: 4.88, effUnit: 'CSPF', charge: 'R32/280g', indoorMm: '489 × 525 × 340' },
      { model: 'TAC-12CWI/IJE2', hp: 1.5, capacity: 12660, capacityUnit: 'kJ/h', eff: 4.36, effUnit: 'CSPF', charge: 'R32/340g', indoorMm: '489 × 525 × 340' },
      { model: 'TAC-18CWI/IJE2', hp: 2, capacity: 19000, capacityUnit: 'kJ/h', eff: 4.67, effUnit: 'CSPF', charge: 'R32/520g', indoorMm: '645 × 670 × 440' },
      { model: 'TAC-24CWI/IJE2', hp: 2.5, capacity: 24000, capacityUnit: 'kJ/h', eff: 4.37, effUnit: 'CSPF', charge: 'R32/630g', indoorMm: '645 × 670 × 440' },
    ],
  },
  {
    id: 'powerin',
    name: 'CoolPro | PowerIN',
    kind: 'window',
    inverterBadge: 'AI Full DC Inverter',
    features: [
      'Ultra High Cooling',
      'Filter Cleaning Reminder',
      'Golden Titanium Fin',
      'High-Stability DC PCB with Double-Sided Protection',
      '75% energy saving vs. fixed-speed parallel models at 21 °C',
    ],
    warranty: WINDOW_WARRANTY,
    models: [
      { model: 'TAC-06CWI/UB2', hp: 0.6, capacity: 6000, capacityUnit: 'kJ/h', eff: 5.25, effUnit: 'CSPF', charge: 'R32/220g', indoorMm: '444 × 471 × 340' },
      { model: 'TAC-08CWI/UB2', hp: 0.8, capacity: 7500, capacityUnit: 'kJ/h', eff: 5.22, effUnit: 'CSPF', charge: 'R32/220g', indoorMm: '444 × 471 × 340' },
      { model: 'TAC-09CWI/UB2', hp: 1, capacity: 9360, capacityUnit: 'kJ/h', eff: 5.12, effUnit: 'CSPF', charge: 'R32/275g', indoorMm: '444 × 471 × 340' },
      { model: 'TAC-12CWI/UB2', hp: 1.5, capacity: 12000, capacityUnit: 'kJ/h', eff: 5.04, effUnit: 'CSPF', charge: 'R32/325g', indoorMm: '444 × 471 × 340' },
    ],
  },

  /* ── Floor standing, Inverter Series ───────────────────────────────────── */
  {
    id: 'industrial-floor',
    name: 'CoolPro | Industrial+ (Floor Standing)',
    kind: 'floor',
    inverterBadge: 'Full DC Inverter',
    features: [
      '±0.5 °C Precise Temperature Control',
      'Rapid Cooling in 30s',
      'Full DC Inverter compressor',
      '230 V / 60 Hz single phase',
    ],
    warranty: FLOOR_WARRANTY,
    models: [
      { model: 'TAC-28CFV/V7', hp: 3, capacity: 26500, capacityUnit: 'kJ/h', eff: 5.7, effUnit: 'CSPF', charge: 'R32/530g', pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '396 × 433 × 1841', outdoorMm: '863 × 349 × 602', label: '5-Star' },
      { model: 'TAC-36CFV/FH', hp: 4, capacity: 37980, capacityUnit: 'kJ/h', eff: 5.05, effUnit: 'CSPF', charge: 'R32/1.5kg', pipeGas: '5/8"', pipeLiquid: '1/4"', indoorMm: '549 × 419 × 1853', outdoorMm: '953 × 433 × 808', label: '5-Star' },
      { model: 'TAC-48CFV/FH', hp: 6, capacity: 46000, capacityUnit: 'kJ/h', eff: 5.02, effUnit: 'CSPF', charge: 'R32/1.55kg', pipeGas: '5/8"', pipeLiquid: '1/4"', indoorMm: '549 × 419 × 1853', outdoorMm: '953 × 433 × 808', label: '5-Star' },
      { model: 'TAC-60CFV/AG', hp: 7, capacity: 62000, capacityUnit: 'kJ/h', eff: 5.28, effUnit: 'CSPF', charge: 'R32/3.7kg', pipeGas: '3/4"', pipeLiquid: '3/8"', indoorMm: '660 × 480 × 1960', outdoorMm: '940 × 340 × 1320', label: '5-Star', comingSoon: 'Available June 2026' },
    ],
  },

  /* ── CoolPro Industrial+ single split: cassette ────────────────────────── */
  {
    id: 'industrial-cassette',
    name: 'CoolPro Industrial+ | Cassette',
    kind: 'cassette',
    inverterBadge: 'Full DC Inverter',
    features: [
      'Full DC Inverter',
      'Twin Rotary Compressor',
      'Stepless DC Inverter Fan Motor',
      'Advanced 3D Propeller Fan',
      'Long Piping · Dual Drainage Connection',
      'Built-in Drain Pump · Fresh Air Friendly IDU',
    ],
    warranty: COMMERCIAL_WARRANTY,
    models: [
      { model: '18TCHC/MEI2', outdoorModel: '18TCHC2', hp: 2, capacity: 18000, capacityUnit: 'btu/h', eff: 6.3, effUnit: 'EER', charge: 'R32/0.95kg', watts: 2850, amps: 13, pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '840 × 840 × 245', outdoorMm: '780 × 605 × 307', panelMm: '950 × 950 × 45', label: 'A++' },
      { model: '24TCHC/MEI2', outdoorModel: '24TCHC2', hp: 2.5, capacity: 24000, capacityUnit: 'btu/h', eff: 6.2, effUnit: 'EER', charge: 'R32/1.35kg', watts: 3300, amps: 15, pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '840 × 840 × 245', outdoorMm: '845 × 700 × 342', panelMm: '950 × 950 × 45', label: 'A++' },
      { model: '30TCHC/MEI2', outdoorModel: '30TCHC2', hp: 3, capacity: 30000, capacityUnit: 'btu/h', eff: 6.2, effUnit: 'EER', charge: 'R32/1.4kg', watts: 3600, amps: 16.5, pipeGas: '5/8"', pipeLiquid: '3/8"', indoorMm: '840 × 840 × 245', outdoorMm: '845 × 700 × 342', panelMm: '950 × 950 × 45', label: 'A++' },
      { model: '36TCHC/MEI2', outdoorModel: '36TCHC2', hp: 4, capacity: 36000, capacityUnit: 'btu/h', eff: 6.2, effUnit: 'EER', charge: 'R32/2.10kg', watts: 4600, amps: 21, pipeGas: '5/8"', pipeLiquid: '3/8"', indoorMm: '840 × 840 × 290', outdoorMm: '910 × 804 × 378', panelMm: '950 × 950 × 45', label: 'A++' },
      { model: '42TCHC/MEI2', outdoorModel: '42TCHC2', hp: 4.5, capacity: 42000, capacityUnit: 'btu/h', eff: 6.1, effUnit: 'EER', charge: 'R32/2.20kg', watts: 4650, amps: 21, pipeGas: '5/8"', pipeLiquid: '3/8"', indoorMm: '840 × 840 × 290', outdoorMm: '910 × 804 × 378', panelMm: '950 × 950 × 45', label: 'A++' },
      { model: '48TCC/MEI2', outdoorModel: '48TCC2', hp: 5, capacity: 48000, capacityUnit: 'btu/h', eff: 6.2, effUnit: 'EER', charge: 'R32/2.10kg', watts: 5940, amps: 27, pipeGas: '5/8"', pipeLiquid: '3/8"', indoorMm: '840 × 840 × 290', outdoorMm: '1010 × 858 × 436', panelMm: '950 × 950 × 45', label: 'A++' },
      { model: '60TCC/MEI2', outdoorModel: '60TCC2', hp: 6, capacity: 55000, capacityUnit: 'btu/h', eff: 6.2, effUnit: 'EER', charge: 'R32/2.10kg', watts: 6820, amps: 31, pipeGas: '5/8"', pipeLiquid: '3/8"', indoorMm: '840 × 840 × 290', outdoorMm: '1010 × 858 × 436', panelMm: '950 × 950 × 45', label: 'A++' },
    ],
  },

  /* ── CoolPro Industrial+ single split: ducted ──────────────────────────── */
  {
    id: 'industrial-ducted',
    name: 'CoolPro Industrial+ | Ducted',
    kind: 'ducted',
    inverterBadge: 'Full DC Inverter',
    features: [
      'Full DC Inverter',
      'Twin Rotary Compressor',
      'Stepless DC Inverter Fan Motor',
      'External static pressure up to 120 Pa',
      'Long Piping · Dual Drainage Connection',
      'Built-in Drain Pump · Fresh Air Friendly IDU',
    ],
    warranty: COMMERCIAL_WARRANTY,
    models: [
      { model: '18TCHC/KNG2', outdoorModel: '18TCHC2', hp: 2, capacity: 18000, capacityUnit: 'btu/h', eff: 6.3, effUnit: 'EER', charge: 'R32/0.95kg', pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '920 × 210 × 570', outdoorMm: '780 × 605 × 307', label: 'A++' },
      { model: '24TCHC/KNG2', outdoorModel: '24TCHC2', hp: 2.5, capacity: 24000, capacityUnit: 'btu/h', eff: 6.2, effUnit: 'EER', charge: 'R32/1.35kg', pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '920 × 570 × 270', outdoorMm: '845 × 700 × 342', label: 'A++' },
      { model: '30TCHC/KNG2', outdoorModel: '30TCHC2', hp: 3, capacity: 30000, capacityUnit: 'btu/h', eff: 6.2, effUnit: 'EER', charge: 'R32/1.4kg', pipeGas: '5/8"', pipeLiquid: '3/8"', indoorMm: '1140 × 710 × 270', outdoorMm: '845 × 700 × 342', label: 'A++' },
      { model: '36TCHC/KNG2', outdoorModel: '36TCHC2', hp: 4, capacity: 36000, capacityUnit: 'btu/h', eff: 6.1, effUnit: 'EER', charge: 'R32/2.10kg', pipeGas: '5/8"', pipeLiquid: '3/8"', indoorMm: '1140 × 710 × 270', outdoorMm: '910 × 804 × 378', label: 'A++' },
      { model: '42TCHC/KNG2', outdoorModel: '42TCHC2', hp: 4.5, capacity: 42000, capacityUnit: 'btu/h', eff: 6.1, effUnit: 'EER', charge: 'R32/2.20kg', pipeGas: '5/8"', pipeLiquid: '3/8"', indoorMm: '1400 × 720 × 250', outdoorMm: '910 × 804 × 378', label: 'A++' },
    ],
  },

  /* ── CoolPro Industrial+ single split: floor ceiling ───────────────────── */
  {
    id: 'industrial-floorceiling',
    name: 'CoolPro Industrial+ | Floor Ceiling',
    kind: 'packaged',
    inverterBadge: 'Full DC Inverter',
    features: [
      'Full DC Inverter',
      'Twin Rotary Compressor',
      'Stepless DC Inverter Fan Motor',
      'Advanced 3D Propeller Fan',
      'Long Piping · Dual Drainage Connection',
      'Built-in Drain Pump · Fresh Air Friendly IDU',
    ],
    warranty: COMMERCIAL_WARRANTY,
    models: [
      { model: '18TCHC/CHI2', outdoorModel: '18TCHC2', hp: 2, capacity: 18000, capacityUnit: 'btu/h', eff: 6.3, effUnit: 'EER', charge: 'R32/0.95kg', watts: 2850, amps: 13, pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '1055 × 675 × 235', outdoorMm: '780 × 605 × 307', label: 'A++' },
      { model: '24TCHC/CHI2', outdoorModel: '24TCHC2', hp: 2.5, capacity: 24000, capacityUnit: 'btu/h', eff: 6.2, effUnit: 'EER', charge: 'R32/1.35kg', watts: 3300, amps: 15, pipeGas: '1/2"', pipeLiquid: '1/4"', indoorMm: '1055 × 675 × 235', outdoorMm: '845 × 700 × 342', label: 'A++' },
      { model: '30TCHC/CHI2', outdoorModel: '30TCHC2', hp: 3, capacity: 30000, capacityUnit: 'btu/h', eff: 6.2, effUnit: 'EER', charge: 'R32/1.4kg', watts: 3600, amps: 16.5, pipeGas: '5/8"', pipeLiquid: '3/8"', indoorMm: '1275 × 675 × 235', outdoorMm: '845 × 700 × 342', label: 'A++' },
      { model: '36TCHC/CHI2', outdoorModel: '36TCHC2', hp: 4, capacity: 36000, capacityUnit: 'btu/h', eff: 6.1, effUnit: 'EER', charge: 'R32/2.10kg', watts: 4600, amps: 21, pipeGas: '5/8"', pipeLiquid: '3/8"', indoorMm: '1275 × 675 × 235', outdoorMm: '910 × 804 × 378', label: 'A++' },
      { model: '42TCHC/CHI2', outdoorModel: '42TCHC2', hp: 4.5, capacity: 42000, capacityUnit: 'btu/h', eff: 6.1, effUnit: 'EER', charge: 'R32/2.20kg', watts: 4650, amps: 21, pipeGas: '5/8"', pipeLiquid: '3/8"', indoorMm: '1635 × 675 × 235', outdoorMm: '910 × 804 × 378', label: 'A++' },
      { model: '48TCC/CHI2', outdoorModel: '48TCC2', hp: 5, capacity: 48000, capacityUnit: 'btu/h', eff: 6.2, effUnit: 'EER', charge: 'R32/2.10kg', watts: 5940, amps: 27, pipeGas: '5/8"', pipeLiquid: '3/8"', indoorMm: '1635 × 235 × 675', outdoorMm: '1010 × 858 × 436', label: 'A++' },
      { model: '60TCC/CHI2', outdoorModel: '60TCC2', hp: 6, capacity: 55000, capacityUnit: 'btu/h', eff: 6.2, effUnit: 'EER', charge: 'R32/2.10kg', watts: 6820, amps: 31, pipeGas: '5/8"', pipeLiquid: '3/8"', indoorMm: '1635 × 235 × 675', outdoorMm: '1010 × 858 × 436', label: 'A++' },
    ],
  },

  /* ── CoolPro Industrial+ multi split outdoor ───────────────────────────── */
  {
    id: 'industrial-multi',
    name: 'CoolPro Industrial+ | Multi Split',
    kind: 'vrf',
    inverterBadge: 'Full DC Inverter',
    features: [
      'Free Match — multiple ODU & IDU combination',
      'Easy Refrigerant Recovery',
      'Hotel Mode',
      'Multiple Controllers',
      'Refrigerant Leakage Alarm',
      'Advanced 3D Propeller Fan',
    ],
    warranty: COMMERCIAL_WARRANTY,
    models: [
      { model: 'FMA-14I2HD/DVO', hp: 1.5, capacity: 14000, capacityUnit: 'btu/h', eff: 6.1, effUnit: 'EER', charge: 'R32/830g', pipeGas: '3/8"', pipeLiquid: '1/4"', outdoorMm: '853 × 602 × 349', label: 'A++ · 1 to 2' },
      { model: 'FMA-18I2HD/DVO', hp: 2, capacity: 17400, capacityUnit: 'btu/h', eff: 6.1, effUnit: 'EER', charge: 'R32/1100g', pipeGas: '3/8"', pipeLiquid: '1/4"', outdoorMm: '853 × 602 × 349', label: 'A++ · 1 to 2' },
      { model: 'FMA-27I3HD/DVO', hp: 3, capacity: 27000, capacityUnit: 'btu/h', eff: 6.1, effUnit: 'EER', charge: 'R32/1500g', pipeGas: '3/8"', pipeLiquid: '1/4"', outdoorMm: '920 × 699 × 380', label: 'A++ · 1 to 3' },
      { model: 'FMA-32I4HD/DVO', hp: 3.5, capacity: 32000, capacityUnit: 'btu/h', eff: 6.1, effUnit: 'EER', charge: 'R32/2200g', pipeGas: '3/8"', pipeLiquid: '1/4"', outdoorMm: '990 × 910 × 340', label: 'A++ · 1 to 4' },
      { model: 'FMA-45I5HD/DVO', hp: 5, capacity: 45000, capacityUnit: 'btu/h', eff: 6.1, effUnit: 'EER', charge: 'R32/3000g', pipeGas: '3/8"', pipeLiquid: '1/4"', outdoorMm: '990 × 910 × 340', label: 'A++ · 1 to 5' },
    ],
  },
];

/** Every series TCL offers for one kind of unit. */
export function seriesFor(kind: UnitKind): TclSeries[] {
  return TCL_SERIES.filter((s) => s.kind === kind);
}

/** The default series shown for a kind (the first one on the brochure page). */
export function defaultSeries(kind: UnitKind): TclSeries | undefined {
  return seriesFor(kind)[0];
}

/** The model in a series closest to the requested horsepower. */
export function modelForHp(series: TclSeries, hp: number): TclModel {
  return series.models.reduce((best, m) =>
    Math.abs(m.hp - hp) < Math.abs(best.hp - hp) ? m : best,
  );
}

/** Nominal Btu/h for a model, converting the kJ/h figures the residential tables use. */
export function btuOf(m: TclModel): number {
  // 1 kJ/h ≈ 0.9478 Btu/h
  return m.capacityUnit === 'btu/h' ? m.capacity : Math.round(m.capacity * 0.9478);
}

/** "1.5 HP" → 1.5 */
export function hpFromVariant(variant: string): number {
  const m = variant.match(/([\d.]+)\s*HP/i);
  if (m) return parseFloat(m[1]);
  const tr = variant.match(/([\d.]+)\s*TR/i);
  if (tr) return parseFloat(tr[1]) * 1.33;
  return 1.5;
}
