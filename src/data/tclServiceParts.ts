/* ============================================================================
   TCL exploded-view parts lists — transcribed from TCL's own documents.

   Sources (supplied by the owner, kept off the site):
   • "TCL Multi Inverter Air Conditioner Service Manual", §6 "Explosion view
     and parts" — printed pages 16–26. Covers the wall-split indoor units
     FMA-09/12CHSD/DVI, the cassette indoor units FMA-09/12/18CRD/DVI(Q4), the
     ducted indoor units FMA-09/12/18D5RD/DVI and the multi-split outdoor
     units FMA-18I2HD/DVO, FMA-27I3HD/DVO and FMA-32I4HD/DVO.
   • "TCL Split Type Air Conditioner Instruction Manual" (TAC-10CSD), "Names
     of parts", printed page 4 — the owner-facing names, no part numbers.

   Every No., Part No., Part Name and Q'ty below is copied as printed,
   including TCL's own spelling ("chasiss", "expand valve") and the rows the
   manual marks "Not shown in explosion view". A "/" part number is printed
   as "/" in the manual and is shown as "—".

   `mesh` ties a row to the sub-assembly of our 3D model it belongs to, so a
   row can light up its part on the exploded model. It is our mapping, not
   TCL's; rows with no `mesh` are not modelled (remote, carton, foam, …).

   The supplied manuals do not cover window, floor-standing or floor-ceiling
   units, the Industrial+ single-split cassette / ducted units, or the
   FMA-14I2HD and FMA-45I5HD outdoor units. For those, the panel shows the
   nearest TCL table as a construction reference and says so, and never
   presents its part numbers as that model's own.
   ============================================================================ */

import type { UnitKind } from './airconBrands';

export interface TclPartRow {
  /** Number in TCL's explosion view, as printed ("20" can cover two lines) */
  no: string;
  /** TCL part number, or null where the manual prints "/" */
  partNo: string | null;
  /** Part name exactly as printed */
  name: string;
  /** Quantity as printed; null where the manual prints "/" */
  qty: number | null;
  /** The manual's "Not shown in explosion view" remark */
  notShown?: boolean;
  /** Our 3D sub-assembly this row belongs to */
  mesh?: string;
}

export type TclFigure = 'indoor' | 'outdoor';

export interface TclPartTable {
  id: string;
  /** Short title for the picker, e.g. "FMA-18I2HD/DVO" */
  title: string;
  figure: TclFigure;
  /** Models this exact table is printed for */
  models: string[];
  /** Which of our unit kinds it is the construction reference for */
  kinds: (UnitKind | 'outdoor')[];
  /** Where it is printed */
  source: { doc: 'service' | 'owner'; page: number; heading: string };
  /** True when the table carries TCL part numbers */
  hasPartNos: boolean;
  /** For multi-split outdoor units: indoor units it can serve */
  branches?: number;
  rows: TclPartRow[];
}

export const TCL_DOCS = {
  service: 'TCL Multi Inverter Air Conditioner Service Manual',
  owner: 'TCL Split Type Air Conditioner Instruction Manual (TAC-10CSD)',
} as const;

const r = (no: string | number, partNo: string | null, name: string, qty: number | null, mesh?: string, notShown = false): TclPartRow => ({
  no: String(no),
  partNo,
  name,
  qty,
  ...(mesh ? { mesh } : {}),
  ...(notShown ? { notShown } : {}),
});
/** Row the manual marks "Not shown in explosion view" */
const ns = (no: string | number, partNo: string | null, name: string, qty: number | null) => r(no, partNo, name, qty, undefined, true);

/* ── Wall split indoor — FMA-09CHSD/DVI (p.16) and FMA-12CHSD/DVI (p.17).
      The two tables are identical except for the indoor carton. ─────────── */

