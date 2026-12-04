/* ============================================================================
   Brand data for the 3D aircon inspector.
   Figures are typical values for each brand's range in the Philippine market,
   scaled to the selected capacity. They are indicative only: the exact model's
   data sheet always wins, and the inspector says so.
   ============================================================================ */

export type UnitKind = 'wall' | 'floor' | 'window' | 'vrf' | 'packaged' | 'ducted' | 'cassette';

/* Apex is a TCL dealer, so TCL is the only brand carried on this site. The
   BrandId type is kept (the 3D models and the part guide are keyed by it) but
   it now has exactly one member. */
export type BrandId = 'tcl';

/** Part ids the 3D models know how to highlight. */
export type PartId =
  | 'louver'
  | 'crossflow'
  | 'filter'
  | 'display'
  | 'sensor'
  | 'coil'
  | 'fan'
  | 'compressor'
  | 'grille'
  | 'controls'
  | 'panel'
  | 'ports'
  /* TCL feature bullets land on these too: the blower on ducted / floor units,
     and the casing that carries the built-in drain pump. */
  | 'blower'
  | 'casing';

export interface BrandFeature {
  part: PartId;
  nameEn: string;
  nameTl: string;
  textEn: string;
  textTl: string;
}

export interface Brand {
  id: BrandId;
  name: string;
  origin: string;
  /** Body / accent colours used on the 3D model */
  body: string;
  trim: string;
  accent: string;
  /** Efficiency multiplier on the base CSPF / EER (1 = market average) */
  eff: number;
  /** dBA offset on the base noise level */
  noise: number;
  fanSteps: number;
  refrigerantRes: string;
  refrigerantCom: string;
  compressor: string;
  warranty: string;
  /** Unique, highlighted parts — keyed by unit kind, with a fallback */
  features: Partial<Record<UnitKind, BrandFeature[]>> & { default: BrandFeature[] };
}

const f = (part: PartId, nameEn: string, textEn: string, nameTl = nameEn, textTl = textEn): BrandFeature => ({ part, nameEn, nameTl, textEn, textTl });

