'use server'
import { CustomerResource } from '@em-enterprise/hellocash-api/schemas'
import z from 'zod'
import getHellocashAPI from '@/src/hooks/Shared/HelloCash'
import _logger from '@/src/lib/log/Logger'
import { getExtendedCustomerSchema } from '@/src/lib/orders/extendedCustomerSchema'

const logger = _logger.createModuleLogger('/' + import.meta.url.split('/').reverse().slice(0, 2).reverse().join('/')!)

export type CustomerRegisteredStatus = { state: 'found'; customerId: number } | { state: 'missing' | 'unavailable' | 'incomplete' | 'ambiguous' }

const normalize = (value: string | null | undefined) => (value ?? '').normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase()
const normalizeCustomerAddress = (value: { street?: string | null; house_number?: string | null }) => normalize([value.street, value.house_number].filter(Boolean).join(' '))

export async function lookupCustomer(customer: z.infer<ReturnType<typeof getExtendedCustomerSchema>>): Promise<CustomerRegisteredStatus> {
  const { getCustomers } = getHellocashAPI()

  const searches = new Set([customer.email, customer.company_name || `${customer.first_name} ${customer.last_name}`, normalizeCustomerAddress(customer)].map(normalize).filter(Boolean))

  if (!searches.size) {
    logger.warn('lookupCustomer failed because there was nothing to compare against')
    return { state: 'incomplete' }
  }

  try {
    for (const search of searches) {
      const { data: customers } = await getCustomers({ search, limit: 100 })

      const matches = customers.filter((existing) => compareCustomers(customer, existing))
      if (matches.length > 0) {
        if (matches.length === 1) return { state: 'found', customerId: matches[0].id }

        return { state: 'ambiguous' }
      }
    }

    return { state: 'missing' }
  } catch (e) {
    return { state: 'unavailable' }
  }
}

/**
 * This function compares two customers with each other and returns true if they are the same (address, name, email, phone, copmany-name) or false if they are not.
 * @param customer The customer that should be compared with an existing customer
 * @param existing An existing customer from the register
 * @returns true | false depending on whether the provided customer matches the existing customer
 */
async function compareCustomers(customer: z.infer<ReturnType<typeof getExtendedCustomerSchema>>, existing: CustomerResource) {
  type Props = Pick<CustomerResource, 'first_name' | 'last_name' | 'email' | 'street' | 'house_number' | 'company_name' | 'phone_number'>
  const compareKeys: Array<(keyof Props)[] | keyof Props> = [['first_name', 'last_name'], 'email', ['street', 'house_number'], 'company_name', 'phone_number']

  for (const comparison of compareKeys) {
    const keysToCheck = typeof comparison === 'object' ? comparison : [comparison]

    logger.verbose('Comparing ', keysToCheck, ` against existing customer (id: ${existing.id})`)
    //* compare properties
    if (keysToCheck.map((key) => normalize(customer?.[key])).join(' ') === keysToCheck.map((key) => normalize(existing?.[key])).join(' ')) {
      return true
    }
  }

  return false
}
