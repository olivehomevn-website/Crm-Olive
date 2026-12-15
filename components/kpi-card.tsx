
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { formatPercent } from '@/lib/format'

export function KpiCard({
  label,
  value,
  change,
  icon: Icon,
  invertColor = false,
}: {
  label: string
  value: string
  change: number
  icon: LucideIcon
  invertColor?: boolean
}) {
  const positive = invertColor ? change < 0 : change > 0

  return (
    <Card className="min-w-0 overflow-hidden rounded-2xl border border-[#263746] bg-[#101f2b] text-white shadow-none">
      <CardContent className="flex min-w-0 flex-col gap-3 p-3 sm:gap-4 sm:p-5">
        <div className="flex min-w-0 items-center justify-between gap-2">
          <span className="min-w-0 truncate text-xs font-medium text-[#aab7c3] sm:text-sm">
            {label}
          </span>

          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#07394b] text-[#00c8f5] sm:size-9">
            <Icon className="size-4 sm:size-[18px]" />
          </div>
        </div>

        <div className="min-w-0 space-y-2">
          <p className="break-words text-xl font-bold leading-tight tracking-tight text-[#f1f5f9] tabular-nums sm:text-2xl">
            {value}
          </p>

          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span
              className={cn(
                'inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold sm:text-xs',
                positive
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'bg-rose-500/15 text-rose-400',
              )}
            >
              {change > 0 ? (
                <ArrowUpRight className="size-3" />
              ) : (
                <ArrowDownRight className="size-3" />
              )}
              {formatPercent(change)}
            </span>

            <span className="text-[10px] text-[#8493a1] sm:text-xs">
              so với kỳ trước
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