export const BRANDS: Brand[] = [
  {
    id: 'tcl',
    name: 'TCL',
    origin: 'China',
    // TCL CoolPro casings are white with a light grey trim; the brand red is
    // the accent used on the logo block.
    body: '#f7f8fa',
    trim: '#d4d9e0',
    accent: '#e4002b',
    // CoolPro residential CSPF runs 4.4–7.1 against a 5.4 market baseline;
    // 1.12 puts the mid-range series where the brochure's figures sit.
    eff: 1.12,
    // 16–27 dB on the FreshIN / VoxIN / BreezeIN pages, well under the class.
    noise: -3,
    fanSteps: 5,
    refrigerantRes: 'R32',
    refrigerantCom: 'R32',
    compressor: 'Twin rotary DC inverter',
    warranty: '10 yrs compressor · 3 yrs outdoor PCB · 1 yr parts & service',
    /* Features are the brochure's own bullets for each product line, mapped to
       the part of the 3D model they belong to. */
    features: {
      default: [
        f('filter', 'QuadruPuri filters', 'Four filter layers clean the air before it reaches the coil, and the unit reports air quality on the panel (FreshIN 3.0).', 'QuadruPuri filters', 'Apat na layer ng filter bago ang coil, at may air quality display (FreshIN 3.0).'),
        f('coil', 'Golden titanium fin coil', 'Anti-corrosion fin coating with corrosion-proof copper U bends — built for humid, salty coastal air.', 'Golden titanium fin coil', 'Anti-corrosion na fins at copper U bends para sa maalat at mahalumigmig na hangin.'),
        f('crossflow', 'Gentle Wind air deflector', 'The deflector spreads the discharge so cold air is not blown straight at you, with 4-way airflow (BreezeIN+).', 'Gentle Wind air deflector', 'Ikinakalat ang hangin para hindi direktang tumama sa iyo, 4-way airflow (BreezeIN+).'),
      ],
      window: [
        f('coil', 'Golden titanium fin coil', 'Anti-corrosion fin coating on the heat exchanger, standard across the QuietIN and PowerIN window range.', 'Golden titanium fin coil', 'Anti-corrosion na coating ng fins sa QuietIN at PowerIN.'),
        f('controls', 'Energy consumption monitoring', 'The panel reports running consumption and raises a filter-cleaning reminder (QuietIN).', 'Energy consumption monitoring', 'Ipinapakita ang konsumo at may filter cleaning reminder (QuietIN).'),
        f('fan', 'AI Full DC inverter', 'Full DC inverter window unit: up to 75% energy saving against fixed-speed parallel models at 21 °C.', 'AI Full DC inverter', 'Hanggang 75% na tipid kumpara sa fixed-speed sa 21 °C.'),
      ],
      floor: [
        f('display', 'Precise temperature control', 'Holds the set point to ±0.5 °C and reaches rapid cooling in 30 seconds (Industrial+ floor standing).', 'Precise temperature control', '±0.5 °C ang set point at rapid cooling sa 30 segundo.'),
        f('blower', 'Stepless DC inverter fan motor', 'The fan speed varies continuously rather than in steps, so output matches the room instead of cycling.', 'Stepless DC inverter fan motor', 'Tuloy-tuloy ang pagbabago ng bilis, hindi paputol-putol.'),
        f('compressor', 'Full DC inverter compressor', 'Full DC inverter on 230 V single phase, from 3 HP to 7 HP.', 'Full DC inverter compressor', 'Full DC inverter sa 230 V single phase, 3 HP hanggang 7 HP.'),
      ],
      cassette: [
        f('fan', 'Advanced 3D propeller fan', 'The outdoor 3D propeller fan moves more air at lower noise; the indoor fan motor is a stepless DC inverter.', 'Advanced 3D propeller fan', 'Mas maraming hangin sa mas mahinang ingay.'),
        f('filter', 'Fresh air friendly IDU', 'The indoor unit takes a fresh-air connection, so the room is not only recirculating its own air.', 'Fresh air friendly IDU', 'May fresh-air connection ang indoor unit.'),
        f('casing', 'Built-in drain pump', 'A drain pump and dual drainage connection are built in, so the condensate can be lifted and routed either side.', 'Built-in drain pump', 'May drain pump at dual drainage connection sa loob.'),
      ],
      ducted: [
        f('blower', 'Stepless DC inverter fan motor', 'External static pressure is adjustable to 120 Pa, so one unit can serve long duct runs.', 'Stepless DC inverter fan motor', 'Hanggang 120 Pa ang static pressure para sa mahabang duct.'),
        f('casing', 'Built-in drain pump', 'Drain pump and dual drainage connection built in, with long piping allowance up to 50 m.', 'Built-in drain pump', 'May drain pump at dual drainage, hanggang 50 m ang piping.'),
        f('compressor', 'Twin rotary compressor', 'Twin rotary DC inverter compressor on the matched TCHC2 outdoor unit.', 'Twin rotary compressor', 'Twin rotary DC inverter sa katugmang TCHC2 outdoor unit.'),
      ],
      vrf: [
        f('compressor', 'Free Match multi split', 'One outdoor module runs 2 to 5 indoor units of mixed types — wall, cassette or ducted.', 'Free Match multi split', 'Isang outdoor module para sa 2 hanggang 5 indoor units.'),
        f('fan', 'Advanced 3D propeller fan', 'Top-discharge 3D propeller fan with hotel mode for quieter night running.', 'Advanced 3D propeller fan', '3D propeller fan na may hotel mode para tahimik sa gabi.'),
        f('controls', 'Refrigerant leakage alarm', 'The controller raises an alarm on refrigerant loss, and the system supports easy refrigerant recovery.', 'Refrigerant leakage alarm', 'May alarm kapag may refrigerant leak, at madali ang recovery.'),
      ],
      packaged: [
        f('blower', 'Stepless DC inverter blower', 'Three blower wheels on one stepless DC motor run the full length of the cabinet.', 'Stepless DC inverter blower', 'Tatlong blower wheel sa isang stepless DC motor.'),
        f('casing', 'Dual drainage & built-in drain pump', 'Floor-ceiling units drain from either end and carry a drain pump inside the cabinet.', 'Dual drainage at drain pump', 'Pwede sa magkabilang dulo ang drain, may pump sa loob.'),
        f('coil', 'Golden titanium fin coil', 'Anti-corrosion fin coating across the full-width evaporator.', 'Golden titanium fin coil', 'Anti-corrosion na coating sa buong haba ng evaporator.'),
      ],
    },
  },
];

/* ── Unit kinds ── */

export interface KindInfo {
  labelEn: string;
  labelTl: string;
  /** Typical parts every unit of this kind has (shown when the brand has no special entry) */
  parts: BrandFeature[];
  /** Base efficiency (CSPF for residential, EER for commercial) at eff = 1 */
  effBase: number;
  effUnit: 'CSPF' | 'EER';
  /** Base noise at lowest fan step, dBA */
  noiseBase: number;
  /** Airflow per 1,000 BTU/h, m³/h */
  airPerKbtu: number;
  /** Max fan rpm */
  rpm: number;
  /** Air throw at high fan, metres */
  throwM: number;
  commercial: boolean;
}

