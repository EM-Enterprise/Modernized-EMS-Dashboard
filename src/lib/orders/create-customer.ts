'use server'
import getHellocashAPI from '@/src/hooks/Shared/HelloCash'
import { getI18n } from '@/src/i18n/server-localization'
import _logger from '@/src/lib/log/Logger'
import env from '@/src/lib/Shared/Env'
import { getCustomerSchema } from './customer'

const logger = _logger.createModuleLogger('/' + import.meta.url.split('/').reverse().slice(0, 2).reverse().join('/')!)

export async function createOrderCustomer(input: unknown) {
  if (env.NEXT_PUBLIC_MODE !== 'development') throw new Error('Re-enable: Authentication requirement before creating an customer.')
  // await requireAuthentication()
  const translator = await getI18n()
  const parsed = getCustomerSchema(translator).safeParse(input)
  logger.info('Parsing create-customer data', parsed)
  if (!parsed.success) {
    logger.error('Failed to create customer', parsed.error)
    return { error: 'invalid' } as const
  }

  const { last_name, company_name, ...rest } = parsed.data
  try {
    const customer = await getHellocashAPI().createCustomer({
      ...rest,
      last_name: last_name || undefined,
      company_name: company_name || undefined,
    })
    return { customerId: customer.id } as const
  } catch (e) {
    // Do not log customer details or provider errors that may include the request body.
    logger.error('Failed to create customer', parsed.error)
    return { error: 'failed' } as const
  }
}
