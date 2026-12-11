import { UseFormReturn } from 'react-hook-form'
import { RHFBaseReturn } from '@/src/hooks/Shared/form/react-hook-form/type'
import { extractDescriptionMap } from '@/src/schemas/utils/extractDescriptions'

/**
 * Builds the helpers shared by client-only and server-backed forms.
 *
 * @remarks
 * Reading formState here also subscribes the owning hook to RHF submission updates.
 * Server-backed forms additionally check the server outcome in `useRHF`.
 */
export function buildBaseFormReturn<TFormValues extends object>(form: UseFormReturn<TFormValues>, descriptions: ReturnType<typeof extractDescriptionMap>): RHFBaseReturn<TFormValues> {
  const { isSubmitting, isSubmitted, isSubmitSuccessful } = form.formState
  return {
    form,
    descriptions,
    isValidationComplete: isSubmitted && isSubmitSuccessful && !isSubmitting,
    baseFieldProps: { form, descriptions },
  }
}
