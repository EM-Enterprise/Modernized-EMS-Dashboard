import { useCallback, useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { FieldValues, Resolver, useForm } from 'react-hook-form'
import { z } from 'zod'
import { createServerActionRunner, ServerActionSubmission } from '@/src/hooks/Shared/form/react-hook-form/serverAction'
import { RHFBaseReturn, RHFServerState, RHFWithServerReturn, UseRHFFormProps, UseRHFOptions } from '@/src/hooks/Shared/form/react-hook-form/type'
import { buildBaseFormReturn } from '@/src/hooks/Shared/form/react-hook-form/utils'
import { extractDescriptionMap } from '@/src/schemas/utils/extractDescriptions'
import { schemaUtilities } from '@/src/schemas/utils/schemaUtilities'

/** Initializes RHF with a Zod resolver and field descriptions, without a server action. */
export default function useRHF<TSchema extends z.ZodType<object>>(schema: TSchema, formProps?: UseRHFFormProps<z.output<TSchema>>): RHFBaseReturn<z.output<TSchema>>
/**
 * Initializes RHF with client validation and server-action submission.
 *
 * @param schema - Zod schema used to validate and parse submitted values.
 * @param formProps - RHF configuration, including a factory for initial values.
 * @param serverOptions - Action, initial action state, and optional result callbacks.
 * @returns RHF helpers plus typed action state and an awaitable submission handler.
 *
 * @remarks
 * Connect `runServerValidation` to `form.handleSubmit`. Client validation then
 * precedes the action, and server errors are applied before RHF finishes submission.
 * Values are never reset implicitly; call `form.reset` when the caller needs it.
 *
 * @example
 * ```tsx
 * const { form, runServerValidation } = useRHF(schema, formProps, {
 *   serverAction: createCustomerAction,
 *   initialActionState: { success: false },
 *   onSuccess: ({ customerId }) => onCreated(customerId),
 *   onServerError: () => 'Please try again',
 * })
 * return <form onSubmit={form.handleSubmit(runServerValidation)}>...</form>
 * ```
 */
export default function useRHF<TSchema extends z.ZodType<object>, TActionState extends RHFServerState<z.output<TSchema>> = RHFServerState<z.output<TSchema>>>(
  schema: TSchema,
  formProps: UseRHFFormProps<z.output<TSchema>> | undefined,
  serverOptions: UseRHFOptions<z.output<TSchema>, TActionState>,
): RHFWithServerReturn<z.output<TSchema>, TActionState>
export default function useRHF<TSchema extends z.ZodType<object>, TActionState extends RHFServerState<z.output<TSchema>> = RHFServerState<z.output<TSchema>>>(
  schema: TSchema,
  formProps?: UseRHFFormProps<z.output<TSchema>>,
  serverOptions?: UseRHFOptions<z.output<TSchema>, TActionState>,
) {
  const descriptions = useMemo(() => extractDescriptionMap(schema), [schema])
  const [serverSubmission, setServerSubmission] = useState<ServerActionSubmission<TActionState>>(() => ({
    // The fallback keeps hook initialization unconditional in client-only forms;
    // their return value never exposes this placeholder action state.
    actionState: serverOptions?.initialActionState ?? ({ success: false } as TActionState),
    isPending: false,
    actionSucceeded: false,
  }))
  const { instantiate } = schemaUtilities(schema)

  const form = useForm<z.output<TSchema>>({
    // The resolver parses with the actual schema. The assertion bridges the
    // generic schema to this wrapper's existing output-based RHF value type.
    resolver: zodResolver(schema as z.ZodType<object, FieldValues>) as unknown as Resolver<z.output<TSchema>>,
    ...formProps,
    // RHF caches defaultValues; later action results do not overwrite user edits.
    defaultValues: formProps?.defaultValues?.(serverSubmission.actionState.values, instantiate({ stripDefaultValues: true, generateRandomNumbers: false })),
  })

  // Keep one runner for the mounted form. Recreating it on render would lose its
  // previous action state and allow duplicate requests during an active submission.
  const [submitServerAction] = useState(() => createServerActionRunner(serverSubmission.actionState, form, setServerSubmission))
  const runServerValidation = useCallback((values: z.output<TSchema>) => (serverOptions ? submitServerAction(values, serverOptions) : Promise.resolve(undefined)), [serverOptions, submitServerAction])
  const baseFormReturn = buildBaseFormReturn(form, descriptions)

  if (!serverOptions) return baseFormReturn

  const formWithServerAction: RHFWithServerReturn<z.output<TSchema>, TActionState> = {
    ...baseFormReturn,
    state: serverSubmission.actionState,
    runServerValidation,
    isServerValidationPending: serverSubmission.isPending,
    // RHF finishing its callback alone does not prove that the server succeeded.
    isValidationComplete: baseFormReturn.isValidationComplete && serverSubmission.actionSucceeded && !serverSubmission.isPending,
  }
  return formWithServerAction
}
