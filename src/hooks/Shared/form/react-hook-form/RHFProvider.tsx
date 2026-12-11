import { createContext, ReactNode, useContext } from 'react'
import { Form } from '@/src/components/shadcn/form'
import { RHFBaseReturn, RHFServerReturn, RHFServerState } from '@/src/hooks/Shared/form/react-hook-form/type'
import { Any } from '@/types'

/** Shared form helpers; server helpers are present only when configured by useRHF. */
type RHFContext<TFormValues extends object, TActionState extends RHFServerState<TFormValues> = RHFServerState<TFormValues>> = RHFBaseReturn<TFormValues> &
  Partial<RHFServerReturn<TFormValues, TActionState>>

const RHFContext = createContext<RHFContext<Any> | null>(null)

/** Reads the base form helpers from the nearest RHFProvider. */
export function useRHFContext<TFormValues extends object>(requireServerAction: false): RHFBaseReturn<TFormValues>
/**
 * Reads form and typed server-action helpers from the nearest RHFProvider.
 *
 * @param requireServerAction - Pass true to require server-action support.
 * @throws If no provider exists or its form has no server action configured.
 * @remarks The type arguments must match the form supplied to the provider.
 */
export function useRHFContext<TFormValues extends object, TActionState extends RHFServerState<TFormValues> = RHFServerState<TFormValues>>(
  requireServerAction: true,
): RHFBaseReturn<TFormValues> & RHFServerReturn<TFormValues, TActionState>
export function useRHFContext<TFormValues extends object>(requireServerAction: boolean) {
  const context = useContext(RHFContext)
  if (!context) {
    throw new Error('useRHFContext must be used within a RHFProvider')
  }

  if (!requireServerAction) return context as RHFBaseReturn<TFormValues>

  if ((context as Partial<RHFServerReturn<TFormValues>>).runServerValidation === undefined)
    throw new Error(`useRHFContext with 'serverValidation' enabled can only be used when the respective 'useRHF' declaration uses a server-action.`)

  return context as RHFServerReturn<TFormValues>
}

/** Makes a useRHF result available to nested fields and useRHFContext consumers. */
export const RHFProvider = <TFormValues extends object, TActionState extends RHFServerState<TFormValues> = RHFServerState<TFormValues>>({
  children,
  ...formHelpers
}: { children: ReactNode } & RHFContext<TFormValues, TActionState>) => {
  return (
    <RHFContext.Provider value={formHelpers}>
      <Form {...formHelpers.form}>{children}</Form>
    </RHFContext.Provider>
  )
}
