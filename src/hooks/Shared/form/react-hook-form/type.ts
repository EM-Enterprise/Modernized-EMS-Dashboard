import { DefaultValues, UseFormProps, UseFormReturn } from 'react-hook-form'
import { extractDescriptionMap } from '@/src/schemas/utils/extractDescriptions'

/**
 * Common validation result understood by `useRHF`.
 *
 * @typeParam TFormValues - Parsed form values sent to the action.
 * @remarks
 * Extend this type with domain results, such as a customer ID. A discriminated
 * union on `success` lets `onSuccess` expose only the successful result's fields.
 */
export type RHFServerState<TFormValues extends object> = {
  /** Whether the server accepted the submission and completed its work. */
  success: boolean
  /** Field-specific validation messages applied to RHF when success is false. */
  fieldErrors?: Partial<Record<keyof TFormValues, string[]>>
  /** Form-level failure message applied to RHF's root error. */
  rootError?: string
  /** Optional values for initializing a form; later results do not reset inputs. */
  values?: TFormValues
}

/**
 * An action receiving previous action state and the current parsed form values.
 *
 * @typeParam TFormValues - Parsed form values sent to the action.
 * @typeParam TActionState - Validation state extended with any domain-specific result.
 * @remarks
 * The first call receives `initialActionState`; later calls receive the latest
 * resolved result, including validation failures. Exceptions do not replace it.
 */
export type RHFServerAction<TFormValues extends object, TActionState extends RHFServerState<TFormValues> = RHFServerState<TFormValues>> = (
  previousActionState: TActionState,
  values: TFormValues,
) => Promise<TActionState>

/** Configures server submission without coupling the hook to a specific mutation. */
export type UseRHFOptions<TFormValues extends object, TActionState extends RHFServerState<TFormValues> = RHFServerState<TFormValues>> = {
  /**
   * State supplied to the first action call. Changes after mount are ignored.
   * `NoInfer` keeps the action's type as the source for result inference.
   */
  initialActionState: NoInfer<TActionState>
  /** Action invoked after client validation when using handleSubmit(runServerValidation). */
  serverAction: RHFServerAction<TFormValues, TActionState>
  /**
   * Runs once when the action returns success, with its narrowed result and submitted values.
   * Async callbacks are awaited. Callback exceptions propagate instead of being
   * mapped through onServerError, since the server mutation has already finished.
   */
  onSuccess?: (actionState: TActionState & { success: true }, values: TFormValues) => void | Promise<void>
  /**
   * Converts an unexpected action exception into a root error message.
   * Without this mapper, the submission promise rejects. Returned validation
   * failures use fieldErrors/rootError directly and do not invoke this mapper.
   */
  onServerError?: (error: unknown, values: TFormValues) => string
}

/** RHF configuration with a schema-aware factory replacing RHF's defaultValues option. */
export type UseRHFFormProps<TFormValues extends object> = Omit<UseFormProps<TFormValues>, 'resolver' | 'defaultValues'> & {
  /**
   * Builds initial values from action state and schema-derived placeholders.
   *
   * @param stateValues - Values from the current action state; initially from initialActionState.
   * @param instantiatedValues - Schema placeholders with defaults stripped, such as empty strings.
   * @returns Initial RHF values. RHF caches these; later action results do not
   * overwrite edits. Use form.reset explicitly when needed.
   */
  defaultValues?: (stateValues: RHFServerState<TFormValues>['values'], instantiatedValues: TFormValues) => DefaultValues<TFormValues>
}

/** Form helpers available with or without a server action. */
export type RHFBaseReturn<TFormValues extends object> = {
  /** Underlying RHF instance for field registration, validation, and explicit resets. */
  form: UseFormReturn<TFormValues>
  /** Field descriptions extracted from the Zod schema. */
  descriptions: ReturnType<typeof extractDescriptionMap>
  /**
   * Whether a successful submission has finished. With server support enabled,
   * also requires server success and no pending action or success callback.
   * This describes submission status, rather than validation of subsequent edits.
   */
  isValidationComplete: boolean
  /** Shared props for schema-aware field components. */
  baseFieldProps: {
    form: UseFormReturn<TFormValues>
    descriptions: ReturnType<typeof extractDescriptionMap>
  }
}

/** Additional helpers exposed when server-action options are supplied to useRHF. */
export type RHFServerReturn<TFormValues extends object, TActionState extends RHFServerState<TFormValues> = RHFServerState<TFormValues>> = {
  /**
   * Submits parsed values and applies server errors before resolving.
   *
   * @param values - Values validated by form.handleSubmit.
   * @returns The action result, or undefined for a mapped action exception.
   * @remarks
   * Pass to form.handleSubmit so RHF awaits the entire request. Concurrent calls
   * share the active promise; they do not queue another action with new values.
   */
  runServerValidation: (values: TFormValues) => Promise<TActionState | undefined>
  /** Initial state or latest resolved result, published after the submission settles. Exceptions do not replace it. */
  state: TActionState
  /** True while the server action or its success callback is running. */
  isServerValidationPending: boolean
}

/** Complete return type for forms configured with a server action. */
export type RHFWithServerReturn<TFormValues extends object, TActionState extends RHFServerState<TFormValues> = RHFServerState<TFormValues>> = RHFBaseReturn<TFormValues> &
  RHFServerReturn<TFormValues, TActionState>
