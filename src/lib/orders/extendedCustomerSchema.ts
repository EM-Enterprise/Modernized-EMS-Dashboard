import { CreateCustomerSchema } from '@em-enterprise/hellocash-api/schemas'
import { z } from 'zod'
import type { OrderDetailsData } from '@/src/components/orders/order-details'
import type { Translator } from '@/src/i18n/locales/types'

export const customerCountries = ['at', 'de', 'cz', 'ch', 'sk', 'hu', 'bg', 'pl', 'ro', 'fr', 'es'] as const

const customerFieldLimits = {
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
export function getExtendedCustomerSchema(t: Translator) {
  const textField = (field: keyof typeof customerFieldLimits, required = false) => {
    const label = t(`OrderActions.customerDialog.${field}`)
    const schema = z
      .string({ error: t('schemas.Customer.text', { field: label }) })
      .trim()
      .max(customerFieldLimits[field], { error: t('schemas.Customer.maxLength', { field: label, count: customerFieldLimits[field] }) })

    return required ? schema.min(1, { error: t('schemas.Customer.required', { field: label }) }).transform((s) => (s.length === 0 ? null : s)) : schema.transform((s) => (s.length === 0 ? null : s))
  }

  return CreateCustomerSchema.pick({
    salutation: true,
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
      salutation: z.enum(['Herr', 'Frau'], { error: t('schemas.Customer.salutation') }).optional(),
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
    .refine((value: Pick<z.infer<typeof CreateCustomerSchema>, 'last_name' | 'company_name'>) => !!(value.last_name || value.company_name), {
      path: ['last_name'],
      message: t('schemas.Customer.nameOrCompany'),
    })
}

export type CustomerDraft = Record<keyof typeof customerFieldLimits | 'country_code', string> & { salutation?: 'Herr' | 'Frau' }

// A numeric house number is required; letters may qualify it or follow a slash.
// Keep the entire suffix verbatim, including ranges, staircase and door information.
const numberPart = String.raw`\d+(?:[ \t]*[a-z])?`
const numberRange = String.raw`${numberPart}(?:[ \t]*[-–—][ \t]*${numberPart})?`
const numberSequence = String.raw`${numberRange}(?:[ \t]*/[ \t]*(?:${numberRange}|[a-z]))*`
const unitLabel = String.raw`(?:top|tür(?:nummer)?|tuer(?:nummer)?|stiege|stg|stock|haus|block|wohnung|whg|apartment|apt)`
const numberingSuffix = new RegExp(String.raw`^(.+?)(?:[ \t]+|,[ \t]*)(` + numberSequence + String.raw`(?:(?:[ \t]*,[ \t]*|[ \t]+)${unitLabel}\.?(?:[ \t]*${numberSequence}|[ \t]+[a-z]))*)$`, 'i')

/**
 * Split only recognized terminal numbering in countries using street-first addresses.
 * An unsuccessful split returns the original line without removing any information.
 * A number-only second address line is deliberately not treated as a house number:
 * WooCommerce may use that line for an apartment or other delivery instructions.
 */
export function splitCustomerAddress(addressLine: string, countryCode: string): { street: string; house_number: string } {
  const unchanged = { street: addressLine, house_number: '' }
  if (!['at', 'de', 'ch'].includes(countryCode.toLowerCase())) return unchanged

  const match = numberingSuffix.exec(addressLine.trim())
  if (!match) return unchanged
  const [, street, house_number] = match

  // Reject partial matches, delivery-service addresses and ambiguous street endings.
  if (
    !/\p{L}/u.test(street) ||
    /[,;/\r\n]/.test(street) ||
    /(?:^|\s)\d+[a-z]?(?:\s|$)/i.test(street) ||
    new RegExp(String.raw`(?:^|\s)(?:des|am|vom|${unitLabel})\.?$`, 'i').test(street) ||
    /(?:postfach|packstation|postfiliale|p\.?\s*o\.?\s*box)/i.test(street) ||
    house_number.length > customerFieldLimits.house_number
  )
    return unchanged

  return { street: street.trim(), house_number }
}

export function buildCreateCustomer(order: OrderDetailsData, source: 'billing' | 'shipping'): z.infer<ReturnType<typeof getExtendedCustomerSchema>> {
  const address = order.customerAddresses[source]
  const salutation = address.title_formatted?.trim().toLowerCase()
  const { street, house_number } = splitCustomerAddress(address.address_1 ?? '', address.country ?? '')
  return {
    salutation: salutation === 'herr' ? 'Herr' : salutation === 'frau' ? 'Frau' : undefined,
    first_name: address.first_name ?? '',
    last_name: address.last_name ?? '',
    company_name: address.company ?? '',
    // Preserve the second line independently, even when the first line can be split.
    street: [street, address.address_2].filter(Boolean).join(', '),
    house_number,
    postal_code: address.postcode ?? '',
    city: address.city ?? '',
    state: address.state ?? '',
    country_code: customerCountries.find((c) => c.toLowerCase() === address.country.toLowerCase())!,
    email: order.email ?? '',
    phone_number: order.phone ?? '',
  }
}

export function sameCustomerAddress(a: z.infer<ReturnType<typeof getExtendedCustomerSchema>>, b: z.infer<ReturnType<typeof getExtendedCustomerSchema>>) {
  return (Object.keys(a) as (keyof CustomerDraft)[]).every((key) => (a[key] ?? '').trim().replace(/\s+/g, ' ').toLowerCase() === (b[key] ?? '').trim().replace(/\s+/g, ' ').toLowerCase())
}
