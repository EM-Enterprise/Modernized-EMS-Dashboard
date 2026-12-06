import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'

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

const { getOrdersPage, getCustomerOrders } = await import('./queries')
const { loadOrdersAction } = await import('./loadOrdersAction')
afterEach(() => mock.restoreAll())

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

function respond(count: number, total?: number) {
  return mock.method(globalThis, 'fetch', async (...args: Parameters<typeof globalThis.fetch>) => {
    assert.equal(new URL(String(args[0])).origin, 'https://example.test')
    return Response.json(
      Array.from({ length: count }, (_, index) => ({ ...order, id: index + 1 })),
      { headers: total === undefined ? {} : { 'x-wp-total': String(total) } },
    )
  })
}

test('requests the next batch in descending date order and keeps the customer scope', async () => {
  const fetch = respond(20, 45)
  const result = await getOrdersPage(2, 123)
  const url = new URL(String(fetch.mock.calls[0].arguments[0]))
  assert.equal(url.origin, 'https://example.test')
  assert.equal(url.searchParams.get('page'), '2')
  assert.equal(url.searchParams.get('per_page'), '20')
  assert.equal(url.searchParams.get('customer'), '123')
  assert.equal(url.searchParams.get('orderby'), 'date')
  assert.equal(url.searchParams.get('order'), 'desc')
  assert.equal(result.orders.length, 20)
  assert.equal(result.hasMore, true)
})

test('stops at the final page, including a full final batch', async () => {
  respond(20, 40)
  assert.equal((await getOrdersPage(2)).hasMore, false)
})

test('uses batch size when the total header is unavailable', async () => {
  const fetch = respond(20)
  assert.equal((await getOrdersPage()).hasMore, true)
  fetch.mock.restore()
  respond(3)
  assert.equal((await getOrdersPage(2)).hasMore, false)
})

test('an empty page stops loading even if the shop total changed', async () => {
  respond(0, 100)
  assert.equal((await getOrdersPage(5)).hasMore, false)
})

test('rejects invalid pagination and customer IDs before fetching', async () => {
  const fetch = respond(0)
  for (const page of [0, -1, 1.5, NaN, Infinity]) await assert.rejects(getOrdersPage(page), /Invalid page/)
  for (const customerId of [0, -1, 1.5, NaN, Infinity]) await assert.rejects(getOrdersPage(1, customerId), /Invalid customer ID/)
  assert.equal(fetch.mock.callCount(), 0)
})

test('preserves customer history queries and totals', async () => {
  const fetch = respond(1, 7)
  const result = await getCustomerOrders(123, { perPage: 1, before: new Date(2026, 11, 1, 12), exclude: 456 })
  const url = new URL(String(fetch.mock.calls[0].arguments[0]))
  assert.equal(url.searchParams.get('before'), '2026-12-01T12:00:00')
  assert.equal(url.searchParams.get('exclude'), '456')
  assert.equal(url.searchParams.get('customer'), '123')
  assert.equal(result.total, 7)
})

test('rejects failed requests and malformed order data', async () => {
  const fetch = mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }))
  await assert.rejects(getOrdersPage(), /Orders request failed/)
  fetch.mock.restore()
  mock.method(globalThis, 'fetch', async () => Response.json([{ id: 'invalid' }]))
  await assert.rejects(getOrdersPage())
})

test('returns only table rows and pagination state to the client', async () => {
  respond(1, 21)
  const result = await loadOrdersAction(2, 123)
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
  mock.method(globalThis, 'fetch', async () => {
    throw new Error('Private provider error')
  })
  assert.deepEqual(await loadOrdersAction(2), { success: false })
})
