// Authoritative TIN Cycle <-> TIC mapping. No React deps -> unit-testable (tinCycle.test.js).
//
// "TIN Cycle" (1.0 vs 2.0) is NOT stored; it is derived from a proposal's TIC
// assignment (`assignToInstitution`). This module is the single source of truth so
// the status chart, timeline metrics and proposal tab all derive cycle the same way.
//
// Five TICs map to a FIXED cycle (verified against the change-request doc AND 608 live
// ctmd-stage proposals). VUMC RIC is special: per stakeholder feedback on CTMD-173
// (2026-09-01) RIC proposals are split into 1.0 vs 2.0 by a SUBMISSION-DATE cutoff
// (RIC spans 2016-2026, bridging both eras) -- so RIC's cycle depends on the proposal's
// `dateSubmitted`, not just its TIC name.
//
// NEEDS INPUT (CTMD-173, still open):
//   - RIC_SUBMISSION_CUTOFF is the exact cutoff date -- NOT yet provided by the WG/NCATS.
//     Until it is set, RIC proposals resolve to CYCLE_RIC (not guessed into a cycle).
//   - Display naming is CONFIRMED "TIN Cycle 1" / "TIN Cycle 2" (CTMD-173 WG feedback);
//     internal tokens stay "1.0"/"2.0" and CYCLE_LABELS maps them for display.

export const TIN_CYCLE_1 = '1.0'
export const TIN_CYCLE_2 = '2.0'
export const CYCLE_RIC = 'RIC'            // VUMC RIC before a cutoff/date is known -> not yet placed in a numbered cycle
export const CYCLE_COORDINATING = 'Coordinating'

// Display labels. WG-confirmed naming is "TIN Cycle 1" / "TIN Cycle 2" (CTMD-173 feedback).
export const CYCLE_LABELS = {
  [TIN_CYCLE_1]: 'TIN Cycle 1',
  [TIN_CYCLE_2]: 'TIN Cycle 2',
  [CYCLE_RIC]: 'VUMC RIC',
  [CYCLE_COORDINATING]: 'NCATS (coordinating)',
}

// Exact submission-date cutoff that splits VUMC RIC 1.0 vs 2.0 (proposals submitted
// BEFORE it are 1.0, on/after are 2.0). NEEDS INPUT (CTMD-173): set to an ISO date
// string (e.g. '2021-07-01') when the WG/NCATS confirms it. null = unknown.
export const RIC_SUBMISSION_CUTOFF = null

const RIC_TIC = 'VUMC RIC'

// Fixed TIC -> cycle for the five non-RIC TICs. RIC is date-dependent (see cycleOfProposal).
export const TIC_CYCLE = {
  'JHU/Tufts TIC': TIN_CYCLE_1,
  'Duke/VUMC TIC': TIN_CYCLE_1,
  'University of Utah TIC': TIN_CYCLE_1,
  'JHU TIC': TIN_CYCLE_2,
  'VUMC TIC': TIN_CYCLE_2,
  [RIC_TIC]: CYCLE_RIC,
  NCATS: CYCLE_COORDINATING,
}

// The numbered cycles offered as comparison groups in the UI, in order.
export const TIN_CYCLES = [TIN_CYCLE_1, TIN_CYCLE_2]

// Cycle tag for a TIC NAME alone. RIC -> CYCLE_RIC because its numbered cycle needs a
// proposal date; unknown TIC -> null.
export const cycleOfTic = (tic) => (tic && TIC_CYCLE[tic]) || null

// Cycle tag for a PROPOSAL. VUMC RIC is split 1.0/2.0 by the submission-date cutoff
// when one is known; otherwise RIC stays CYCLE_RIC. Pass an explicit `cutoff` (ISO
// string) to override the module default (e.g. once the WG provides it via config).
export const cycleOfProposal = (p, cutoff = RIC_SUBMISSION_CUTOFF) => {
  if (!p) return null
  const tic = p.assignToInstitution
  if (tic === RIC_TIC) {
    const submitted = p.dateSubmitted
    if (!cutoff || !submitted) return CYCLE_RIC
    return new Date(submitted) < new Date(cutoff) ? TIN_CYCLE_1 : TIN_CYCLE_2
  }
  return cycleOfTic(tic)
}

// TIC names whose FIXED cycle is `cycle` (excludes RIC, which is per-proposal). When
// `ticNames` is given, the result is intersected with and ordered by it.
export const ticsInCycle = (cycle, ticNames = null) => {
  const inCycle = Object.keys(TIC_CYCLE).filter((t) => TIC_CYCLE[t] === cycle)
  if (!ticNames) return inCycle
  const set = new Set(inCycle)
  return (ticNames || []).filter((t) => set.has(t))
}

// Proposals whose DERIVED cycle is `cycle` (RIC split by `cutoff`).
export const proposalsInCycle = (proposals, cycle, cutoff = RIC_SUBMISSION_CUTOFF) =>
  (proposals || []).filter((p) => cycleOfProposal(p, cutoff) === cycle)
