import { DefaultValues, UseFormProps, UseFormReturn } from 'react-hook-form'
import { extractDescriptionMap } from '@/src/schemas/utils/extractDescriptions'

export type RHFServerState<Type extends object> = {
  success: boolean
  fieldErrors?: Partial<Record<keyof Type, string[]>>
  rootError?: string
  values?: Type
}

/** Extend State with a domain-specific result, such as a newly created record's ID. */
export type RHFServerAction<Type extends object, State extends RHFServerState<Type> = RHFServerState<Type>> = (prev: State, data: Type) => Promise<State>

export type UseRHFOptions<Type extends object, State extends RHFServerState<Type> = RHFServerState<Type>> = {
  initialActionState: NoInfer<State>
  serverAction: RHFServerAction<Type, State>
  /** Runs once per successful action, with the success branch of the action state. */
  onSuccess?: (state: State & { success: true }, values: Type) => void | Promise<void>
  /** Optionally turn an unexpected action exception into a root error. Without this, exceptions propagate. */
  onServerError?: (error: unknown, values: Type) => string
}

export type UseRHFFormProps<Type extends object> = Omit<UseFormProps<Type>, 'resolver' | 'defaultValues'> & {
  /**
   * Builds initial values. Like RHF defaultValues, these are cached; later action
   * results do not overwrite edits. Use form.reset explicitly when needed.
   */
  defaultValues?: (stateValues: RHFServerState<Type>['values'], instantiatedValues: Type) => DefaultValues<Type>
}

export type RHFBaseReturn<Type extends object> = {
  form: UseFormReturn<Type>
  descriptions: ReturnType<typeof extractDescriptionMap>
  /** A successful submission has finished, including the server action when configured. */
  isValidationComplete: boolean
  baseFieldProps: {
    form: UseFormReturn<Type>
    descriptions: ReturnType<typeof extractDescriptionMap>
  }
}

export type RHFServerReturn<Type extends object, State extends RHFServerState<Type> = RHFServerState<Type>> = {
  /** Pass to form.handleSubmit. Concurrent calls share the in-flight action. */
  runServerValidation: (values: Type) => Promise<State | undefined>
  /** The initial state or latest resolved action result; exceptions do not replace it. */
  state: State
  isServerValidationPending: boolean
}

export type RHFWithServerReturn<Type extends object, State extends RHFServerState<Type> = RHFServerState<Type>> = RHFBaseReturn<Type> & RHFServerReturn<Type, State>
