import {
  TIN_CYCLE_1, TIN_CYCLE_2, CYCLE_RIC, CYCLE_COORDINATING, TIN_CYCLES,
  cycleOfTic, cycleOfProposal, ticsInCycle, proposalsInCycle,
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

describe('TIN_CYCLES', () => {
  it('offers the two numbered cycles in order', () => {
    expect(TIN_CYCLES).toEqual([TIN_CYCLE_1, TIN_CYCLE_2])
  })
})
