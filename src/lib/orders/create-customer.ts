'use server'

import getHellocashAPI from '@/src/hooks/Shared/HelloCash'
import { getI18n } from '@/src/i18n/server-localization'
import requireAuthentication from '@/src/lib/auth/requireAuthentication'
import logger from '@/src/lib/log/Logger'
import { getCustomerSchema } from './customer'

export async function createOrderCustomer(input: unknown) {
  await requireAuthentication()
  const translator = await getI18n()
  const parsed = getCustomerSchema(translator).safeParse(input)
  if (!parsed.success) return { error: 'invalid' } as const

  const { last_name, company_name, ...rest } = parsed.data
  try {
    const customer = await getHellocashAPI().createCustomer({
      ...rest,
      last_name: last_name || undefined,
      company_name: company_name || undefined,
    })
    return { customerId: customer.id } as const
  } catch {
    // Do not log customer details or provider errors that may include the request body.
    logger.error('helloCash customer creation failed')
    return { error: 'failed' } as const
  }
}
