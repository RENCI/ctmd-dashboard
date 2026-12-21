import React, { useContext, useMemo, useState } from 'react'
import { CardContent } from '@material-ui/core'
import { useTheme } from '@material-ui/styles'
import { interpolateBlues } from 'd3-scale-chromatic'
import { StoreContext } from '../../contexts/StoreContext'
import { useProposals } from '../../hooks'
import { CircularLoader } from '../Progress/Progress'
import { Widget } from './Widget'
import { buildStatusMatrix } from '../../utils/statusMatrix'
import { TIN_CYCLES, CYCLE_LABELS } from '../../utils/tinCycle'
import { ACTIVE, COMPLETED } from '../../utils/statusLifecycle'
import { CATEGORIES, statusCategory } from '../../utils/statusCategory'
import {
  filterProposals, grantYearsPresent, statusesPresent,
  phasesPresent, fundingStatusesPresent, approvalFundingStatusesPresent, resourcesPresent,
} from '../../utils/statusChartFilters'

// Category accent per preset (matches the WG-reviewed mock). Fixed hues read on the
// dashboard's light table; order follows the consultation pipeline.
const CATEGORY_COLOR = {
  'Submission / Intake': '#6b7fd7',
  'Initial Consultations': '#2a9d9b',
  'Comprehensive Consults': '#7a5bd6',
  Pilots: '#8fb339',
  'Full Implementation Studies': '#3f9d54',
  'Discrete Resources': '#d98a2b',
  'Closed / Not Advanced': '#c6536b',
  Other: '#8a94a0',
}

const MAX_PANELS = 4
const emptyFilters = () => ({
  cycle: 'all', lifecycle: 'all', grantYear: 'all',
  phase: 'all', fundingStatus: 'all', approvalFundingStatus: 'all',
  tics: null, statuses: null, preset: null,
  resourceMode: 'requested', resources: [],
})

// One compact line describing a panel's active filters (for the panel header, so a
// side-by-side comparison stays legible without reading the whole filter bar).
const summarize = (f, allStatuses) => {
  const parts = []
  if (f.cycle !== 'all') parts.push(CYCLE_LABELS[f.cycle])
  if (f.lifecycle !== 'all') parts.push(f.lifecycle)
  if (f.grantYear !== 'all') parts.push(`GY ${ f.grantYear }–${ Number(f.grantYear) + 1 }`)
  if (f.phase !== 'all') parts.push(f.phase)
  if (f.fundingStatus !== 'all') parts.push(f.fundingStatus.replace(/\s*\(.*\)\s*/, ''))
  if (f.approvalFundingStatus !== 'all') parts.push(`Approved: ${ f.approvalFundingStatus.replace(/\s*\(.*\)\s*/, '') }`)
  if (f.tics) parts.push(`${ f.tics.length } TIC${ f.tics.length === 1 ? '' : 's' }`)
  if (f.resources && f.resources.length) parts.push(`${ f.resources.length } ${ f.resourceMode } resource${ f.resources.length === 1 ? '' : 's' }`)
  if (f.preset) parts.push(f.preset)
  else if (f.statuses && f.statuses.length !== allStatuses.length) parts.push(`${ f.statuses.length } statuses`)
  return parts.length ? parts.join(' · ') : 'No filters'
}

