/* ============================================================================
   Room-size guide — sample rooms of a house and an office, the cooling load
   each one needs, and which TCL CoolPro models cover it.

   The load method is a transparent rule of thumb for the Philippines, written
   out so a visitor (and the owner) can check it:

     envelope  = floor area × 550 BTU/h per m²          (roof, walls, glass,
                 × 1.15 for west sun, × 0.9 if shaded)     2.7 m ceiling)
               × ceiling height / 2.7 m
     people    = 450 BTU/h per occupant                    (seated, sensible + latent)
     equipment = 3.412 BTU/h per watt                      (PCs, TV, lights, servers)
     total     = (envelope + people + equipment) × margin, rounded to 100

   It is an estimate for choosing a size, not a heat-load calculation; the
   site survey confirms it. Model capacities are TCL's published rated
   capacities (src/data/tclCatalog.ts), kJ/h converted at 0.9478 BTU/h per kJ/h.
   ============================================================================ */

import type { UnitKind } from './airconBrands';
import { TCL_SERIES, btuOf } from './tclCatalog';
import type { TclModel, TclSeries } from './tclCatalog';

export type RoomGroup = 'home' | 'office';
export type Sun = 'shaded' | 'normal' | 'west';

export interface L3 {
  en: string;
  tl: string;
  zh: string;
}

export interface RoomPreset {
  id: string;
  group: RoomGroup;
  name: L3;
  /** Plan position and size, metres (x across, y down the page) */
  x: number;
  y: number;
  w: number;
  d: number;
  /** Usual number of people in the room when it is cooled */
  people: number;
  /** Heat from equipment and lighting, watts */
  equipW: number;
  /** What that equipment is, in words */
  equipNote: L3;
  sun: Sun;
  /** Extra safety margin (server rooms run 24/7 and must not run flat out) */
  margin?: number;
  /** Rooms that are not normally air-conditioned (kitchen, T&B, pantry) */
  notCooled?: boolean;
  note?: L3;
}

const l = (en: string, tl: string, zh: string): L3 => ({ en, tl, zh });

/* ── Sample house: one storey, 10 × 9 m = 90 m² ─────────────────────────── */

const HOME: RoomPreset[] = [
  { id: 'master', group: 'home', name: l('Master bedroom', 'Master bedroom', '主卧'), x: 0, y: 0, w: 4, d: 4, people: 2, equipW: 150, equipNote: l('TV and lights', 'TV at ilaw', '电视与照明'), sun: 'normal' },
  { id: 'bed2', group: 'home', name: l('Bedroom', 'Kwarto', '次卧'), x: 4, y: 0, w: 3, d: 4, people: 2, equipW: 100, equipNote: l('Lights and a fan', 'Ilaw at electric fan', '照明与风扇'), sun: 'normal' },
  { id: 'study', group: 'home', name: l("Kid's room", 'Kwarto ng bata', '儿童房'), x: 7, y: 0, w: 3, d: 3, people: 1, equipW: 250, equipNote: l('Laptop, monitor and desk lamp', 'Laptop, monitor at lampara', '笔记本电脑、显示器与台灯'), sun: 'normal' },
  { id: 'tb', group: 'home', name: l('T&B', 'CR', '卫生间'), x: 7, y: 3, w: 3, d: 1, people: 0, equipW: 0, equipNote: l('—', '—', '—'), sun: 'normal', notCooled: true },
  { id: 'living', group: 'home', name: l('Living room', 'Sala', '客厅'), x: 0, y: 4, w: 5, d: 5, people: 4, equipW: 400, equipNote: l('TV, sound system and lights', 'TV, sound system at ilaw', '电视、音响与照明'), sun: 'west', note: l('West-facing: the afternoon sun adds 15%.', 'Nakaharap sa kanluran: +15% dahil sa araw sa hapon.', '朝西：午后日晒增加 15%。') },
  { id: 'dining', group: 'home', name: l('Dining', 'Kainan', '餐厅'), x: 5, y: 4, w: 3, d: 5, people: 6, equipW: 200, equipNote: l('Lights; hot food at meals', 'Ilaw at mainit na pagkain', '照明；用餐时的热食'), sun: 'normal' },
  { id: 'kitchen', group: 'home', name: l('Kitchen', 'Kusina', '厨房'), x: 8, y: 4, w: 2, d: 5, people: 0, equipW: 0, equipNote: l('—', '—', '—'), sun: 'normal', notCooled: true },
];

