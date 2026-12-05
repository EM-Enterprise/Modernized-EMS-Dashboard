import type { FieldPath, UseFormReturn } from 'react-hook-form'
import type { RHFServerState, UseRHFOptions } from './type'

export type ServerSubmission<State> = {
  state: State
  pending: boolean
  succeeded: boolean
}

/** Owns the request lifetime independently of renders, including duplicate-call protection. */
export function createServerActionRunner<Type extends object, State extends RHFServerState<Type>>(
  initialState: State,
  form: Pick<UseFormReturn<Type>, 'setError' | 'clearErrors' | 'getFieldState'>,
  notify: (submission: ServerSubmission<State>) => void,
) {
  let state = initialState
  let inFlight: Promise<State | undefined> | undefined
  const serverErrorFields = new Set<FieldPath<Type>>()

  return (values: Type, options: UseRHFOptions<Type, State>): Promise<State | undefined> => {
    if (inFlight) return inFlight

    // Defer execution until the promise has been stored, so even synchronous
    // callbacks cannot start a second mutation before the guard is installed.
    inFlight = Promise.resolve().then(async () => {
      let succeeded = false
      try {
        form.clearErrors('root')
        for (const field of serverErrorFields) {
          if (form.getFieldState(field).error?.type === 'server') form.clearErrors(field)
        }
        serverErrorFields.clear()

        let result: State
        try {
          result = await options.serverAction(state, values)
        } catch (error) {
          if (!options.onServerError) throw error
          form.setError('root', { type: 'server', message: options.onServerError(error, values) })
          return undefined
        }

        state = result
        succeeded = result.success
        if (!result.success) {
          for (const [field, messages] of Object.entries(result.fieldErrors ?? {}) as [FieldPath<Type>, string[] | undefined][]) {
            if (!messages?.length) continue
            serverErrorFields.add(field)
            form.setError(field, { type: 'server', message: messages.join(' & ') })
          }
          if (result.rootError) form.setError('root', { type: 'server', message: result.rootError })
        }

        // Callback exceptions must not be reported as failed mutations: the
        // server has already completed its work at this point.
        if (result.success) await options.onSuccess?.(result as State & { success: true }, values)
        return result
      } finally {
        inFlight = undefined
        notify({ state, pending: false, succeeded })
      }
    })
    notify({ state, pending: true, succeeded: false })
    return inFlight
  }
}
