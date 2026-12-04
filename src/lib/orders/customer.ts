import { CreateCustomerSchema } from '@em-enterprise/hellocash-api/schemas'
import { z } from 'zod'
import type { OrderDetailsData } from '@/src/components/orders/order-details'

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

// Only fields exposed by the customer dialog belong to its validation and payload.
export const customerSchema = CreateCustomerSchema.pick({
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
    first_name: z.string().trim().max(100),
    last_name: z.string().trim().max(100),
    company_name: z.string().trim().max(100),
    street: z.string().trim().max(100).nonempty(),
    house_number: z.string().trim().max(20),
    postal_code: z.string().trim().max(20).nonempty(),
    city: z.string().trim().max(100).nonempty(),
    state: z.string().trim().max(50),
    email: z.union([z.email(), z.literal('')]).pipe(z.string().max(100)),
    phone_number: z.string().trim().max(50),
  })
  .refine((value) => !!(value.last_name || value.company_name), { path: ['last_name'], message: 'A last name or company is required' })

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
