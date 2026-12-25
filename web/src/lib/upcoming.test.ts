import { describe, expect, it } from 'vitest'
import type { Expense } from '@/api/types'
import { expensesToCsv } from './csv'
import { confirmedExpenses } from './expenses'
import { EMPTY_FILTERS, upcomingExpenses } from './filters'

const expense = (id: string, date: string, fields: Partial<Expense> = {}): Expense => ({
  id, date, description: id, category: 'other', payer: 'mara', amount: 0, upcoming: true, estimate: null, splits: { momra: 50, mara: 50 }, recurring: false, notes: '', ...fields,
})
const EXPENSES = [
  expense('service', '2027-01-10', { estimate: 150, payer: 'momra' }),
  expense('cake', '2026-12-23'),
  expense('pizza', '2026-12-20', { amount: 20, upcoming: false }),
]
const ids = (expenses: Expense[]) => expenses.map((e) => e.id)

describe('upcoming expenses', () => {
  it('are pinned soonest first whatever the dates picked, and follow every other filter', () => {
    const dates = { ...EMPTY_FILTERS, from: '2026-09-26', to: '2026-12-25' }
    expect(ids(upcomingExpenses(EXPENSES, dates))).toEqual(['cake', 'service'])
    expect(ids(upcomingExpenses(EXPENSES, { ...dates, payer: 'momra' }))).toEqual(['service'])
    expect(ids(upcomingExpenses(EXPENSES, { ...dates, search: 'pizza' }))).toEqual([])
  })

  it('are left out of what totals look at', () => {
    expect(ids(confirmedExpenses(EXPENSES))).toEqual(['pizza'])
  })

  it('export with an empty amount and their estimate apart', () => {
    const [header, service, , pizza] = expensesToCsv(EXPENSES.map((e) => ({ ...e, sheet: 'household' })), []).split('\n').map((row) => row.split(','))
    const at = (row: string[], name: string) => row[header!.indexOf(name)]
    expect([at(service!, 'amount'), at(service!, 'estimate')]).toEqual(['', '150'])
    expect([at(pizza!, 'amount'), at(pizza!, 'estimate')]).toEqual(['20', ''])
  })
})
