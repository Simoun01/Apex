/* ============================================================================
   Parts manifest — the sub-assemblies each 3D model is built from, in the
   order they come apart in the exploded view.

   It lives in the data layer, with no three.js import, so pages that only need
   to price or list a unit (the showroom hero, a quote) can use it without
   pulling in the 3D bundle. `src/components/scene/airconModels.tsx` re-exports
   it, and its ids must stay in step with the <Part id="…"> ids in that file.
   ============================================================================ */

import type { UnitKind } from './airconBrands';
import { partPrice } from './partPrices';

/* ── Parts list per model ───────────────────────────────────────────────────
   The same sub-assemblies the models above are built from, in the order they
   come apart. Used for the exploded-view parts list (quantity + indicative
   price) in the inspector. Keep in step with the <Part id="…"> ids.
   ──────────────────────────────────────────────────────────────────────── */

export interface ModelPart {
  id: string;
  en: string;
  tl: string;
}

const p = (id: string, en: string, tl = en): ModelPart => ({ id, en, tl });

export const MODEL_PARTS: Record<string, ModelPart[]> = {
  /* Wall-mounted split — names follow TCL's wall-split explosion (Service
     Manual p.16, FMA-09CHSD/DVI); each sub-assembly groups the TCL rows it
     holds (see src/data/tclServiceParts.ts for the numbered rows). */
  wall: [
    p('panel', 'Front panel & face frame', 'Front panel at face frame'),
    p('filter', 'Air filter', 'Air filter'),
    p('louver', 'Vane, vertical vane assembly & vane motor', 'Vane, vertical vane at vane motor'),
    p('coil', 'Evaporator', 'Evaporator'),
    p('crossflow', 'Cross fan & bearing mount', 'Cross fan at bearing mount'),
    p('motor', 'Indoor motor & motor cover', 'Indoor motor at motor cover'),
    p('pcb', 'Electrical box, main PCB & display PCB', 'Electrical box, main PCB at display PCB'),
    p('drain', 'Drain pan (moulded into the base)', 'Drain pan (kasama ng base)'),
    p('chassis', 'Base & installation plate', 'Base at installation plate'),
  ],
  /* Split-type outdoor unit — built from TCL's outdoor explosion (Service
     Manual pp.24–26), numbered 1–24 in that drawing. */
  outdoor: [
    p('guard', 'Fan guard', 'Fan guard'),
    p('panel', 'Front plate', 'Front plate'),
    p('fan', 'Propeller fan', 'Propeller fan'),
    p('motor', 'Outdoor motor & motor supporter', 'Outdoor motor at supporter'),
    p('top', 'Top cover', 'Top cover'),
    p('controls', 'Electrical box & outdoor PCB assembly', 'Electrical box at outdoor PCB'),
    p('eev', 'Electronic expansion valve assembly', 'Electronic expansion valve'),
    p('valve4', '4-way valve assembly', '4-way valve assembly'),
    p('ports', 'Two-way & three-way valves', 'Two-way at three-way valves'),
    p('side', 'Right plate', 'Right plate'),
    p('compressor', 'Compressor', 'Compressor'),
    p('partition', 'Partition plate', 'Partition plate'),
    p('coil', 'Condenser', 'Condenser'),
    p('grille', 'Grille & left grille supporter', 'Grille at left grille supporter'),
    p('base', 'Base', 'Base'),
  ],
  /* Floor standing — CoolPro Industrial+ TAC-28CFV/V7 … TAC-60CFV/AG. No TCL
     explosion was supplied for this series; names use TCL's service-manual
     vocabulary. */
  floor: [
    p('panel', 'Front panel & display', 'Front panel at display'),
    p('louver', 'Vanes & swing motor', 'Vanes at swing motor'),
    p('filter', 'Air filter', 'Air filter'),
    p('coil', 'Evaporator', 'Evaporator'),
    p('blower', 'Indoor fan & indoor motor', 'Indoor fan at indoor motor'),
    p('pcb', 'Electrical box & main PCB', 'Electrical box at main PCB'),
    p('casing', 'Cabinet & base', 'Cabinet at base'),
  ],
  /* Window type — CoolPro QuietIN / PowerIN, one chassis. No TCL explosion
     was supplied; names use TCL's service-manual vocabulary. */
  window: [
    p('panel', 'Front panel', 'Front panel'),
    p('filter', 'Air filter', 'Air filter'),
    p('coil', 'Evaporator', 'Evaporator'),
    p('blower', 'Indoor fan', 'Indoor fan'),
    p('motor', 'Fan motor (dual shaft)', 'Fan motor (dual shaft)'),
    p('fan', 'Propeller fan', 'Propeller fan'),
    p('condenser', 'Condenser', 'Condenser'),
    p('compressor', 'Compressor', 'Compressor'),
    p('pcb', 'Electrical box & main PCB', 'Electrical box at main PCB'),
    p('casing', 'Cabinet', 'Cabinet'),
    p('base', 'Base', 'Base'),
  ],
  /* Cassette — names follow TCL's cassette explosion (Service Manual p.18,
     FMA-09CRD/DVI(Q4)). The intake grille and filter sit in TCL's #9 panel. */
  cassette: [
    p('grille', 'Intake grille (part of the panel)', 'Intake grille (bahagi ng panel)'),
    p('panel', 'Panel, vanes, display PCB & swing motor', 'Panel, vanes, display PCB at swing motor'),
    p('filter', 'Air filter (behind the grille)', 'Air filter (likod ng grille)'),
    p('fan', 'Indoor fan & indoor motor', 'Indoor fan at indoor motor'),
    p('coil', 'Evaporator & base of evaporator', 'Evaporator at base of evaporator'),
    p('casing', 'Chassis, drain pan, pump & main PCB', 'Chassis, drain pan, pump at main PCB'),
  ],
  /* Ducted — names follow TCL's duct explosion (Service Manual pp.21–23,
     FMA-09/12/18D5RD/DVI). */
  ducted: [
    p('top', 'Top cover', 'Top cover'),
    p('filter', 'Air inlet plate', 'Air inlet plate'),
    p('coil', 'Evaporator subassembly', 'Evaporator subassembly'),
    p('blower', 'Indoor fans, foam shells & fan motor', 'Indoor fans, foam shells at fan motor'),
    p('controls', 'Electronic box', 'Electronic box'),
    p('ports', 'Supply-air outlet', 'Supply-air outlet'),
    p('casing', 'Base plate, side plates & drain tray', 'Base plate, side plates at drain tray'),
  ],
  /* Multi split outdoor — CoolPro Industrial+ FMA-14I2HD/DVO … FMA-45I5HD/DVO.
     Same TCL outdoor explosion as the split outdoor unit, with one valve
     pair per indoor unit it serves. */
  vrf: [
    p('guard', 'Fan guard', 'Fan guard'),
    p('panel', 'Front plate', 'Front plate'),
    p('fan', 'Propeller fan', 'Propeller fan'),
    p('motor', 'Outdoor motor & motor supporter', 'Outdoor motor at supporter'),
    p('top', 'Top cover', 'Top cover'),
    p('controls', 'Electrical box & outdoor PCB assembly', 'Electrical box at outdoor PCB'),
    p('eev', 'Electronic expansion valve assembly', 'Electronic expansion valve'),
    p('valve4', '4-way valve assembly', '4-way valve assembly'),
    p('ports', 'Two-way & three-way valves (one pair per indoor unit)', 'Two-way at three-way valves (isang pares bawat indoor)'),
    p('side', 'Right plate', 'Right plate'),
    p('compressor', 'Compressor', 'Compressor'),
    p('partition', 'Partition plate', 'Partition plate'),
    p('coil', 'Condenser', 'Condenser'),
    p('grille', 'Grille & left grille supporter', 'Grille at left grille supporter'),
    p('base', 'Base', 'Base'),
  ],
  /* Floor ceiling — CoolPro Industrial+ 18TCHC/CHI2 … 60TCC/CHI2. No TCL
     explosion was supplied; names use TCL's service-manual vocabulary. */
  packaged: [
    p('top', 'Top cover', 'Top cover'),
    p('panel', 'Front panel & outlet grille', 'Front panel at outlet grille'),
    p('louver', 'Vane & swing motor', 'Vane at swing motor'),
    p('filter', 'Air filter', 'Air filter'),
    p('coil', 'Evaporator', 'Evaporator'),
    p('blower', 'Indoor fans & indoor motor', 'Indoor fans at indoor motor'),
    p('controls', 'Electrical box & display', 'Electrical box at display'),
    p('casing', 'Cabinet, drain pan & pump', 'Cabinet, drain pan at pump'),
  ],
};

