import {
  CATEGORIES, statusCategory, statusesInCategory, STATUS_CATEGORY,
} from './statusCategory'

// The distinct non-null proposalStatus values in ctmd-stage (checked 2026-11-30).
const LIVE_STATUSES = [
  'Comprehensive Consult Complete: Grant Submitted (Awaiting Outcome)',
  'Comprehensive Consult Complete: Not Funded (Resubmission pending)',
  'Comprehensive Consult in Progress',
  'Demo Ongoing',
  'Implementation Ongoing',
  'Implementation Ongoing: Execution Phase',
  'Implementation Ongoing: Planning Phase',
  'Initial Consult Complete: Recommended for Resources',
  'Initial Consult in Progress',
  'Initial Consult on Hold',
  'Initial Consult Pending: LOS provided',
  'Not Approved',
  'Pending Re-submission',
  'Pending Submission',
  'Ready for Initial Consultation',
  'Resources Ongoing',
  'Resources Pending Award',
  'Returned to Investigator',
  'Submitted',
  'Withdrawn by PI',
  'Withdrawn by PI post-award',
  'Comprehensive Consult Complete: No Further Support Needed',
  'Comprehensive Consult Complete: Not Funded (No Further Network Support)',
  'Demo Complete',
  'Did Not Receive Funding; No Further Network Support',
  'Implementation Complete',
  'Initial Consult Complete: No Further Support Needed',
  'No Further Network Support',
  'Pilot Complete',
  'Resource(s) Complete',
  'Resources Complete',
]

describe('statusCategory', () => {
  it('maps EVERY live status to a real category (none falls to Other)', () => {
    const orphans = LIVE_STATUSES.filter((s) => statusCategory(s) === 'Other')
    expect(orphans).toEqual([])
  })

  it('places the new intake / closed buckets correctly', () => {
    expect(statusCategory('Submitted')).toBe('Submission / Intake')
    expect(statusCategory('Pending Re-submission')).toBe('Submission / Intake')
    expect(statusCategory('Returned to Investigator')).toBe('Submission / Intake')
    expect(statusCategory('Not Approved')).toBe('Closed / Not Advanced')
    expect(statusCategory('Withdrawn by PI post-award')).toBe('Closed / Not Advanced')
    expect(statusCategory('Did Not Receive Funding; No Further Network Support')).toBe('Closed / Not Advanced')
  })

  it('splits Pilots/Demos out from Full Implementation Studies (per the request slides)', () => {
    expect(statusCategory('Pilot Complete')).toBe('Pilots')
    expect(statusCategory('Pilot Ongoing: Execution Phase')).toBe('Pilots')
    expect(statusCategory('Demo Ongoing')).toBe('Pilots') // Demo grouped with Pilots (WG-confirm)
    expect(statusCategory('Implementation Ongoing')).toBe('Full Implementation Studies')
    expect(statusCategory('Implementation Complete')).toBe('Full Implementation Studies')
  })

  it('keeps the original consultation-phase placements', () => {
    expect(statusCategory('Ready for Initial Consultation')).toBe('Initial Consultations')
    expect(statusCategory('Comprehensive Consult in Progress')).toBe('Comprehensive Consults')
    expect(statusCategory('Resources Ongoing')).toBe('Discrete Resources')
  })

  it('falls back to Other for unknown / blank statuses', () => {
    expect(statusCategory('Totally New Status')).toBe('Other')
    expect(statusCategory('')).toBe('Other')
    expect(statusCategory(undefined)).toBe('Other')
    expect(statusCategory(null)).toBe('Other')
  })

  it('statusesInCategory returns the members and round-trips through STATUS_CATEGORY', () => {
    statusesInCategory('Submission / Intake').forEach((s) => {
      expect(STATUS_CATEGORY[s]).toBe('Submission / Intake')
    })
    expect(statusesInCategory('Nope')).toEqual([])
  })

  it('exposes the 8 categories in pipeline order', () => {
    expect(CATEGORIES[0]).toBe('Submission / Intake')
    expect(CATEGORIES[CATEGORIES.length - 1]).toBe('Other')
    expect(CATEGORIES).toContain('Pilots')
    expect(CATEGORIES).toContain('Full Implementation Studies')
    expect(CATEGORIES).toHaveLength(8)
  })
})
