/* ============================================================================
   TCL price list — "AS OF NOVEMBER 2026", transcribed from the four photos of
   the printed list the owner supplied. Two columns per model, exactly as
   printed: SRP (TCL's suggested retail price) and DISCOUNTED PRICE.

   Unit price only: installation, extra piping, wiring and brackets are quoted
   separately at the site survey. The list says prices are subject to change
   without prior notice, so the date travels with every figure we show.

   Models on the list that are not in tclCatalog.ts (no TCL data sheet was
   supplied for them) are kept here for reference only and are not shown.
   ============================================================================ */

export interface TclPrice {
  /** TCL suggested retail price, PHP */
  srp: number;
  /** Discounted price, PHP */
  price: number;
}

export const TCL_PRICE_LIST_DATE = 'November 2026';

export const TCL_PRICE_WARRANTY =
  '1 yr parts & labour · 10 yrs compressor · 3 yrs PCB (split type, purchases from Jan 1, 2026)';

const P = (price: number, srp: number): TclPrice => ({ price, srp });

export const TCL_PRICES: Record<string, TclPrice> = {
  /* BreezeIN+ (wall) */
  'TAC-BR10CSV/TA': P(15500, 39595),
  'TAC-BR13CSV/TA': P(16500, 41795),
  'TAC-BR19CSV/TA': P(22200, 56645),
  'TAC-BR25CSV/TA': P(27300, 63245),
  'TAC-BR30CSV/TA': P(40900, 88545),
  /* BreezeIN (wall) — printed "KEI-2" on the list */
  'TAC-10CSD/KEI2': P(14900, 37945),
  'TAC-13CSD/KEI2': P(15800, 40145),
  'TAC-19CSD/KEI2': P(21500, 54995),
  'TAC-25CSD/KEI2': P(26900, 61595),
  'TAC-30CSD/KEI2': P(40000, 86895),
  /* Obsidian+ (wall) */
  'TAC-09CSA/BEI': P(16500, 40145),
  'TAC-12CSA/BEI': P(17500, 42345),
  'TAC-18CSA/BEI': P(23000, 56645),
  'TAC-24CSA/BEI': P(27000, 64345),
  /* VoxIN (wall) */
  'TAC-10CSD/WEI': P(22000, 50595),
  'TAC-13CSD/WEI': P(23900, 54995),
  'TAC-19CSD/WEI': P(29100, 63795),
  'TAC-25CSD/WEI': P(33300, 76995),
  /* FreshIN 3.0 (wall) */
  'TAC-11CSD/P7': P(22500, 56095),
  'TAC-14CSD/P7': P(24500, 60495),
  'TAC-19CSD/P7': P(30000, 69295),
  /* PowerIN (window) */
  'TAC-06CWI/UB2': P(13500, 25845),
  'TAC-08CWI/UB2': P(14500, 28045),
  'TAC-09CWI/UB2': P(16000, 30245),
  'TAC-12CWI/UB2': P(18900, 33545),
  /* QuietIN (window) */
  'TAC-09CWI/UJE2': P(18700, 34095),
  'TAC-12CWI/UJE2': P(20300, 37395),
  'TAC-18CWI/UJE2': P(29400, 47295),
  'TAC-24CWI/UJE2': P(31500, 54995),
  /* Floor standing */
  'TAC-28CFV/V7': P(47000, 84365),
  'TAC-36CFV/FH': P(61000, 128695),
  'TAC-48CFV/FH': P(77000, 186995),
  // Printed as TAC-60CFV/FD (6 HP); the brochure's 7 HP model is TAC-60CFV/AG.
  'TAC-60CFV/FD': P(98000, 214495),
  /* Industrial+ floor-ceiling */
  '18TCHC/CHI2': P(51300, 99995),
  '24TCHC/CHI2': P(58600, 116995),
  '30TCHC/CHI2': P(73300, 143995),
  '36TCHC/CHI2': P(83000, 177995),
  '42TCHC/CHI2': P(89500, 187995),
  '48TCC/CHI2': P(95500, 212995),
  '60TCC/CHI2': P(102500, 223995),
  /* Industrial+ cassette */
  '18TCHC/MEI2': P(54300, 94995),
  '24TCHC/MEI2': P(62000, 118995),
  '30TCHC/MEI2': P(76300, 146995),
  '36TCHC/MEI2': P(85500, 174995),
  '42TCHC/MEI2': P(92000, 180995),
  '48TCC/MEI2': P(98500, 220995),
  '60TCC/MEI2': P(103500, 232995),
  /* Industrial+ ducted */
  '18TCHC/KNG2': P(53500, 99995),
  '24TCHC/KNG2': P(60800, 115995),
  '30TCHC/KNG2': P(74600, 146996), // SRP as printed
  '36TCHC/KNG2': P(85500, 188995),
  '42TCHC/KNG2': P(92000, 198995),
  '48TCC/KNG2': P(107500, 218995),
  '60TCC/KNG2': P(116500, 238995),
};

export function tclPrice(model: string | undefined): TclPrice | undefined {
  return model ? TCL_PRICES[model] : undefined;
}

export const php = (n: number) => `₱${n.toLocaleString('en-PH')}`;
