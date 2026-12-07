import { Html, OrbitControls, ContactShadows } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Boxes, CalendarCheck, Gauge, RotateCcw, Tag, Wind, X, Zap } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { RefObject } from 'react';
import * as THREE from 'three';
import { BRANDS, CATALOG_KIND, KINDS, featuresFor, specFor } from '../../data/airconBrands';
import type { Brand, BrandId, PartId, UnitKind } from '../../data/airconBrands';
import { EQUIPMENT_CATALOG } from '../../data/hvacData';
import { partPrice, peso, priceLineTotal, priceRange } from '../../data/partPrices';
import { btuOf, hpFromVariant, modelForHp, seriesFor } from '../../data/tclCatalog';
import { TCL_PRICE_LIST_DATE, php, tclPrice } from '../../data/tclPrices';
import { MODEL_PARTS, NEEDS_SEPARATE_OUTDOOR, SPLIT_KINDS } from '../../data/modelParts';
import { useHVACStore } from '../../store/useHVACStore';
import { ExplodeProvider, InteractionCtx, MODELS, OutdoorCondenser, StudioEnvironment } from '../scene/airconModels';
import { TCL_DOCS, tclTable, tclTableForModel, tclTablesFor } from '../../data/tclServiceParts';
import type { TclFigure, TclPartTable } from '../../data/tclServiceParts';
import { usePartGuide } from '../../store/usePartGuide';
import type { ExplodeRef, Motion, MotionRef, V3 } from '../scene/airconModels';
import { isZh, tr } from '../../i18n/tr';

/* ============================================================================
   3D aircon inspector.
   A clicked showroom unit flies to the front as a real 3D model the visitor
   can turn around. Brand tabs re-skin it and change the spec sheet; the fan
   speed control drives the fans and the airflow; each brand's unique parts
   are numbered on the model and glow when picked.
   ============================================================================ */

export interface InspectTarget {
  catalogId: string;
  variant: string;
  /** Where the unit sits on screen, so the model flies out from it */
  origin: { x: number; y: number };
  /** Kept for callers; TCL is the only brand Apex carries */
  brandId?: BrandId;
  /** Open straight into the exploded view */
  exploded?: boolean;
  /** Open on this TCL series and exact model (e.g. from the room-size guide) */
  seriesId?: string;
  model?: string;
}

/** "990 × 910 × 340" → [0.99, 0.91, 0.34] metres */
function mmToM(sizeMm?: string): V3 | null {
  if (!sizeMm) return null;
  const n = sizeMm.split(/[×x]/).map((v) => parseFloat(v) / 1000);
  return n.length === 3 && n.every((v) => v > 0) ? [n[0], n[1], n[2]] : null;
}

/* ============================================================================
   Part anchors — every unit faces +z, centred on the origin, about 1.2 m across.
   ANCHORS place the glowing highlight for each part (models: ../scene/airconModels).
   ============================================================================ */

type Anchor = { p: V3; s: V3 };

const ANCHORS: Record<UnitKind, Partial<Record<PartId | 'body', Anchor>>> = {
  wall: {
    body: { p: [0, 0, 0], s: [0.92, 0.313, 0.208] },
    louver: { p: [0, -0.13, 0.105], s: [0.88, 0.05, 0.06] },
    crossflow: { p: [0, -0.075, 0.05], s: [0.84, 0.09, 0.09] },
    filter: { p: [0, 0.15, 0.0], s: [0.88, 0.03, 0.2] },
    display: { p: [0.3, 0.012, 0.112], s: [0.09, 0.09, 0.03] },
    sensor: { p: [-0.33, -0.03, 0.115], s: [0.055, 0.055, 0.035] },
    coil: { p: [0, 0.04, 0.01], s: [0.86, 0.14, 0.14] },
    compressor: { p: [0.78, -0.72, -0.5], s: [0.2, 0.24, 0.2] },
    fan: { p: [0.72, -0.73, -0.41], s: [0.26, 0.26, 0.05] },
  },
  floor: {
    body: { p: [0, 0, 0], s: [0.549, 1.853, 0.419] },
    louver: { p: [0, 0.44, 0.2], s: [0.42, 0.62, 0.06] },
    display: { p: [0, 0.86, 0.2], s: [0.22, 0.08, 0.04] },
    filter: { p: [0, -0.52, 0.2], s: [0.46, 0.56, 0.05] },
    sensor: { p: [0.18, 0.86, 0.2], s: [0.06, 0.06, 0.04] },
    crossflow: { p: [0, 0.44, 0.06], s: [0.3, 0.62, 0.12] },
    coil: { p: [0, -0.1, 0], s: [0.46, 0.5, 0.26] },
    compressor: { p: [0.98, -0.6, -0.55], s: [0.2, 0.24, 0.2] },
    fan: { p: [0.78, -0.58, -0.39], s: [0.3, 0.3, 0.05] },
  },
  window: {
    body: { p: [0, 0, 0], s: [0.66, 0.44, 0.72] },
    grille: { p: [-0.07, 0.04, 0.36], s: [0.46, 0.34, 0.04] },
    louver: { p: [-0.07, 0.12, 0.36], s: [0.46, 0.16, 0.05] },
    controls: { p: [0.24, 0.02, 0.36], s: [0.13, 0.36, 0.04] },
    display: { p: [0.24, 0.13, 0.36], s: [0.1, 0.06, 0.04] },
    sensor: { p: [0.24, -0.12, 0.36], s: [0.08, 0.08, 0.04] },
    filter: { p: [-0.07, -0.08, 0.34], s: [0.46, 0.14, 0.04] },
    fan: { p: [0, 0, -0.36], s: [0.42, 0.38, 0.05] },
    compressor: { p: [0.18, -0.12, -0.18], s: [0.16, 0.18, 0.16] },
    coil: { p: [0, 0, 0.26], s: [0.6, 0.38, 0.06] },
    crossflow: { p: [-0.07, 0.04, 0.26], s: [0.3, 0.3, 0.1] },
  },
  /* FMA multi-split cabinet, 990 × 910 × 340 mm: fan chamber on the left,
     compressor bay on the right (TCL outdoor explosion, Service Manual p.26). */
  vrf: {
    body: { p: [0, 0, 0], s: [0.99, 0.91, 0.34] },
    fan: { p: [-0.178, 0, 0.17], s: [0.56, 0.56, 0.06] },
    coil: { p: [-0.03, 0, -0.14], s: [0.95, 0.84, 0.04] },
    compressor: { p: [0.33, -0.2, -0.02], s: [0.2, 0.34, 0.18] },
    ports: { p: [0.51, -0.32, -0.06], s: [0.05, 0.22, 0.12] },
    controls: { p: [0.317, 0.39, 0.01], s: [0.33, 0.07, 0.25] },
    panel: { p: [-0.178, 0, 0.17], s: [0.63, 0.91, 0.02] },
  },
  packaged: {
    body: { p: [0, 0, 0], s: [1.275, 0.235, 0.675] },
    panel: { p: [0, 0, 0.318], s: [1.275, 0.235, 0.05] },
    louver: { p: [0, -0.072, 0.33], s: [1.15, 0.06, 0.07] },
    filter: { p: [0, 0.1, -0.18], s: [1.12, 0.03, 0.3] },
    coil: { p: [0, 0.005, -0.12], s: [1.14, 0.18, 0.14] },
    blower: { p: [0, -0.015, 0.1], s: [1.0, 0.16, 0.16] },
    controls: { p: [0.58, 0.0, 0.18], s: [0.12, 0.14, 0.14] },
    fan: { p: [0, -0.015, 0.1], s: [1.0, 0.16, 0.16] },
    compressor: { p: [0, 0.005, -0.12], s: [1.14, 0.18, 0.14] },
  },
  ducted: {
    body: { p: [0, 0, 0], s: [1.14, 0.34, 0.74] },
    fan: { p: [0, 0, 0.36], s: [0.9, 0.24, 0.06] },
    ports: { p: [0, 0, 0.4], s: [1.0, 0.28, 0.06] },
    filter: { p: [0, 0, -0.37], s: [1.0, 0.28, 0.05] },
    coil: { p: [0, 0, 0.1], s: [1.0, 0.26, 0.12] },
    controls: { p: [0.53, 0.0, 0.1], s: [0.06, 0.2, 0.2] },
  },
  cassette: {
    body: { p: [0, 0, 0], s: [0.95, 0.29, 0.95] },
    louver: { p: [0, 0.14, 0], s: [0.86, 0.04, 0.86] },
    grille: { p: [0, 0.15, 0], s: [0.42, 0.03, 0.42] },
    sensor: { p: [0.34, 0.15, 0.34], s: [0.08, 0.04, 0.08] },
    filter: { p: [0, 0.1, 0], s: [0.4, 0.03, 0.4] },
    display: { p: [0.34, 0.15, 0.34], s: [0.08, 0.04, 0.08] },
    fan: { p: [0, 0.0, 0], s: [0.5, 0.1, 0.5] },
    coil: { p: [0, -0.02, 0], s: [0.7, 0.14, 0.7] },
  },
};

