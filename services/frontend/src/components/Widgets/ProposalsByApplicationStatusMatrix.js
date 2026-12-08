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
import { filterProposals, grantYearsPresent, statusesPresent } from '../../utils/statusChartFilters'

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

// "Proposals by Application Status" matrix (status rows x TIC columns, cells shaded by
// count) with a filter bar: TIN Cycle, Grant Year, lifecycle (Active/Completed), TIC
// columns, category presets and per-status show/hide checkboxes. Filters narrow the
// proposals before the matrix is built; each row carries a colored rail for its category.
export const ProposalsByApplicationStatusMatrix = () => {
  const [store] = useContext(StoreContext)
  const proposals = useProposals()
  const theme = useTheme()

  // null = "all" (so the controls work before data loads, without data-dependent init).
  const [cycle, setCycle] = useState('all')
  const [lifecycle, setLifecycle] = useState('all')
  const [grantYear, setGrantYear] = useState('all')
  const [selectedTics, setSelectedTics] = useState(null)
  const [selectedStatuses, setSelectedStatuses] = useState(null)
  const [activePreset, setActivePreset] = useState(null)
  const [showStatuses, setShowStatuses] = useState(false)

  const ticNames = useMemo(() => (store.tics || []).map(({ name }) => name), [store.tics])
  const allStatuses = useMemo(() => statusesPresent(proposals), [proposals])
  const grantYears = useMemo(() => grantYearsPresent(proposals), [proposals])

  const effectiveTics = selectedTics || ticNames
  const effectiveStatuses = selectedStatuses || allStatuses

  const { statuses, cols, colTotals, grandTotal, max, shown, total } = useMemo(() => {
    const filtered = filterProposals(proposals, {
      cycle, lifecycle, grantYear, tics: selectedTics || ticNames, statuses: selectedStatuses || allStatuses,
    })
    const m = buildStatusMatrix(filtered, selectedTics || ticNames)
    return { ...m, shown: filtered.length, total: (proposals || []).length }
  }, [proposals, cycle, lifecycle, grantYear, selectedTics, selectedStatuses, ticNames, allStatuses])

  const header = {
    title: 'Proposals by Application Status',
    subtitle: 'Proposals per TIC by status · filter, then cell shaded by count',
    info: 'Filter by TIN cycle, grant year, Active/Completed and TIC; show/hide individual statuses or use a category preset. Each remaining status is a row, TICs (plus Unassigned) are columns, and cells are shaded by count.',
    exportFilename: 'proposals-by-application-status',
  }

  if (!store.proposals || !store.tics) {
    return <Widget { ...header }><CardContent><CircularLoader /></CardContent></Widget>
  }

  const toggle = (list, all, value, set) => {
    const base = list || all
    set(base.includes(value) ? base.filter((v) => v !== value) : [...base, value])
  }
  const applyPreset = (cat) => {
    setSelectedStatuses(allStatuses.filter((s) => statusCategory(s) === cat))
    setActivePreset(cat)
    setShowStatuses(true)
  }
  const reset = () => {
    setCycle('all'); setLifecycle('all'); setGrantYear('all')
    setSelectedTics(null); setSelectedStatuses(null); setActivePreset(null)
  }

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

  const th = { padding: '6px 8px', fontSize: 11.5, fontWeight: 600, color: theme.palette.text.secondary, verticalAlign: 'bottom' }
  const td = { padding: '6px 8px', textAlign: 'center', borderRadius: 4, fontVariantNumeric: 'tabular-nums', minWidth: 44, fontSize: 12.5 }
  const rowh = { padding: '6px 8px', textAlign: 'left', fontWeight: 500, fontSize: 12.5, color: theme.palette.text.primary, background: theme.palette.grey[50], maxWidth: 300, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', borderRadius: 4, borderLeft: `3px solid ${ theme.palette.divider }` }
  const tot = { ...td, fontWeight: 700, color: theme.palette.text.primary, background: theme.palette.grey[100] }

  return (
    <Widget { ...header }>
      <CardContent>
        {/* ---- filter bar (excluded from the image export) ---- */}
        <div data-export-ignore style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 14 }}>
          <div>
            <div style={ flabel }>TIN Cycle</div>
            <div style={{ display: 'inline-flex', borderRadius: 8, overflow: 'hidden' }}>
              <button type="button" style={ segBtn(cycle === 'all') } onClick={ () => setCycle('all') }>All</button>
              { TIN_CYCLES.map((c) => (
                <button type="button" key={ c } style={ segBtn(cycle === c) } onClick={ () => setCycle(c) }>{ CYCLE_LABELS[c] }</button>
              )) }
            </div>
          </div>
          <div>
            <div style={ flabel }>Grant Year <span style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>(May–Apr)</span></div>
            <select value={ grantYear } onChange={ (e) => setGrantYear(e.target.value) } style={{ padding: '6px 9px', borderRadius: 8, border: `1px solid ${ theme.palette.divider }`, background: theme.palette.background.paper, color: theme.palette.text.primary, fontSize: 13 }}>
              <option value="all">All years</option>
              { grantYears.map((y) => <option key={ y } value={ y }>{ `${ y }–${ y + 1 }` }</option>) }
            </select>
          </div>
          <div>
            <div style={ flabel }>Lifecycle</div>
            <div style={{ display: 'inline-flex', borderRadius: 8, overflow: 'hidden' }}>
              { ['all', ACTIVE, COMPLETED].map((v) => (
                <button type="button" key={ v } style={ segBtn(lifecycle === v) } onClick={ () => setLifecycle(v) }>{ v === 'all' ? 'All' : v }</button>
              )) }
            </div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <div style={ flabel }>TIC columns</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              { ticNames.map((t) => (
                <button type="button" key={ t } style={ chip(effectiveTics.includes(t)) } onClick={ () => toggle(selectedTics, ticNames, t, setSelectedTics) }>{ t }</button>
              )) }
            </div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <div style={ flabel }>Category presets <span style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>— show only that group's statuses</span></div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              { CATEGORIES.map((cat) => (
                <button type="button" key={ cat } style={ presetBtn(activePreset === cat) } onClick={ () => applyPreset(cat) }>
                  <span style={ dot(CATEGORY_COLOR[cat], true) } />{ cat }
                </button>
              )) }
            </div>
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, fontSize: 12.5, color: theme.palette.text.secondary }}>
            <button type="button" style={ lnk } onClick={ () => setShowStatuses((s) => !s) }>{ showStatuses ? 'Hide' : 'Show' } individual statuses</button>
            <span>{ shown } of { total } proposals · { effectiveStatuses.length } of { allStatuses.length } statuses</span>
            <span style={{ marginLeft: 'auto', display: 'flex', gap: 12 }}>
              <button type="button" style={ lnk } onClick={ () => { setSelectedStatuses(null); setActivePreset(null) } }>All statuses</button>
              <button type="button" style={ lnk } onClick={ reset }>Reset filters</button>
            </span>
          </div>
          { showStatuses && (
            <div style={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '3px 16px' }}>
              { allStatuses.map((s) => (
                <label key={ s } style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, minWidth: 0 }}>
                  <input type="checkbox" checked={ effectiveStatuses.includes(s) } onChange={ () => { toggle(selectedStatuses, allStatuses, s, setSelectedStatuses); setActivePreset(null) } } />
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
      </CardContent>
    </Widget>
  )
}
