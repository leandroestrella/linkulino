import type { Expense, Participant } from '@/api/types'

/** An expense plus which tab it lives on ("household", or a trip's name) — see expensesToCsv. */
export interface ExportableExpense extends Expense {
  sheet: string
}

/** Triggers a browser download of `content` as a file — the one DOM-touching step, kept out of the pure csv builders below. */
export function downloadFile(filename: string, content: string, type: string): void {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

/**
 * Escapes one CSV field: quoted (with doubled internal quotes) whenever it
 * contains a comma, quote, or newline. A text a spreadsheet would run as a
 * formula gets a ' in front, so it opens as the text it is; numbers, negative
 * ones included, stay as they are.
 */
function csvField(value: string | number | boolean): string {
  const s = typeof value === 'string' && /^[=+\-@\t\r]/.test(value) ? `'${value}` : String(value)
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/**
 * Builds a CSV of the given expenses, one row each, with a dynamic
 * "<name> %" column per participant — mirrors the sheet's own Quota %
 * columns, so the export reads the same way the source data does. An upcoming
 * expense has an empty amount, and its estimate, if any, in the last column.
 */
export function expensesToCsv(expenses: ExportableExpense[], participants: Participant[]): string {
  const header = [
    'sheet',
    'date',
    'description',
    'category',
    'payer',
    'amount',
    ...participants.map((p) => `${p.name} %`),
    'recurring',
    'notes',
    'estimate',
  ]
  const rows = expenses.map((e) => [
    e.sheet,
    e.date,
    e.description,
    e.category,
    e.payer,
    e.upcoming ? '' : e.amount,
    ...participants.map((p) => e.splits[p.name] ?? ''),
    e.recurring,
    e.notes,
    e.estimate ?? '',
  ])
  return [header, ...rows].map((row) => row.map(csvField).join(',')).join('\n')
}