// A single independently-filterable instance of the status x TIC matrix: its own filter
// bar + matrix. The parent renders one (default) or several of these side by side / stacked
// for comparison (CTMD-177). All classification/filter logic is shared + stateless.
const StatusPanel = ({ proposals, ticNames, allStatuses, grantYears, phases, fundingStatuses, approvalFundingStatuses, theme, label, canRemove, onRemove }) => {
  const [f, setF] = useState(emptyFilters)
  const [showStatuses, setShowStatuses] = useState(false)
  const [showResources, setShowResources] = useState(false)
  const set = (patch) => setF((prev) => ({ ...prev, ...patch }))

  const effectiveTics = f.tics || ticNames
  const effectiveStatuses = f.statuses || allStatuses
  const resourceOptions = useMemo(() => resourcesPresent(proposals, f.resourceMode), [proposals, f.resourceMode])

  const { statuses, cols, colTotals, grandTotal, max, shown, total } = useMemo(() => {
    const filtered = filterProposals(proposals, {
      cycle: f.cycle, lifecycle: f.lifecycle, grantYear: f.grantYear,
      phase: f.phase, fundingStatus: f.fundingStatus, approvalFundingStatus: f.approvalFundingStatus,
      tics: f.tics || ticNames, statuses: f.statuses || allStatuses,
      resources: f.resources, resourceMode: f.resourceMode,
    })
    const m = buildStatusMatrix(filtered, f.tics || ticNames)
    return { ...m, shown: filtered.length, total: (proposals || []).length }
  }, [proposals, f, ticNames, allStatuses])

  const toggleIn = (list, all, value, key) => {
    const base = list || all
    set({ [key]: base.includes(value) ? base.filter((v) => v !== value) : [...base, value] })
  }
  const applyPreset = (cat) => {
    set({ statuses: allStatuses.filter((s) => statusCategory(s) === cat), preset: cat })
    setShowStatuses(true)
  }
  const reset = () => setF(emptyFilters())

  const ratio = (c) => (max ? c / max : 0)
  const cellBg = (c) => (c ? interpolateBlues(0.12 + 0.88 * ratio(c)) : theme.palette.background.paper)
  const cellFg = (c) => (c && ratio(c) > 0.45 ? '#ffffff' : theme.palette.text.primary)

  // ---- control styles ----
  const flabel = { fontSize: 11, letterSpacing: '.05em', textTransform: 'uppercase', color: theme.palette.text.secondary, fontWeight: 700, marginBottom: 5 }
  const segBtn = (on) => ({ border: `1px solid ${ theme.palette.divider }`, background: on ? theme.palette.primary.main : theme.palette.background.paper, color: on ? '#fff' : theme.palette.text.primary, padding: '5px 11px', fontSize: 12.5, cursor: 'pointer', fontWeight: on ? 600 : 400 })
  const chip = (on) => ({ border: `1px solid ${ on ? theme.palette.primary.main : theme.palette.divider }`, background: on ? theme.palette.primary.main : theme.palette.background.paper, color: on ? '#fff' : theme.palette.text.primary, borderRadius: 999, padding: '3px 10px', fontSize: 12, cursor: 'pointer' })
  const presetBtn = (on) => ({ border: `1px solid ${ on ? theme.palette.primary.main : theme.palette.divider }`, boxShadow: on ? `inset 0 0 0 1px ${ theme.palette.primary.main }` : 'none', background: theme.palette.background.paper, color: theme.palette.text.primary, borderRadius: 8, padding: '4px 10px', fontSize: 12, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: on ? 600 : 400 })
  const dot = (color, sq) => ({ width: sq ? 10 : 9, height: sq ? 10 : 9, borderRadius: sq ? 3 : '50%', background: color, flex: '0 0 auto', display: 'inline-block' })
  const lnk = { background: 'none', border: 0, color: theme.palette.primary.main, cursor: 'pointer', fontSize: 12.5, padding: 0 }
  const sel = { padding: '6px 9px', borderRadius: 8, border: `1px solid ${ theme.palette.divider }`, background: theme.palette.background.paper, color: theme.palette.text.primary, fontSize: 13, maxWidth: '100%' }

  const th = { padding: '6px 8px', fontSize: 11.5, fontWeight: 600, color: theme.palette.text.secondary, verticalAlign: 'bottom' }
  const td = { padding: '6px 8px', textAlign: 'center', borderRadius: 4, fontVariantNumeric: 'tabular-nums', minWidth: 44, fontSize: 12.5 }
  const rowh = { padding: '6px 8px', textAlign: 'left', fontWeight: 500, fontSize: 12.5, color: theme.palette.text.primary, background: theme.palette.grey[50], maxWidth: 300, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', borderRadius: 4, borderLeft: `3px solid ${ theme.palette.divider }` }
  const tot = { ...td, fontWeight: 700, color: theme.palette.text.primary, background: theme.palette.grey[100] }

  return (
    <div style={{ minWidth: 0, border: canRemove ? `1px solid ${ theme.palette.divider }` : 'none', borderRadius: 10, padding: canRemove ? 14 : 0 }}>
      { label && (
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 10 }}>
          <span style={{ fontWeight: 700, fontSize: 13 }}>{ label }</span>
          <span style={{ fontSize: 12, color: theme.palette.text.secondary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }} title={ summarize(f, allStatuses) }>{ summarize(f, allStatuses) }</span>
          { canRemove && <button type="button" data-export-ignore style={{ ...lnk, color: theme.palette.text.secondary, fontSize: 16, lineHeight: 1 }} aria-label={ `Remove ${ label }` } title="Remove panel" onClick={ onRemove }>×</button> }
        </div>
      ) }

      {/* ---- filter bar (excluded from the image export) ---- */}
      <div data-export-ignore style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14, marginBottom: 14 }}>
        <div>
          <div style={ flabel }>TIN Cycle</div>
          <div style={{ display: 'inline-flex', borderRadius: 8, overflow: 'hidden' }}>
            <button type="button" style={ segBtn(f.cycle === 'all') } onClick={ () => set({ cycle: 'all' }) }>All</button>
            { TIN_CYCLES.map((c) => (
              <button type="button" key={ c } style={ segBtn(f.cycle === c) } onClick={ () => set({ cycle: c }) }>{ CYCLE_LABELS[c] }</button>
            )) }
          </div>
        </div>
        <div>
          <div style={ flabel }>Grant Year <span style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>(May–Apr)</span></div>
          <select value={ f.grantYear } onChange={ (e) => set({ grantYear: e.target.value }) } style={ sel }>
            <option value="all">All years</option>
            { grantYears.map((y) => <option key={ y } value={ y }>{ `${ y }–${ y + 1 }` }</option>) }
          </select>
        </div>
        <div>
          <div style={ flabel }>Lifecycle</div>
          <div style={{ display: 'inline-flex', borderRadius: 8, overflow: 'hidden' }}>
            { ['all', ACTIVE, COMPLETED].map((v) => (
              <button type="button" key={ v } style={ segBtn(f.lifecycle === v) } onClick={ () => set({ lifecycle: v }) }>{ v === 'all' ? 'All' : v }</button>
            )) }
          </div>
        </div>
        <div>
          <div style={ flabel }>Phase of Study</div>
          <select value={ f.phase } onChange={ (e) => set({ phase: e.target.value }) } style={ sel }>
            <option value="all">All phases</option>
            { phases.map((p) => <option key={ p } value={ p }>{ p }</option>) }
          </select>
        </div>
        <div>
          <div style={ flabel }>Funding Status</div>
          <select value={ f.fundingStatus } onChange={ (e) => set({ fundingStatus: e.target.value }) } style={ sel }>
            <option value="all">All</option>
            { fundingStatuses.map((v) => <option key={ v } value={ v }>{ v }</option>) }
          </select>
        </div>
        <div>
          <div style={ flabel }>Approval Funding Status</div>
          <select value={ f.approvalFundingStatus } onChange={ (e) => set({ approvalFundingStatus: e.target.value }) } style={ sel }>
            <option value="all">All</option>
            { approvalFundingStatuses.map((v) => <option key={ v } value={ v }>{ v }</option>) }
          </select>
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <div style={ flabel }>TIC columns</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            { ticNames.map((t) => (
              <button type="button" key={ t } style={ chip(effectiveTics.includes(t)) } onClick={ () => toggleIn(f.tics, ticNames, t, 'tics') }>{ t }</button>
            )) }
          </div>
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <div style={{ ...flabel, display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            Resources
            <span style={{ display: 'inline-flex', borderRadius: 8, overflow: 'hidden' }}>
              { ['requested', 'approved'].map((m) => (
                <button type="button" key={ m } style={{ ...segBtn(f.resourceMode === m), padding: '2px 9px', fontSize: 11, textTransform: 'capitalize' }} onClick={ () => set({ resourceMode: m, resources: [] }) }>{ m }</button>
              )) }
            </span>
            <button type="button" style={{ ...lnk, fontSize: 12 }} data-export-ignore onClick={ () => setShowResources((s) => !s) }>{ showResources ? 'Hide' : 'Show' }</button>
            { f.resources.length > 0 && <button type="button" style={{ ...lnk, fontSize: 12 }} data-export-ignore onClick={ () => set({ resources: [] }) }>Clear ({ f.resources.length })</button> }
          </div>
          { showResources && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              { resourceOptions.length === 0 && <span style={{ fontSize: 12, color: theme.palette.text.secondary }}>No { f.resourceMode } resources in this data.</span> }
              { resourceOptions.map((r) => (
                <button type="button" key={ r } style={ chip(f.resources.includes(r)) } onClick={ () => toggleIn(f.resources, [], r, 'resources') }>{ r }</button>
              )) }
            </div>
          ) }
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <div style={ flabel }>Category presets <span style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>— show only that group's statuses</span></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            { CATEGORIES.map((cat) => (
              <button type="button" key={ cat } style={ presetBtn(f.preset === cat) } onClick={ () => applyPreset(cat) }>
                <span style={ dot(CATEGORY_COLOR[cat], true) } />{ cat }
              </button>
            )) }
          </div>
        </div>
        <div style={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, fontSize: 12.5, color: theme.palette.text.secondary }}>
          <button type="button" style={ lnk } onClick={ () => setShowStatuses((s) => !s) }>{ showStatuses ? 'Hide' : 'Show' } individual statuses</button>
          <span>{ shown } of { total } proposals · { effectiveStatuses.length } of { allStatuses.length } statuses</span>
          <span style={{ marginLeft: 'auto', display: 'flex', gap: 12 }}>
            <button type="button" style={ lnk } onClick={ () => set({ statuses: null, preset: null }) }>All statuses</button>
            <button type="button" style={ lnk } onClick={ reset }>Reset filters</button>
          </span>
        </div>
        { showStatuses && (
          <div style={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '3px 16px' }}>
            { allStatuses.map((s) => (
              <label key={ s } style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, minWidth: 0 }}>
                <input type="checkbox" checked={ effectiveStatuses.includes(s) } onChange={ () => { toggleIn(f.statuses, allStatuses, s, 'statuses'); set({ preset: null }) } } />
                <span style={ dot(CATEGORY_COLOR[statusCategory(s)]) } />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={ `${ statusCategory(s) } · ${ s }` }>{ s }</span>
              </label>
            )) }
          </div>
        ) }
      </div>

      {/* ---- matrix ---- */}
      { statuses.length === 0 ? (
        <p style={{ color: theme.palette.text.secondary }}>No proposals match these filters.</p>
      ) : (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, fontSize: 12, color: theme.palette.text.secondary }}>
            Fewer
            <span style={{
              width: 150, height: 12, borderRadius: 3, border: `1px solid ${ theme.palette.divider }`,
              background: `linear-gradient(90deg, ${ interpolateBlues(0.06) }, ${ interpolateBlues(0.4) }, ${ interpolateBlues(0.72) }, ${ interpolateBlues(1) })`,
            }} />
            More
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ borderCollapse: 'separate', borderSpacing: 2 }}>
              <thead>
                <tr>
                  <th style={{ ...th, textAlign: 'left' }}>Status</th>
                  { cols.map((c) => (
                    <th key={ c } style={{ ...th, textAlign: 'center', maxWidth: 90, whiteSpace: 'normal', lineHeight: 1.15 }} title={ c }>{ c }</th>
                  )) }
                  <th style={{ ...th, textAlign: 'center' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                { statuses.map((row) => (
                  <tr key={ row.status }>
                    <th style={{ ...rowh, borderLeftColor: CATEGORY_COLOR[statusCategory(row.status)] }} title={ `${ statusCategory(row.status) } · ${ row.status }` }>{ row.status }</th>
                    { cols.map((c) => {
                      const v = row.counts[c] || 0
                      return (
                        <td key={ c } style={{ ...td, background: cellBg(v), color: cellFg(v) }} title={ `${ c } · ${ row.status }: ${ v }` }>
                          { v || '' }
                        </td>
                      )
                    }) }
                    <td style={ tot }>{ row.total }</td>
                  </tr>
                )) }
              </tbody>
              <tfoot>
                <tr>
                  <th style={{ ...rowh, background: theme.palette.grey[100], fontWeight: 700, borderLeftColor: 'transparent' }}>Total</th>
                  { cols.map((c) => <td key={ c } style={ tot }>{ colTotals[c] }</td>) }
                  <td style={ tot }>{ grandTotal }</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      ) }
    </div>
  )
}

