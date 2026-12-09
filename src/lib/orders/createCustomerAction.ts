'use server'
import z from 'zod'
import type { RHFServerState } from '@/src/hooks/Shared/form/react-hook-form/type'
import getHellocashAPI from '@/src/hooks/Shared/HelloCash'
import { getI18n, getScopedI18n } from '@/src/i18n/server-localization'
import requireAuthentication from '@/src/lib/auth/requireAuthentication'
import _logger from '@/src/lib/log/Logger'
import { lookupCustomer } from '@/src/lib/orders/(status)/customer/lookupCustomer'
import env from '@/src/lib/Shared/Env'
import { getExtendedCustomerSchema } from './extendedCustomerSchema'

const logger = _logger.createModuleLogger('/' + import.meta.url.split('/').reverse().slice(0, 2).reverse().join('/')!)

type CustomerValues = z.output<ReturnType<typeof getExtendedCustomerSchema>>
export type CreateCustomerState = RHFServerState<CustomerValues> & ({ success: false } | { success: true; customerId: number })

async function authorize() {
  if (env.NEXT_PUBLIC_MODE !== 'development') await requireAuthentication()
}

export async function createCustomerAction(_: CreateCustomerState, input: unknown): Promise<CreateCustomerState> {
  authorize()
  const translator = await getI18n()
  const t = await getScopedI18n('OrderActions.customerDialog')
  const { createCustomer } = getHellocashAPI()
  const parsed = getExtendedCustomerSchema(translator).safeParse(input)

  if (!parsed.success) {
    logger.error('Failed to create customer', parsed.error)
    return { success: false, fieldErrors: z.flattenError(parsed.error).fieldErrors, rootError: t('invalid') }
  }

  try {
    const lookup = await lookupCustomer(parsed.data)

    switch (lookup.state) {
      case 'ambiguous':
      case 'found':
        return { success: false, rootError: t('duplicate') }
      case 'unavailable':
      case 'incomplete':
        return { success: false, rootError: '' }
      case 'missing':
        break
    }
  } catch {
    logger.error('Failed to check for duplicates', parsed.error)
    return { success: false, rootError: t('lookupFailed') }
  }

  try {
    logger.verbose('Creating customer...')
    const customer = await createCustomer(parsed.data)
    return { success: true, customerId: customer.id }
  } catch {
    // Do not log customer details or provider errors that may include the request body.
    logger.error('Failed to create customer', parsed.error)
    return { success: false, rootError: t('failed') }
  }
}