/* ── Airflow ─────────────────────────────────────────────────────────────────
   Three roles, so the visitor can see where air goes in and where it comes out:
     intake  — warm room air (or outdoor air) drawn INTO the unit, through the
               filter / intake grille. Particles travel toward the machine.
     supply  — cold, dehumidified air blown back into the room.
     reject  — the heat taken out of the room, thrown off the condenser.
   ──────────────────────────────────────────────────────────────────────── */

type FlowRole = 'intake' | 'supply' | 'reject';

interface Stream {
  from: V3;
  spread: V3;
  dir: V3;
  role: FlowRole;
  /** Put a floating label on this stream (one per role is enough) */
  tag?: boolean;
}

const ROLE_COLOR: Record<FlowRole, string> = {
  intake: '#a5b4c8',
  supply: '#7dd3fc',
  reject: '#fb923c',
};

const FLOW: Record<UnitKind, Stream[]> = {
  wall: [
    { from: [0, 0.3, -0.02], spread: [0.84, 0.02, 0.16], dir: [0, -1, 0], role: 'intake', tag: true },
    { from: [0, -0.13, 0.14], spread: [0.8, 0.01, 0.02], dir: [0, -0.5, 1], role: 'supply', tag: true },
    { from: [0.82, -0.72, -0.62], spread: [0.18, 0.2, 0.01], dir: [0, 0, -1], role: 'intake' },
    { from: [0.62, -0.7, -0.27], spread: [0.15, 0.15, 0.01], dir: [0, 0.2, 1], role: 'reject', tag: true },
  ],
  floor: [
    { from: [0, -0.5, 0.46], spread: [0.42, 0.26, 0.02], dir: [0, 0, -1], role: 'intake', tag: true },
    { from: [0, 0.42, 0.18], spread: [0.34, 0.5, 0.01], dir: [0, 0.05, 1], role: 'supply', tag: true },
    { from: [0.83, -0.6, -0.39], spread: [0.15, 0.15, 0.01], dir: [0, 0.2, 1], role: 'reject', tag: true },
  ],
  window: [
    { from: [-0.07, -0.1, 0.56], spread: [0.42, 0.08, 0.02], dir: [0, 0.05, -1], role: 'intake', tag: true },
    { from: [-0.07, 0.12, 0.37], spread: [0.4, 0.1, 0.01], dir: [0, 0.15, 1], role: 'supply', tag: true },
    { from: [0.38, 0, -0.1], spread: [0.02, 0.2, 0.3], dir: [-1, 0, 0], role: 'intake' },
    { from: [0, 0, -0.37], spread: [0.3, 0.25, 0.01], dir: [0, 0.1, -1], role: 'reject', tag: true },
  ],
  vrf: [
    { from: [0, 0.05, -0.36], spread: [0.8, 0.7, 0.02], dir: [0, 0, 1], role: 'intake', tag: true },
    { from: [-0.62, 0.05, 0], spread: [0.02, 0.7, 0.24], dir: [1, 0, 0], role: 'intake' },
    { from: [-0.178, 0, 0.22], spread: [0.4, 0.4, 0.01], dir: [0, 0, 1], role: 'reject', tag: true },
  ],
  packaged: [
    { from: [0.95, -0.1, 0.3], spread: [0.02, 0.3, 0.5], dir: [-1, 0, 0], role: 'intake', tag: true },
    { from: [0, 0.44, -0.14], spread: [1.1, 0.01, 0.4], dir: [0, 1, 0], role: 'reject', tag: true },
    { from: [0.45, -0.25, 0.62], spread: [0.3, 0.2, 0.01], dir: [0, -0.2, 1], role: 'supply', tag: true },
  ],
  ducted: [
    { from: [0, 0, -0.56], spread: [0.9, 0.22, 0.02], dir: [0, 0, 1], role: 'intake', tag: true },
    { from: [0, 0, 0.42], spread: [0.86, 0.18, 0.01], dir: [0, 0, 1], role: 'supply', tag: true },
  ],
  cassette: [
    { from: [0, 0.38, 0], spread: [0.34, 0.02, 0.34], dir: [0, -1, 0], role: 'intake', tag: true },
    { from: [0, 0.13, 0.33], spread: [0.5, 0.01, 0.01], dir: [0, 0.6, 1], role: 'supply', tag: true },
    { from: [0, 0.13, -0.33], spread: [0.5, 0.01, 0.01], dir: [0, 0.6, -1], role: 'supply' },
    { from: [0.33, 0.13, 0], spread: [0.01, 0.01, 0.5], dir: [1, 0.6, 0], role: 'supply' },
    { from: [-0.33, 0.13, 0], spread: [0.01, 0.01, 0.5], dir: [-1, 0.6, 0], role: 'supply' },
  ],
};

const ROLE_TEXT: Record<FlowRole, { en: string; tl: string; zh: string }> = {
  intake: { en: 'Intake · warm room air in', tl: 'Intake · pasok na maligamgam na hangin', zh: '进风 · 吸入室内热空气' },
  supply: { en: 'Outlet · cold air out', tl: 'Labasan · lumalabas na malamig na hangin', zh: '出风 · 送出冷风' },
  reject: { en: 'Condenser · hot air thrown out', tl: 'Condenser · init na itinatapon palabas', zh: '冷凝器 · 排出热空气' },
};

/** Floating tags on the model showing where air goes in and comes out. */
function AirTags({ kind, pinRoot }: { kind: UnitKind; pinRoot: RefObject<HTMLDivElement | null> }) {
  const seen = new Set<FlowRole>();
  return (
    <>
      {FLOW[kind].map((s, i) => {
        if (!s.tag || seen.has(s.role)) return null;
        seen.add(s.role);
        const t = ROLE_TEXT[s.role];
        // Sit the tag a little way along the stream, clear of the casing.
        const at: V3 = [s.from[0] + s.dir[0] * 0.22, s.from[1] + s.dir[1] * 0.22 + 0.03, s.from[2] + s.dir[2] * 0.22];
        return (
          <Html key={`${s.role}${i}`} position={at} center zIndexRange={[28, 0]} portal={pinRoot as RefObject<HTMLElement>} style={{ pointerEvents: 'none' }}>
            <span className="ai-flowtag" data-role={s.role}>
              <i aria-hidden="true" style={{ background: ROLE_COLOR[s.role] }} />
              {tr(t.en, t.tl, t.zh)}
            </span>
          </Html>
        );
      })}
    </>
  );
}