function wallIndoor(model: string, page: number, carton: string): TclPartTable {
  return {
    id: `wall-${model}`,
    title: model,
    figure: 'indoor',
    models: [model],
    kinds: ['wall'],
    source: { doc: 'service', page, heading: `Indoor Unit – ${model}` },
    hasPartNos: true,
    rows: [
      r(1, '41106-002236', 'Front Panel', 1, 'panel'),
      r(2, '42008-000037', 'Air Filter', 2, 'filter'),
      r(3, '41106-002371', 'Face Frame', 1, 'panel'),
      r(4, '41201-000068', 'Electrical Box Cover', 1, 'pcb'),
      r(5, '31102-000084', 'Display PCB', 1, 'pcb'),
      r(6, '42003-000001', 'Display PCB Box', 1, 'pcb'),
      r(7, '92011-002804', 'Evaporator', 1, 'coil'),
      r(8, '41108-000066', 'Screw Cover', 1, 'panel'),
      r(9, '42004-000039', 'Cross Fan', 1, 'crossflow'),
      r(10, '42007-000001', 'Bearing Mount', 1, 'crossflow'),
      r(11, '22001-000262', 'Indoor Motor', 1, 'motor'),
      r(12, '41101-000242', 'In And Out Pipe Fixer', 1, 'coil'),
      r(13, '42003-000060', 'Indoor Motor Cover', 1, 'motor'),
      r(14, '41105-000104', 'Electrical Box', 1, 'pcb'),
      r(15, '31101-000186', 'Main PCB', 1, 'pcb'),
      r(16, null, 'Transformer', null, 'pcb'),
      r(17, '42001-000103', 'Cable Clamp', 1, 'pcb'),
      r(18, '22001-000313', 'Vane Motor', 1, 'louver'),
      r(19, '41199-002735', 'Base', 1, 'chassis'),
      r(20, '41101-000081', 'Vertical Vane Assembly', 2, 'louver'),
      r(21, '41103-000225', 'Vane', 1, 'louver'),
      r(22, '41109-000042', 'Installation Plate', 1, 'chassis'),
      ns(23, '10104-100014', 'Indoor Sensor Assembly', 1),
      ns(24, '22013-000777', 'Remote Controller', 1),
      ns(25, carton, 'Indoor Carton', 1),
      ns(26, '41110-000221', 'Left Foaming', 1),
      ns(27, '41110-000260', 'Right Foaming', 1),
    ],
  };
}

/* ── Cassette indoor — FMA-09/12/18CRD/DVI(Q4), pp.18–20, identical tables ── */

const CASSETTE_CRD: TclPartTable = {
  id: 'cassette-CRD',
  title: 'FMA-09/12/18CRD/DVI(Q4)',
  figure: 'indoor',
  models: ['FMA-09CRD/DVI(Q4)', 'FMA-12CRD/DVI(Q4)', 'FMA-18CRD/DVI(Q4)'],
  kinds: ['cassette'],
  source: { doc: 'service', page: 18, heading: 'Indoor Unit – FMA-09CRD/DVI(Q4)' },
  hasPartNos: true,
  rows: [
    r(1, null, 'indoor chasiss', 1, 'casing'),
    r(2, '22001-000197', 'indoor motor', 1, 'fan'),
    r(3, '230701325', 'indoor fan', 1, 'fan'),
    r(4, null, 'base of evaporator', 1, 'coil'),
    r(5, null, 'evaporator', 1, 'coil'),
    r(6, null, 'capacitor of indoor motor', 1, 'casing'),
    r(7, '11304-100017', 'terminal', 1, 'casing'),
    r(8, null, 'drain pan', 1, 'casing'),
    r(9, 'A2007-000108', 'panel', 1, 'panel'),
    r(10, null, 'vane', 4, 'panel'),
    r(11, '32801-000002', 'display PCB', 1, 'panel'),
    r(12, '230901537', 'swing motor', 1, 'panel'),
    r(13, '22011-000001', 'Inductor', 1, 'casing'),
    r(14, '31101-000604', 'Indoor main  PCB', 1, 'casing'),
    r(15, '230901539', 'pump', 1, 'casing'),
    r(16, '230901538', 'water level switch', 1, 'casing'),
    ns(17, '22013-000777', 'remote controller', 1),
    ns(18, '10104-100052', 'Indoor pipe sensor', 1),
    ns(19, '10104-100051', 'Indoor room sensor', 1),
  ],
};

/* ── Ducted indoor — FMA-09/12D5RD/DVI (pp.21–22) and FMA-18D5RD/DVI (p.23).
      On the 09/12 tables one part number, 41304-000022, is printed across
      rows 3 and 4 (foam shells + indoor fan). ─────────────────────────────── */

