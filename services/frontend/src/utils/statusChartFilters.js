// Pure filtering helpers for the "Proposals by Application Status" chart. No React
// deps -> unit-testable (statusChartFilters.test.js). The chart filters proposals by
// TIN cycle, lifecycle (Active/Completed), grant year, TIC and status BEFORE the
// matrix is built, so every control reuses the shared Foundation classifiers.
import { cycleOfProposal } from './tinCycle'
import { statusLifecycle } from './statusLifecycle'

// CTMD grant year runs May 1 - Apr 30 (per Counts.js). A proposal submitted in
// May 2023-Apr 2024 belongs to grant year 2023. Parsed off the YYYY-MM-DD string
// (not Date(), to avoid date-only UTC-parse drift). Returns the start year or null.
export const grantYearOf = (dateStr) => {
  if (!dateStr) return null
  const s = String(dateStr)
  const y = Number(s.slice(0, 4))
  const m = Number(s.slice(5, 7)) // 1-12
  if (!y || !m) return null
  return m >= 5 ? y : y - 1
}

// Distinct grant years present in the data, newest first (for the dropdown).
export const grantYearsPresent = (proposals) => {
  const set = new Set()
  ;(proposals || []).forEach((p) => {
    const gy = p && grantYearOf(p.dateSubmitted)
    if (gy != null) set.add(gy)
  })
  return [...set].sort((a, b) => b - a)
}

// Distinct proposal statuses present, by total count desc then alpha (for checkboxes).
export const statusesPresent = (proposals) => {
  const counts = {}
  ;(proposals || []).forEach((p) => {
    const s = p && p.proposalStatus
    if (s) counts[s] = (counts[s] || 0) + 1
  })
  return Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b))
}

// Filter proposals by the active controls. Any control left at 'all'/null is a no-op.
// `tics` and `statuses`, when given as arrays, restrict to those (an unassigned-TIC
// proposal is never dropped by the TIC filter — it lives in the Unassigned column).
export const filterProposals = (proposals, f = {}) => {
  const { cycle = 'all', lifecycle = 'all', grantYear = 'all', tics = null, statuses = null } = f
  const ticSet = tics ? new Set(tics) : null
  const statusSet = statuses ? new Set(statuses) : null
  return (proposals || []).filter((p) => {
    if (!p) return false
    if (cycle !== 'all' && cycleOfProposal(p) !== cycle) return false
    if (lifecycle !== 'all' && statusLifecycle(p.proposalStatus) !== lifecycle) return false
    if (grantYear !== 'all' && String(grantYearOf(p.dateSubmitted)) !== String(grantYear)) return false
    if (statusSet && !statusSet.has(p.proposalStatus)) return false
    if (ticSet && p.assignToInstitution && !ticSet.has(p.assignToInstitution)) return false
    return true
  })
}
