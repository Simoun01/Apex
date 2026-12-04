/* ============================================================================
   "Our Products" catalogue cards.
   ----------------------------------------------------------------------------
   Mirrored from the Apex Mechanical & Cooling site's OUR PRODUCTS section:
   same six cards, same badges, same spec chips, same filter groups.

   WHERE THE NUMBERS CAME FROM — be straight with visitors about this:
   • `priceFrom` on the first three cards is the figure shown on that page.
   • The last three cards' prices were cut off in the screenshots this section
     was rebuilt from, so they are marked `priceAssumed: true`: they are our
     own estimates, consistent with EQUIPMENT_CATALOG in hvacData.ts, and the
     section labels them as estimates until the real figures are filled in.
   • `blurbCut: true` marks a description whose opening words were cut off in
     the same screenshots and were written here to fit the visible ending.
   Replace either and delete the flag once you have the real copy.
   ============================================================================ */

import type { BrandId, UnitKind } from './airconBrands';

export type ProductFilter = 'all' | 'split' | 'window' | 'commercial' | 'portable';

export interface ProductCard {
  id: string;
  /** Pill in the top-left corner of the card */
  badge: string;
  /** Colour of that pill */
  badgeTone: 'blue' | 'slate' | 'amber';
  name: string;
  blurb: string;
  /** The opening of this blurb was unreadable in the source screenshot */
  blurbCut?: boolean;
  /** Small spec chips under the blurb */
  chips: string[];
  priceFrom: string;
  /** This price is our estimate, not a figure read off the source page */
  priceAssumed?: boolean;
  filter: Exclude<ProductFilter, 'all'>;
  /** Opens the 3D inspector with this unit; null when no 3D model exists yet */
  model: { catalogId: string; kind: UnitKind; brandId: BrandId; variant: string } | null;
  /** Simplified Chinese for this card. Shown when the visitor picks 中文. */
  zh: { badge: string; name: string; blurb: string; chips: string[] };
}