const DUCT_D5RD_0912: TclPartTable = {
  id: 'ducted-D5RD-0912',
  title: 'FMA-09/12D5RD/DVI',
  figure: 'indoor',
  models: ['FMA-09D5RD/DVI', 'FMA-12D5RD/DVI'],
  kinds: ['ducted'],
  source: { doc: 'service', page: 21, heading: 'Indoor Unit – FMA-09D5RD/DVI' },
  hasPartNos: true,
  rows: [
    r(1, '41399-000037', 'Median plate', 1, 'casing'),
    r(2, '41205-000112', 'Left  plate assembly', 1, 'casing'),
    r(3, '41304-000022', 'Up foam shell', 2, 'blower'),
    r(3, '41304-000022', 'Down foam shell', 2, 'blower'),
    r(4, '41304-000022', 'Indoor fan', 2, 'blower'),
    r(5, '22001-000173', 'Indoor fan motor', 1, 'blower'),
    r(6, '41214-000173', 'Supporter for fan motor', 1, 'blower'),
    r(7, '41214-000252', 'Air inlet plate', 1, 'filter'),
    r(8, '230801031', 'Base plate', 1, 'casing'),
    r(9, '41308-000006', 'Drain tray assembly', 1, 'casing'),
    r(10, '41105-000107', 'Electronic box', 1, 'controls'),
    r(11, '41205-000008', 'Right plate assembly', 1, 'casing'),
    r(12, '92011-003045', 'Evaporator subassembly', 1, 'coil'),
    r(13, '41399-000008', 'Top cover', 1, 'top'),
    ns(14, '31101-000604', 'Main pcb', 1),
    ns(15, '32901-000002', 'Display PCB', 1),
    ns(16, '22013-000777', 'Remote Controller', 1),
    ns(17, '10104-100051', 'Room sensor', 1),
    ns(18, '10104-100049', 'Pipe sensor', 1),
  ],
};

const DUCT_D5RD_18: TclPartTable = {
  id: 'ducted-D5RD-18',
  title: 'FMA-18D5RD/DVI',
  figure: 'indoor',
  models: ['FMA-18D5RD/DVI'],
  kinds: ['ducted'],
  source: { doc: 'service', page: 23, heading: 'Indoor Unit – FMA-18D5RD/DVI' },
  hasPartNos: true,
  rows: [
    r(1, '41399-000036', 'Median plate', 1, 'casing'),
    r(2, '41205-000112', 'Left  plate assembly', 1, 'casing'),
    r(3, '41214-000704', 'Up foam shell', 2, 'blower'),
    r(3, '41214-000705', 'Down foam shell', 2, 'blower'),
    r(4, '42004-000149', 'Indoor fan', 2, 'blower'),
    r(5, '22001-000173', 'Indoor fan motor', 1, 'blower'),
    r(6, '41214-000174', 'Supporter for fan motor', 1, 'blower'),
    r(7, '41214-000253', 'Air inlet plate', 1, 'filter'),
    r(8, '230801032', 'Base plate', 1, 'casing'),
    r(9, '41308-000007', 'Drain tray assembly', 1, 'casing'),
    r(10, '41105-000107', 'Electronic box', 1, 'controls'),
    r(11, '41205-000008', 'Right plate assembly', 1, 'casing'),
    r(12, '92011-003075', 'Evaporator subassembly', 1, 'coil'),
    r(13, '41399-000007', 'Top cover', 1, 'top'),
    ns(14, '31101-000604', 'Main pcb', 1),
    ns(15, '32901-000002', 'Display PCB', 1),
    ns(16, '22013-000777', 'Remote Controller', 1),
    ns(17, '10104-100051', 'Room sensor', 1),
    ns(18, '10104-100049', 'Pipe sensor', 1),
  ],
};

/* ── Multi-split outdoor — FMA-18I2HD/DVO (p.24), FMA-27I3HD/DVO (p.25),
      FMA-32I4HD/DVO (p.26). Same explosion drawing, numbered 1–24; the 3D
      outdoor model is built from exactly these sub-assemblies. ─────────── */

