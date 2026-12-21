import {
  grantYearOf, grantYearsPresent, statusesPresent, filterProposals,
  phasesPresent, fundingStatusesPresent, approvalFundingStatusesPresent, resourcesPresent,
} from './statusChartFilters'

describe('grantYearOf (May 1 - Apr 30)', () => {
  it('maps May..Dec to that calendar year', () => {
    expect(grantYearOf('2023-05-01')).toBe(2023)
    expect(grantYearOf('2023-12-31')).toBe(2023)
  })
  it('maps Jan..Apr to the previous year', () => {
    expect(grantYearOf('2024-04-30')).toBe(2023)
    expect(grantYearOf('2023-01-15')).toBe(2022)
  })
  it('handles missing / malformed dates', () => {
    expect(grantYearOf(null)).toBeNull()
    expect(grantYearOf('')).toBeNull()
    expect(grantYearOf('nope')).toBeNull()
  })
})

describe('grantYearsPresent', () => {
  it('returns distinct grant years newest-first', () => {
    const ps = [
      { dateSubmitted: '2023-06-01' }, { dateSubmitted: '2024-02-01' }, // 2023, 2023
      { dateSubmitted: '2021-09-01' }, { dateSubmitted: null },
    ]
    expect(grantYearsPresent(ps)).toEqual([2023, 2021])
  })
})

describe('statusesPresent', () => {
  it('orders by frequency desc then alpha', () => {
    const ps = [
      { proposalStatus: 'Submitted' }, { proposalStatus: 'Submitted' },
      { proposalStatus: 'Pilot Complete' }, { proposalStatus: null },
    ]
    expect(statusesPresent(ps)).toEqual(['Submitted', 'Pilot Complete'])
  })
})

describe('filterProposals', () => {
  const P = (assignToInstitution, proposalStatus, dateSubmitted) => ({ assignToInstitution, proposalStatus, dateSubmitted })
  const data = [
    P('JHU/Tufts TIC', 'Pilot Complete', '2018-06-01'),   // cycle 1.0, Completed, GY2018
    P('JHU TIC', 'Initial Consult in Progress', '2024-01-01'), // cycle 2.0, Active, GY2023
    P('VUMC RIC', 'Submitted', '2024-07-01'),             // RIC after cutoff -> 2.0, Active, GY2024
    P('VUMC RIC', 'Submitted', '2018-07-01'),             // RIC before cutoff -> 1.0, Active, GY2018
    P(null, 'Not Approved', '2023-09-01'),                // unassigned, Completed, GY2023
  ]

  it('no filters returns everything', () => {
    expect(filterProposals(data)).toHaveLength(5)
  })
  it('filters by TIN cycle (RIC split by the 2023-05-01 cutoff)', () => {
    expect(filterProposals(data, { cycle: '2.0' })).toHaveLength(2) // JHU TIC + RIC-2024
    expect(filterProposals(data, { cycle: '1.0' })).toHaveLength(2) // JHU/Tufts + RIC-2018
  })
  it('filters by lifecycle', () => {
    expect(filterProposals(data, { lifecycle: 'Completed' })).toHaveLength(2) // Pilot Complete + Not Approved
    expect(filterProposals(data, { lifecycle: 'Active' })).toHaveLength(3)
  })
  it('filters by grant year', () => {
    expect(filterProposals(data, { grantYear: 2018 })).toHaveLength(2)
  })
  it('restricts to selected statuses', () => {
    expect(filterProposals(data, { statuses: ['Submitted'] })).toHaveLength(2)
  })
  it('TIC filter keeps unassigned proposals (Unassigned column)', () => {
    const r = filterProposals(data, { tics: ['JHU TIC'] })
    // JHU TIC proposal + the unassigned one survive; others drop
    expect(r).toHaveLength(2)
    expect(r.some((p) => p.assignToInstitution === null)).toBe(true)
  })
  it('combines filters (AND)', () => {
    expect(filterProposals(data, { cycle: '2.0', lifecycle: 'Active' })).toHaveLength(2)
  })
})

