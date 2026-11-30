import {
  ACTIVE, COMPLETED, statusLifecycle, isActive, isCompleted, AMBIGUOUS_STATUSES,
} from './statusLifecycle'

describe('statusLifecycle', () => {
  it('classifies clearly-active statuses', () => {
    expect(statusLifecycle('Initial Consult in Progress')).toBe(ACTIVE)
    expect(statusLifecycle('Ready for Initial Consultation')).toBe(ACTIVE)
    expect(statusLifecycle('Approved for Resource(s)')).toBe(ACTIVE)
    expect(statusLifecycle('Implementation Ongoing: Execution Phase')).toBe(ACTIVE)
    expect(statusLifecycle('Resources Pending Award')).toBe(ACTIVE)
    expect(statusLifecycle('Implementation on Hold')).toBe(ACTIVE)
    expect(statusLifecycle('Implementation: Planning Grant')).toBe(ACTIVE)
  })

  it('classifies terminal statuses as completed', () => {
    expect(statusLifecycle('Implementation Complete')).toBe(COMPLETED)
    expect(statusLifecycle('Pilot Complete')).toBe(COMPLETED)
    expect(statusLifecycle('Resource(s) Complete')).toBe(COMPLETED)
    expect(statusLifecycle('Initial Consult Complete: No Further Support Needed')).toBe(COMPLETED)
    expect(statusLifecycle('Comprehensive Consult Complete')).toBe(COMPLETED)
    expect(statusLifecycle('Comprehensive Consult Complete: Not Funded (No Further Network Support)')).toBe(COMPLETED)
    expect(statusLifecycle('Did Not Receive Funding No Further Network Support')).toBe(COMPLETED)
    expect(statusLifecycle('No Longer Providing Resources - Declined by PI')).toBe(COMPLETED)
  })

  it('treats "Complete" statuses that are still progressing as active (progression wins)', () => {
    // every AMBIGUOUS_STATUS must resolve to ACTIVE under the current rule
    AMBIGUOUS_STATUSES.forEach((s) => expect(statusLifecycle(s)).toBe(ACTIVE))
    expect(statusLifecycle('Comprehensive Consult Complete: Funding Awarded TIC/RIC Support Ongoing')).toBe(ACTIVE)
  })

  it('defaults unknown / blank statuses to active (in-pipeline)', () => {
    expect(statusLifecycle('Some Brand New Status')).toBe(ACTIVE)
    expect(statusLifecycle('')).toBe(ACTIVE)
    expect(statusLifecycle(undefined)).toBe(ACTIVE)
    expect(statusLifecycle(null)).toBe(ACTIVE)
  })

  it('isActive / isCompleted mirror the classifier', () => {
    expect(isActive('Pilot Ongoing: Planning Phase')).toBe(true)
    expect(isCompleted('Pilot Ongoing: Planning Phase')).toBe(false)
    expect(isCompleted('Pilot Complete')).toBe(true)
    expect(isActive('Pilot Complete')).toBe(false)
  })
})
