import type { Expense, Trip } from '@/api/types'

/** A trip's length in days (inclusive of both start and end date), or 0 if its dates are missing. */
export function tripDays(trip: Trip): number {
  if (!trip.startDate || !trip.endDate) return 0
  const start = new Date(trip.startDate).getTime()
  const end = new Date(trip.endDate).getTime()
  return Math.max(Math.round((end - start) / 86_400_000) + 1, 0)
}

/**
 * Trips newest first: by start date, then end date, both descending. Trips
 * missing a date sort after the dated ones. ISO `YYYY-MM-DD` strings compare
 * chronologically, so plain string comparison is enough.
 */
export function sortTripsNewestFirst(trips: Trip[]): Trip[] {
  const desc = (a: string, b: string) => (a && b ? b.localeCompare(a) : a ? -1 : b ? 1 : 0)
  return [...trips].sort((a, b) => desc(a.startDate, b.startDate) || desc(a.endDate, b.endDate))
}

export interface VacationsSummary {
  total: number
  tripCount: number
  totalDays: number
  /** The fewest and the most people on a trip: the same number unless solo and shared trips are mixed. */
  minPeople: number
  maxPeople: number
  avgTripDays: number | null
  perVacation: number | null
  perDay: number | null
  perPersonPerDay: number | null
}

/**
 * Aggregate vacation spend across every trip: total, and per-vacation/per-day/
 * per-person-per-day averages. The last one divides by the days each person
 * travelled, so a solo trip's days count once and a shared trip's once each.
 */
export function vacationsSummary(trips: Trip[], vacations: Expense[], participantCount: number): VacationsSummary {
  const total = vacations.reduce((sum, e) => sum + e.amount, 0)
  const totalDays = trips.reduce((sum, trip) => sum + tripDays(trip), 0)
  const peopleOn = (trip: Trip) => (trip.traveller ? 1 : participantCount)
  const people = trips.length > 0 ? trips.map(peopleOn) : [participantCount]
  const personDays = trips.reduce((sum, trip) => sum + tripDays(trip) * peopleOn(trip), 0)
  const perDay = totalDays > 0 ? total / totalDays : null
  return {
    total,
    tripCount: trips.length,
    totalDays,
    minPeople: Math.min(...people),
    maxPeople: Math.max(...people),
    // Null rather than 0 when no trip has usable dates, so the card shows "—"
    // instead of "0 days avg" next to an already-blank per-day figure.
    avgTripDays: trips.length > 0 && totalDays > 0 ? Math.round(totalDays / trips.length) : null,
    perVacation: trips.length > 0 ? total / trips.length : null,
    perDay,
    perPersonPerDay: personDays > 0 ? total / personDays : null,
  }
}
