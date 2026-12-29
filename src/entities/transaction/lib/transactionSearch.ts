import { roundMoney } from '@/shared'
import type { Transaction } from '../model/types'

type Searchable = Pick<Transaction, 'title' | 'categoryName' | 'notes' | 'amount'>

const amountPattern = /^(\d+|\d{1,3}(?:\p{Zs}\d{3})+)(?:[.,](\d{1,2}))?(?:\p{Zs}*₽)?$/u

export function createTransactionSearch(query: string) {
  const needle = query.trim().toLowerCase()
  if (!needle) return () => true

  const match = amountPattern.exec(needle)
  const amount = match
    ? Number(match[1]!.replace(/\p{Zs}/gu, '') + '.' + (match[2] ?? '0'))
    : undefined

  return (item: Searchable) => {
    if (amount !== undefined && roundMoney(item.amount) === amount) return true
    const text = [item.title, item.categoryName, item.notes].join(' ')
    return text.toLowerCase().includes(needle)
  }
}
