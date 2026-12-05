'use server'
import { CustomerResource } from '@em-enterprise/hellocash-api/schemas'
import z from 'zod'
import getHellocashAPI from '@/src/hooks/Shared/HelloCash'
import { getI18n } from '@/src/i18n/server-localization'
import _logger from '@/src/lib/log/Logger'
import env from '@/src/lib/Shared/Env'
import { getExtendedCustomerSchema } from './extendedCustomerSchema'

const logger = _logger.createModuleLogger('/' + import.meta.url.split('/').reverse().slice(0, 2).reverse().join('/')!)

export async function createCustomerAction(input: unknown) {
  if (env.NEXT_PUBLIC_MODE !== 'development') throw new Error('Re-enable: Authentication requirement before creating an customer.')
  // await requireAuthentication()
  const translator = await getI18n()
  const { createCustomer } = getHellocashAPI()
  const parsed = getExtendedCustomerSchema(translator).safeParse(input)

  if (!parsed.success) {
    logger.error('Failed to create customer', parsed.error)
    return { error: 'invalid' } as const
  }

  try {
    const isDuplicate = await doesCustomerExist(parsed.data)
    if (isDuplicate) return { error: 'duplicate' } as const
  } catch (e) {
    logger.error('Failed to check for duplicates', parsed.error)
    return { error: 'lookupFailed' } as const
  }

  try {
    logger.verbose('Creating customer...')
    const customer = await createCustomer(parsed.data)
    return { customerId: customer.id } as const
  } catch (e) {
    // Do not log customer details or provider errors that may include the request body.
    logger.error('Failed to create customer', parsed.error)
    return { error: 'failed' } as const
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