describe('extra dimensions: present-helpers', () => {
  const data = [
    { phase: 'Phase 3', fundingStatus: 'Funded', fundingStatusWhenApproved: 'Funded', requestedServices: ['Single IRB', 'Recruitment Plan'], approvedServices: ['Single IRB'] },
    { phase: 'Phase 3', fundingStatus: 'In Progress', fundingStatusWhenApproved: null, requestedServices: ['Single IRB'], approvedServices: [] },
    { phase: 'N/A', fundingStatus: 'Funded', fundingStatusWhenApproved: 'Not Funded', requestedServices: ['Recruitment Plan'], approvedServices: ['Other'] },
    { phase: null, fundingStatus: '', fundingStatusWhenApproved: undefined, requestedServices: [], approvedServices: null },
  ]
  it('phasesPresent drops null/empty, orders count desc then alpha', () => {
    expect(phasesPresent(data)).toEqual(['Phase 3', 'N/A'])
  })
  it('fundingStatusesPresent drops empties', () => {
    expect(fundingStatusesPresent(data)).toEqual(['Funded', 'In Progress'])
  })
  it('approvalFundingStatusesPresent ignores null/undefined', () => {
    expect(approvalFundingStatusesPresent(data)).toEqual(['Funded', 'Not Funded'])
  })
  it('resourcesPresent(requested) unions arrays, count desc then alpha', () => {
    // Single IRB and Recruitment Plan both appear twice -> tie broken alphabetically.
    expect(resourcesPresent(data, 'requested')).toEqual(['Recruitment Plan', 'Single IRB'])
  })
  it('resourcesPresent(approved) reads approvedServices and tolerates null', () => {
    expect(resourcesPresent(data, 'approved')).toEqual(['Other', 'Single IRB'])
  })
  it('resourcesPresent defaults to requested', () => {
    expect(resourcesPresent(data)).toEqual(resourcesPresent(data, 'requested'))
  })
})

describe('filterProposals: extra dimensions', () => {
  const data = [
    { proposalStatus: 'A', phase: 'Phase 3', fundingStatus: 'Funded', fundingStatusWhenApproved: 'Funded', requestedServices: ['Single IRB', 'Recruitment Plan'], approvedServices: ['Single IRB'] },
    { proposalStatus: 'B', phase: 'Phase 1', fundingStatus: 'In Progress', fundingStatusWhenApproved: null, requestedServices: ['Single IRB'], approvedServices: [] },
    { proposalStatus: 'C', phase: 'N/A', fundingStatus: 'Funded', fundingStatusWhenApproved: 'Not Funded', requestedServices: ['Recruitment Plan'], approvedServices: ['Other'] },
  ]
  it('phase is exact-match; all = no-op', () => {
    expect(filterProposals(data, { phase: 'Phase 3' })).toHaveLength(1)
    expect(filterProposals(data, { phase: 'all' })).toHaveLength(3)
  })
  it('fundingStatus exact-match', () => {
    expect(filterProposals(data, { fundingStatus: 'Funded' })).toHaveLength(2)
  })
  it('approvalFundingStatus exact-match (null rows never match a value)', () => {
    expect(filterProposals(data, { approvalFundingStatus: 'Funded' })).toHaveLength(1)
    expect(filterProposals(data, { approvalFundingStatus: 'Not Funded' })).toHaveLength(1)
  })
  it('resources (requested): proposal matches if ANY selected resource is in its list', () => {
    expect(filterProposals(data, { resources: ['Single IRB'] })).toHaveLength(2)
    expect(filterProposals(data, { resources: ['Recruitment Plan'] })).toHaveLength(2)
    expect(filterProposals(data, { resources: ['Single IRB', 'Recruitment Plan'] })).toHaveLength(3)
  })
  it('resources honors resourceMode=approved', () => {
    expect(filterProposals(data, { resources: ['Single IRB'], resourceMode: 'approved' })).toHaveLength(1)
    expect(filterProposals(data, { resources: ['Other'], resourceMode: 'approved' })).toHaveLength(1)
  })
  it('empty resources list is a no-op', () => {
    expect(filterProposals(data, { resources: [] })).toHaveLength(3)
  })
  it('combines an extra dim with a core filter (AND)', () => {
    expect(filterProposals(data, { fundingStatus: 'Funded', phase: 'Phase 3' })).toHaveLength(1)
  })
})
