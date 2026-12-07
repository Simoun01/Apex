import { Boxes, Building2, Home, Info, Minus, Plus, Sun as SunIcon } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { Suspense, lazy, useMemo, useState } from 'react';
import type { MouseEvent } from 'react';
import type { UnitKind } from '../../data/airconBrands';
import { CATALOG_KIND, KINDS } from '../../data/airconBrands';
import {
  KINDS_FOR,
  LOAD_RULES,
  PLAN_SIZE,
  ROOM_PRESETS,
  bestPick,
  inputOf,
  multiSplitPlan,
  picksForKind,
  roomLoad,
} from '../../data/roomSizing';
import type { L3, RoomGroup, RoomInput, RoomPreset, Sun, UnitPick } from '../../data/roomSizing';
import { btuOf } from '../../data/tclCatalog';
import { TCL_PRICE_LIST_DATE, php, tclPrice } from '../../data/tclPrices';
import { isZh, tr } from '../../i18n/tr';
import { useHVACStore } from '../../store/useHVACStore';
import type { InspectTarget } from './AirconInspector';

const AirconInspector = lazy(() => import('./AirconInspector'));

/* ============================================================================
   Room-size guide — "Which TCL aircon fits?"
   A sample house and a sample office drawn to scale. Each room shows its
   floor area and the horsepower it needs; picking one opens its load (with the
   working shown) and the TCL CoolPro models that cover it. Every model links
   to the 3D inspector, opened on that exact model, so the visitor can take it
   apart in the exploded view.
   ============================================================================ */

const t3 = (x: L3) => tr(x.en, x.tl, x.zh);
const fmt = (n: number) => n.toLocaleString('en-US');

/** First catalogue entry for each kind: the inspector opens through it. */
const CATALOG_FOR: Partial<Record<UnitKind, string>> = {};
for (const [id, kind] of Object.entries(CATALOG_KIND)) if (!CATALOG_FOR[kind]) CATALOG_FOR[kind] = id;

/** Plan colour per headline HP, light → dark blue as the load rises. */
function hpTone(hp: number | null) {
  if (hp === null) return '#eef2f6';
  if (hp <= 1) return '#dbeafe';
  if (hp <= 1.5) return '#bfdbfe';
  if (hp <= 2) return '#93c5fd';
  if (hp <= 3) return '#60a5fa';
  return '#3b82f6';
}

/** "1.5 HP" or "2 × 4 HP" */
const pickLabel = (p: UnitPick) => `${p.units > 1 ? `${p.units} × ` : ''}${p.model.hp} HP`;

const LOAD_COLORS = { envelope: '#257de0', people: '#f47230', equipment: '#00b894' };

function seriesShort(name: string) {
  return name.replace('CoolPro | ', '').replace('CoolPro Industrial+ | ', 'Industrial+ ').replace('CoolPro | Industrial+ (Floor Standing)', 'Industrial+');
}

