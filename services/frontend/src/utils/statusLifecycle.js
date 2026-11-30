// Active vs Completed classification of a proposal status. No React deps ->
// unit-testable (statusLifecycle.test.js). Companion to consultationStatus.js:
// that groups statuses by CONSULT PHASE (category presets); this classifies the
// orthogonal ACTIVE/COMPLETED axis the WG asked to filter by.
//
// Validated against the 32 live proposalStatus values in ctmd-stage (2026-11-30).
// Rule order matters:
//   1. "resubmission / re-submission" -> ACTIVE even when the text says "Not Funded":
//      the PI is actively resubmitting, so the proposal is still in the pipeline.
//   2. terminal markers (withdrawn, not approved, not funded, no further, ...) ->
//      COMPLETED. Checked before the active words so "Not Approved" is not mis-read
//      as active by its "approved" substring.
//   3. progression markers (ongoing, in progress, pending, ready, awaiting, ...) ->
//      ACTIVE.
//   4. a bare "...Complete" phase -> COMPLETED.
//   5. anything else (e.g. "Submitted") -> ACTIVE (in-pipeline).
//
// PROVISIONAL (WG-confirm): the precise active/completed line is a Working-Group
// decision. The genuinely debatable live statuses are listed in AMBIGUOUS_STATUSES.

export const ACTIVE = 'Active'
export const COMPLETED = 'Completed'
export const STATUS_LIFECYCLES = [ACTIVE, COMPLETED]

const RESUBMIT_RE = /resubmission|re-submission/i
const TERMINAL_RE = /(withdrawn|not approved|not funded|did not receive|no longer providing|declined|no further)/i
const ACTIVE_RE =
  /(ongoing|in progress|on hold|ready|pending|awaiting|recommend|grant submitted|planning grant|returned)/i
const COMPLETE_RE = /\bcomplete/i

// Live statuses whose active/completed call the WG should confirm (currently ACTIVE):
// pre-review intake and rework states, plus "Not Funded" that is being resubmitted.
export const AMBIGUOUS_STATUSES = [
  'Submitted',
  'Pending Submission',
  'Pending Re-submission',
  'Returned to Investigator',
  'Comprehensive Consult Complete: Not Funded (Resubmission pending)',
]

export const statusLifecycle = (status) => {
  if (!status) return ACTIVE
  if (RESUBMIT_RE.test(status)) return ACTIVE
  if (TERMINAL_RE.test(status)) return COMPLETED
  if (ACTIVE_RE.test(status)) return ACTIVE
  if (COMPLETE_RE.test(status)) return COMPLETED
  return ACTIVE // unknown / new status -> treat as in-pipeline (WG-confirm)
}

export const isActive = (status) => statusLifecycle(status) === ACTIVE
export const isCompleted = (status) => statusLifecycle(status) === COMPLETED