/** Kinds that are half of a split system: priced together with an outdoor condenser. */
export const SPLIT_KINDS: UnitKind[] = ['wall', 'floor'];
/** Indoor-only commercial kinds whose condensing unit is quoted separately. */
export const NEEDS_SEPARATE_OUTDOOR: UnitKind[] = ['cassette', 'ducted', 'packaged'];

export interface Tally {
  low: number;
  high: number;
  /** Distinct part types counted */
  lines: number;
  /** Individual pieces counted (quantities added up) */
  pieces: number;
}

/**
 * Complete indicative parts tally for one product: every part of the unit,
 * multiplied by its quantity — plus the outdoor condenser for a split system,
 * because a split is two machines and pricing only half of it would mislead.
 */
export function unitTally(kind: string, variant?: string): Tally {
  const figures = [kind, ...(SPLIT_KINDS.includes(kind as UnitKind) ? ['outdoor'] : [])];
  const t: Tally = { low: 0, high: 0, lines: 0, pieces: 0 };
  for (const fk of figures) {
    for (const part of MODEL_PARTS[fk] ?? []) {
      const price = partPrice(fk, part.id, variant);
      if (!price) continue;
      t.low += price.low * price.qty;
      t.high += price.high * price.qty;
      t.lines += 1;
      t.pieces += price.qty;
    }
  }
  return t;
}
