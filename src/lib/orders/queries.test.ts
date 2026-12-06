import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { after, beforeEach, mock, test } from 'node:test'
import { fileURLToPath } from 'node:url'

// Keep requests isolated from the configured shop, even if a test fails.
Object.assign(process.env, {
  BETTER_AUTH_URL: 'https://example.test',
  NEXT_PUBLIC_BASE_URL: 'https://example.test',
  AUTH_SECRET: 'dGVzdA==',
  HELLOCASH_AUTH_TOKEN: 'test',
  WOOCOMMERCE_DASHBOARD_BASE_URL: 'https://example.test',
  WOOCOMMERCE_API_DOMAIN: 'https://example.test',
  WOOCOMMERCE_CONSUMER_KEY: 'ck_test_only',
  WOOCOMMERCE_CONSUMER_SECRET: 'cs_test_only',
})

const require = createRequire(import.meta.url)
const api = require(fileURLToPath(import.meta.resolve('@em-enterprise/woocommerce-utils/internal/api/useWoocommerce')))

const get = mock.fn(async (route: string, params?: object): Promise<unknown> => {
  void route
  void params
  return []
})
mock.method(api, 'useWoocommerce', () => ({ get }))

const { getWoocommerceOrdersByPage: getOrdersPage } = await import('./getWoocommerceOrders')
const { loadOrdersAction } = await import('./loadOrdersAction')
after(() => mock.restoreAll())
beforeEach(() => get.mock.resetCalls())

const address = { first_name: '', last_name: '', company: '', address_1: '', address_2: '', city: '', state: '', postcode: '', country: '', email: '', phone: '' }
const order = {
  id: 1,
  number: '1',
  status: 'processing',
  currency: 'EUR',
  date_created: '2026-12-01T12:00:00',
  date_modified: '2026-12-01T12:00:00',
  date_paid: null,
  date_completed: null,
  discount_total: '0.00',
  discount_tax: '0.00',
  shipping_total: '0.00',
  shipping_tax: '0.00',
  total: '12.00',
  total_tax: '0.00',
  customer_id: 123,
  customer_note: '',
  payment_method: 'stripe',
  payment_method_title: 'Kredit-/Debitkarte',
  billing: address,
  shipping: address,
  meta_data: [],
  line_items: [],
  tax_lines: [],
  shipping_lines: [],
  fee_lines: [],
  coupon_lines: [],
  refunds: [],
}

function respond(count: number) {
  get.mock.mockImplementation(async () => Array.from({ length: count }, (_, index) => ({ ...order, id: index + 1 })))
  return get
}

test('requests the next batch in descending date order and keeps the customer scope', async () => {
  const get = respond(20)
  const result = await getOrdersPage(2)
  assert.deepEqual(get.mock.calls[0].arguments, ['orders', { page: 2, per_page: 20, customer: 123, status: 'any', orderby: 'date', order: 'desc' }])
  assert.equal(result.orders.length, 20)
  assert.equal(result.hasMore, true)
})

test('uses the package order helper for unfiltered queries and batch size for pagination', async () => {
  const get = respond(20)
  const result = await getOrdersPage()
  assert.deepEqual(get.mock.calls[0].arguments, ['orders', { page: 1, per_page: 20, status: 'any', orderby: 'date' }])
  assert.equal(result.hasMore, true)
  assert.equal(result.total, null)
  respond(3)
  assert.equal((await getOrdersPage(2)).hasMore, false)
})

test('an empty page stops loading', async () => {
  respond(0)
  assert.equal((await getOrdersPage(5)).hasMore, false)
})

test('returns only table rows and pagination state to the client', async () => {
  respond(1)
  const result = await loadOrdersAction(2)
  assert.equal(result.success, true)
  if (!result.success) return
  assert.equal(result.hasMore, false)
  assert.equal(result.orders[0].id, 1)
  assert.equal(result.orders[0].total, 12)
  assert.equal(result.orders[0].date, new Date(order.date_created).toISOString())
  assert.equal(result.orders[0].paymentMethodTitle, 'Kredit-/Debitkarte')
  assert.equal('billing' in result.orders[0], false)
})

test('returns a retryable failure without leaking provider errors', async () => {
  respond(0).mock.mockImplementation(async () => {
    throw new Error('Private provider error')
  })
  assert.deepEqual(await loadOrdersAction(2), { success: false })
})