function Airflow({ kind, motionRef }: { kind: UnitKind; motionRef: MotionRef }) {
  const N = 70;
  const streams = FLOW[kind];
  const groups = useMemo(
    () =>
      streams.map((s) => {
        const pos = new Float32Array(N * 3);
        const life = new Float32Array(N).map(() => Math.random());
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const dir = new THREE.Vector3(...s.dir).normalize();
        const seeds = Array.from({ length: N }, () => [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]);
        return { s, pos, life, geo, dir, seeds };
      }),
    [kind], // eslint-disable-line react-hooks/exhaustive-deps
  );
  useEffect(() => () => groups.forEach((g) => g.geo.dispose()), [groups]);
  useFrame((_, dt) => {
    const sp = motionRef.current.speed;
    groups.forEach(({ s, pos, life, geo, dir, seeds }) => {
      for (let i = 0; i < N; i++) {
        life[i] += dt * (0.25 + sp * 0.9);
        if (life[i] > 1) life[i] -= 1;
        const t = life[i];
        const reach = 0.25 + sp * 0.9;
        const [a, b, c] = seeds[i];
        pos[i * 3] = s.from[0] + a * s.spread[0] + dir.x * t * reach + a * t * 0.15;
        pos[i * 3 + 1] = s.from[1] + b * s.spread[1] + dir.y * t * reach + (s.role === 'supply' ? -t * t * 0.08 : 0);
        pos[i * 3 + 2] = s.from[2] + c * s.spread[2] + dir.z * t * reach + c * t * 0.15;
      }
      geo.attributes.position.needsUpdate = true;
    });
  });
  return (
    <>
      {groups.map(({ s, geo }, i) => (
        <points key={i} geometry={geo}>
          <pointsMaterial
            size={s.role === 'intake' ? 0.014 : 0.018}
            color={ROLE_COLOR[s.role]}
            transparent
            opacity={s.role === 'intake' ? 0.6 : 0.75}
            depthWrite={false}
            sizeAttenuation
          />
        </points>
      ))}
    </>
  );
}

/* ── Part highlight + numbered pins ── */

function Highlight({ a, color }: { a: Anchor; color: string }) {
  const ref = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.opacity = 0.18 + (Math.sin(clock.elapsedTime * 4) + 1) * 0.12;
  });
  return (
    <group position={a.p}>
      <mesh renderOrder={10}>
        <boxGeometry args={[a.s[0] + 0.02, a.s[1] + 0.02, a.s[2] + 0.02]} />
        <meshBasicMaterial ref={ref} color={color} transparent opacity={0.3} depthWrite={false} depthTest={false} />
      </mesh>
      <lineSegments renderOrder={11}>
        <edgesGeometry args={[new THREE.BoxGeometry(a.s[0] + 0.03, a.s[1] + 0.03, a.s[2] + 0.03)]} />
        <lineBasicMaterial color={color} depthTest={false} transparent />
      </lineSegments>
    </group>
  );
}

function anchorOf(kind: UnitKind, part: PartId): Anchor {
  return ANCHORS[kind][part] ?? ANCHORS[kind].body!;
}

/** Fit the model: big units scale down so every kind fills the view about the same. */
function fitScale(kind: UnitKind) {
  const b = ANCHORS[kind].body!.s;
  const extra = kind === 'wall' || kind === 'floor' ? 1.35 : 1;
  return (kind === 'wall' || kind === 'floor' ? 1.45 : 1.2) / (Math.max(b[0] * extra, b[1], b[2]) || 1);
}

/** Scale for the split outdoor unit when it is the figure on stage (777 mm wide). */
const OUTDOOR_FIT = 1.2 / 0.777;

function Stage({ kind, figure, brand, motionRef, explodeRef, exploded, en, parts, picked, onPick, labelOf, pinRoot, variant, showFlow, styleId, sizeMm, branches, selectedPart, onPartPick, tcl }: { pinRoot: RefObject<HTMLDivElement | null>; kind: UnitKind; figure: TclFigure; brand: Brand; motionRef: MotionRef; explodeRef: ExplodeRef; exploded: boolean; en: boolean; parts: PartId[]; picked: number | null; onPick: (i: number) => void; labelOf: (i: number) => string; variant: string; showFlow: boolean; styleId?: string; sizeMm?: string; branches?: number; selectedPart: string | null; onPartPick: (partId: string) => void; tcl?: TclPartTable }) {
  /* A split system is two machines. In the exploded view the visitor can
     switch the stage to the outdoor unit and take it apart on its own. */
  const outdoorFigure = figure === 'outdoor' && SPLIT_KINDS.includes(kind);
  const figureKind = outdoorFigure ? 'outdoor' : kind;
  const Model = outdoorFigure ? OutdoorCondenser : MODELS[kind];
  // Outdoor cabinets come apart in every direction, so they zoom out further.
  const explodedZoom = outdoorFigure || kind === 'vrf' ? 0.6 : 0.72;
  const s = (outdoorFigure ? OUTDOOR_FIT : fitScale(kind)) * (exploded ? explodedZoom : 1);
  const lift = kind === 'wall' && !outdoorFigure ? 0.25 : 0;
  const assembledIndoor = !exploded && !outdoorFigure;
  /* The FMA cabinet is drawn at its selected model's size; scale the pin
     anchors (written for the 990 × 910 × 340 cabinet) to match. */
  const vrfSize = kind === 'vrf' ? mmToM(sizeMm) : null;
  const k3: V3 = vrfSize ? [vrfSize[0] / 0.99, vrfSize[1] / 0.91, vrfSize[2] / 0.34] : [1, 1, 1];
  const anchorAt = (part: PartId): Anchor => {
    const a = anchorOf(kind, part);
    return { p: [a.p[0] * k3[0], a.p[1] * k3[1], a.p[2] * k3[2]], s: [a.s[0] * k3[0], a.s[1] * k3[1], a.s[2] * k3[2]] };
  };
  const bodyFront = (ANCHORS[kind].body!.p[2] + ANCHORS[kind].body!.s[2] / 2) * k3[2];
  return (
    <group scale={s} position={[assembledIndoor ? (kind === 'wall' ? -0.5 : kind === 'floor' ? -0.35 : 0) : 0, assembledIndoor ? lift : 0, 0]}>
      <InteractionCtx.Provider
        value={{
          selected: selectedPart,
          onPick: (partId) => {
            onPartPick(partId);
            usePartGuide.getState().show({ kind: figureKind, brandId: brand.id, partId, variant });
          },
        }}
      >
        <ExplodeProvider explodeRef={explodeRef} labels={exploded} en={en} spread={1.5} kind={figureKind} variant={variant} prices tcl={tcl}>
          <Model brand={brand} motionRef={motionRef} companion={!exploded && !outdoorFigure} styleId={styleId} sizeMm={sizeMm} branches={branches} />
        </ExplodeProvider>
      </InteractionCtx.Provider>
      {assembledIndoor && showFlow && <Airflow kind={kind} motionRef={motionRef} />}
      {assembledIndoor && showFlow && <AirTags kind={kind} pinRoot={pinRoot} />}
      {assembledIndoor && picked !== null && <Highlight a={anchorAt(parts[picked])} color={brand.accent} />}
      {assembledIndoor && parts.map((part, i) => {
        const a = anchorAt(part);
        return (
          <Html key={`${part}${i}`} position={[a.p[0], a.p[1] + Math.min(a.s[1] / 2, 0.06), Math.max(a.p[2] + a.s[2] / 2, bodyFront) + 0.03]} center zIndexRange={[30, 0]} portal={pinRoot as RefObject<HTMLElement>}>
            <button
              type="button"
              className={`ai-pin${picked === i ? ' is-on' : ''}`}
              style={{ ['--ai-accent' as string]: brand.accent }}
              onClick={() => onPick(i)}
              aria-label={labelOf(i)}
              aria-pressed={picked === i}
            >
              {i + 1}
            </button>
          </Html>
        );
      })}
    </group>
  );
}

