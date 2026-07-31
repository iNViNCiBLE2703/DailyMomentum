"use client"

import { useMemo } from "react"
import { CalendarRange, Flame } from "lucide-react"
import { useJournal, dayKey, dayStats } from "@/lib/journal-store"
import { cn } from "@/lib/utils"

function labelFor(key: string) {
  const [y, m, d] = key.split("-").map(Number)
  const date = new Date(y, m - 1, d)
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
}

export function ThirtyDayHistory() {
  const { store, selectedDay, setSelectedDay, todayKey, ready } = useJournal()

  const days = useMemo(() => {
    const out: string[] = []
    const base = new Date()
    for (let i = 29; i >= 0; i--) {
      const d = new Date(base)
      d.setDate(base.getDate() - i)
      out.push(dayKey(d))
    }
    return out
  }, [])

  const stats = useMemo(() => days.map((day) => ({ day, ...dayStats(store, day) })), [days, store])

  const activeDays = stats.filter((s) => s.touched).length
  const totalDone = stats.reduce((acc, s) => acc + s.done, 0)

  // current streak: consecutive touched days ending today
  const streak = useMemo(() => {
    let count = 0
    for (let i = stats.length - 1; i >= 0; i--) {
      if (stats[i].touched) count++
      else break
    }
    return count
  }, [stats])

  function tone(ratio: number, touched: boolean) {
    if (!touched) return "bg-secondary/50 border-border"
    if (ratio >= 1) return "border-primary bg-primary"
    if (ratio >= 0.6) return "border-primary/60 bg-primary/70"
    if (ratio > 0) return "border-primary/40 bg-primary/40"
    return "border-accent/50 bg-accent/30" // touched (notes) but no tasks done
  }

  return (
    <section
      aria-label="30-day history"
      className="mx-auto mt-20 max-w-5xl px-4 sm:px-6"
    >
      <div className="rounded-2xl border border-border bg-card/70 p-6 backdrop-blur sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
              <CalendarRange className="size-6 text-primary" />
              Last 30 Days
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Spot the gaps. What you didn&apos;t do is where tomorrow improves.
            </p>
          </div>

          <div className="flex items-center gap-6">
            <Metric value={ready ? String(activeDays) : "--"} label="Active days" />
            <Metric value={ready ? String(totalDone) : "--"} label="Tasks done" />
            <Metric
              value={ready ? String(streak) : "--"}
              label="Day streak"
              icon={<Flame className="size-4 text-primary" />}
            />
          </div>
        </div>

        {/* heatmap grid */}
        <div className="mt-7 grid grid-cols-6 gap-2 sm:grid-cols-10">
          {stats.map((s) => {
            const isSelected = s.day === selectedDay
            const isToday = s.day === todayKey
            return (
              <button
                key={s.day}
                type="button"
                onClick={() => setSelectedDay(s.day)}
                title={`${labelFor(s.day)} — ${s.done}/${s.total} tasks, ${s.thoughts} notes`}
                className={cn(
                  "group relative flex aspect-square flex-col items-center justify-center rounded-lg border text-[11px] font-medium tabular-nums transition-transform hover:-translate-y-0.5",
                  tone(s.ratio, s.touched),
                  s.ratio >= 0.6 && s.touched ? "text-background" : "text-foreground/70",
                  isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-card",
                )}
              >
                <span>{s.day.slice(8)}</span>
                {isToday && (
                  <span
                    aria-hidden
                    className="absolute -bottom-1 size-1 rounded-full bg-primary"
                  />
                )}
              </button>
            )
          })}
        </div>

        {/* legend + selected summary */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Less</span>
            <span className="size-3 rounded bg-secondary/50" />
            <span className="size-3 rounded bg-primary/40" />
            <span className="size-3 rounded bg-primary/70" />
            <span className="size-3 rounded bg-primary" />
            <span>More</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Viewing{" "}
            <span className="font-medium text-foreground">
              {selectedDay === todayKey ? "Today" : labelFor(selectedDay)}
            </span>
            . Open any block above to reflect on it.
          </p>
        </div>
      </div>
    </section>
  )
}

function Metric({
  value,
  label,
  icon,
}: {
  value: string
  label: string
  icon?: React.ReactNode
}) {
  return (
    <div className="text-right">
      <p className="flex items-center justify-end gap-1.5 font-mono text-2xl font-semibold tabular-nums">
        {icon}
        {value}
      </p>
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  )
}
