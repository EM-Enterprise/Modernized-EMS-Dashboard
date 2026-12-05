'use server'
import { CustomerResource } from '@em-enterprise/hellocash-api/schemas'
import z from 'zod'
import type { RHFServerState } from '@/src/hooks/Shared/form/react-hook-form/type'
import getHellocashAPI from '@/src/hooks/Shared/HelloCash'
import { getI18n, getScopedI18n } from '@/src/i18n/server-localization'
import _logger from '@/src/lib/log/Logger'
import env from '@/src/lib/Shared/Env'
import { getExtendedCustomerSchema } from './extendedCustomerSchema'

const logger = _logger.createModuleLogger('/' + import.meta.url.split('/').reverse().slice(0, 2).reverse().join('/')!)

type CustomerValues = z.output<ReturnType<typeof getExtendedCustomerSchema>>
export type CreateCustomerState = RHFServerState<CustomerValues> & ({ success: false } | { success: true; customerId: number })

export async function createCustomerAction(_: CreateCustomerState, input: unknown): Promise<CreateCustomerState> {
  if (env.NEXT_PUBLIC_MODE !== 'development') throw new Error('Re-enable: Authentication requirement before creating an customer.')
  // await requireAuthentication()
  const translator = await getI18n()
  const t = await getScopedI18n('OrderActions.customerDialog')
  const { createCustomer } = getHellocashAPI()
  const parsed = getExtendedCustomerSchema(translator).safeParse(input)

  if (!parsed.success) {
    logger.error('Failed to create customer', parsed.error)
    return { success: false, fieldErrors: z.flattenError(parsed.error).fieldErrors, rootError: t('invalid') }
  }

  try {
    const isDuplicate = await doesCustomerExist(parsed.data)
    if (isDuplicate) return { success: false, rootError: t('duplicate') }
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

const normalize = (value: string | null | undefined) => (value ?? '').normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase()

async function doesCustomerExist(customerDraft: z.infer<ReturnType<typeof getExtendedCustomerSchema>>) {
  const { getCustomers } = await getHellocashAPI()
  const searches = new Set(
    [
      customerDraft.email,
      customerDraft.company_name || `${customerDraft.first_name} ${customerDraft.last_name}`,
      [customerDraft.street, customerDraft.house_number]
        .map((e) => e?.trim())
        .filter(Boolean)
        .join(' '),
    ]
      .map(normalize)
      .filter(Boolean),
  )

  for (const search of searches) {
    const { data: matches } = await getCustomers({ search, limit: 100 })
    if (matches.some((existing) => compareCustomers(customerDraft, existing))) return true
  }

  return false
}

async function compareCustomers(customerDraft: z.infer<ReturnType<typeof getExtendedCustomerSchema>>, existing: CustomerResource) {
  type Props = Pick<CustomerResource, 'first_name' | 'last_name' | 'email' | 'street' | 'house_number' | 'company_name' | 'phone_number'>
  const compareKeys: Array<(keyof Props)[] | keyof Props> = [['first_name', 'last_name'], 'email', ['street', 'house_number'], 'company_name', 'phone_number']

  for (const comparison of compareKeys) {
    const keysToCheck = typeof comparison === 'object' ? comparison : [comparison]

    logger.verbose('Comparing ', keysToCheck, ` against existing customer (id: ${existing.id})`)
    //* compare properties
    if (keysToCheck.map((key) => normalize(customerDraft?.[key])).join(' ') === keysToCheck.map((key) => normalize(existing?.[key])).join(' ')) {
      logger.info('Customer already exists')
      return true
    }
  }

  return false
}