/* ============================================================================
   Dialog
   ============================================================================ */

export default function AirconInspector({ target, onClose }: { target: InspectTarget; onClose: () => void }) {
  const language = useHVACStore((s) => s.language);
  const setQuoteModalOpen = useHVACStore((s) => s.setQuoteModalOpen);
  const reduce = useReducedMotion();
  const en = language === 'en';

  const item = EQUIPMENT_CATALOG.find((e) => e.id === target.catalogId);
  const kind: UnitKind = CATALOG_KIND[target.catalogId] ?? 'wall';
  const k = KINDS[kind];
  const [brandId] = useState<BrandId>('tcl');
  const brand = BRANDS.find((b) => b.id === brandId)!;

  /* TCL sells several series for each kind of unit, and each series has its
     own model table. The visitor picks the series, then the exact model; the
     spec sheet below then shows that model's published figures rather than a
     generic estimate. */
  const allSeries = seriesFor(kind);
  const [seriesId, setSeriesId] = useState(
    target.seriesId && allSeries.some((x) => x.id === target.seriesId) ? target.seriesId : (allSeries[0]?.id ?? ''),
  );
  const series = allSeries.find((x) => x.id === seriesId) ?? allSeries[0];
  const [modelName, setModelName] = useState(
    target.model && series?.models.some((m) => m.model === target.model)
      ? target.model
      : series
        ? modelForHp(series, hpFromVariant(target.variant)).model
        : '',
  );
  const model = series?.models.find((m) => m.model === modelName) ?? (series ? modelForHp(series, hpFromVariant(target.variant)) : undefined);
  const spec = specFor(kind, brand, target.variant, item?.inverter ?? kind !== 'window');
  // Only parts this unit actually has; top up with the unit's standard parts.
  const features = (() => {
    const own = featuresFor(kind, brand).filter((f) => ANCHORS[kind][f.part]);
    for (const f of k.parts) if (own.length < 3 && !own.some((o) => o.part === f.part)) own.push(f);
    return own;
  })();
  const [picked, setPicked] = useState<number | null>(0);
  const [level, setLevel] = useState(Math.ceil(spec.fanSteps * 0.6));
  const [spinKey, setSpinKey] = useState(0);
  const [exploded, setExploded] = useState(Boolean(target.exploded));
  const [showFlow, setShowFlow] = useState(true);
  const explodeRef = useRef({ amount: 0, target: 0 });
  explodeRef.current.target = exploded ? 1 : 0;
  const motionRef = useRef<Motion>({ speed: 0.6, target: 0.6 });
  const closeBtn = useRef<HTMLButtonElement>(null);
  const pinRoot = useRef<HTMLDivElement>(null);

  const steps = spec.fanSteps;
  const lvl = Math.min(level, steps);
  const frac = lvl / steps;
  motionRef.current.target = frac;
  const rpmNow = Math.round(spec.rpm * (0.35 + 0.65 * frac));
  const airNow = Math.round((spec.airflow * (0.4 + 0.6 * frac)) / 10) * 10;
  const noiseNow = Math.round(spec.noiseLow + (spec.noiseHigh - spec.noiseLow) * frac);

  useEffect(() => setPicked(0), [brandId, seriesId]);
  // A new series picks its model nearest the requested capacity — but not on
  // first render, which may have been handed an exact model to open on.
  const firstSeries = useRef(true);
  useEffect(() => {
    if (firstSeries.current) {
      firstSeries.current = false;
      return;
    }
    if (series) setModelName(modelForHp(series, hpFromVariant(target.variant)).model);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seriesId]);

  /* ── TCL exploded view ─────────────────────────────────────────────────
     A split system is two machines; the visitor can put either on the stage.
     The parts list beside it is TCL's own explosion table: the one printed
     for this exact model when the manuals have it, otherwise the nearest TCL
     table of the same construction, clearly labelled as a reference. */
  const isSplit = SPLIT_KINDS.includes(kind);
  const [figure, setFigure] = useState<TclFigure>('indoor');
  const figureKind: UnitKind | 'outdoor' = figure === 'outdoor' && isSplit ? 'outdoor' : kind;
  const unitHp = model?.hp ?? hpFromVariant(target.variant);
  const tclChoices = tclTablesFor(figureKind);
  const tclAuto = tclTableForModel(figureKind, figureKind === 'outdoor' ? model?.outdoorModel : model?.model, unitHp);
  const [tclPick, setTclPick] = useState<string | null>(null);
  useEffect(() => setTclPick(null), [modelName, figure]);
  const tcl: TclPartTable | undefined = (tclPick ? tclTable(tclPick) : undefined) ?? tclAuto?.table;
  const tclExact = Boolean(tcl && tclAuto?.exact && tclAuto.table.id === tcl.id);
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  useEffect(() => setSelectedPart(null), [figure, kind]);
  /** Multi split: indoor units served, from the "1 to N" on TCL's table */
  const branches = kind === 'vrf' ? Number(model?.label?.match(/1 to (\d)/)?.[1] ?? 4) : undefined;
  const showOnStage = (fig: TclFigure, partId: string | null) => {
    if (isSplit) setFigure(fig);
    setExploded(true);
    setSelectedPart(partId);
  };
  useEffect(() => {
    closeBtn.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const narrow = vw < 860;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const from = { x: target.origin.x - vw / 2, y: target.origin.y - vh / 2 };

  const name = tr(item?.nameEn, item?.nameTaglish);
  const fmt = (n: number) => n.toLocaleString('en-US');

  const stats = [
    {
      icon: <Zap className="w-3.5 h-3.5" />,
      label: tr('Cooling capacity', 'Lakas ng lamig'),
      value: model ? `${fmt(btuOf(model))} BTU/h` : `${fmt(spec.btu)} BTU/h`,
      sub: model ? `${model.hp} HP · ${model.model}` : `${spec.kw} kW`,
    },
    { icon: <Wind className="w-3.5 h-3.5" />, label: tr('Airflow (now)', 'Hangin (ngayon)'), value: `${fmt(airNow)} m³/h`, sub: `${tr('max', 'max')} ${fmt(spec.airflow)}` },
    { icon: <Gauge className="w-3.5 h-3.5" />, label: tr('Fan speed (now)', 'Bilis ng fan'), value: `${fmt(rpmNow)} rpm`, sub: `${tr('step', 'level')} ${lvl}/${steps}` },
    { icon: <Gauge className="w-3.5 h-3.5" />, label: tr('Sound level', 'Ingay'), value: `${noiseNow} dBA`, sub: `${spec.noiseLow}–${spec.noiseHigh} dBA` },
  ];
  /* ── Complete parts tally ──────────────────────────────────────────────
     A split system is two machines, so pricing only the indoor half would be
     a half-truth. Wall and floor units therefore tally the indoor unit AND
     the outdoor condenser they are paired with. Window and packaged units are
     one box, so they tally once. Commercial indoor units (cassette, ducted)
     need a condensing unit that this model does not show, and the panel says
     so rather than quietly leaving it out of the total.
     ──────────────────────────────────────────────────────────────────── */
  const bomGroups = (() => {
    const groups: { key: string; title: string; figureKind: string; rows: { id: string; en: string; tl: string; price: NonNullable<ReturnType<typeof partPrice>> }[] }[] = [];
    const build = (figureKind: string, key: string, title: string) => {
      const rows = (MODEL_PARTS[figureKind] ?? [])
        .map((mp) => ({ ...mp, price: partPrice(figureKind, mp.id, target.variant) }))
        .filter((r): r is typeof r & { price: NonNullable<typeof r.price> } => Boolean(r.price));
      if (rows.length) groups.push({ key, title, figureKind, rows });
    };
    build(kind, 'indoor', SPLIT_KINDS.includes(kind) ? tr('Indoor unit', 'Indoor unit', '室内机') : tr('Unit', 'Unit', '机组'));
    if (SPLIT_KINDS.includes(kind)) build('outdoor', 'outdoor', tr('Outdoor condenser', 'Outdoor condenser', '室外冷凝机'));
    return groups;
  })();

  const groupTotal = (g: (typeof bomGroups)[number]) =>
    g.rows.reduce(
      (acc, r) => ({ low: acc.low + r.price.low * r.price.qty, high: acc.high + r.price.high * r.price.qty }),
      { low: 0, high: 0 },
    );

  const bomTotal = bomGroups.reduce(
    (acc, g) => {
      const t = groupTotal(g);
      return {
        low: acc.low + t.low,
        high: acc.high + t.high,
        lines: acc.lines + g.rows.length,
        pieces: acc.pieces + g.rows.reduce((n, r) => n + r.price.qty, 0),
      };
    },
    { low: 0, high: 0, lines: 0, pieces: 0 },
  );

  /* The spec sheet now reads off the TCL data sheet for the chosen model.
     Anything the brochure does not publish falls back to the generic figure
     and is marked as typical rather than quoted as TCL's own number. */
  const rows: [string, string][] = model
    ? [
        [tr('Model', 'Model', '型号'), model.model],
        ...(model.outdoorModel ? ([[tr('Outdoor unit', 'Outdoor unit', '室外机'), model.outdoorModel]] as [string, string][]) : []),
        [
          tr('Rated cooling capacity', 'Lakas ng lamig', '额定制冷量'),
          `${fmt(model.capacity)} ${model.capacityUnit}`,
        ],
        [model.effUnit, `${model.eff.toFixed(2)} W/W`],
        ...(model.label ? ([[tr('Energy label', 'Energy label', '能效等级'), model.label]] as [string, string][]) : []),
        [tr('Compressor', 'Compressor'), `${series?.inverterBadge ?? ''} · ${brand.compressor}`.trim()],
        [tr('Refrigerant', 'Refrigerant'), model.charge],
        ...(model.pipeGas
          ? ([[tr('Connecting pipe', 'Connecting pipe', '连接管'), `${tr('gas', 'gas', '气管')} ${model.pipeGas} · ${tr('liquid', 'liquid', '液管')} ${model.pipeLiquid ?? '—'}`]] as [string, string][])
          : []),
        ...(model.watts ? ([[tr('Max power consumption', 'Max power', '最大功率'), `${fmt(model.watts)} W`]] as [string, string][]) : []),
        ...(model.amps ? ([[tr('Max current', 'Max current', '最大电流'), `${model.amps} A`]] as [string, string][]) : []),
        ...(model.indoorMm ? ([[tr('Indoor dimensions', 'Sukat (indoor)', '室内机尺寸'), `${model.indoorMm} mm`]] as [string, string][]) : []),
        ...(model.outdoorMm ? ([[tr('Outdoor dimensions', 'Sukat (outdoor)', '室外机尺寸'), `${model.outdoorMm} mm`]] as [string, string][]) : []),
        ...(model.panelMm ? ([[tr('Panel', 'Panel', '面板'), `${model.panelMm} mm`]] as [string, string][]) : []),
        [tr('Warranty', 'Warranty'), series?.warranty ?? brand.warranty],
        ...(model.comingSoon ? ([[tr('Availability', 'Availability', '上市时间'), model.comingSoon]] as [string, string][]) : []),
        ...((): [string, string][] => {
          const pr = tclPrice(model.model);
          if (!pr) return [[tr('Indicative price', 'Tinatayang presyo', '参考价格'), item?.priceEstimatePhp ?? '—']];
          return [
            [tr('Discounted price', 'Discounted price', '折扣价'), `${php(pr.price)} · ${tr('unit only', 'unit lang', '仅机组')}`],
            [tr('TCL SRP', 'TCL SRP', 'TCL 建议零售价'), `${php(pr.srp)} · ${tr(`as of ${TCL_PRICE_LIST_DATE}`, `as of ${TCL_PRICE_LIST_DATE}`, '2026 年 11 月价目表')}`],
          ];
        })(),
      ]
    : [
        [spec.effUnit === 'CSPF' ? 'CSPF' : 'EER', `${spec.eff.toFixed(2)}${spec.effUnit === 'EER' ? ' W/W' : ''}`],
        [tr('Compressor', 'Compressor'), spec.compressor],
        [tr('Refrigerant', 'Refrigerant'), spec.refrigerant],
        [tr('Warranty', 'Warranty'), spec.warranty],
        [tr('Indicative price', 'Tinatayang presyo'), item?.priceEstimatePhp ?? '—'],
      ];

  return createPortal(
      <motion.div
        className="ai-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onPointerDown={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          className="ai-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-title"
          data-accent={k.commercial ? 'amber' : 'cyan'}
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.18, x: from.x, y: from.y, rotateX: 18 }}
          animate={{ opacity: 1, scale: 1, x: 0, y: 0, rotateX: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.2, x: from.x, y: from.y }}
          transition={{ type: 'spring', stiffness: 160, damping: 22, mass: 0.9 }}
        >
          {/* ── 3D view ── */}
          <div className="ai-stage">
            {/* Honest labelling: this is our own 3D model, not the brand's own product */}
            <span className="ai-render-tag">
              {tr('Our 3D model · illustrative, not the brand’s photo', 'Sarili naming 3D model · pang-ilustrasyon lang', '我方自制 3D 模型 · 仅作示意，非品牌照片')}
            </span>
            {exploded && bomTotal.lines > 0 && (
              <div className="ai-stage-tally">
                <span>{tr('Complete parts tally', 'Buong tally ng piyesa', '全部部件合计')}</span>
                <strong>
                  {peso(bomTotal.low)} – {peso(bomTotal.high)}
                </strong>
                <small>
                  {bomTotal.lines} {tr('part types', 'uri ng piyesa', '种部件')} · {bomTotal.pieces} {tr('pieces', 'piraso', '件')}
                  {SPLIT_KINDS.includes(kind) ? ` · ${tr('indoor + outdoor', 'indoor + outdoor', '室内机 + 室外机')}` : ''}
                  {NEEDS_SEPARATE_OUTDOOR.includes(kind) ? ` · ${tr('indoor only', 'indoor lang', '仅室内机')}` : ''}
                </small>
              </div>
            )}
            <div ref={pinRoot} className="ai-pins" />
            <Canvas shadows resize={{ offsetSize: true }} dpr={[1, 2]} camera={{ position: narrow ? [2.1, 1.1, 3.9] : [1.5, 0.8, 2.7], fov: 36 }} gl={{ antialias: true, alpha: true }}>
              <StudioEnvironment intensity={0.9} />
              <hemisphereLight args={['#e0f2fe', '#0b1220', 0.45]} />
              <directionalLight position={[3, 5, 4]} intensity={1.5} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
              <directionalLight position={[-4, 2, -3]} intensity={0.5} color="#93c5fd" />
              <pointLight position={[0, 1.5, 2]} intensity={0.4} color={brand.accent} />
              <group key={spinKey}>
                <Stage
                  pinRoot={pinRoot}
                  kind={kind}
                  brand={brand}
                  motionRef={motionRef}
                  explodeRef={explodeRef}
                  exploded={exploded}
                  en={en}
                  parts={features.map((f) => f.part)}
                  picked={picked}
                  onPick={setPicked}
                  labelOf={(i) => tr(features[i].nameEn, features[i].nameTl)}
                  variant={target.variant}
                  showFlow={showFlow}
                  styleId={series?.id}
                  sizeMm={kind === 'vrf' ? model?.outdoorMm : model?.indoorMm}
                  branches={branches}
                  figure={figure}
                  selectedPart={selectedPart}
                  onPartPick={setSelectedPart}
                  tcl={tcl}
                />
              </group>
              <SpeedEaser motionRef={motionRef} />
              <ContactShadows position={[0, -1.0, 0]} opacity={0.5} scale={5} blur={2.4} far={2} />
              <OrbitControls
                key={`oc${spinKey}`}
                enablePan={false}
                minDistance={1.6}
                maxDistance={5}
                autoRotate={!reduce}
                autoRotateSpeed={1.1}
                target={[0, 0, 0]}
              />
            </Canvas>
            {/* Air path legend: where air goes in, where it comes out */}
            {!exploded && showFlow && (
              <div className="ai-flowkey" aria-hidden="true">
                {(['intake', 'supply', 'reject'] as FlowRole[])
                  .filter((r) => FLOW[kind].some((s) => s.role === r))
                  .map((r) => (
                    <span key={r}>
                      <i style={{ background: ROLE_COLOR[r] }} />
                      {tr(ROLE_TEXT[r].en, ROLE_TEXT[r].tl, ROLE_TEXT[r].zh)}
                    </span>
                  ))}
              </div>
            )}

            <div className="ai-stage-bar">
              <span>
                {exploded
                  ? tr('Drag to turn · hover a part to name it', 'I-drag para iikot · i-hover ang piyesa para sa pangalan', '拖动旋转 · 悬停部件显示名称')
                  : tr('Drag to turn · scroll to zoom', 'I-drag para iikot · scroll para mag-zoom')}
              </span>
              {!exploded && (
                <button
                  type="button"
                  className={`ai-explode-btn ai-flow-btn${showFlow ? ' is-on' : ''}`}
                  onClick={() => setShowFlow((v) => !v)}
                  aria-pressed={showFlow}
                >
                  <Wind className="w-4 h-4" aria-hidden="true" />
                  {tr('Air path', 'Daloy ng hangin', '气流路径')}
                </button>
              )}
              {isSplit && (
                <div className="ai-fig" role="radiogroup" aria-label={tr('Unit on stage', 'Unit na ipinapakita', '展示的机组')}>
                  {(['indoor', 'outdoor'] as TclFigure[]).map((f) => (
                    <button
                      key={f}
                      type="button"
                      role="radio"
                      aria-checked={figure === f}
                      className={`ai-fig-btn${figure === f ? ' is-on' : ''}`}
                      onClick={() => {
                        setFigure(f);
                        setSelectedPart(null);
                      }}
                    >
                      {f === 'indoor' ? tr('Indoor', 'Indoor', '室内机') : tr('Outdoor', 'Outdoor', '室外机')}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                className={`ai-explode-btn${exploded ? ' is-on' : ''}`}
                onClick={() => setExploded((v) => !v)}
                aria-pressed={exploded}
              >
                <Boxes className="w-4 h-4" aria-hidden="true" />
                {exploded ? (tr('Assemble', 'Ibalik')) : tr('Exploded view', 'Exploded view')}
              </button>
              <button type="button" className="ai-icon-btn" onClick={() => setSpinKey((n) => n + 1)} aria-label={tr('Reset view', 'I-reset ang view')}>
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* ── Data ── */}
          <div className="ai-panel">
            <button ref={closeBtn} type="button" className="ai-close" onClick={onClose} aria-label={tr('Close', 'Isara')}>
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <p className="ai-eyebrow">
              {tr(k.labelEn, k.labelTl)} · {target.variant}
            </p>
            <h2 id="ai-title" className="ai-title">
              {series ? series.name.replace(' | ', ' ') : brand.name}
              <span>{model ? `${model.model} · ${model.hp} HP` : name}</span>
            </h2>

            {allSeries.length > 0 && (
              <>
                <div className="ai-brands" role="tablist" aria-label={tr('TCL series', 'TCL series', 'TCL 系列')}>
                  {allSeries.map((sx) => (
                    <button
                      key={sx.id}
                      type="button"
                      role="tab"
                      aria-selected={sx.id === series?.id}
                      className={`ai-brand${sx.id === series?.id ? ' is-on' : ''}`}
                      style={{ ['--ai-accent' as string]: brand.accent }}
                      onClick={() => setSeriesId(sx.id)}
                      title={`${sx.name} · ${sx.inverterBadge}`}
                    >
                      {sx.name.replace('CoolPro | ', '').replace('CoolPro Industrial+ | ', '')}
                    </button>
                  ))}
                </div>

                {series && (
                  <div className="ai-models" role="radiogroup" aria-label={tr('Model', 'Model', '型号')}>
                    {series.models.map((m) => (
                      <button
                        key={m.model}
                        type="button"
                        role="radio"
                        aria-checked={m.model === model?.model}
                        className={`ai-model${m.model === model?.model ? ' is-on' : ''}`}
                        onClick={() => setModelName(m.model)}
                      >
                        <strong>{m.model}</strong>
                        <small>{m.hp} HP</small>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            <div className="ai-stats">
              {stats.map((s) => (
                <div key={s.label} className="ai-stat">
                  <span className="ai-stat-l">
                    {s.icon}
                    {s.label}
                  </span>
                  <motion.strong key={s.value} initial={reduce ? false : { opacity: 0.3, y: 4 }} animate={{ opacity: 1, y: 0 }}>
                    {s.value}
                  </motion.strong>
                  <small>{s.sub}</small>
                </div>
              ))}
            </div>

            <div className="ai-speed">
              <div className="ai-speed-h">
                <span>{tr('Fan speed', 'Bilis ng fan')}</span>
                <span>{lvl === steps ? (tr('Turbo', 'Turbo')) : lvl === 1 ? (tr('Quiet', 'Tahimik')) : `${tr('Step', 'Level')} ${lvl}`}</span>
              </div>
              <div className="ai-steps" role="radiogroup" aria-label={tr('Fan speed', 'Bilis ng fan')}>
                {Array.from({ length: steps }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    role="radio"
                    aria-checked={lvl === i + 1}
                    aria-label={`${tr('Step', 'Level')} ${i + 1}`}
                    className={`ai-step${i < lvl ? ' is-on' : ''}`}
                    style={{ height: `${10 + (i / Math.max(steps - 1, 1)) * 18}px` }}
                    onClick={() => setLevel(i + 1)}
                  />
                ))}
              </div>
            </div>

            {/* ── TCL exploded view: TCL's own numbered parts list ── */}
            <section className="ai-tcl" aria-labelledby="ai-tcl-h">
              <h3 id="ai-tcl-h" className="ai-h3">
                <Boxes className="w-3.5 h-3.5 inline-block -mt-0.5 mr-1" aria-hidden="true" />
                {tr('TCL exploded view · parts list', 'TCL exploded view · listahan ng piyesa', 'TCL 爆炸图 · 部件清单')}
                {isSplit && <span className="ai-tcl-fig">{figure === 'outdoor' ? tr('Outdoor unit', 'Outdoor unit', '室外机') : tr('Indoor unit', 'Indoor unit', '室内机')}</span>}
              </h3>

              {tclChoices.length > 1 && (
                <div className="ai-tcl-pick" role="radiogroup" aria-label={tr('TCL parts table', 'TCL parts table', 'TCL 部件表')}>
                  {tclChoices.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="radio"
                      aria-checked={t.id === tcl?.id}
                      className={`ai-tcl-chip${t.id === tcl?.id ? ' is-on' : ''}`}
                      onClick={() => setTclPick(t.id)}
                    >
                      {t.title}
                      <small>{t.hasPartNos ? tr('service manual', 'service manual', '维修手册') : tr("owner's manual", "owner's manual", '使用说明书')}</small>
                    </button>
                  ))}
                </div>
              )}

              {tcl ? (
                <>
                  <p className="ai-tcl-src">
                    {TCL_DOCS[tcl.source.doc]} · {tcl.source.heading} · {tr('p.', 'p.', '第')}
                    {tcl.source.page}
                    {isZh() ? '页' : ''}
                  </p>
                  <p className={`ai-tcl-fit${tclExact ? ' is-exact' : ''}`}>
                    {!tcl.hasPartNos
                      ? tr(
                          "TCL's owner's manual names these parts and numbers them on its drawing. It prints no part numbers.",
                          'Pinangalanan ng owner\'s manual ng TCL ang mga piyesang ito at may numero sa drawing. Walang part number na nakalimbag.',
                          'TCL 使用说明书在图中标注了这些部件的名称和编号，但未印出零件号。',
                        )
                      : tclExact
                        ? tr(
                            `TCL's own explosion for this exact model, ${tcl.title}.`,
                            `Sariling explosion ng TCL para sa eksaktong model na ito, ${tcl.title}.`,
                            `这是 TCL 针对该型号 ${tcl.title} 的原厂爆炸图。`,
                          )
                        : tr(
                            `The TCL manuals we hold have no explosion for ${(figureKind === 'outdoor' ? model?.outdoorModel : model?.model) ?? 'this model'}${figureKind === 'outdoor' && !model?.outdoorModel ? "'s outdoor unit" : ''}. Shown: TCL's explosion for ${tcl.title}, the same construction. Its part numbers belong to ${tcl.title} only, so order by the model on your unit's nameplate.${tcl.figure === 'outdoor' && kind !== 'vrf' ? ' The 4-way valve is fitted on heat-pump units; a cooling-only unit may not have one.' : ''}`,
                            `Walang explosion sa mga TCL manual namin para sa ${(figureKind === 'outdoor' ? model?.outdoorModel : model?.model) ?? 'model na ito'}. Ipinapakita: explosion ng TCL para sa ${tcl.title}, parehong pagkakagawa. Para lang sa ${tcl.title} ang mga part number, kaya mag-order ayon sa model sa nameplate ng unit mo.`,
                            `我们持有的 TCL 手册中没有 ${(figureKind === 'outdoor' ? model?.outdoorModel : model?.model) ?? '该型号'} 的爆炸图。此处显示结构相同的 TCL ${tcl.title} 爆炸图，其零件号仅适用于 ${tcl.title}，订购时请以机组铭牌型号为准。`,
                          )}
                  </p>

                  <div className={`ai-tcl-list${tcl.hasPartNos ? '' : ' no-pn'}`} role="list">
                    <div className="ai-tcl-head" aria-hidden="true">
                      <span>{tr('No.', 'No.', '序号')}</span>
                      {tcl.hasPartNos && <span>{tr('Part No.', 'Part No.', '零件号')}</span>}
                      <span>{tr('Part name', 'Pangalan', '部件名称')}</span>
                      <span>{tr("Q'ty", "Q'ty", '数量')}</span>
                    </div>
                    {tcl.rows.map((row, i) => {
                      const on = Boolean(row.mesh) && row.mesh === selectedPart;
                      const cells = (
                        <>
                          <span className="ai-tcl-no">{row.no}</span>
                          {tcl.hasPartNos && <span className="ai-tcl-pn">{row.partNo ?? '—'}</span>}
                          <span className="ai-tcl-name">
                            {row.name}
                            {row.notShown && <small>{tr('Not shown in explosion view', 'Wala sa explosion view', '爆炸图中未显示')}</small>}
                          </span>
                          <span className="ai-tcl-qty">{row.qty ?? '—'}</span>
                        </>
                      );
                      return (
                        <div key={`${row.no}-${i}`} role="listitem">
                          {row.mesh ? (
                            <button
                              type="button"
                              className={`ai-tcl-row${on ? ' is-on' : ''}`}
                              aria-pressed={on}
                              title={tr('Show this part on the exploded model', 'Ipakita sa exploded model', '在爆炸图上显示该部件')}
                              onClick={() => showOnStage(figure, on ? null : row.mesh!)}
                            >
                              {cells}
                            </button>
                          ) : (
                            <div className={`ai-tcl-row is-static${row.notShown ? ' is-ns' : ''}`}>{cells}</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {tcl.hasPartNos && (
                    <p className="ai-note">
                      {tr(
                        "To order a spare part, TCL asks for: the model no. with indoor or outdoor, the No. in the explosion view, the part name and the quantity. Tap a row to light that part up on the exploded model.",
                        'Para mag-order ng piyesa, hinihingi ng TCL: model no. (indoor o outdoor), No. sa explosion view, pangalan ng piyesa at dami. Pindutin ang linya para ilawan ang piyesa sa exploded model.',
                        '订购备件时，TCL 要求提供：机型（注明室内机或室外机）、爆炸图中的序号、部件名称及数量。点击任一行即可在爆炸图上高亮该部件。',
                      )}
                    </p>
                  )}
                </>
              ) : (
                <p className="ai-tcl-fit">
                  {tr(
                    'The TCL manuals we hold have no exploded view for this series yet. The parts below follow TCL\'s service-manual names; we confirm the exact parts list for your model on site.',
                    'Wala pang exploded view ng seryeng ito sa mga TCL manual namin. Sinusunod ng mga piyesa sa ibaba ang pangalan sa TCL service manual; kinukumpirma namin ang eksaktong listahan sa site.',
                    '我们持有的 TCL 手册中暂无该系列的爆炸图。下方部件名称沿用 TCL 维修手册的叫法；具体型号的部件清单将在现场确认。',
                  )}
                </p>
              )}
            </section>

            <h3 className="ai-h3">{tr('What makes it different', 'Ano ang kakaiba')}</h3>
            <ol className="ai-parts">
              {features.map((f, i) => (
                <li key={`${brandId}${i}`}>
                  <button type="button" className={`ai-part${picked === i ? ' is-on' : ''}`} onClick={() => setPicked(picked === i ? null : i)} aria-pressed={picked === i}>
                    <span className="ai-part-n">{i + 1}</span>
                    <span>
                      <strong>{tr(f.nameEn, f.nameTl)}</strong>
                      <AnimatePresence initial={false}>
                        {picked === i && (
                          <motion.span className="ai-part-t" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                            {tr(f.textEn, f.textTl)}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            {/* ── Parts list: quantity + indicative price per part ── */}
            <h3 className="ai-h3">
              <Tag className="w-3.5 h-3.5 inline-block -mt-0.5 mr-1" aria-hidden="true" />
              {tr('Parts in this unit · indicative prices', 'Mga piyesa · tinatayang presyo', '部件清单 · 参考价格')}
            </h3>
            <p className="ai-bom-lead">
              {tr(
                exploded
                  ? 'Hover any part on the exploded model to name it, with its quantity and price. Tap a row to open how it works.'
                  : 'Open the exploded view to see each part labelled on the model. Tap a row to open how it works.',
                exploded
                  ? 'I-hover ang piyesa sa exploded model para makita ang pangalan, dami at presyo. Pindutin ang linya para sa paliwanag.'
                  : 'Buksan ang exploded view para makita ang label ng bawat piyesa. Pindutin ang linya para sa paliwanag.',
                exploded
                  ? '将鼠标移到爆炸图的任一部件上即可显示名称、数量与价格。点击任一行查看工作原理。'
                  : '打开爆炸视图即可看到每个部件的标注。点击任一行查看工作原理。',
              )}
            </p>
            {bomGroups.map((g) => {
              const t = groupTotal(g);
              return (
                <section key={g.key} className="ai-bom-group">
                  {bomGroups.length > 1 && (
                    <h4 className="ai-bom-gh">
                      <span>{g.title}</span>
                      <span>
                        {peso(t.low)} – {peso(t.high)}
                      </span>
                    </h4>
                  )}
                  <ul className="ai-bom">
                    {g.rows.map((r) => (
                      <li key={`${g.key}-${r.id}`}>
                        <button
                          type="button"
                          className="ai-bom-row"
                          onClick={() => {
                            showOnStage(g.key === 'outdoor' ? 'outdoor' : 'indoor', r.id);
                            usePartGuide.getState().show({ kind: g.figureKind, brandId: brand.id, partId: r.id, variant: target.variant });
                          }}
                        >
                          <span className="ai-bom-name">{tr(r.en, r.tl)}</span>
                          <span className="ai-bom-qty">×{r.price.qty}</span>
                          <span className="ai-bom-price">
                            {priceRange(r.price)}
                            {r.price.qty > 1 && <small>{priceLineTotal(r.price)}</small>}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}

            {bomTotal.lines > 0 && (
              <div className="ai-bom-total">
                <span>
                  {tr('Complete parts tally', 'Buong tally ng piyesa', '全部部件合计')}
                  <small>
                    {bomTotal.lines} {tr('part types', 'uri ng piyesa', '种部件')} · {bomTotal.pieces} {tr('pieces', 'piraso', '件')}
                    {bomGroups.length > 1 ? ` · ${tr('indoor + outdoor', 'indoor + outdoor', '室内机 + 室外机')}` : ''}
                  </small>
                </span>
                <strong>
                  {peso(bomTotal.low)} – {peso(bomTotal.high)}
                </strong>
              </div>
            )}

            {NEEDS_SEPARATE_OUTDOOR.includes(kind) && (
              <p className="ai-bom-lead">
                {tr(
                  'This tally covers the indoor unit only. A cassette or ducted unit also needs a matching condensing unit outside, which is quoted separately.',
                  'Indoor unit lang ang nasa tally na ito. Kailangan pa ng katugmang condensing unit sa labas, hiwalay ang quote nito.',
                  '此清单仅含室内机。天花机／风管机还需配套室外冷凝机组，另行报价。',
                )}
              </p>
            )}

            <p className="ai-note">
              {tr(
                'Mock, indicative supply-only figures for this showroom — parts only, no labour, refrigerant, brackets or delivery, and not a quotation. A real part price comes from the supplier list for your exact model; a whole new unit also usually costs far less than buying its parts one by one.',
                'Mock at tinatayang presyo ng piyesa lamang para sa showroom na ito — walang kasamang labor, refrigerant, bracket o delivery, at hindi ito quotation. Ang totoong presyo ay galing sa supplier list ng eksaktong model; mas mura rin ang bagong unit kaysa bilhin ang piyesa isa-isa.',
                '此处为展厅用的模拟参考价（仅部件本身），不含人工、冷媒、支架与运费，也不构成报价。实际价格以具体型号的供应商价目表为准；整机通常也远低于逐件购买部件的总和。',
              )}
            </p>

            <dl className="ai-rows">
              {rows.map(([t, d]) => (
                <div key={t}>
                  <dt>{t}</dt>
                  <dd>{d}</dd>
                </div>
              ))}
            </dl>
            <p className="ai-note">
              {model && tclPrice(model.model)
                ? tr(
                    `Figures above are taken from the TCL CoolPro data sheet for this model. Prices are from TCL’s price list as of ${TCL_PRICE_LIST_DATE}, for the unit only; installation is quoted after a free site assessment. Prices are subject to change without prior notice.`,
                    `Ang mga figures sa itaas ay galing sa TCL CoolPro data sheet ng modelong ito. Ang presyo ay mula sa TCL price list as of ${TCL_PRICE_LIST_DATE}, unit lang; ang installation ay iko-quote pagkatapos ng libreng site assessment. Maaaring magbago ang presyo nang walang abiso.`,
                    '以上参数取自该型号的 TCL CoolPro 规格书。价格取自 TCL 2026 年 11 月价目表，仅含机组；安装费在免费现场勘查后报价。价格如有变动，恕不另行通知。',
                  )
                : tr(
                    'Figures above are taken from the TCL CoolPro data sheet for this model. The indicative price is our own estimate, not TCL’s, and is confirmed in writing after a free site assessment.',
                    'Ang mga figures sa itaas ay galing sa TCL CoolPro data sheet ng modelong ito. Ang tinatayang presyo ay sarili naming estimate, hindi galing sa TCL, at kinukumpirma nang nakasulat pagkatapos ng libreng site assessment.',
                    '以上参数取自该型号的 TCL CoolPro 规格书。参考价为我方估算，并非 TCL 官方价格，将在免费现场勘查后以书面报价确认。',
                  )}
            </p>

            <button
              type="button"
              className="ai-cta"
              onClick={() => {
                onClose();
                setQuoteModalOpen(true);
              }}
            >
              <CalendarCheck className="w-4 h-4" aria-hidden="true" />
              {tr(`Get a quote for this ${series?.name ?? brand.name}`, `Magpa-quote ng ${series?.name ?? brand.name}`, `获取这款 ${series?.name ?? brand.name} 的报价`)}
            </button>
          </div>
        </motion.div>
      </motion.div>
    , document.body,
  );
}

/** Eases the live fan speed toward the chosen step so fans spin up and down smoothly. */
function SpeedEaser({ motionRef }: { motionRef: MotionRef }) {
  useFrame((_, dt) => {
    const m = motionRef.current;
    m.speed += (m.target - m.speed) * Math.min(1, dt * 2.2);
  });
  return null;
}