export const KINDS: Record<UnitKind, KindInfo> = {
  wall: {
    labelEn: 'Wall-mounted split',
    labelTl: 'Wall-mounted split',
    parts: [
      f('louver', 'Swing louver', 'Motorised flap that sweeps the airflow up and down.', 'Swing louver', 'De-motor na flap na nagwawalis ng hangin pataas-pababa.'),
      f('crossflow', 'Cross-flow fan', 'Long squirrel-cage wheel that draws air through the coil.', 'Cross-flow fan', 'Mahabang gulong na humihigop ng hangin sa coil.'),
      f('filter', 'Washable filter', 'Clean every 2 weeks for full airflow.', 'Washable filter', 'Linisin kada 2 linggo.'),
    ],
    effBase: 5.4,
    effUnit: 'CSPF',
    noiseBase: 24,
    airPerKbtu: 62,
    rpm: 1350,
    throwM: 8,
    commercial: false,
  },
  floor: {
    labelEn: 'Floor-standing tower',
    labelTl: 'Floor-standing tower',
    parts: [
      f('louver', 'Vertical swing vanes', 'Side-to-side vanes cover a wide living area.', 'Vertical swing vanes', 'Kaliwa-kanan na vane para sa malawak na sala.'),
      f('display', 'Front display', 'Large LED set-point and mode display.', 'Front display', 'Malaking LED display ng temperatura.'),
      f('filter', 'Lower intake filter', 'Return air enters at the base, through the filter.', 'Lower intake filter', 'Sa ibaba pumapasok ang hangin, dumadaan sa filter.'),
    ],
    effBase: 4.6,
    effUnit: 'CSPF',
    noiseBase: 32,
    airPerKbtu: 60,
    rpm: 1100,
    throwM: 12,
    commercial: false,
  },
  window: {
    labelEn: 'Window type',
    labelTl: 'Window type',
    parts: [
      f('grille', 'Front grille & vanes', 'Adjustable vanes direct the cold air into the room.', 'Front grille & vanes', 'Naiaayos na vane para itutok ang lamig.'),
      f('controls', 'Control panel', 'Thermostat and fan speed knobs or digital panel.', 'Control panel', 'Knob o digital na thermostat at fan speed.'),
      f('fan', 'Condenser fan', 'Rear fan throws heat outside through the side louvres.', 'Condenser fan', 'Sa likod na fan, inilalabas ang init.'),
    ],
    effBase: 3.6,
    effUnit: 'CSPF',
    noiseBase: 45,
    airPerKbtu: 48,
    rpm: 1050,
    throwM: 6,
    commercial: false,
  },
  vrf: {
    labelEn: 'VRF outdoor module',
    labelTl: 'VRF outdoor module',
    parts: [
      f('fan', 'Top-discharge fan', 'Large propeller throws heat straight up.', 'Top-discharge fan', 'Malaking propeller na paitaas ang init.'),
      f('coil', 'Three-sided coil', 'Wraps the cabinet for more heat-exchange area.', 'Three-sided coil', 'Paikot sa cabinet para mas malaking heat exchange.'),
      f('ports', 'Refrigerant ports', 'Brass service valves for the liquid and gas lines.', 'Refrigerant ports', 'Brass valve para sa liquid at gas lines.'),
    ],
    effBase: 3.9,
    effUnit: 'EER',
    noiseBase: 54,
    airPerKbtu: 95,
    rpm: 900,
    throwM: 0,
    commercial: true,
  },
  packaged: {
    labelEn: 'Floor-ceiling unit',
    labelTl: 'Floor-ceiling unit',
    parts: [
      f('louver', 'Full-length discharge louver', 'One long louver sweeps air along the whole front of the cabinet.', 'Full-length discharge louver', 'Mahabang louver sa buong harap ng cabinet.'),
      f('panel', 'Front panel & grille', 'Return air enters along the top edge, supply air leaves at the bottom.', 'Front panel at grille', 'Sa itaas pumapasok ang hangin, sa ibaba lumalabas.'),
      f('blower', 'Supply-air blower', 'Stepless DC inverter blower running the length of the unit.', 'Supply-air blower', 'Stepless DC inverter blower sa buong haba.'),
    ],
    effBase: 3.2,
    effUnit: 'EER',
    noiseBase: 62,
    airPerKbtu: 34,
    rpm: 850,
    throwM: 0,
    commercial: true,
  },
  ducted: {
    labelEn: 'Ducted indoor unit',
    labelTl: 'Ducted indoor unit',
    parts: [
      f('fan', 'Centrifugal blower', 'Pushes air through ducts to the ceiling diffusers.', 'Centrifugal blower', 'Itinutulak ang hangin sa duct papunta sa diffuser.'),
      f('filter', 'Return filter', 'Filters the return air before the coil.', 'Return filter', 'Sinasala ang balik na hangin bago ang coil.'),
      f('ports', 'Supply flange', 'Duct connection on the supply side.', 'Supply flange', 'Koneksiyon ng duct sa supply side.'),
    ],
    effBase: 3.5,
    effUnit: 'EER',
    noiseBase: 33,
    airPerKbtu: 40,
    rpm: 1200,
    throwM: 0,
    commercial: true,
  },
  cassette: {
    labelEn: '4-way ceiling cassette',
    labelTl: '4-way ceiling cassette',
    parts: [
      f('louver', 'Four-way louvers', 'Air leaves on all four sides for even coverage.', 'Four-way louvers', 'Sa apat na gilid lumalabas ang hangin.'),
      f('grille', 'Centre intake grille', 'Return air is drawn in through the centre panel.', 'Centre intake grille', 'Sa gitna humihigop ng hangin.'),
      f('sensor', 'Corner sensor', 'Occupancy and floor-temperature sensor (model dependent).', 'Corner sensor', 'Sensor ng tao at temperatura (depende sa model).'),
    ],
    effBase: 3.6,
    effUnit: 'EER',
    noiseBase: 29,
    airPerKbtu: 52,
    rpm: 1000,
    throwM: 5,
    commercial: true,
  },
};