// "Proposals by Application Status" — a status x TIC count matrix with a rich filter bar
// (TIN Cycle, Grant Year, Lifecycle, Phase of Study, Funding Status, Approval Funding
// Status, TIC columns, Resources, category presets, per-status show/hide). CTMD-177 lets
// you add up to MAX_PANELS independently-filterable copies for side-by-side comparison
// (e.g. Cycle 1 vs Cycle 2); each panel owns its own filters, all sharing the classifiers.
export const ProposalsByApplicationStatusMatrix = () => {
  const [store] = useContext(StoreContext)
  const proposals = useProposals()
  const theme = useTheme()

  const [panels, setPanels] = useState([0])
  const [nextId, setNextId] = useState(1)
  const [sideBySide, setSideBySide] = useState(false)

  const ticNames = useMemo(() => (store.tics || []).map(({ name }) => name), [store.tics])
  const allStatuses = useMemo(() => statusesPresent(proposals), [proposals])
  const grantYears = useMemo(() => grantYearsPresent(proposals), [proposals])
  const phases = useMemo(() => phasesPresent(proposals), [proposals])
  const fundingStatuses = useMemo(() => fundingStatusesPresent(proposals), [proposals])
  const approvalFundingStatuses = useMemo(() => approvalFundingStatusesPresent(proposals), [proposals])

  const header = {
    title: 'Proposals by Application Status',
    subtitle: 'Proposals per TIC by status · filter, then cell shaded by count',
    info: 'Filter by TIN cycle, grant year, Active/Completed, phase of study, funding status, approval funding status, TIC and requested/approved resources; show/hide individual statuses or use a category preset. Add comparison panels to view e.g. Cycle 1 vs Cycle 2 side by side. Each remaining status is a row, TICs (plus Unassigned) are columns, and cells are shaded by count.',
    exportFilename: 'proposals-by-application-status',
  }

  if (!store.proposals || !store.tics) {
    return <Widget { ...header }><CardContent><CircularLoader /></CardContent></Widget>
  }

  const addPanel = () => { setPanels((p) => [...p, nextId]); setNextId((n) => n + 1) }
  const removePanel = (id) => setPanels((p) => (p.length > 1 ? p.filter((x) => x !== id) : p))

  const ctlBtn = { border: `1px solid ${ theme.palette.primary.main }`, background: theme.palette.background.paper, color: theme.palette.primary.main, borderRadius: 8, padding: '5px 12px', fontSize: 12.5, cursor: 'pointer', fontWeight: 600 }
  const toggleBtn = (on) => ({ border: `1px solid ${ theme.palette.divider }`, background: on ? theme.palette.primary.main : theme.palette.background.paper, color: on ? '#fff' : theme.palette.text.primary, padding: '5px 11px', fontSize: 12, cursor: 'pointer' })
  const multi = panels.length > 1

  return (
    <Widget { ...header }>
      {/* ---- comparison controls (excluded from the image export) ---- */}
      <div data-export-ignore style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <button type="button" style={{ ...ctlBtn, opacity: panels.length >= MAX_PANELS ? 0.5 : 1, cursor: panels.length >= MAX_PANELS ? 'default' : 'pointer' }} disabled={ panels.length >= MAX_PANELS } onClick={ addPanel }>+ Add comparison panel</button>
        { multi && (
          <span style={{ display: 'inline-flex', borderRadius: 8, overflow: 'hidden' }}>
            <button type="button" style={ toggleBtn(!sideBySide) } onClick={ () => setSideBySide(false) }>Stacked</button>
            <button type="button" style={ toggleBtn(sideBySide) } onClick={ () => setSideBySide(true) }>Side by side</button>
          </span>
        ) }
        { panels.length >= MAX_PANELS && <span style={{ fontSize: 12, color: theme.palette.text.secondary }}>Max { MAX_PANELS } panels</span> }
      </div>

      <div style={ sideBySide && multi
        ? { display: 'grid', gridTemplateColumns: `repeat(${ panels.length }, minmax(0, 1fr))`, gap: 16, alignItems: 'start' }
        : { display: 'flex', flexDirection: 'column', gap: 24 } }>
        { panels.map((id, i) => (
          <StatusPanel
            key={ id }
            proposals={ proposals }
            ticNames={ ticNames }
            allStatuses={ allStatuses }
            grantYears={ grantYears }
            phases={ phases }
            fundingStatuses={ fundingStatuses }
            approvalFundingStatuses={ approvalFundingStatuses }
            theme={ theme }
            label={ multi ? `Panel ${ i + 1 }` : null }
            canRemove={ multi }
            onRemove={ () => removePanel(id) }
          />
        )) }
      </div>
    </Widget>
  )
}