const OUT_18I2: TclPartTable = {
  id: 'out-FMA-18I2HD',
  title: 'FMA-18I2HD/DVO',
  figure: 'outdoor',
  models: ['FMA-18I2HD/DVO'],
  kinds: ['vrf', 'outdoor'],
  source: { doc: 'service', page: 24, heading: 'Outdoor Unit – FMA-18I2HD/DVO' },
  hasPartNos: true,
  branches: 2,
  rows: [
    r(1, '42011-000118', 'Grille', 1, 'grille'),
    r(2, '41207-000022', 'Top cover', 1, 'top'),
    r(3, '92011-000676', 'Condenser', 1, 'coil'),
    r(4, '41203-000043', 'Outdoor motor supporter', 1, 'motor'),
    r(5, '22001-000042', 'Outdoor motor', 1, 'motor'),
    r(6, '42004-000071', 'Propeller fan', 1, 'fan'),
    r(7, '41205-000128', 'Left grille supporter', 2, 'grille'),
    r(8, '41206-000036', 'Front plate', 2, 'panel'),
    r(9, '42011-000086', 'Fan guard', 1, 'guard'),
    r(10, '92014-000353', 'Compressor', 1, 'compressor'),
    r(11, '92008-000209', '4-way valve', 1, 'valve4'),
    r(12, '92007-000942', '4-way valve assembly', 1, 'valve4'),
    r(13, '41202-000029', 'Base', 1, 'base'),
    r(14, '41205-000053', 'Right plate', 1, 'side'),
    r(15, '92008-000152', 'Two-way valve', 2, 'ports'),
    r(16, '41204-000025', 'Valve supporter', 1, 'ports'),
    r(17, '92008-000150', 'Three-way valve', 2, 'ports'),
    r(18, '41201-000005', 'Electrical box cover', 1, 'controls'),
    r(19, '42001-000110', 'Cable clamp', 2, 'controls'),
    r(20, '11304-100061', 'Terminal', 1, 'controls'),
    r(20, '11304-100029', 'Terminal', 2, 'controls'),
    r(21, '31201-000924', 'Outdoor PCB assembly', 1, 'controls'),
    r(22, '22011-000014', 'Inductor', 1, 'controls'),
    r(23, '92007-003062', 'Electronic expand valve assembly', 1, 'eev'),
    r(24, '41208-000161', 'Partition plate', 1, 'partition'),
    ns(25, '10104-100044', 'Sensor Assembly', 1),
    ns(26, '10104-100037', 'Discharge Temp. sensor', 1),
    ns(27, 'A1401-000014', 'Base carton', 1),
    ns(28, 'A1201-009327', 'Cabinet carton', 1),
    ns(29, 'A1202-000028', 'Base foaming', 1),
    ns(30, '41213-000021', 'Cover foaming', 1),
  ],
};

const OUT_27I3: TclPartTable = {
  id: 'out-FMA-27I3HD',
  title: 'FMA-27I3HD/DVO',
  figure: 'outdoor',
  models: ['FMA-27I3HD/DVO'],
  kinds: ['vrf', 'outdoor'],
  source: { doc: 'service', page: 25, heading: 'Outdoor Unit – FMA-27I3HD/DVO' },
  hasPartNos: true,
  branches: 3,
  rows: [
    r(1, '42011-000111', 'Grille', 1, 'grille'),
    r(2, '41207-000020', 'Top cover', 1, 'top'),
    r(3, '92011-000655', 'Condenser', 1, 'coil'),
    r(4, '41203-000041', 'Outdoor motor supporter', 1, 'motor'),
    r(5, '22001-000083', 'Outdoor motor', 1, 'motor'),
    r(6, '42004-000069', 'Propeller fan', 1, 'fan'),
    r(7, '41205-000127', 'Left grille supporter', 1, 'grille'),
    r(8, '41206-000033', 'Front plate', 1, 'panel'),
    r(9, '42011-000087', 'Fan guard', 1, 'guard'),
    r(10, '92014-000357', 'Compressor', 1, 'compressor'),
    r(11, '92008-000207', '4-way valve', 1, 'valve4'),
    r(12, '92007-000952', '4-way valve assembly', 1, 'valve4'),
    r(13, '41299-001314', 'Base', 1, 'base'),
    r(14, '41205-000051', 'Right plate', 1, 'side'),
    r(15, '92008-000152', 'Two-way valve', 3, 'ports'),
    r(16, '41204-000023', 'Valve supporter', 1, 'ports'),
    r(17, '92008-000150', 'Three-way valve', 3, 'ports'),
    r(18, '41201-000001', 'Electrical box cover', 1, 'controls'),
    r(19, '42001-000046', 'Cable clamp', 1, 'controls'),
    r(19, '42001-000109', 'Cable clamp', 1, 'controls'),
    r(20, '11304-100029', 'Terminal', 1, 'controls'),
    r(20, '11304-100061', 'Terminal', 1, 'controls'),
    r(21, '31201-000938', 'Outdoor PCB assembly', 1, 'controls'),
    r(22, '22011-000004', 'Inductor', 1, 'controls'),
    r(23, '92007-003061', 'Electronic expand valve', 1, 'eev'),
    r(24, '41208-000160', 'Partition plate', 1, 'partition'),
    ns(25, '10104-100040', 'Sensor assembly', 1),
    ns(26, 'A2005-000489', 'Base carton', 1),
    ns(27, 'A1201-009328', 'Cabinet carton', 1),
    ns(28, 'A1204-000102', 'Base foaming', 1),
    ns(29, '41214-000571', 'Cover foaming', 1),
  ],
};

