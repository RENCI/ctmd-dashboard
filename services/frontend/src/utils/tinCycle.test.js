import {
  TIN_CYCLE_1, TIN_CYCLE_2, CYCLE_RIC, CYCLE_COORDINATING, TIN_CYCLES,
  cycleOfTic, cycleOfProposal, ticsInCycle, proposalsInCycle,
  CYCLE_LABELS, RIC_SUBMISSION_CUTOFF,
} from './tinCycle'

describe('cycleOfTic', () => {
  it('maps Cycle 1 TICs', () => {
    expect(cycleOfTic('JHU/Tufts TIC')).toBe(TIN_CYCLE_1)
    expect(cycleOfTic('Duke/VUMC TIC')).toBe(TIN_CYCLE_1)
    expect(cycleOfTic('University of Utah TIC')).toBe(TIN_CYCLE_1)
  })
  it('maps Cycle 2 TICs', () => {
    expect(cycleOfTic('JHU TIC')).toBe(TIN_CYCLE_2)
    expect(cycleOfTic('VUMC TIC')).toBe(TIN_CYCLE_2)
  })
  it('tags RIC and the coordinating center separately (WG-confirm)', () => {
    expect(cycleOfTic('VUMC RIC')).toBe(CYCLE_RIC)
    expect(cycleOfTic('NCATS')).toBe(CYCLE_COORDINATING)
  })
  it('returns null for unknown / blank TICs', () => {
    expect(cycleOfTic('Some New TIC')).toBeNull()
    expect(cycleOfTic('')).toBeNull()
    expect(cycleOfTic(undefined)).toBeNull()
  })
})

describe('cycleOfProposal', () => {
  it('derives the cycle from the TIC assignment', () => {
    expect(cycleOfProposal({ assignToInstitution: 'JHU TIC' })).toBe(TIN_CYCLE_2)
    expect(cycleOfProposal({ assignToInstitution: null })).toBeNull()
    expect(cycleOfProposal(null)).toBeNull()
  })
})

describe('ticsInCycle', () => {
  it('lists the TICs in a cycle', () => {
    expect(ticsInCycle(TIN_CYCLE_2).sort()).toEqual(['JHU TIC', 'VUMC TIC'])
  })
  it('intersects with and orders by a provided ticNames list', () => {
    const present = ['VUMC TIC', 'JHU/Tufts TIC', 'JHU TIC']
    expect(ticsInCycle(TIN_CYCLE_2, present)).toEqual(['VUMC TIC', 'JHU TIC'])
  })
})

describe('proposalsInCycle', () => {
  const proposals = [
    { assignToInstitution: 'JHU/Tufts TIC' }, // 1.0
    { assignToInstitution: 'JHU TIC' },        // 2.0
    { assignToInstitution: 'VUMC TIC' },       // 2.0
    { assignToInstitution: 'VUMC RIC' },       // RIC
    { assignToInstitution: null },             // unassigned
  ]
  it('filters proposals to a cycle', () => {
    expect(proposalsInCycle(proposals, TIN_CYCLE_2)).toHaveLength(2)
    expect(proposalsInCycle(proposals, TIN_CYCLE_1)).toHaveLength(1)
    expect(proposalsInCycle(proposals, CYCLE_RIC)).toHaveLength(1)
  })
  it('handles empty / nullish input', () => {
    expect(proposalsInCycle(null, TIN_CYCLE_1)).toEqual([])
  })
})

describe('cycleOfProposal — VUMC RIC submission-date split (CTMD-173, confirmed)', () => {
  const cutoff = '2021-07-01'
  it('splits RIC into 1.0 / 2.0 by the submission-date cutoff when one is provided', () => {
    expect(cycleOfProposal({ assignToInstitution: 'VUMC RIC', dateSubmitted: '2018-03-01' }, cutoff)).toBe(TIN_CYCLE_1)
    expect(cycleOfProposal({ assignToInstitution: 'VUMC RIC', dateSubmitted: '2023-09-01' }, cutoff)).toBe(TIN_CYCLE_2)
  })
  it('splits RIC by the WG-confirmed module default (2023-05-01) with no cutoff arg', () => {
    // Boundary: the day before is Cycle 1; the cutoff day itself (on/after) is Cycle 2.
    expect(cycleOfProposal({ assignToInstitution: 'VUMC RIC', dateSubmitted: '2023-04-30' })).toBe(TIN_CYCLE_1)
    expect(cycleOfProposal({ assignToInstitution: 'VUMC RIC', dateSubmitted: '2023-05-01' })).toBe(TIN_CYCLE_2)
  })
  it('leaves RIC as CYCLE_RIC when the cutoff is unknown or the date is missing', () => {
    expect(cycleOfProposal({ assignToInstitution: 'VUMC RIC', dateSubmitted: '2018-03-01' }, null)).toBe(CYCLE_RIC)
    expect(cycleOfProposal({ assignToInstitution: 'VUMC RIC' }, cutoff)).toBe(CYCLE_RIC)
  })
  it('does not change the fixed-cycle TICs regardless of date', () => {
    expect(cycleOfProposal({ assignToInstitution: 'JHU/Tufts TIC', dateSubmitted: '2024-01-01' }, cutoff)).toBe(TIN_CYCLE_1)
  })
  it('proposalsInCycle honours the cutoff for RIC', () => {
    const ps = [
      { assignToInstitution: 'VUMC RIC', dateSubmitted: '2017-01-01' },
      { assignToInstitution: 'VUMC RIC', dateSubmitted: '2024-01-01' },
    ]
    expect(proposalsInCycle(ps, TIN_CYCLE_1, cutoff)).toHaveLength(1)
    expect(proposalsInCycle(ps, TIN_CYCLE_2, cutoff)).toHaveLength(1)
  })
})

describe('WG-confirmed constants (CTMD-173/174, 2026-12-07)', () => {
  it('ships the WG-confirmed RIC submission-date cutoff (2023-05-01)', () => {
    expect(RIC_SUBMISSION_CUTOFF).toBe('2023-05-01')
  })
  it('uses the WG-confirmed cycle display names "TIN Cycle 1 / 2"', () => {
    expect(CYCLE_LABELS[TIN_CYCLE_1]).toBe('TIN Cycle 1')
    expect(CYCLE_LABELS[TIN_CYCLE_2]).toBe('TIN Cycle 2')
  })
})

describe('TIN_CYCLES', () => {
  it('offers the two numbered cycles in order', () => {
    expect(TIN_CYCLES).toEqual([TIN_CYCLE_1, TIN_CYCLE_2])
  })
})