export function RoomSizeGuide() {
  useHVACStore((s) => s.language); // re-render on a language switch
  const zh = isZh();
  const [group, setGroup] = useState<RoomGroup>('home');
  const rooms = ROOM_PRESETS[group];
  const [selId, setSelId] = useState<Record<RoomGroup, string>>({ home: 'master', office: 'open' });
  /** The visitor's own changes to a sample room, keyed by room id */
  const [edits, setEdits] = useState<Record<string, Partial<RoomInput>>>({});
  const [inspecting, setInspecting] = useState<InspectTarget | null>(null);
  const [multiRooms, setMultiRooms] = useState<string[]>(['master', 'bed2', 'study']);

  const inputFor = (r: RoomPreset): RoomInput => ({ ...inputOf(r), ...edits[r.id] });
  const loads = useMemo(() => {
    const m: Record<string, ReturnType<typeof roomLoad>> = {};
    for (const g of Object.values(ROOM_PRESETS)) for (const r of g) if (!r.notCooled) m[r.id] = roomLoad({ ...inputOf(r), ...edits[r.id] });
    return m;
  }, [edits]);

  const sel = rooms.find((r) => r.id === selId[group]) ?? rooms[0];
  const input = inputFor(sel);
  const load = loads[sel.id];
  const kinds = KINDS_FOR[group].filter((k) => group !== 'home' || k !== 'floor' || (load?.total ?? 0) >= 20000);
  const best = load ? bestPick(load.total, KINDS_FOR[group]) : null;
  const edit = (patch: Partial<RoomInput>) => setEdits((e) => ({ ...e, [sel.id]: { ...e[sel.id], ...patch } }));
  const edited = Boolean(edits[sel.id]);

  const open = (p: UnitPick, e: MouseEvent<HTMLElement>, exploded = false) => {
    const catalogId = CATALOG_FOR[p.series.kind];
    if (!catalogId) return;
    const r = e.currentTarget.getBoundingClientRect();
    setInspecting({
      catalogId,
      variant: `${p.model.hp} HP`,
      seriesId: p.series.id,
      model: p.model.model,
      exploded,
      origin: { x: r.left + r.width / 2, y: r.top + r.height / 2 },
    });
  };

  const plan = PLAN_SIZE[group];
  const S = 46; // px per metre in the plan's viewBox
  const multi = group === 'home' ? multiSplitPlan(multiRooms.filter((id) => loads[id]).map((id) => ({ id, load: loads[id].total }))) : null;
  const roomName = (id: string) => {
    const r = ROOM_PRESETS.home.find((x) => x.id === id);
    return r ? t3(r.name) : id;
  };

  const loadParts = load
    ? ([
        ['envelope', tr('Room & sun', 'Kwarto at araw', '围护结构与日晒'), load.envelope],
        ['people', tr('People', 'Tao', '人员'), load.people],
        ['equipment', tr('Equipment & lights', 'Gamit at ilaw', '设备与照明'), load.equipment],
      ] as [keyof typeof LOAD_COLORS, string, number][])
    : [];
  const loadSum = loadParts.reduce((a, [, , v]) => a + v, 0) || 1;

  return (
    <section id="room-guide" className="rs" aria-labelledby="rs-heading">
      <div className="rs-inner">
        <p className="op-eyebrow">
          <span aria-hidden="true" />
          {tr('Room-size guide', 'Gabay sa laki ng kwarto', '房间面积指南')}
        </p>
        <h2 id="rs-heading" className="op-h2">
          {tr('Which TCL aircon fits your room?', 'Anong TCL aircon ang bagay sa kwarto mo?', '哪款 TCL 空调适合您的房间？')}
        </h2>
        <p className="op-lede">
          {tr(
            'Sample rooms of a house and an office, drawn to scale with their floor area in square metres. Tap a room to see the cooling it needs, the horsepower that covers it, and the exact TCL CoolPro models that fit — then open any of them in 3D and take it apart.',
            'Mga sample na kwarto ng bahay at opisina, naka-scale at may sukat sa square meter. Pindutin ang kwarto para makita ang kailangang lamig, ang tamang HP, at ang eksaktong TCL CoolPro models na kasya — tapos buksan sa 3D at tingnan ang loob.',
            '按比例绘制的住宅与办公室样板房间，并标注面积（平方米）。点击任一房间，即可查看所需冷量、对应匹数及适合的 TCL CoolPro 具体型号，并可在 3D 中拆解查看。',
          )}
        </p>

        <div className="op-filters" role="tablist" aria-label={tr('Sample building', 'Sample na gusali', '样板建筑')}>
          {(['home', 'office'] as RoomGroup[]).map((g) => (
            <button key={g} type="button" role="tab" aria-selected={group === g} className={`op-filter${group === g ? ' is-on' : ''}`} onClick={() => setGroup(g)}>
              {g === 'home' ? <Home className="w-4 h-4 inline-block -mt-0.5 mr-1.5" aria-hidden="true" /> : <Building2 className="w-4 h-4 inline-block -mt-0.5 mr-1.5" aria-hidden="true" />}
              {g === 'home'
                ? tr('House · 90 m²', 'Bahay · 90 m²', '住宅 · 90 m²')
                : tr('Office · 160 m²', 'Opisina · 160 m²', '办公室 · 160 m²')}
            </button>
          ))}
        </div>

        <div className="rs-grid">
          {/* ── Floor plan ── */}
          <figure className="rs-plan">
            <svg viewBox={`-8 -8 ${plan.w * S + 16} ${plan.d * S + 34}`} role="group" aria-label={tr('Floor plan — pick a room', 'Floor plan — pumili ng kwarto', '平面图 — 选择房间')}>
              <defs>
                <pattern id="rs-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="8" stroke="#cbd5e1" strokeWidth="2" />
                </pattern>
              </defs>
              {rooms.map((r) => {
                const lr = loads[r.id];
                const bp = lr ? bestPick(lr.total, KINDS_FOR[group]) : null;
                const on = r.id === sel.id;
                const sqm = r.notCooled ? r.w * r.d : (edits[r.id]?.sqm ?? r.w * r.d);
                const x = r.x * S;
                const y = r.y * S;
                const w = r.w * S;
                const h = r.d * S;
                const small = r.d < 2;
                const select = () => !r.notCooled && setSelId((s) => ({ ...s, [group]: r.id }));
                return (
                  <g
                    key={r.id}
                    className={`rs-room${on ? ' is-on' : ''}${r.notCooled ? ' is-off' : ''}`}
                    role={r.notCooled ? undefined : 'button'}
                    tabIndex={r.notCooled ? undefined : 0}
                    aria-pressed={r.notCooled ? undefined : on}
                    aria-label={r.notCooled ? undefined : `${t3(r.name)}, ${sqm} m², ${bp ? pickLabel(bp) : ''}`}
                    onClick={select}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), select())}
                  >
                    <rect x={x} y={y} width={w} height={h} fill={r.notCooled ? 'url(#rs-hatch)' : hpTone(bp?.model.hp ?? null)} />
                    <rect x={x} y={y} width={w} height={h} className="rs-wall" />
                    {small ? (
                      <text x={x + w / 2} y={y + h / 2 + 4} className="rs-t-sub" textAnchor="middle">
                        {t3(r.name)} · {sqm} m²
                      </text>
                    ) : (
                      <>
                        <text x={x + 10} y={y + 20} className={`rs-t-name${r.w <= 3 ? ' is-sm' : ''}`}>
                          {t3(r.name)}
                        </text>
                        <text x={x + 10} y={y + 37} className="rs-t-sub">
                          {r.w} × {r.d} m · {sqm} m²
                        </text>
                        {r.notCooled ? (
                          <text x={x + 10} y={y + 54} className="rs-t-sub">
                            {tr('not cooled', 'walang aircon', '不装空调')}
                          </text>
                        ) : (
                          bp && (
                            <g transform={`translate(${x + 10}, ${y + h - 34})`}>
                              <rect width={pickLabel(bp).length * 8.2 + 16} height="24" rx="12" className="rs-hp-pill" />
                              <text x="8" y="16.5" className="rs-hp-t">
                                {pickLabel(bp)}
                              </text>
                            </g>
                          )
                        )}
                      </>
                    )}
                  </g>
                );
              })}
              {/* overall dimensions */}
              <text x={(plan.w * S) / 2} y={plan.d * S + 22} textAnchor="middle" className="rs-t-dim">
                {plan.w} m × {plan.d} m · {plan.w * plan.d} m²
              </text>
            </svg>
            <figcaption>
              {tr(
                'Shading = horsepower needed (lighter is smaller). Hatched rooms are not usually air-conditioned.',
                'Kulay = kailangang HP (mas maputi, mas maliit). Ang may guhit ay karaniwang walang aircon.',
                '底色深浅 = 所需匹数（越浅越小）。斜线房间通常不装空调。',
              )}
            </figcaption>
          </figure>

          {/* ── Selected room ── */}
          <div className="rs-card" aria-live="polite">
            <div className="rs-card-h">
              <div>
                <h3 className="rs-room-name">{t3(sel.name)}</h3>
                <p className="rs-room-meta">
                  {input.sqm} m² {edited && <span className="rs-badge">{tr('your size', 'sukat mo', '您的数据')}</span>}
                  {sel.note && <span className="rs-room-note">{t3(sel.note)}</span>}
                </p>
              </div>
              {best && (
                <div className="rs-hero">
                  <strong>{pickLabel(best)}</strong>
                  <small>{tr('recommended', 'rekomendado', '推荐')}</small>
                </div>
              )}
            </div>

            {/* inputs */}
            <div className="rs-inputs">
              <label className="rs-field rs-field--wide">
                <span>
                  {tr('Floor area', 'Laki ng sahig', '面积')} <b>{input.sqm} m²</b>
                </span>
                <input type="range" min={6} max={group === 'home' ? 60 : 150} step={1} value={input.sqm} onChange={(e) => edit({ sqm: Number(e.target.value) })} />
              </label>
              <div className="rs-field">
                <span>{tr('People', 'Tao', '人数')}</span>
                <div className="rs-step">
                  <button type="button" aria-label={tr('Fewer people', 'Bawasan', '减少人数')} onClick={() => edit({ people: Math.max(0, input.people - 1) })}>
                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <output>{input.people}</output>
                  <button type="button" aria-label={tr('More people', 'Dagdagan', '增加人数')} onClick={() => edit({ people: Math.min(60, input.people + 1) })}>
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <label className="rs-field">
                <span>
                  <SunIcon className="w-3.5 h-3.5 inline-block -mt-0.5 mr-1" aria-hidden="true" />
                  {tr('Sun', 'Araw', '日晒')}
                </span>
                <select value={input.sun} onChange={(e) => edit({ sun: e.target.value as Sun })}>
                  <option value="shaded">{tr('Shaded (−10%)', 'Malilim (−10%)', '遮阴（−10%）')}</option>
                  <option value="normal">{tr('Normal', 'Normal', '一般')}</option>
                  <option value="west">{tr('West sun (+15%)', 'Araw sa hapon (+15%)', '西晒（+15%）')}</option>
                </select>
              </label>
              <label className="rs-field">
                <span>{tr('Ceiling', 'Kisame', '层高')}</span>
                <select value={input.ceiling} onChange={(e) => edit({ ceiling: Number(e.target.value) })}>
                  {[2.4, 2.7, 3.0, 3.5].map((c) => (
                    <option key={c} value={c}>
                      {c.toFixed(1)} m
                    </option>
                  ))}
                </select>
              </label>
              <label className="rs-field rs-field--wide">
                <span>
                  {tr('Equipment & lights', 'Gamit at ilaw', '设备与照明')} <b>{fmt(input.equipW)} W</b>
                  <em>{t3(sel.equipNote)}</em>
                </span>
                <input type="range" min={0} max={group === 'home' ? 1500 : 6000} step={50} value={input.equipW} onChange={(e) => edit({ equipW: Number(e.target.value) })} />
              </label>
              {edited && (
                <button type="button" className="rs-reset" onClick={() =>
                    setEdits((e) => {
                      const rest = { ...e };
                      delete rest[sel.id];
                      return rest;
                    })
                  }>
                  {tr('Back to the sample room', 'Ibalik sa sample', '恢复样板数据')}
                </button>
              )}
            </div>

            {/* load breakdown */}
            {load && (
              <div className="rs-load">
                <p className="rs-load-h">
                  {tr('Cooling needed', 'Kailangang lamig', '所需冷量')} <strong>≈ {fmt(load.total)} BTU/h</strong>
                  {input.margin && input.margin > 1 && <small> · {tr(`incl. ${Math.round((input.margin - 1) * 100)}% margin`, `may ${Math.round((input.margin - 1) * 100)}% margin`, `含 ${Math.round((input.margin - 1) * 100)}% 余量`)}</small>}
                </p>
                <div className="rs-bar" role="img" aria-label={loadParts.map(([, n, v]) => `${n} ${fmt(v)} BTU/h`).join(', ')}>
                  {loadParts.map(([k, n, v]) =>
                    v > 0 ? <span key={k} style={{ width: `${(v / loadSum) * 100}%`, background: LOAD_COLORS[k] }} title={`${n}: ${fmt(v)} BTU/h`} /> : null,
                  )}
                </div>
                <ul className="rs-legend">
                  {loadParts.map(([k, n, v]) => (
                    <li key={k}>
                      <i style={{ background: LOAD_COLORS[k] }} aria-hidden="true" />
                      {n} <b>{fmt(v)}</b>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* TCL models that fit */}
            {load && (
              <div className="rs-picks">
                <h4>{tr('TCL CoolPro models that fit', 'Mga TCL CoolPro na kasya', '适合的 TCL CoolPro 型号')}</h4>
                {kinds.map((k) => {
                  const picks = picksForKind(load.total, k);
                  if (!picks.length) return null;
                  return (
                    <div key={k} className="rs-kind">
                      <p className="rs-kind-h">{tr(KINDS[k].labelEn, KINDS[k].labelTl)}</p>
                      <ul>
                        {picks.map((p) => {
                          const share = Math.round(p.loadShare * 100);
                          const pr = tclPrice(p.model.model);
                          return (
                            <li key={p.model.model}>
                              <button type="button" className="rs-pick" onClick={(e) => open(p, e)}>
                                <span className="rs-pick-name">
                                  <strong>
                                    {p.units > 1 && <em>{p.units} × </em>}
                                    {p.model.model}
                                  </strong>
                                  <small>
                                    {seriesShort(p.series.name)} · {p.model.hp} HP · {fmt(btuOf(p.model))} BTU/h{p.units > 1 ? ` ${tr('each', 'bawat isa', '每台')}` : ''}
                                  </small>
                                  {pr && (
                                    <span className="rs-pick-price">
                                      <b>{php(pr.price * p.units)}</b>
                                      <s>{php(pr.srp * p.units)}</s>
                                      {p.units > 1 && <i>{tr(`for ${p.units}`, `para sa ${p.units}`, `${p.units} 台合计`)}</i>}
                                    </span>
                                  )}
                                </span>
                                <span className="rs-pick-fit" title={tr('Share of the capacity this room uses', 'Bahagi ng kapasidad na gagamitin', '房间占用的额定冷量比例')}>
                                  <span className="rs-meter" aria-hidden="true">
                                    <span style={{ width: `${Math.min(100, share)}%` }} />
                                  </span>
                                  {share}%
                                </span>
                              </button>
                              <button type="button" className="rs-pick-3d" onClick={(e) => open(p, e, true)} aria-label={`${p.model.model} — ${tr('exploded view', 'exploded view', '爆炸图')}`}>
                                <Boxes className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
                <p className="rs-hint">
                  <Info className="w-3.5 h-3.5 inline-block -mt-0.5 mr-1" aria-hidden="true" />
                  {tr(
                    'The % is how much of the unit’s rated capacity the room uses. We keep it at 90% or less, so the unit is not running flat out on a hot afternoon. Tap a model for its 3D view and spec sheet, or the cube for its exploded view.',
                    'Ang % ay kung gaano kalaki sa kapasidad ng unit ang gagamitin ng kwarto. Pinapanatili namin itong 90% pababa para hindi todo-takbo ang unit sa mainit na hapon. Pindutin ang model para sa 3D at specs, o ang cube para sa exploded view.',
                    '百分比表示房间占用该机额定冷量的比例。我们将其控制在 90% 以内，避免炎热午后满负荷运行。点击型号查看 3D 与规格，点击立方体图标查看爆炸图。',
                  )}
                  {' '}
                  {tr(
                    `Prices: TCL list as of ${TCL_PRICE_LIST_DATE} — discounted price, with TCL's SRP struck through. Unit only; installation is quoted at the survey. Subject to change without prior notice.`,
                    `Presyo: TCL price list as of ${TCL_PRICE_LIST_DATE} — discounted price, naka-strike ang SRP ng TCL. Unit lang; ang installation ay iko-quote sa survey. Maaaring magbago nang walang abiso.`,
                    `价格：TCL 2026 年 11 月价目表 — 显示折扣价，划线为 TCL 建议零售价。仅含机组，安装费在勘查时报价。价格如有变动，恕不另行通知。`,
                  )}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ── Whole house on one outdoor unit ── */}
        {group === 'home' && multi && (
          <div className="rs-multi">
            <div>
              <h3 className="rs-multi-h">{tr('Or: several rooms on one outdoor unit', 'O kaya: ilang kwarto sa iisang outdoor unit', '或者：多个房间共用一台室外机')}</h3>
              <p className="rs-multi-lede">
                {tr(
                  'A TCL CoolPro Industrial+ multi split runs 2 to 5 wall units from one outdoor unit — one box on the wall instead of several. Pick the rooms:',
                  'Ang TCL CoolPro Industrial+ multi split ay nagpapatakbo ng 2 hanggang 5 wall unit mula sa iisang outdoor unit. Piliin ang mga kwarto:',
                  'TCL CoolPro Industrial+ 一拖多系统可由一台室外机带动 2 至 5 台壁挂内机，墙外只需一台机。请选择房间：',
                )}
              </p>
              <div className="rs-multi-rooms">
                {ROOM_PRESETS.home
                  .filter((r) => !r.notCooled)
                  .map((r) => {
                    const on = multiRooms.includes(r.id);
                    return (
                      <label key={r.id} className={`rs-chk${on ? ' is-on' : ''}`}>
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() => setMultiRooms((m) => (on ? m.filter((x) => x !== r.id) : [...m, r.id]))}
                        />
                        {t3(r.name)} <small>{fmt(loads[r.id].total)} BTU/h</small>
                      </label>
                    );
                  })}
              </div>
            </div>
            <div className="rs-multi-out">
              {multiRooms.length < 2 ? (
                <p>{tr('Pick at least two rooms.', 'Pumili ng hindi bababa sa dalawang kwarto.', '请至少选择两个房间。')}</p>
              ) : multi.outdoor ? (
                <>
                  <p className="rs-multi-total">
                    {tr('Total', 'Kabuuan', '合计')} {fmt(multi.total)} BTU/h → <strong>{multi.outdoor.model}</strong>
                    <small>
                      {fmt(btuOf(multi.outdoor))} BTU/h · {multi.outdoor.hp} HP · {tr(`serves up to ${multi.ports} rooms`, `hanggang ${multi.ports} kwarto`, `最多带 ${multi.ports} 台内机`)}
                    </small>
                  </p>
                  <ul>
                    {multi.indoor.map((i) => (
                      <li key={i.roomId}>
                        <span>{roomName(i.roomId)}</span>
                        <b>{i.model}</b>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="op-act"
                    onClick={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      setInspecting({ catalogId: 'com_vrf', variant: `${multi.outdoor!.hp} HP`, seriesId: 'industrial-multi', model: multi.outdoor!.model, exploded: true, origin: { x: r.left + r.width / 2, y: r.top + r.height / 2 } });
                    }}
                  >
                    <Boxes className="w-3 h-3" aria-hidden="true" />
                    {tr('Outdoor unit in 3D · exploded', 'Outdoor unit sa 3D · exploded', '室外机 3D · 爆炸图')}
                  </button>
                  <small className="rs-multi-note">
                    {tr(
                      'Indoor sizes are the nominal class in the model name (09 = 9,000 BTU/h). We check the indoor/outdoor combination against TCL’s matching table at the survey.',
                      'Ang laki ng indoor ay ayon sa class sa pangalan ng model (09 = 9,000 BTU/h). Sinusuri namin ang kombinasyon sa matching table ng TCL sa survey.',
                      '内机容量按型号中的名义等级计（09 = 9,000 BTU/h）。内外机组合将在勘查时按 TCL 匹配表核对。',
                    )}
                  </small>
                </>
              ) : (
                <p>
                  {multi.problem === 'room-too-big'
                    ? tr('One of these rooms needs more than an 18,000 BTU/h wall unit — give it its own split.', 'May kwartong lampas sa 18,000 BTU/h na wall unit — bigyan ito ng sariling split.', '其中有房间需要超过 18,000 BTU/h 的壁挂内机 — 建议单独配一套分体机。')
                    : multi.problem === 'too-many-rooms'
                      ? tr('More than 5 rooms — split them across two outdoor units.', 'Higit sa 5 kwarto — hatiin sa dalawang outdoor unit.', '超过 5 个房间 — 请分配到两台室外机。')
                      : tr('These rooms together need more than the largest multi split (45,000 BTU/h) — split them across two outdoor units.', 'Lampas sa pinakamalaking multi split (45,000 BTU/h) — hatiin sa dalawang outdoor unit.', '这些房间合计超过最大一拖多机型（45,000 BTU/h）— 请分配到两台室外机。')}
                </p>
              )}
            </div>
          </div>
        )}

        <p className="op-note">
          {zh
            ? `估算方法：每平方米 ${LOAD_RULES.btuPerSqm} BTU/h（菲律宾屋顶下 2.7 m 层高；西晒 ×1.15，遮阴 ×0.9，按层高比例调整），每人 ${LOAD_RULES.btuPerPerson} BTU/h，设备与照明每瓦 3.412 BTU/h。机型冷量取自 TCL 公布的额定制冷量（kJ/h 按 0.9478 换算）。仅供选型参考，最终以免费现场勘查为准。`
            : tr(
                `How it is worked out: ${LOAD_RULES.btuPerSqm} BTU/h per m² for a 2.7 m ceiling under a Philippine roof (× 1.15 for west sun, × 0.9 if shaded, scaled for other ceiling heights), plus ${LOAD_RULES.btuPerPerson} BTU/h per person and 3.412 BTU/h per watt of equipment and lighting; a model fits when the room uses no more than 90% of its rating. Model capacities are TCL’s published rated cooling capacities (kJ/h × 0.9478 = BTU/h). An estimate to choose a size — we confirm it with a free site survey.`,
                `Paano kinuwenta: ${LOAD_RULES.btuPerSqm} BTU/h bawat m² para sa 2.7 m na kisame sa ilalim ng bubong sa Pilipinas (× 1.15 kung may araw sa hapon, × 0.9 kung malilim), dagdag ${LOAD_RULES.btuPerPerson} BTU/h bawat tao at 3.412 BTU/h bawat watt ng gamit at ilaw. Ang kapasidad ng model ay galing sa published rating ng TCL (kJ/h × 0.9478 = BTU/h). Tantiya lang ito — kinukumpirma namin sa libreng site survey.`,
              )}
        </p>
      </div>

      <Suspense fallback={null}>
        <AnimatePresence>
          {inspecting && (
            <AirconInspector key={`${inspecting.catalogId}${inspecting.model ?? ''}`} target={inspecting} onClose={() => setInspecting(null)} />
          )}
        </AnimatePresence>
      </Suspense>
    </section>
  );
}
