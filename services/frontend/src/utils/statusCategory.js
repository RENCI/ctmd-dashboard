// Complete status -> category map for the "Proposals by Application Status" chart
// presets. No React deps -> unit-testable (statusCategory.test.js).
//
// This is the AUTHORITATIVE, complete grouping: every one of the 32 live
// proposalStatus values in ctmd-stage (checked 2026-11-30) maps to a real category,
// none silently falls to "Other". It extends the 5 consultation phases in
// consultationStatus.js (that stays the coarser grouping the Consultation-Status
// chart from #440 uses) with two buckets the 5 phases had no home for:
//   - "Submission / Intake"   — pre-consult: submitted / pending / returned / LOS
//   - "Closed / Not Advanced" — terminal non-advancement: not approved, withdrawn,
//                               no further support, did not receive funding
// and splits Pilots/Demos out from Full Implementation Studies (per the request slides).
//
// WG-CONFIRMED (CTMD-173/174, 2026-12-07): the two new category names
// ("Submission / Intake", "Closed / Not Advanced"), grouping the Demo statuses with
// Pilots, and placing the terminal resource declines ("No Longer Providing
// Resources…", "Did Not Receive Funding…") under "Closed / Not Advanced" were all
// confirmed by the Working Group. New/unknown statuses fall back to "Other".

export const CATEGORIES = [
  'Submission / Intake',
  'Initial Consultations',
  'Comprehensive Consults',
  'Pilots',
  'Full Implementation Studies',
  'Discrete Resources',
  'Closed / Not Advanced',
  'Other',
]

const BY_CATEGORY = {
  'Submission / Intake': [
    'Submitted',
    'Pending Submission',
    'Pending Re-submission',
    'Returned to Investigator',
    'Initial Consult Pending: LOS provided',
  ],
  'Initial Consultations': [
    'Approved for Initial Consultation',
    'Ready for Initial Consultation',
    'Initial Consult in Progress',
    'Initial Consult on Hold',
    'Initial Consult Complete: Recommend for Comprehensive Consultation',
    'Initial Consult Complete: Recommended for Resources',
    'Initial Consult Complete: No Further Support Needed',
  ],
  'Comprehensive Consults': [
    'Recommend for Comprehensive Consultation',
    'Comprehensive Complete - Grant Submitted',
    'Comprehensive Consult in Progress',
    'Comprehensive Consult on Hold',
    'Comprehensive Consult Complete',
    'Comprehensive Consult Complete: No Further Support Needed',
    'Comprehensive Consult Complete: Grant Submitted (Awaiting Outcome)',
    'Comprehensive Consult Complete: Funding Awarded TIC/RIC Support Ongoing',
    'Comprehensive Consult Complete: Not Funded (No Further Network Support)',
    'Comprehensive Consult Complete: Not Funded (Resubmission pending)',
  ],
  // Pilots (and Demos) are their own preset per the request slides, separate from
  // full implementation studies. Demo grouped with Pilots (WG-confirmed 2026-12-07).
  Pilots: [
    'Pilot Ongoing: Planning Phase',
    'Pilot Ongoing: Execution Phase',
    'Pilot Ongoing: Close Out Phase',
    'Pilot Complete',
    'Pilot on Hold',
    'Demo Ongoing',
    'Demo Complete',
    'Demo on Hold',
  ],
  'Full Implementation Studies': [
    'Ready for Implementation',
    'Implementation Ongoing',
    'Implementation Ongoing: Planning Phase',
    'Implementation Ongoing: Execution Phase',
    'Implementation Ongoing: Close Out Phase',
    'Implementation Complete',
    'Implementation on Hold',
    'Implementation: Planning Grant',
  ],
  'Discrete Resources': [
    'Approved for Resource(s)',
    'Approved for Resource(s) Pending Receipt of Funding',
    'Resources Ongoing',
    'Resources Pending Award',
    'Resources Complete',
    'Resource(s) Complete',
  ],
  'Closed / Not Advanced': [
    'Not Approved',
    'Withdrawn by PI',
    'Withdrawn by PI post-award',
    'No Further Network Support',
    'Did Not Receive Funding; No Further Network Support',
    'No Longer Providing Resources - Declined by PI',
  ],
}

// status -> category lookup, built once from BY_CATEGORY.
export const STATUS_CATEGORY = Object.keys(BY_CATEGORY).reduce((acc, cat) => {
  BY_CATEGORY[cat].forEach((s) => { acc[s] = cat })
  return acc
}, {})

export const statusCategory = (status) => (status && STATUS_CATEGORY[status]) || 'Other'

// Statuses belonging to a category (for presets: clicking a preset selects these).
export const statusesInCategory = (category) => BY_CATEGORY[category] || []