/* ── Sample office: 16 × 10 m = 160 m² ──────────────────────────────────── */

const OFFICE: RoomPreset[] = [
  { id: 'reception', group: 'office', name: l('Reception & lobby', 'Reception at lobby', '前台与大堂'), x: 0, y: 0, w: 5, d: 4, people: 4, equipW: 400, equipNote: l('PC, display screen and lights', 'PC, display at ilaw', '电脑、显示屏与照明'), sun: 'west', note: l('Glass shopfront facing west.', 'Salaming harapan, nakaharap sa kanluran.', '朝西的玻璃门面。') },
  { id: 'conference', group: 'office', name: l('Conference room', 'Conference room', '会议室'), x: 0, y: 4, w: 5, d: 6, people: 14, equipW: 900, equipNote: l('Projector / TV, laptops and lights', 'Projector/TV, laptop at ilaw', '投影仪／电视、笔记本与照明'), sun: 'normal' },
  { id: 'open', group: 'office', name: l('Open office (16 staff)', 'Open office (16 staff)', '开放办公区（16 人）'), x: 5, y: 0, w: 8, d: 10, people: 16, equipW: 3200, equipNote: l('16 PCs (150 W each) and 10 W/m² lighting', '16 PC (150 W bawat isa) at ilaw', '16 台电脑（每台 150 W）与 10 W/m² 照明'), sun: 'normal', note: l('Big rooms are cooled by several units, so the air reaches every desk.', 'Ang malaking kwarto ay pinapalamig ng ilang unit para abot ang lamig sa bawat mesa.', '大空间由多台机组共同制冷，冷风才能覆盖每张工位。') },
  { id: 'manager', group: 'office', name: l("Manager's office", 'Opisina ng manager', '经理办公室'), x: 13, y: 0, w: 3, d: 4, people: 3, equipW: 300, equipNote: l('PC, printer and lights', 'PC, printer at ilaw', '电脑、打印机与照明'), sun: 'normal' },
  { id: 'server', group: 'office', name: l('Server / IT room', 'Server / IT room', '机房'), x: 13, y: 4, w: 3, d: 3, people: 0, equipW: 2500, equipNote: l('Server rack, switches and UPS (2.5 kW)', 'Server rack, switch at UPS (2.5 kW)', '服务器机柜、交换机与 UPS（2.5 kW）'), sun: 'shaded', margin: 1.2, note: l('Runs 24/7: sized 20% up, and two units in rotation are safer.', '24/7 ang takbo: +20% ang laki, at mas ligtas ang dalawang unit na salitan.', '全天候运行：容量上浮 20%，两台轮换运行更稳妥。') },
  { id: 'pantry', group: 'office', name: l('Pantry', 'Pantry', '茶水间'), x: 13, y: 7, w: 3, d: 3, people: 0, equipW: 0, equipNote: l('—', '—', '—'), sun: 'normal', notCooled: true },
];

export const ROOM_PRESETS: Record<RoomGroup, RoomPreset[]> = { home: HOME, office: OFFICE };

export const PLAN_SIZE: Record<RoomGroup, { w: number; d: number }> = {
  home: { w: 10, d: 9 },
  office: { w: 16, d: 10 },
};

/* ── Load ────────────────────────────────────────────────────────────────── */

export const LOAD_RULES = {
  btuPerSqm: 550,
  btuPerPerson: 450,
  btuPerWatt: 3.412,
  refCeiling: 2.7,
  sun: { shaded: 0.9, normal: 1, west: 1.15 } as Record<Sun, number>,
};

export interface RoomInput {
  sqm: number;
  people: number;
  equipW: number;
  sun: Sun;
  ceiling: number;
  margin?: number;
}

export interface RoomLoad {
  envelope: number;
  people: number;
  equipment: number;
  /** After the margin, rounded to 100 BTU/h */
  total: number;
}

export function roomLoad(i: RoomInput): RoomLoad {
  const envelope = i.sqm * LOAD_RULES.btuPerSqm * LOAD_RULES.sun[i.sun] * (i.ceiling / LOAD_RULES.refCeiling);
  const people = i.people * LOAD_RULES.btuPerPerson;
  const equipment = i.equipW * LOAD_RULES.btuPerWatt;
  const total = Math.round(((envelope + people + equipment) * (i.margin ?? 1)) / 100) * 100;
  return { envelope: Math.round(envelope), people: Math.round(people), equipment: Math.round(equipment), total };
}

