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
export const statusesPresent = (proposals) => valuesPresent(proposals, (p) => p.proposalStatus)

// Generic "distinct values present, count desc then alpha" over a scalar accessor. Used by
// the single-select dimension dropdowns (phase, funding status, approval funding status).
// Null/empty values are dropped (they become the dropdown's "All" no-op, not an option).
const valuesPresent = (proposals, pick) => {
  const counts = {}
  ;(proposals || []).forEach((p) => {
    const v = p && pick(p)
    if (v !== null && v !== undefined && v !== '') counts[v] = (counts[v] || 0) + 1
  })
  return Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b))
}

// Distinct Phase of Study values present (e.g. "Phase 3", "N/A"), count desc then alpha.
export const phasesPresent = (proposals) => valuesPresent(proposals, (p) => p.phase)

// Distinct current funding-status values present.
export const fundingStatusesPresent = (proposals) => valuesPresent(proposals, (p) => p.fundingStatus)

// Distinct funding-status-at-approval values present (null for not-yet-approved proposals).
export const approvalFundingStatusesPresent = (proposals) => valuesPresent(proposals, (p) => p.fundingStatusWhenApproved)

// The per-proposal resources array for the given mode. 'approved' reads approvedServices,
// anything else (default 'requested') reads requestedServices. Always an array.
const resourcesOf = (p, mode) => (p && (mode === 'approved' ? p.approvedServices : p.requestedServices)) || []

// Distinct resources (services) present across all proposals for a mode, count desc then alpha.
// `mode` is 'requested' (default) or 'approved'.
export const resourcesPresent = (proposals, mode = 'requested') => {
  const counts = {}
  ;(proposals || []).forEach((p) => {
    resourcesOf(p, mode).forEach((s) => { if (s) counts[s] = (counts[s] || 0) + 1 })
  })
  return Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b))
}

// Filter proposals by the active controls. Any control left at 'all'/null/empty is a no-op.
// `tics` and `statuses`, when given as arrays, restrict to those (an unassigned-TIC
// proposal is never dropped by the TIC filter — it lives in the Unassigned column).
// Scalar dims (phase/fundingStatus/approvalFundingStatus) are exact-match; `resources` is a
// list and a proposal matches if ANY selected resource is in its requested/approved services
// (per `resourceMode`, default 'requested').
export const filterProposals = (proposals, f = {}) => {
  const {
    cycle = 'all', lifecycle = 'all', grantYear = 'all', tics = null, statuses = null,
    phase = 'all', fundingStatus = 'all', approvalFundingStatus = 'all',
    resources = null, resourceMode = 'requested',
  } = f
  const ticSet = tics ? new Set(tics) : null
  const statusSet = statuses ? new Set(statuses) : null
  const resourceSet = resources && resources.length ? new Set(resources) : null
  return (proposals || []).filter((p) => {
    if (!p) return false
    if (cycle !== 'all' && cycleOfProposal(p) !== cycle) return false
    if (lifecycle !== 'all' && statusLifecycle(p.proposalStatus) !== lifecycle) return false
    if (grantYear !== 'all' && String(grantYearOf(p.dateSubmitted)) !== String(grantYear)) return false
    if (statusSet && !statusSet.has(p.proposalStatus)) return false
    if (ticSet && p.assignToInstitution && !ticSet.has(p.assignToInstitution)) return false
    if (phase !== 'all' && p.phase !== phase) return false
    if (fundingStatus !== 'all' && p.fundingStatus !== fundingStatus) return false
    if (approvalFundingStatus !== 'all' && p.fundingStatusWhenApproved !== approvalFundingStatus) return false
    if (resourceSet && !resourcesOf(p, resourceMode).some((s) => resourceSet.has(s))) return false
    return true
  })
}
