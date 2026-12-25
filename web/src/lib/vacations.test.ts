import { describe, expect, it } from 'vitest'
import type { Expense, Trip } from '@/api/types'
import { vacationsSummary } from './vacations'

const trip = (id: string, endDate: string, traveller = ''): Trip => ({ id, name: id, emoji: '', startDate: '2026-06-01', endDate, traveller })
const spent = (amount: number): Expense => ({ id: String(amount), date: '', description: '', category: '', payer: '', amount, upcoming: false, estimate: null, splits: {}, recurring: false, notes: '' })

describe('vacationsSummary', () => {
  it('counts everyone on trips nobody takes alone', () => {
    expect(vacationsSummary([trip('a', '2026-06-04'), trip('b', '2026-06-06')], [spent(200)], 2)).toMatchObject({ perDay: 20, perPersonPerDay: 10, minPeople: 2, maxPeople: 2 })
  })
  it('counts each trip with its own number of people when they differ', () => {
    // 4 days for two and 2 days for one: 10 days travelled in all
    expect(vacationsSummary([trip('a', '2026-06-04'), trip('b', '2026-06-02', 'mara')], [spent(200)], 2)).toMatchObject({ perPersonPerDay: 20, minPeople: 1, maxPeople: 2 })
  })
  it('is 1 person when every trip is solo, and has no average without dates', () => {
    expect(vacationsSummary([trip('b', '2026-06-02', 'mara')], [spent(50)], 2)).toMatchObject({ perPersonPerDay: 25, minPeople: 1, maxPeople: 1 })
    expect(vacationsSummary([], [], 2)).toMatchObject({ perPersonPerDay: null, minPeople: 2, maxPeople: 2 })
  })
})