export function inputOf(r: RoomPreset): RoomInput {
  return { sqm: r.w * r.d, people: r.people, equipW: r.equipW, sun: r.sun, ceiling: 2.7, margin: r.margin };
}

/* ── Picking TCL models ─────────────────────────────────────────────────── */

export interface UnitPick {
  series: TclSeries;
  model: TclModel;
  /** Identical units needed */
  units: number;
  /** Rated capacity of all units together, BTU/h */
  btu: number;
  /** Load ÷ capacity, 0..1 — 0.7–1.0 is a good fit */
  loadShare: number;
}

/** A unit should not run flat out on the hottest afternoon: the room's load
 *  may use at most 90% of the rated capacity (10% headroom). */
export const HEADROOM = 0.9;

/** Kinds offered per setting, in the order they are shown. */
export const KINDS_FOR: Record<RoomGroup, UnitKind[]> = {
  home: ['wall', 'window', 'floor'],
  office: ['wall', 'cassette', 'ducted', 'floor', 'packaged'],
};

/**
 * For each TCL series of `kind`: the smallest number of identical units (up to
 * `maxUnits`) that covers the load with 10% headroom, then the smallest model
 * that does it.
 * Models marked "coming soon" are skipped.
 */
export function picksForKind(load: number, kind: UnitKind, maxUnits = 4): UnitPick[] {
  const out: UnitPick[] = [];
  for (const series of TCL_SERIES.filter((s) => s.kind === kind)) {
    const models = series.models.filter((m) => !m.comingSoon).sort((a, b) => btuOf(a) - btuOf(b));
    for (let n = 1; n <= maxUnits; n++) {
      const m = models.find((x) => btuOf(x) * n * HEADROOM >= load);
      if (m) {
        out.push({ series, model: m, units: n, btu: btuOf(m) * n, loadShare: load / (btuOf(m) * n) });
        break;
      }
    }
  }
  return out.sort((a, b) => a.units - b.units || a.btu - b.btu);
}

/** The headline recommendation: fewest units first, then the smallest capacity. */
export function bestPick(load: number, kinds: UnitKind[]): UnitPick | null {
  const all = kinds.flatMap((k) => picksForKind(load, k));
  all.sort((a, b) => a.units - b.units || a.btu - b.btu);
  return all[0] ?? null;
}

/* ── Whole house on one multi-split outdoor unit ────────────────────────── */

/** Wall indoor units of the multi-split range (model list supplied by TCL),
 *  with their nominal class read from the model name (09 → 9,000 BTU/h). */
export const MULTI_WALL_INDOOR = [
  { model: 'FMA-09CHSD/XA731', btu: 9000 },
  { model: 'FMA-12CHSD/XA731', btu: 12000 },
  { model: 'FMA-18CHSD/XA731', btu: 18000 },
];

export interface MultiPlan {
  outdoor: TclModel | null;
  /** Indoor units it can serve, from TCL's "1 to N" */
  ports: number;
  total: number;
  indoor: { roomId: string; model: string | null; btu: number; load: number }[];
  /** Why there is no single-outdoor answer, if any */
  problem?: 'too-many-rooms' | 'too-much-load' | 'room-too-big';
}

export function portsOf(m: TclModel): number {
  return Number(m.label?.match(/1 to (\d)/)?.[1] ?? 1);
}

export function multiSplitPlan(rooms: { id: string; load: number }[]): MultiPlan {
  const series = TCL_SERIES.find((s) => s.id === 'industrial-multi');
  const indoor = rooms.map((r) => {
    const iu = MULTI_WALL_INDOOR.find((x) => x.btu >= r.load) ?? null;
    return { roomId: r.id, model: iu?.model ?? null, btu: iu?.btu ?? 0, load: r.load };
  });
  const total = rooms.reduce((a, r) => a + r.load, 0);
  const base = { indoor, total, ports: 0, outdoor: null };
  if (!series || !rooms.length) return base;
  if (indoor.some((i) => !i.model)) return { ...base, problem: 'room-too-big' };
  const odus = series.models.slice().sort((a, b) => btuOf(a) - btuOf(b));
  if (rooms.length > Math.max(...odus.map(portsOf))) return { ...base, problem: 'too-many-rooms' };
  const odu = odus.find((m) => portsOf(m) >= rooms.length && btuOf(m) >= total);
  if (!odu) return { ...base, problem: 'too-much-load' };
  return { ...base, outdoor: odu, ports: portsOf(odu) };
}
