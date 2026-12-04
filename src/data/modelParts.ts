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
  /* Wall-mounted split — CoolPro FreshIN 3.0 / VoxIN / BreezeIN+ / BreezeIN /
     Obsidian+. Component names follow the feature bullets on those pages. */
  wall: [
    p('panel', 'Front panel & Gentle Wind air deflector', 'Front panel at Gentle Wind air deflector'),
    p('filter', 'QuadruPuri filter set', 'QuadruPuri filter set'),
    p('louver', '4-way airflow louver', '4-way airflow louver'),
    p('coil', 'Golden titanium fin evaporator coil', 'Golden titanium fin evaporator coil'),
    p('crossflow', 'Cross-flow fan', 'Cross-flow fan'),
    p('motor', 'Stepless DC inverter fan motor', 'Stepless DC inverter fan motor'),
    p('pcb', 'High-stability DC PCB (double-sided conformal coating)', 'High-stability DC PCB'),
    p('drain', 'Condensate drain pan & hose', 'Drain pan at hose'),
    p('chassis', 'Rear chassis & mounting plate', 'Likod na chassis at mounting plate'),
  ],
  /* The matched TCL outdoor unit (e.g. the 777 × 290 × 498 condenser that
     pairs with a 1–1.5 HP FreshIN / VoxIN indoor unit). */
  outdoor: [
    p('casing', 'Outdoor cabinet', 'Outdoor cabinet'),
    p('fan', 'Advanced 3D propeller fan & guard', 'Advanced 3D propeller fan'),
    p('coil', 'Condenser coil with corrosion-proof copper U bends', 'Condenser coil, corrosion-proof copper U bends'),
    p('compressor', 'Twin rotary DC inverter compressor', 'Twin rotary DC inverter compressor'),
    p('ports', 'R32 service valves', 'R32 service valves'),
  ],
  /* Floor standing — CoolPro Industrial+ TAC-28CFV/V7 … TAC-60CFV/AG. */
  floor: [
    p('panel', 'Front panel & display', 'Front panel at display'),
    p('louver', 'Swing vanes', 'Swing vanes'),
    p('filter', 'Lower intake filter', 'Filter sa ibaba'),
    p('coil', 'Golden titanium fin evaporator coil', 'Golden titanium fin evaporator coil'),
    p('blower', 'Stepless DC inverter blower', 'Stepless DC inverter blower'),
    p('pcb', 'Full DC inverter control board', 'Full DC inverter control board'),
    p('casing', 'Cabinet & base', 'Cabinet at base'),
  ],
  /* Window type — CoolPro QuietIN / PowerIN, one chassis, indoor + outdoor
     halves in a single sleeve. */
  window: [
    p('panel', 'Front grille & control panel', 'Front grille at control panel'),
    p('filter', 'Washable filter (cleaning reminder)', 'Washable filter (may reminder)'),
    p('coil', 'Golden titanium fin evaporator coil', 'Golden titanium fin evaporator coil'),
    p('blower', 'Indoor blower wheel', 'Blower wheel'),
    p('motor', 'Dual-shaft DC fan motor', 'Dual-shaft DC motor'),
    p('fan', 'Condenser fan', 'Condenser fan'),
    p('condenser', 'Golden titanium fin condenser coil', 'Golden titanium fin condenser coil'),
    p('compressor', 'Rotary DC inverter compressor', 'Rotary DC inverter compressor'),
    p('pcb', 'High-stability DC PCB', 'High-stability DC PCB'),
    p('casing', 'Outer cabinet (sleeve)', 'Cabinet (sleeve)'),
    p('base', 'Base pan', 'Base pan'),
  ],
  /* Cassette — CoolPro Industrial+ 18TCHC/MEI2 … 60TCC/MEI2, 950 × 950 × 45
     decoration panel over an 840 × 840 body. */
  cassette: [
    p('grille', 'Centre intake grille (fresh-air friendly IDU)', 'Centre intake grille'),
    p('panel', 'Decoration panel & 4-way louvers', 'Decoration panel at 4-way louvers'),
    p('filter', 'Washable filter', 'Filter'),
    p('fan', 'Turbo fan on stepless DC inverter motor', 'Turbo fan, stepless DC inverter motor'),
    p('coil', 'Square evaporator coil', 'Square evaporator coil'),
    p('casing', 'Body, drain pan & built-in drain pump', 'Body, drain pan at built-in drain pump'),
  ],
  /* Ducted — CoolPro Industrial+ 18TCHC/KNG2 … 42TCHC/KNG2, external static
     pressure adjustable to 120 Pa. */
  ducted: [
    p('top', 'Top access cover', 'Top access cover'),
    p('filter', 'Return-air filter', 'Return-air filter'),
    p('coil', 'Evaporator coil', 'Evaporator coil'),
    p('blower', 'Twin centrifugal blowers (stepless DC inverter)', 'Twin centrifugal blowers'),
    p('controls', 'Control box & static pressure setting', 'Control box at static pressure setting'),
    p('ports', 'Supply-air flange', 'Supply-air flange'),
    p('casing', 'Galvanised casing & built-in drain pump', 'Galvanised casing at built-in drain pump'),
  ],
  /* Multi split outdoor — CoolPro Industrial+ FMA-14I2HD/DVO … FMA-45I5HD/DVO,
     one module serving 2 to 5 indoor units. */
  vrf: [
    p('top', 'Top cover & fan guard', 'Top cover at fan guard'),
    p('fan', 'Advanced 3D propeller fan', 'Advanced 3D propeller fan'),
    p('panel', 'Front service panel', 'Front service panel'),
    p('coil', 'Condenser coil', 'Condenser coil'),
    p('compressor', 'Twin rotary DC inverter compressor', 'Twin rotary DC inverter compressor'),
    p('controls', 'Inverter PCB & refrigerant leakage alarm', 'Inverter PCB at refrigerant leakage alarm'),
    p('ports', 'Branch service valves (1 to 5 IDU)', 'Branch service valves (1 hanggang 5 IDU)'),
    p('frame', 'Base frame & rear panel', 'Base frame at likod na panel'),
  ],
  /* Floor ceiling — CoolPro Industrial+ 18TCHC/CHI2 … 60TCC/CHI2. The 3D model
     for this kind is the packaged-style body. */
  packaged: [
    p('top', 'Top cover', 'Top cover'),
    p('panel', 'Front panel & discharge grille', 'Front panel at discharge grille'),
    p('louver', 'Full-length discharge louver', 'Full-length discharge louver'),
    p('filter', 'Return-air filter', 'Return-air filter'),
    p('coil', 'Golden titanium fin evaporator coil', 'Golden titanium fin evaporator coil'),
    p('blower', 'Supply-air blower (stepless DC inverter)', 'Supply-air blower'),
    p('controls', 'Control box & display', 'Control box at display'),
    p('casing', 'Cabinet, dual drainage & built-in drain pump', 'Cabinet, dual drainage at drain pump'),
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
