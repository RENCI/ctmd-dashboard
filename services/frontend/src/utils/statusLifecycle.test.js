import {
  ACTIVE, COMPLETED, statusLifecycle, isActive, isCompleted, AMBIGUOUS_STATUSES,
} from './statusLifecycle'

describe('statusLifecycle (validated against the 32 live ctmd-stage statuses)', () => {
  it('classifies clearly-active statuses', () => {
    expect(statusLifecycle('Initial Consult in Progress')).toBe(ACTIVE)
    expect(statusLifecycle('Ready for Initial Consultation')).toBe(ACTIVE)
    expect(statusLifecycle('Implementation Ongoing')).toBe(ACTIVE)
    expect(statusLifecycle('Implementation Ongoing: Execution Phase')).toBe(ACTIVE)
    expect(statusLifecycle('Resources Pending Award')).toBe(ACTIVE)
    expect(statusLifecycle('Initial Consult on Hold')).toBe(ACTIVE)
    expect(statusLifecycle('Initial Consult Pending: LOS provided')).toBe(ACTIVE)
    expect(statusLifecycle('Submitted')).toBe(ACTIVE)
    expect(statusLifecycle('Pending Submission')).toBe(ACTIVE)
  })

  it('reclassifies "Returned to Investigator" to COMPLETED (WG CTMD-173/174, 2026-12-07)', () => {
    expect(statusLifecycle('Returned to Investigator')).toBe(COMPLETED)
    expect(isCompleted('Returned to Investigator')).toBe(true)
    expect(isActive('Returned to Investigator')).toBe(false)
  })

  it('classifies terminal statuses as completed', () => {
    expect(statusLifecycle('Implementation Complete')).toBe(COMPLETED)
    expect(statusLifecycle('Pilot Complete')).toBe(COMPLETED)
    expect(statusLifecycle('Resource(s) Complete')).toBe(COMPLETED)
    expect(statusLifecycle('No Further Network Support')).toBe(COMPLETED)
    expect(statusLifecycle('Did Not Receive Funding; No Further Network Support')).toBe(COMPLETED)
    expect(statusLifecycle('Comprehensive Consult Complete: No Further Support Needed')).toBe(COMPLETED)
    expect(statusLifecycle('Comprehensive Consult Complete: Not Funded (No Further Network Support)')).toBe(COMPLETED)
  })

  it('treats "Not Approved" and withdrawals as completed, not active (real-data regressions)', () => {
    expect(statusLifecycle('Not Approved')).toBe(COMPLETED)
    expect(statusLifecycle('Withdrawn by PI')).toBe(COMPLETED)
    expect(statusLifecycle('Withdrawn by PI post-award')).toBe(COMPLETED)
  })

  it('keeps "resubmission pending" and still-progressing "Complete" statuses active', () => {
    expect(statusLifecycle('Pending Re-submission')).toBe(ACTIVE)
    expect(statusLifecycle('Comprehensive Consult Complete: Not Funded (Resubmission pending)')).toBe(ACTIVE)
    expect(statusLifecycle('Comprehensive Consult Complete: Grant Submitted (Awaiting Outcome)')).toBe(ACTIVE)
    expect(statusLifecycle('Initial Consult Complete: Recommended for Resources')).toBe(ACTIVE)
  })

  it('every AMBIGUOUS_STATUS currently resolves to ACTIVE (the documented default)', () => {
    AMBIGUOUS_STATUSES.forEach((s) => expect(statusLifecycle(s)).toBe(ACTIVE))
  })

  it('defaults unknown / blank statuses to active (in-pipeline)', () => {
    expect(statusLifecycle('Some Brand New Status')).toBe(ACTIVE)
    expect(statusLifecycle('')).toBe(ACTIVE)
    expect(statusLifecycle(undefined)).toBe(ACTIVE)
    expect(statusLifecycle(null)).toBe(ACTIVE)
  })

  it('isActive / isCompleted mirror the classifier', () => {
    expect(isActive('Resources Ongoing')).toBe(true)
    expect(isCompleted('Resources Ongoing')).toBe(false)
    expect(isCompleted('Pilot Complete')).toBe(true)
    expect(isActive('Withdrawn by PI')).toBe(false)
  })
})
