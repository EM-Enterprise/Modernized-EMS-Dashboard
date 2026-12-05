import { useCallback, useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { FieldValues, Resolver, useForm } from 'react-hook-form'
import { z } from 'zod'
import { createServerActionRunner, ServerSubmission } from '@/src/hooks/Shared/form/react-hook-form/serverAction'
import { RHFBaseReturn, RHFServerState, RHFWithServerReturn, UseRHFFormProps, UseRHFOptions } from '@/src/hooks/Shared/form/react-hook-form/type'
import { buildBaseReturn } from '@/src/hooks/Shared/form/react-hook-form/utilts'
import { extractDescriptionMap } from '@/src/schemas/utils/extractDescriptions'
import { schemaUtilities } from '@/src/schemas/utils/schemaUtilities'

export default function useRHF<TSchema extends z.ZodType<object>>(schema: TSchema, formProps?: UseRHFFormProps<z.output<TSchema>>): RHFBaseReturn<z.output<TSchema>>
export default function useRHF<TSchema extends z.ZodType<object>, State extends RHFServerState<z.output<TSchema>> = RHFServerState<z.output<TSchema>>>(
  schema: TSchema,
  formProps: UseRHFFormProps<z.output<TSchema>> | undefined,
  options: UseRHFOptions<z.output<TSchema>, State>,
): RHFWithServerReturn<z.output<TSchema>, State>

/**
 * Initializes RHF with Zod validation and optional server-action submission.
 * Server errors are applied before handleSubmit finishes, so RHF tracks the
 * entire request and its validation outcome. No form values are reset implicitly.
 */
export default function useRHF<TSchema extends z.ZodType<object>, State extends RHFServerState<z.output<TSchema>> = RHFServerState<z.output<TSchema>>>(
  schema: TSchema,
  formProps?: UseRHFFormProps<z.output<TSchema>>,
  options?: UseRHFOptions<z.output<TSchema>, State>,
) {
  const descriptions = useMemo(() => extractDescriptionMap(schema), [schema])
  const [submission, setSubmission] = useState<ServerSubmission<State>>(() => ({
    state: options?.initialActionState ?? ({ success: false } as State),
    pending: false,
    succeeded: false,
  }))
  const { instantiate } = schemaUtilities(schema)

  const form = useForm<z.output<TSchema>>({
    resolver: zodResolver(schema as z.ZodType<object, FieldValues>) as unknown as Resolver<z.output<TSchema>>,
    ...formProps,
    defaultValues: formProps?.defaultValues?.(submission.state.values, instantiate({ stripDefaultValues: true, generateRandomNumbers: false })),
  })

  const [runAction] = useState(() => createServerActionRunner(submission.state, form, setSubmission))
  const runServerValidation = useCallback((values: z.output<TSchema>) => (options ? runAction(values, options) : Promise.resolve(undefined)), [options, runAction])
  const base = buildBaseReturn(form, descriptions)

  if (!options) return base

  const serverReturn: RHFWithServerReturn<z.output<TSchema>, State> = {
    ...base,
    state: submission.state,
    runServerValidation,
    isServerValidationPending: submission.pending,
    isValidationComplete: base.isValidationComplete && submission.succeeded && !submission.pending,
  }
  return serverReturn
}