const OUT_32I4: TclPartTable = {
  id: 'out-FMA-32I4HD',
  title: 'FMA-32I4HD/DVO',
  figure: 'outdoor',
  models: ['FMA-32I4HD/DVO'],
  kinds: ['vrf', 'outdoor'],
  source: { doc: 'service', page: 26, heading: 'Outdoor Unit – FMA-32I4HD/DVO' },
  hasPartNos: true,
  branches: 4,
  rows: [
    r(1, '42011-000121', 'Grille', 1, 'grille'),
    r(2, '41399-000010', 'Top cover', 1, 'top'),
    r(3, '92011-001724', 'Condenser', 1, 'coil'),
    r(4, '41203-000027', 'Outdoor motor supporter', 1, 'motor'),
    r(5, '22001-000070', 'Outdoor motor', 1, 'motor'),
    r(6, '42004-000095', 'Propeller fan', 1, 'fan'),
    r(7, '41205-000123', 'Left grille supporter', 1, 'grille'),
    r(8, '41206-000021', 'Front plate', 1, 'panel'),
    r(9, '42011-000103', 'Fan guard', 1, 'guard'),
    r(10, '92014-000465', 'Compressor', 1, 'compressor'),
    r(11, '92008-000207', '4-way valve', 1, 'valve4'),
    r(12, '92007-000939', '4-way valve assembly', 1, 'valve4'),
    r(13, '41202-000207', 'Base', 1, 'base'),
    r(14, '41205-000050', 'Right plate', 1, 'side'),
    r(15, '41204-000009', 'Valve supporter', 1, 'ports'),
    r(16, '92008-000152', 'Two-way valve', 4, 'ports'),
    r(17, '92008-000150', 'Three-way valve', 4, 'ports'),
    r(18, '41201-000001', 'Electrical box cover', 1, 'controls'),
    r(19, '42001-000109', 'Cable clamp', 1, 'controls'),
    r(20, '11304-100029', 'Terminal', 1, 'controls'),
    r(20, '11304-100061', 'Terminal', 1, 'controls'),
    r(21, '31201-000940', 'Outdoor PCB assembly', 1, 'controls'),
    r(22, '22011-000015', 'Inductor', 1, 'controls'),
    r(23, '92007-003057', 'Electronic expand valve', 1, 'eev'),
    r(24, '41208-000162', 'Partition plate', 1, 'partition'),
    ns(25, '10104-100046', 'Sensor assembly', 1),
    ns(26, 'A1201-009329', 'Cabinet carton', 1),
    ns(27, 'A1402-000028', 'Left foaming', 1),
    ns(28, 'A1402-000027', 'Right foaming', 1),
  ],
};

/* ── Residential split, owner's manual "Names of parts" (TAC-10CSD, p.4).
      No part numbers are printed; the numbers are the manual's callouts. ── */

const TAC_NAMES_INDOOR: TclPartTable = {
  id: 'tac-names-indoor',
  title: 'TAC-10CSD · names of parts',
  figure: 'indoor',
  models: [],
  kinds: ['wall'],
  source: { doc: 'owner', page: 4, heading: 'Names of parts – Indoor unit' },
  hasPartNos: false,
  rows: [
    r(1, null, 'Front panel', 1, 'panel'),
    r(2, null, 'Air filter', 2, 'filter'),
    r(3, null, 'Optional filter (if installed)', null, 'filter'),
    r(4, null, 'LED Display', 1, 'panel'),
    r(5, null, 'Signal receiver', 1, 'panel'),
    r(6, null, 'Terminal block cover', 1, 'pcb'),
    r(7, null, 'Ionizer generator (if installed)', null),
    r(8, null, 'Deflectors', null, 'louver'),
    r(9, null, 'Emergency button', 1, 'pcb'),
    r(10, null, 'Indoor unit rating label (Stick position optional)', 1),
    r(11, null, 'Airflow direction louver', 1, 'louver'),
    r(12, null, 'Remote controller', 1),
  ],
};

