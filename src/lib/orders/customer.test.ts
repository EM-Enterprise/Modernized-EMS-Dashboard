import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildCreateCustomer, splitCustomerAddress } from './extendedCustomerSchema'

const supportedSuffixes = [
  '12',
  '12a',
  '12 A',
  '1/2/3',
  '12a/3',
  '12 a/3',
  '12/a/3',
  '12 / a / 3',
  '12-14',
  '12–14',
  '12—14',
  '12a–14b/2',
  '12, Top 3',
  '12,Top 3',
  '12 Top3',
  '12 Stg. 2 Tür 3',
  '12/2, Top 3',
  '12 Whg. 4',
  '12, Apartment 3',
]
for (const suffix of supportedSuffixes) {
  test(`extracts the complete suffix ${suffix}`, () => {
    assert.deepEqual(splitCustomerAddress(`Hauptstraße ${suffix}`, 'AT'), { street: 'Hauptstraße', house_number: suffix })
  })
}

for (const country of ['at', 'de', 'ch']) {
  test(`supports street-first numbering in ${country}`, () => {
    assert.deepEqual(splitCustomerAddress('Mariahilfer Straße 12', country), { street: 'Mariahilfer Straße', house_number: '12' })
  })
}

test('supports street names containing dates, ordinals and numbers', () => {
  for (const street of ['Straße des 17. Juni', 'Straße des 12. Februar', '17er Straße', 'Straße 123aweg']) {
    assert.deepEqual(splitCustomerAddress(`${street} 4`, 'de'), { street, house_number: '4' })
  }
})

test('accepts a comma between the street and house number without losing suffix punctuation', () => {
  assert.deepEqual(splitCustomerAddress('Hauptstraße, 12, Top 3', 'at'), { street: 'Hauptstraße', house_number: '12, Top 3' })
})

const ambiguousAddresses = [
  '',
  'Hauptstraße',
  'Hauptstraße a/3',
  'a/3',
  '12/2/3',
  'Hauptstraße12',
  'Straße des 17. Juni',
  'Straße des 12. Februar',
  'Straße des 17',
  'Hauptstraße 12 Hinterhaus 3',
  'Hauptstraße 12, unbekannt 3',
  'Hauptstraße 12, Top',
  'Hauptstraße 12/',
  'Hauptstraße 12/2/3/4/5/6/7/8/9/10',
  'Postfach 12',
  'Packstation 12',
  'Postfiliale 12',
  'P.O. Box 12',
  'Hauptstraße\nTop 3',
  '  Hauptstraße a/3  ',
]
for (const address of ambiguousAddresses) {
  test(`preserves ambiguous or unsupported address ${JSON.stringify(address)}`, () => {
    assert.deepEqual(splitCustomerAddress(address, 'at'), { street: address, house_number: '' })
  })
}

for (const country of ['fr', 'es', 'cz', '', 'us']) {
  test(`does not apply DACH rules to country ${country}`, () => {
    const street = 'Rue du 4 Septembre'
    assert.deepEqual(splitCustomerAddress(street, country), { street, house_number: '' })
    assert.deepEqual(splitCustomerAddress('Hauptstraße 12', country), { street: 'Hauptstraße 12', house_number: '' })
  })
}

test('never truncates the numbering suffix', () => {
  const suffix = '12345678901234567890'
  assert.equal(splitCustomerAddress(`Hauptstraße ${suffix}`, 'at').house_number, suffix)
  const address = `Hauptstraße ${suffix}1`
  assert.deepEqual(splitCustomerAddress(address, 'at'), { street: address, house_number: '' })
})

test('prefills billing and shipping independently while preserving the second address line and source order', () => {
  const order = {
    customerAddresses: {
      billing: { title_formatted: 'Herr', address_1: 'Hauptstraße 12, Top 3', address_2: 'c/o Example', country: 'AT' },
      shipping: { title_formatted: 'Frau', address_1: 'Andere Straße 1/2/3', address_2: 'Hinterhaus', country: 'AT' },
    },
    email: 'name@example.com',
    phone: '12345',
  } as Parameters<typeof buildCreateCustomer>[0]
  const original = structuredClone(order)
  assert.equal(buildCreateCustomer(order, 'billing').salutation, 'Herr')
  assert.equal(buildCreateCustomer(order, 'shipping').salutation, 'Frau')
  assert.equal(buildCreateCustomer(order, 'billing').street, 'Hauptstraße, c/o Example')
  assert.equal(buildCreateCustomer(order, 'billing').house_number, '12, Top 3')
  assert.equal(buildCreateCustomer(order, 'shipping').street, 'Andere Straße, Hinterhaus')
  assert.equal(buildCreateCustomer(order, 'shipping').house_number, '1/2/3')
  assert.deepEqual(order, original)
})

test('does not guess whether a number on the second line is a house or apartment number', () => {
  const order = { customerAddresses: { billing: { address_1: 'Hauptstraße', address_2: '12', country: 'AT' } } } as Parameters<typeof buildCreateCustomer>[0]
  const draft = buildCreateCustomer(order, 'billing')
  assert.equal(draft.street, 'Hauptstraße, 12')
  assert.equal(draft.house_number, '')
})

test('uses only recognized explicit salutations from the respective address', () => {
  for (const [title, expected] of [
    [' Herr ', 'Herr'],
    ['FRAU', 'Frau'],
    ['', undefined],
    [null, undefined],
    [undefined, undefined],
    ['Dr.', undefined],
    ['Unknown', undefined],
  ] as const) {
    const order = {
      customerAddresses: {
        billing: { title_formatted: title },
        shipping: { title_formatted: 'Frau' },
      },
    } as Parameters<typeof buildCreateCustomer>[0]
    assert.equal(buildCreateCustomer(order, 'billing').salutation, expected)
    assert.equal(buildCreateCustomer(order, 'shipping').salutation, 'Frau')
  }
})
