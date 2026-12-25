import { describe, expect, it } from 'vitest'
import { expensesToCsv, type ExportableExpense } from './csv'

const expense = {
  sheet: 'household',
  date: '2026-12-01',
  description: 'bread, milk',
  category: 'groceries',
  payer: 'ada',
  amount: -4.5,
  splits: {},
  recurring: false,
  notes: '',
} as unknown as ExportableExpense

const row = (changes: Partial<ExportableExpense>) => expensesToCsv([{ ...expense, ...changes }], []).split('\n')[1]

describe('expensesToCsv', () => {
  it('quotes what holds a comma and leaves a negative amount a number', () => {
    expect(row({})).toBe('household,2026-12-01,"bread, milk",groceries,ada,-4.5,false,,')
  })

  it('keeps a text that looks like a formula from running in a spreadsheet', () => {
    expect(row({ description: '=1+1', notes: '@sum(a1)' })).toBe("household,2026-12-01,'=1+1,groceries,ada,-4.5,false,'@sum(a1),")
    expect(row({ description: '- 2 tickets' })).toContain(",'- 2 tickets,")
  })
})
