// Authoritative TIN Cycle <-> TIC mapping. No React deps -> unit-testable (tinCycle.test.js).
//
// "TIN Cycle" (1.0 vs 2.0) is NOT a stored field. It is derived from a proposal's
// TIC assignment (`assignToInstitution`, i.e. the `name.description` of the TIC).
// This module is the SINGLE source of truth for cycle grouping/filtering across the
// dashboard, so the status chart, timeline metrics and proposal tab all agree.
//
// Mapping verified against ctmd-db2 (name.description values + assigned proposal
// counts: JHU/Tufts 77, Duke/VUMC 82, Utah 87, JHU 76, VUMC 56, VUMC RIC 160).
//
// OPEN (WG-confirm): VUMC RIC and NCATS are not placed in a numbered cycle here --
// RIC is a resource/coordination role and NCATS is the funder, not a consult TIC.
// They are tagged 'RIC' / 'Coordinating' so cycle filters can surface or exclude
// them explicitly rather than silently dropping them. If the WG decides VUMC RIC
// belongs to a cycle (it spans 2016-2026, bridging both), change its value below --
// callers need no change.

export const TIN_CYCLE_1 = '1.0'
export const TIN_CYCLE_2 = '2.0'
export const CYCLE_RIC = 'RIC'
export const CYCLE_COORDINATING = 'Coordinating'

// TIC name (assignToInstitution / name.description) -> cycle tag.
export const TIC_CYCLE = {
  'JHU/Tufts TIC': TIN_CYCLE_1,
  'Duke/VUMC TIC': TIN_CYCLE_1,
  'University of Utah TIC': TIN_CYCLE_1,
  'JHU TIC': TIN_CYCLE_2,
  'VUMC TIC': TIN_CYCLE_2,
  'VUMC RIC': CYCLE_RIC,
  NCATS: CYCLE_COORDINATING,
}

// The numbered cycles offered as comparison groups in the UI, in order.
export const TIN_CYCLES = [TIN_CYCLE_1, TIN_CYCLE_2]

// Cycle tag for a TIC name (null if the TIC is unknown / unmapped).
export const cycleOfTic = (tic) => (tic && TIC_CYCLE[tic]) || null

// Cycle tag for a proposal, derived from its TIC assignment.
export const cycleOfProposal = (p) => (p ? cycleOfTic(p.assignToInstitution) : null)

// TIC names belonging to `cycle`. When `ticNames` (an ordered list of the TICs
// actually present) is given, the result is intersected with and ordered by it.
export const ticsInCycle = (cycle, ticNames = null) => {
  const inCycle = Object.keys(TIC_CYCLE).filter((t) => TIC_CYCLE[t] === cycle)
  if (!ticNames) return inCycle
  const set = new Set(inCycle)
  return (ticNames || []).filter((t) => set.has(t))
}

// Proposals whose TIC falls in `cycle`.
export const proposalsInCycle = (proposals, cycle) =>
  (proposals || []).filter((p) => cycleOfProposal(p) === cycle)
