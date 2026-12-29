import { describe, expect, it } from 'vitest'
import { createTransactionSearch } from '../transactionSearch'

describe('createTransactionSearch', () => {
  it('matches exact amounts or text, counting each operation once', () => {
    const items = [
      { amount: 500 },
      { amount: 500.01 },
      { amount: 1500 },
      { amount: 120, notes: 'Заказ 500' },
      { amount: 500, title: '500' },
    ]
    expect(items.filter(createTransactionSearch('500'))).toEqual([items[0], items[3], items[4]])
  })

  it.each(['1 500,50 ₽', '1500.5', '1500,50', ' 1\u00a0500.50₽ ', '1\u202f500,5'])(
    'accepts %s',
    (query) => {
      expect(createTransactionSearch(query)({ amount: 1500.5 })).toBe(true)
    },
  )

  it.each(['-500', '5 00', '500,001', 'заказ 500', '500.', '500 ₽₽'])(
    'keeps %s as text only',
    (query) => {
      const matches = createTransactionSearch(query)
      expect(matches({ amount: 500 })).toBe(false)
      expect(matches({ amount: 120, notes: query })).toBe(true)
    },
  )

  it.each(['title', 'categoryName', 'notes'])('keeps substring search in %s', (field) => {
    expect(createTransactionSearch(' КОФЕ ')({ amount: 100, [field]: 'Кофейня' })).toBe(true)
  })

  it('clears the search for whitespace', () => {
    expect(createTransactionSearch('  ')({ amount: 10 })).toBe(true)
  })
})
