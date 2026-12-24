import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { SearchIcon, SlidersHorizontalIcon, XIcon } from 'lucide-react'
import type { Category, Participant } from '@/api/types'
import { PersonIcon } from '@/components/PersonName'
import {
  activeFilterCount,
  EMPTY_FILTERS,
  hasActiveFilters,
  matchingTimeframeKey,
  TIMEFRAME_KEYS,
  timeframeRange,
  type ExpenseFilterValues,
} from '@/lib/filters'
import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@lndrstrll/pomuku-ui'

/** Sentinel for "no filter" — shadcn's Select doesn't allow an empty-string item value. */
const ALL = '__all__'

/** Timeframe value while the dates match no preset, so the dropdown doesn't claim one. */
const CUSTOM = '__custom__'

/** A filter dropdown's trigger: the filter's name stays in front of the value, whether or not one is picked. */
function FilterTrigger({ name, className = '' }: { name: string; className?: string }) {
  return (
    <SelectTrigger
      size="sm"
      aria-label={name}
      className={`w-full sm:w-auto sm:max-w-52 sm:shrink-0 sm:px-1.5 sm:text-sm ${className}`}
    >
      <span className="flex min-w-0 items-center gap-1">
        <span className="text-muted-foreground shrink-0">{name}:</span>
        <span className="truncate">
          <SelectValue />
        </span>
      </span>
    </SelectTrigger>
  )
}

/** A date input with its name visible in front of it. */
function DateField({ name, children }: { name: string; children: ReactNode }) {
  return (
    <label className="flex w-full items-center gap-2 text-sm sm:w-auto sm:shrink-0 sm:gap-1">
      <span className="text-muted-foreground w-12 shrink-0 sm:w-auto">{name}</span>
      {children}
    </label>
  )
}

export function ExpenseFilters({
  categories,
  participants,
  filters,
  onChange,
}: {
  categories: Category[]
  participants: Participant[]
  filters: ExpenseFilterValues
  onChange: (filters: ExpenseFilterValues) => void
}) {
  const { t } = useTranslation()
  const [expanded, setExpanded] = useState(false)
  const timeframeKey = matchingTimeframeKey(filters)
  const activeCount = activeFilterCount(filters)

  return (
    <div className="flex flex-col gap-2">
      {/* Search stays visible at every width; on mobile the rest of the
          filters live behind a toggle (submenu) next to it instead of always
          taking up their own space — sm+ always shows the full row below. */}
      <div className="flex items-center gap-2">
        <form
          className="relative flex-1"
          onSubmit={(e) => {
            e.preventDefault()
            setExpanded(false)
            e.currentTarget.querySelector('input')?.blur()
          }}
        >
          <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder={t('filters.search')}
            className="h-8 pl-9 sm:h-7"
            type="search"
            enterKeyHint="search"
          />
        </form>

        <Button
          type="button"
          size="sm"
          variant={activeCount ? 'default' : 'outline'}
          className="shrink-0 gap-1 sm:hidden"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          <SlidersHorizontalIcon className="size-3.5" />
          {t('filters.title')}
          {activeCount > 0 && ` (${activeCount})`}
        </Button>
      </div>

      {/* flex-wrap (not nowrap) at every breakpoint — with 7 controls in this row
          now (timeframe, from, to, split, overhead, category, the payer+clear
          pair), a fixed single row would either overflow or force every
          control down to an unreadable width; wrapping lets it flow onto as
          many rows as the available width actually needs. */}
      <div className={`flex-wrap items-center gap-2 sm:gap-1 ${expanded ? 'flex' : 'hidden'} sm:flex`}>
        <Select
          value={timeframeKey ?? CUSTOM}
          onValueChange={(v) => {
            if (v === CUSTOM) return
            const range = timeframeRange(v as (typeof TIMEFRAME_KEYS)[number])
            onChange({ ...filters, from: range.from, to: range.to })
          }}
        >
          <FilterTrigger name={t('filters.timeframe')} />
          <SelectContent>
            {!timeframeKey && <SelectItem value={CUSTOM}>{t('filters.customDates')}</SelectItem>}
            {TIMEFRAME_KEYS.map((key) => (
              <SelectItem key={key} value={key}>
                {t(`filters.${key}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <DateField name={t('filters.from')}>
          <Input
            type="date"
            value={filters.from}
            onChange={(e) => onChange({ ...filters, from: e.target.value })}
            className="h-8 w-full [&::-webkit-calendar-picker-indicator]:ml-0 [&::-webkit-calendar-picker-indicator]:p-0.5 sm:h-7 sm:w-auto sm:shrink-0 sm:px-1 sm:text-sm"
          />
        </DateField>

        <DateField name={t('filters.to')}>
          <Input
            type="date"
            value={filters.to}
            onChange={(e) => onChange({ ...filters, to: e.target.value })}
            className="h-8 w-full [&::-webkit-calendar-picker-indicator]:ml-0 [&::-webkit-calendar-picker-indicator]:p-0.5 sm:h-7 sm:w-auto sm:shrink-0 sm:px-1 sm:text-sm"
          />
        </DateField>

        <Select
          value={filters.split}
          onValueChange={(v) => onChange({ ...filters, split: v as ExpenseFilterValues['split'] })}
        >
          <FilterTrigger name={t('filters.split')} />
          <SelectContent>
            <SelectItem value="common">{t('filters.common')}</SelectItem>
            <SelectItem value="single">{t('filters.singleUser')}</SelectItem>
            <SelectItem value="all">{t('filters.allSplits')}</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.overhead}
          onValueChange={(v) => onChange({ ...filters, overhead: v as ExpenseFilterValues['overhead'] })}
        >
          <FilterTrigger name={t('filters.type')} />
          <SelectContent>
            <SelectItem value="all">{t('filters.allTypes')}</SelectItem>
            <SelectItem value="overhead">{t('filters.fourWalls')}</SelectItem>
            <SelectItem value="discretionary">{t('filters.discretionary')}</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.category || ALL}
          onValueChange={(v) => onChange({ ...filters, category: v === ALL ? '' : v })}
        >
          <FilterTrigger name={t('filters.category')} className="lowercase" />
          <SelectContent>
            <SelectItem value={ALL}>{t('filters.allCategories')}</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.name} value={c.name} className="lowercase">
                {c.icon} {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Grouped so payer and the clear button always wrap together as a pair,
            rather than the clear button ever landing alone on its own row. */}
        <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto sm:gap-1">
          <Select value={filters.payer || ALL} onValueChange={(v) => onChange({ ...filters, payer: v === ALL ? '' : v })}>
            <FilterTrigger name={t('filters.payer')} />
            <SelectContent>
              <SelectItem value={ALL}>{t('filters.anyone')}</SelectItem>
              {participants.map((p) => (
                <SelectItem key={p.name} value={p.name}>
                  <PersonIcon icon={p.icon} /> {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilters(filters) && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="shrink-0"
                  aria-label={t('filters.clear')}
                  onClick={() => onChange(EMPTY_FILTERS)}
                >
                  <XIcon className="size-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{t('filters.clear')}</TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
    </div>
  )
}
