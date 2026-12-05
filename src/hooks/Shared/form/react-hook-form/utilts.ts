import { UseFormReturn } from 'react-hook-form'
import { RHFBaseReturn } from '@/src/hooks/Shared/form/react-hook-form/type'
import { extractDescriptionMap } from '@/src/schemas/utils/extractDescriptions'

export function buildBaseReturn<Type extends object>(form: UseFormReturn<Type>, descriptions: ReturnType<typeof extractDescriptionMap>): RHFBaseReturn<Type> {
  const { isSubmitting, isSubmitted, isSubmitSuccessful } = form.formState
  return {
    form,
    descriptions,
    isValidationComplete: isSubmitted && isSubmitSuccessful && !isSubmitting,
    baseFieldProps: { form, descriptions },
  }
}