const TAC_NAMES_OUTDOOR: TclPartTable = {
  id: 'tac-names-outdoor',
  title: 'TAC-10CSD · names of parts',
  figure: 'outdoor',
  models: [],
  kinds: ['outdoor'],
  source: { doc: 'owner', page: 4, heading: 'Names of parts – Outdoor unit' },
  hasPartNos: false,
  rows: [
    r(13, null, 'Air outlet grille', 1, 'guard'),
    r(14, null, 'Outdoor unit rating label', 1),
    r(15, null, 'Terminal block cover', 1, 'controls'),
    r(16, null, 'Gas valve', 1, 'ports'),
    r(17, null, 'Liquid valve', 1, 'ports'),
  ],
};

export const TCL_PART_TABLES: TclPartTable[] = [
  wallIndoor('FMA-09CHSD/DVI', 16, 'A1101-008680'),
  wallIndoor('FMA-12CHSD/DVI', 17, 'A1101-008681'),
  TAC_NAMES_INDOOR,
  CASSETTE_CRD,
  DUCT_D5RD_0912,
  DUCT_D5RD_18,
  OUT_18I2,
  OUT_27I3,
  OUT_32I4,
  TAC_NAMES_OUTDOOR,
];

export function tclTable(id: string): TclPartTable | undefined {
  return TCL_PART_TABLES.find((t) => t.id === id);
}

/** Every TCL table that documents this kind of unit (or the split outdoor unit). */
export function tclTablesFor(kind: UnitKind | 'outdoor'): TclPartTable[] {
  return TCL_PART_TABLES.filter((t) => t.kinds.includes(kind));
}

/* ── Choosing the table for a model ─────────────────────────────────────── */

export interface TclMatch {
  table: TclPartTable;
  /** The table is printed for this exact model */
  exact: boolean;
}

/** Normalise "FMA-12CHSD/XA731" → "FMA-12CHSD" for family matching. */
const family = (m: string) => m.split('/')[0].trim().toUpperCase();

/**
 * The best TCL table for a model.
 *   • exact model printed in a table           → that table, exact
 *   • same family (FMA-12CHSD/XA731 ↔ /DVI)    → that table, reference
 *   • otherwise the table of the same kind nearest in capacity, reference
 * `hp` picks the nearest outdoor table (≤2 HP → FMA-18I2HD, 3 HP → 27I3HD,
 * bigger → 32I4HD); for ducted, ≥1.5 HP → the 18K table.
 */
export function tclTableForModel(kind: UnitKind | 'outdoor', model: string | undefined, hp: number): TclMatch | null {
  const tables = tclTablesFor(kind).filter((t) => t.hasPartNos);
  if (!tables.length) return null;
  if (model) {
    const exact = tables.find((t) => t.models.includes(model));
    if (exact) return { table: exact, exact: true };
    const fam = tables.find((t) => t.models.some((m) => family(m) === family(model)));
    if (fam) return { table: fam, exact: false };
  }
  if (kind === 'vrf' || kind === 'outdoor') {
    const id = hp <= 2 ? 'out-FMA-18I2HD' : hp <= 3 ? 'out-FMA-27I3HD' : 'out-FMA-32I4HD';
    return { table: tables.find((t) => t.id === id) ?? tables[0], exact: false };
  }
  if (kind === 'ducted') {
    return { table: tables.find((t) => t.id === (hp >= 1.5 ? 'ducted-D5RD-18' : 'ducted-D5RD-0912')) ?? tables[0], exact: false };
  }
  if (kind === 'wall') {
    return { table: tables.find((t) => t.id === (hp >= 1.5 ? 'wall-FMA-12CHSD/DVI' : 'wall-FMA-09CHSD/DVI')) ?? tables[0], exact: false };
  }
  return { table: tables[0], exact: false };
}

/** TCL explosion numbers that sit on one of our 3D sub-assemblies, e.g. ["7", "12"]. */
export function tclNumbersFor(table: TclPartTable | undefined, mesh: string): string[] {
  if (!table) return [];
  const out: string[] = [];
  for (const row of table.rows) if (row.mesh === mesh && !out.includes(row.no)) out.push(row.no);
  return out;
}