export const PRODUCT_CARDS: ProductCard[] = [
  {
    id: 'split-inverter',
    badge: 'Best Seller',
    badgeTone: 'blue',
    name: 'TCL CoolPro FreshIN 3.0 Split-Type',
    blurb: 'AI Full DC Inverter with QuadruPuri filters and 16 dB night running. CSPF up to 7.11.',
    blurbCut: true,
    chips: ['1.0 – 2.0 HP', 'AI Full DC Inverter', 'R32', 'CSPF 7.11'],
    priceFrom: '₱28,500',
    filter: 'split',
    model: { catalogId: 'res_split_inv', kind: 'wall', brandId: 'tcl', variant: '1.5 HP' },
    zh: { badge: '畅销', name: 'TCL CoolPro FreshIN 3.0 分体式', blurb: 'AI 全直流变频，QuadruPuri 四重滤网，夜间 16 dB 静音，CSPF 最高 7.11。', chips: ['1.0 – 2.0 匹', 'AI 全直流变频', 'R32', 'CSPF 7.11'] },
  },
  {
    id: 'window',
    badge: 'Budget Pick',
    badgeTone: 'blue',
    name: 'TCL CoolPro QuietIN Window-Type',
    blurb: '42 dB low-noise window inverter with golden titanium fin and energy consumption monitoring.',
    blurbCut: true,
    chips: ['0.6 – 2.5 HP', 'AI Full DC Inverter', 'R32', '42 dB'],
    priceFrom: '₱15,900',
    filter: 'window',
    model: { catalogId: 'res_window_inv', kind: 'window', brandId: 'tcl', variant: '1.0 HP' },
    zh: { badge: '超值之选', name: 'TCL CoolPro QuietIN 窗式', blurb: '42 dB 低噪窗机，金钛翅片，支持能耗监测。', chips: ['0.6 – 2.5 匹', 'AI 全直流变频', 'R32', '42 dB'] },
  },
  {
    id: 'cassette',
    badge: 'Commercial',
    badgeTone: 'blue',
    name: 'TCL CoolPro Industrial+ Cassette',
    blurb: 'Four-way cassette, 2–6 HP, with built-in drain pump and fresh-air friendly indoor unit. EER 6.3.',
    blurbCut: true,
    chips: ['2.0 – 6.0 HP', 'Twin rotary inverter', 'R32', 'EER 6.3'],
    priceFrom: '₱68,000',
    filter: 'commercial',
    model: { catalogId: 'com_cassette', kind: 'cassette', brandId: 'tcl', variant: '3.0 HP' },
    zh: { badge: '商用', name: 'TCL CoolPro Industrial+ 天花机', blurb: '四面出风天花机 2–6 匹，内置排水泵，支持新风接入，EER 6.3。', chips: ['2.0 – 6.0 匹', '双转子变频', 'R32', 'EER 6.3'] },
  },
  {
    id: 'floor-standing',
    badge: 'Commercial',
    badgeTone: 'blue',
    name: 'TCL CoolPro Industrial+ Floor Standing',
    blurb: '3–7 HP floor standing with ±0.5 °C control and rapid cooling in 30 seconds.',
    chips: ['3.0 – 7.0 HP', 'Full DC Inverter', 'R32', 'CSPF 5.70'],
    priceFrom: '₱68,000',
    priceAssumed: true,
    filter: 'commercial',
    model: { catalogId: 'res_floor_mounted', kind: 'floor', brandId: 'tcl', variant: '3.0 HP' },
    zh: { badge: '商用', name: 'TCL CoolPro Industrial+ 柜机', blurb: '3–7 匹柜机，±0.5 °C 精准控温，30 秒速冷。', chips: ['3.0 – 7.0 匹', '全直流变频', 'R32', 'CSPF 5.70'] },
  },
  {
    id: 'portable',
    badge: 'Plug & Play',
    badgeTone: 'slate',
    name: 'Portable Aircon',
    blurb: 'No installation needed — roll it to any room. Great for renters.',
    chips: ['1.0 – 1.5 HP', 'Dehumidifier', 'Wheels'],
    priceFrom: '₱18,900',
    priceAssumed: true,
    filter: 'portable',
    // No 3D model of a portable unit exists in this app yet, so this card says so.
    model: null,
    zh: { badge: '即插即用', name: '移动式空调', blurb: '无需安装 —— 推到哪个房间都能用，租房族首选。', chips: ['1.0 – 1.5 匹', '除湿', '万向轮'] },
  },
  {
    id: 'heat-pump',
    badge: 'Multi Split',
    badgeTone: 'amber',
    name: 'TCL CoolPro Industrial+ Multi Split',
    blurb: 'Free Match: one outdoor module runs 2 to 5 indoor units, with refrigerant leakage alarm.',
    chips: ['1.5 – 5.0 HP', '1 to 5 indoor units', 'R32', 'EER 6.1'],
    priceFrom: '₱95,000',
    priceAssumed: true,
    filter: 'split',
    model: { catalogId: 'com_vrf', kind: 'vrf', brandId: 'tcl', variant: '4.0 HP' },
    zh: { badge: '一拖多', name: 'TCL CoolPro Industrial+ 一拖多', blurb: 'Free Match 自由匹配：一台室外机可带 2–5 台室内机，并有冷媒泄漏报警。', chips: ['1.5 – 5.0 匹', '1 拖 5', 'R32', 'EER 6.1'] },
  },
];

export const PRODUCT_FILTERS: { id: ProductFilter; label: string; zh: string }[] = [
  { id: 'all', label: 'All', zh: '全部' },
  { id: 'split', label: 'Split-Type', zh: '分体式' },
  { id: 'window', label: 'Window-Type', zh: '窗式' },
  { id: 'commercial', label: 'Commercial', zh: '商用' },
  { id: 'portable', label: 'Portable', zh: '移动式' },
];
