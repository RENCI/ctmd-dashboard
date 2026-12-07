// Active vs Completed classification of a proposal status. No React deps ->
// unit-testable (statusLifecycle.test.js). Companion to consultationStatus.js:
// that groups statuses by CONSULT PHASE (category presets); this classifies the
// orthogonal ACTIVE/COMPLETED axis the WG asked to filter by.
//
// Validated against the 32 live proposalStatus values in ctmd-stage (2026-11-30).
// Rule order matters:
//   0. WG-confirmed explicit calls (EXPLICIT_LIFECYCLE) win first, for statuses the
//      text alone misreads -- e.g. "Returned to Investigator" -> COMPLETED.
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
// WG-CONFIRMED (CTMD-173/174, 2026-12-07): the intake / rework and "Not Funded
// (resubmission pending)" calls listed in AMBIGUOUS_STATUSES were reviewed by the
// Working Group. All stayed ACTIVE except "Returned to Investigator", which the WG
// reclassified to COMPLETED (now handled by EXPLICIT_LIFECYCLE).

export const ACTIVE = 'Active'
export const COMPLETED = 'Completed'
export const STATUS_LIFECYCLES = [ACTIVE, COMPLETED]

const RESUBMIT_RE = /resubmission|re-submission/i
const TERMINAL_RE = /(withdrawn|not approved|not funded|did not receive|no longer providing|declined|no further)/i
const ACTIVE_RE =
  /(ongoing|in progress|on hold|ready|pending|awaiting|recommend|grant submitted|planning grant)/i
const COMPLETE_RE = /\bcomplete/i

// WG-confirmed lifecycle calls that the status TEXT alone gets wrong; checked first.
// "Returned to Investigator" reads like in-progress rework, but the WG classifies it
// as COMPLETED (CTMD-173/174, 2026-12-07): the network's consult work is finished and
// the proposal has left the active pipeline back to the investigator.
const EXPLICIT_LIFECYCLE = {
  'Returned to Investigator': COMPLETED,
}

// Intake / "resubmission pending" statuses the WG reviewed (CTMD-173/174, 2026-12-07)
// and confirmed stay ACTIVE. ("Returned to Investigator" was in this review set too
// but was reclassified to COMPLETED -- see EXPLICIT_LIFECYCLE.)
export const AMBIGUOUS_STATUSES = [
  'Submitted',
  'Pending Submission',
  'Pending Re-submission',
  'Comprehensive Consult Complete: Not Funded (Resubmission pending)',
]

export const statusLifecycle = (status) => {
  if (!status) return ACTIVE
  if (Object.prototype.hasOwnProperty.call(EXPLICIT_LIFECYCLE, status)) return EXPLICIT_LIFECYCLE[status]
  if (RESUBMIT_RE.test(status)) return ACTIVE
  if (TERMINAL_RE.test(status)) return COMPLETED
  if (ACTIVE_RE.test(status)) return ACTIVE
  if (COMPLETE_RE.test(status)) return COMPLETED
  return ACTIVE // unknown / new status -> treat as in-pipeline (WG-confirm)
}

export const isActive = (status) => statusLifecycle(status) === ACTIVE
export const isCompleted = (status) => statusLifecycle(status) === COMPLETED