export const CATALOG_KIND: Record<string, UnitKind> = {
  res_split_inv: 'wall',
  res_split_non_inv: 'wall',
  res_floor_mounted: 'floor',
  res_window_inv: 'window',
  com_vrf: 'vrf',
  com_packaged: 'packaged',
  com_ducted: 'ducted',
  com_cassette: 'cassette',
};

/** "1.5 HP Premium White" → 13,500 BTU/h; "7.5 TR Packaged" → 90,000 BTU/h. */
export function btuFromVariant(variant: string): number {
  const tr = variant.match(/([\d.]+)\s*TR/i);
  if (tr) return Math.round(parseFloat(tr[1]) * 12000);
  const hp = variant.match(/([\d.]+)\s*HP/i);
  return Math.round((hp ? parseFloat(hp[1]) : 1) * 9000);
}

export interface Spec {
  btu: number;
  kw: number;
  airflow: number; // m³/h at high fan
  rpm: number;
  eff: number;
  effUnit: string;
  noiseLow: number;
  noiseHigh: number;
  throwM: number;
  fanSteps: number;
  refrigerant: string;
  compressor: string;
  warranty: string;
  inverter: boolean;
}

export function specFor(kind: UnitKind, brand: Brand, variant: string, inverter: boolean): Spec {
  const k = KINDS[kind];
  const btu = btuFromVariant(variant);
  const effPenalty = inverter || k.commercial ? 1 : 0.78; // fixed-speed units rate lower
  return {
    btu,
    kw: Math.round((btu / 3412) * 10) / 10,
    airflow: Math.round((btu / 1000) * k.airPerKbtu / 10) * 10,
    rpm: Math.round(k.rpm * (brand.noise < 0 ? 0.95 : 1)),
    eff: Math.round(k.effBase * brand.eff * effPenalty * 100) / 100,
    effUnit: k.effUnit,
    noiseLow: k.noiseBase + brand.noise,
    noiseHigh: k.noiseBase + brand.noise + (k.commercial ? 8 : 16),
    throwM: k.throwM,
    fanSteps: brand.fanSteps,
    refrigerant: k.commercial ? brand.refrigerantCom : brand.refrigerantRes,
    compressor: inverter || k.commercial ? brand.compressor : 'Fixed-speed rotary',
    warranty: brand.warranty,
    inverter: inverter || kind === 'vrf',
  };
}

/** The brand's own unique parts for this kind, else the kind's standard parts. */
export function featuresFor(kind: UnitKind, brand: Brand): BrandFeature[] {
  const own = brand.features[kind];
  if (own) return own;
  // Commercial kinds fall back to the unit's own standard parts.
  return KINDS[kind].commercial ? KINDS[kind].parts : brand.features.default;
}
