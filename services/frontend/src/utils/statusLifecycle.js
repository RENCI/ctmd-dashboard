// Active vs Completed classification of a proposal status. No React deps ->
// unit-testable (statusLifecycle.test.js). Companion to consultationStatus.js:
// that groups statuses by CONSULT PHASE (category presets); this classifies the
// orthogonal ACTIVE/COMPLETED axis the WG asked to filter by.
//
// PROVISIONAL (WG-confirm): the precise active-vs-completed line is a Working-Group
// decision. The rule here is "progression wins over a trailing 'Complete'": a status
// that signals the proposal is still moving through the pipeline is ACTIVE even when
// one phase reads "...Complete" -- e.g. "Initial Consult Complete: Recommend for
// Comprehensive", "Comprehensive Consult Complete: Grant Submitted (Awaiting
// Outcome)", "...Funding Awarded ... Support Ongoing", "...Not Funded (Resubmission
// pending)". Only a terminal status with no onward step is COMPLETED. Statuses whose
// classification the WG should explicitly confirm are listed in AMBIGUOUS_STATUSES.

export const ACTIVE = 'Active'
export const COMPLETED = 'Completed'
export const STATUS_LIFECYCLES = [ACTIVE, COMPLETED]

// Checked FIRST so a trailing "Complete" does not mask ongoing/onward work.
const ACTIVE_RE =
  /(ongoing|in progress|on hold|ready|approved|pending|awaiting|recommend|resubmission|grant submitted|planning grant)/i

// Terminal markers: no further network work expected.
const COMPLETED_RE =
  /(complete|no further|not funded|did not receive|declined|no longer providing)/i

// Statuses that read "...Complete" but are classified ACTIVE because the proposal is
// still progressing -- surfaced here so the WG can confirm or override the call.
export const AMBIGUOUS_STATUSES = [
  'Initial Consult Complete: Recommend for Comprehensive Consultation',
  'Initial Consult Complete: Recommended for Resources',
  'Comprehensive Complete - Grant Submitted',
  'Comprehensive Consult Complete: Grant Submitted (Awaiting Outcome)',
  'Comprehensive Consult Complete: Funding Awarded TIC/RIC Support Ongoing',
  'Comprehensive Consult Complete: Not Funded (Resubmission pending)',
]

export const statusLifecycle = (status) => {
  if (!status) return ACTIVE
  if (ACTIVE_RE.test(status)) return ACTIVE
  if (COMPLETED_RE.test(status)) return COMPLETED
  return ACTIVE // unknown / new status -> treat as in-pipeline (WG-confirm)
}

export const isActive = (status) => statusLifecycle(status) === ACTIVE
export const isCompleted = (status) => statusLifecycle(status) === COMPLETED
