import { CreateCustomerSchema } from '@em-enterprise/hellocash-api/schemas'
import { z } from 'zod'
import type { OrderDetailsData } from '@/src/components/orders/order-details'
import type { Translator } from '@/src/i18n/locales/types'

export const customerCountries = ['at', 'de', 'cz', 'ch', 'sk', 'hu', 'bg', 'pl', 'ro', 'fr', 'es'] as const

export const customerFieldLimits = {
  first_name: 100,
  last_name: 100,
  company_name: 100,
  street: 100,
  house_number: 20,
  postal_code: 20,
  city: 100,
  state: 50,
  email: 100,
  phone_number: 50,
} as const

// Use the same editable fields and constraints for client and server validation.
export function getCustomerSchema(t: Translator) {
  const textField = (field: keyof typeof customerFieldLimits, required = false) => {
    const label = t(`OrderActions.customerDialog.${field}`)
    const schema = z
      .string({ error: t('schemas.Customer.text', { field: label }) })
      .trim()
      .max(customerFieldLimits[field], { error: t('schemas.Customer.maxLength', { field: label, count: customerFieldLimits[field] }) })
    return required ? schema.min(1, { error: t('schemas.Customer.required', { field: label }) }) : schema
  }

  return CreateCustomerSchema.pick({
    first_name: true,
    last_name: true,
    company_name: true,
    street: true,
    house_number: true,
    postal_code: true,
    city: true,
    state: true,
    email: true,
    phone_number: true,
    country_code: true,
  })
    .safeExtend({
      first_name: textField('first_name'),
      last_name: textField('last_name'),
      company_name: textField('company_name'),
      street: textField('street', true),
      house_number: textField('house_number'),
      postal_code: textField('postal_code', true),
      city: textField('city', true),
      state: textField('state'),
      email: textField('email').refine((value) => value === '' || z.email().safeParse(value).success, { error: t('schemas.Customer.email') }),
      phone_number: textField('phone_number'),
      country_code: z.enum(customerCountries, { error: t('schemas.Customer.country') }),
    })
    .refine((value) => !!(value.last_name || value.company_name), { path: ['last_name'], message: t('schemas.Customer.nameOrCompany') })
}

export type CustomerDraft = Record<keyof typeof customerFieldLimits | 'country_code', string>

export function customerDraft(order: OrderDetailsData, source: 'billing' | 'shipping'): CustomerDraft {
  const address = order.customerAddresses[source]
  return {
    first_name: address.first_name ?? '',
    last_name: address.last_name ?? '',
    company_name: address.company ?? '',
    // Keep both WooCommerce address lines intact rather than guessing where a house number starts.
    street: [address.address_1, address.address_2].filter(Boolean).join(', '),
    house_number: '',
    postal_code: address.postcode ?? '',
    city: address.city ?? '',
    state: address.state ?? '',
    country_code: (address.country ?? '').toLowerCase(),
    email: order.email ?? '',
    phone_number: order.phone ?? '',
  }
}

export function sameCustomerAddress(a: CustomerDraft, b: CustomerDraft) {
  return (Object.keys(a) as (keyof CustomerDraft)[]).every((key) => a[key].trim().replace(/\s+/g, ' ').toLowerCase() === b[key].trim().replace(/\s+/g, ' ').toLowerCase())
}
