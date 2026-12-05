import type { FieldPath, UseFormReturn } from 'react-hook-form'
import type { RHFServerState, UseRHFOptions } from './type'

/** Snapshot published to React when a submission starts or finishes. */
export type ServerActionSubmission<TActionState> = {
  /** Initial state or latest resolved action result, also passed to the next action. */
  actionState: TActionState
  /** Includes both the action request and its optional asynchronous success callback. */
  isPending: boolean
  /** Tracks this submission's outcome independently of a previous successful result. */
  actionSucceeded: boolean
}

/**
 * Creates an awaitable submission function with state that survives React renders.
 *
 * @param initialActionState - Previous state supplied to the first action invocation.
 * @param form - RHF methods used to read, clear, and apply validation errors.
 * @param publishSubmission - Publishes lifecycle snapshots to the owning hook.
 * @returns A function that submits already validated values. Concurrent calls share
 * the active promise, even if they supply different values or options.
 *
 * @remarks
 * This runner does not perform client validation. `useRHF` binds its options and
 * exposes it as `runServerValidation` for use with RHF's `handleSubmit`.
 * Resolved failures are returned as action state. Exceptions propagate unless
 * `onServerError` maps them to a root error; mapped exceptions resolve to `undefined`.
 */
export function createServerActionRunner<TFormValues extends object, TActionState extends RHFServerState<TFormValues>>(
  initialActionState: TActionState,
  form: Pick<UseFormReturn<TFormValues>, 'setError' | 'clearErrors' | 'getFieldState'>,
  publishSubmission: (submission: ServerActionSubmission<TActionState>) => void,
) {
  // These values live in the runner's closure, rather than a render's snapshot.
  let lastActionState = initialActionState
  let pendingSubmission: Promise<TActionState | undefined> | undefined
  const fieldsWithServerErrors = new Set<FieldPath<TFormValues>>()

  return function submitServerAction(values: TFormValues, options: UseRHFOptions<TFormValues, TActionState>): Promise<TActionState | undefined> {
    if (pendingSubmission) return pendingSubmission

    // Store the promise before executing any action or callback. Deferring to a
    // microtask ensures a synchronous reentrant call also sees the pending guard.
    pendingSubmission = Promise.resolve().then(async () => {
      let actionSucceeded = false
      try {
        // Clear the previous submission's errors without removing newer client
        // field errors. The runner never resets or replaces editable values.
        form.clearErrors('root')
        for (const field of fieldsWithServerErrors) {
          if (form.getFieldState(field).error?.type === 'server') form.clearErrors(field)
        }
        fieldsWithServerErrors.clear()

        let actionResult: TActionState
        try {
          actionResult = await options.serverAction(lastActionState, values)
        } catch (error) {
          // Catch only action exceptions. A callback failure must not make an
          // already completed mutation appear to have failed on the server.
          if (!options.onServerError) throw error
          form.setError('root', { type: 'server', message: options.onServerError(error, values) })
          return undefined
        }

        lastActionState = actionResult
        actionSucceeded = actionResult.success
        if (!actionResult.success) {
          // Apply errors before resolving so RHF's handleSubmit observes them
          // when it computes isSubmitSuccessful.
          for (const [field, messages] of Object.entries(actionResult.fieldErrors ?? {}) as [FieldPath<TFormValues>, string[] | undefined][]) {
            if (!messages?.length) continue
            fieldsWithServerErrors.add(field)
            form.setError(field, { type: 'server', message: messages.join(' & ') })
          }
          if (actionResult.rootError) form.setError('root', { type: 'server', message: actionResult.rootError })
        }

        // The success check guarantees the narrowed callback type. Awaiting the
        // callback keeps the submission pending until its follow-up work finishes.
        if (actionResult.success) await options.onSuccess?.(actionResult as TActionState & { success: true }, values)
        return actionResult
      } finally {
        // Always release the guard, including when the action, error mapper, or
        // success callback throws. Keep the latest resolved state for the next call.
        pendingSubmission = undefined
        publishSubmission({ actionState: lastActionState, isPending: false, actionSucceeded })
      }
    })
    // Reset this attempt's success flag immediately; a previous successful state
    // must not mark a new request as complete while it is still running.
    publishSubmission({ actionState: lastActionState, isPending: true, actionSucceeded: false })
    return pendingSubmission
  }
}
