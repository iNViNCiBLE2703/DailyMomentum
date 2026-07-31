"use client"

import { useEffect, useMemo, useState } from "react"
import { Radio, Clock3, ChevronDown } from "lucide-react"
import { routine, phaseMeta } from "@/lib/routine-data"
import { RoutineCard } from "@/components/routine-card"
import { ThirtyDayHistory } from "@/components/thirty-day-history"
import { JournalProvider } from "@/lib/journal-store"
import { cn } from "@/lib/utils"

const WAKE = 390 // 6:30
const SLEEP = 1350 // 22:30

function formatClock(min: number) {
  const m = ((min % 1440) + 1440) % 1440
  const h = Math.floor(m / 60)
  const mm = String(m % 60).padStart(2, "0")
  const ampm = h < 12 ? "AM" : "PM"
  const h12 = h % 12 === 0 ? 12 : h % 12
  return { text: `${h12}:${mm}`, ampm }
}

function activeIndex(min: number): number {
  const m = ((min % 1440) + 1440) % 1440
  // sleep wraps midnight
  if (m >= SLEEP || m < WAKE) return routine.length - 1
  for (let i = 0; i < routine.length; i++) {
    const b = routine[i]
    const next = routine[i + 1]
    const upper = next ? next.start : SLEEP
    if (m >= b.start && m < upper) return i
  }
  return 0
}

export function RoutineExperience() {
  return (
    <JournalProvider>
      <RoutineExperienceInner />
    </JournalProvider>
  )
}

function RoutineExperienceInner() {
  const [liveMin, setLiveMin] = useState<number>(WAKE + 210)
  const [override, setOverride] = useState<number | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const tick = () => {
      const now = new Date()
      setLiveMin(now.getHours() * 60 + now.getMinutes())
    }
    tick()
    const id = setInterval(tick, 15000)
    return () => clearInterval(id)
  }, [])

  const isLive = override === null
  const currentMin = isLive ? liveMin : override
  const active = activeIndex(currentMin)
  const activeBlock = routine[active]

  const progress = useMemo(() => {
    const m = ((currentMin % 1440) + 1440) % 1440
    if (m < WAKE) return 0
    if (m >= SLEEP) return 100
    return Math.min(100, Math.max(0, ((m - WAKE) / (SLEEP - WAKE)) * 100))
  }, [currentMin])

  const clock = formatClock(currentMin)

  return (
    <div className="relative mx-auto max-w-5xl px-4 pb-32 pt-8 sm:px-6">
      {/* Hero */}
      <section className="perspective-dist relative mb-14 text-center">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3.5 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur">
          <span className="size-1.5 animate-pulse rounded-full bg-primary" />
          The Controlled Day — Protocol v1
        </div>

        <h1 className="text-balance text-5xl font-semibold leading-[0.95] tracking-tight sm:text-7xl">
          Master your
          <br />
          <span className="text-primary">energy</span>, not your
          <br className="hidden sm:block" /> to-do list.
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          An hour-by-hour system engineered from wake-up to wind-down. Ride your
          natural energy waves, protect deep work aggressively, and earn your
          downtime.
        </p>

        {/* Live status console */}
        <div
          className="preserve-3d mx-auto mt-10 max-w-md"
          style={{ transform: "rotateX(6deg)" }}
        >
          <div className="rounded-2xl border border-border bg-card/80 p-5 shadow-[0_30px_60px_-30px_oklch(0_0_0/80%)] backdrop-blur">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                <Clock3 className="size-3.5" />
                {isLive ? "Live now" : "Previewing"}
              </span>
              <span
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: phaseMeta[activeBlock.phase].hue }}
              >
                {phaseMeta[activeBlock.phase].label}
              </span>
            </div>

            <div className="mt-3 flex items-end justify-between gap-3">
              <div className="text-left">
                <p className="font-mono text-5xl font-semibold tabular-nums leading-none">
                  {mounted ? clock.text : "--:--"}
                  <span className="ml-1.5 text-lg text-muted-foreground">{mounted ? clock.ampm : ""}</span>
                </p>
                <p className="mt-2 text-sm text-foreground/80">
                  {"→ "}
                  <span className="font-medium text-foreground">{activeBlock.title}</span>
                </p>
              </div>
            </div>

            {/* Day progress */}
            <div className="mt-4">
              <div className="mb-1.5 flex justify-between text-[11px] font-medium tabular-nums text-muted-foreground">
                <span>6:30 AM</span>
                <span>{Math.round(progress)}% of waking day</span>
                <span>10:30 PM</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Scrubber */}
            <div className="mt-5 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <label htmlFor="scrub" className="text-xs font-medium text-muted-foreground">
                  Scrub through the day
                </label>
                <button
                  type="button"
                  onClick={() => setOverride(isLive ? currentMin : null)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                    isLive
                      ? "bg-primary/15 text-primary"
                      : "bg-secondary text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Radio className="size-3" />
                  {isLive ? "Live" : "Go live"}
                </button>
              </div>
              <input
                id="scrub"
                type="range"
                min={WAKE}
                max={SLEEP}
                step={5}
                value={Math.min(SLEEP, Math.max(WAKE, ((currentMin % 1440) + 1440) % 1440))}
                onChange={(e) => setOverride(Number(e.target.value))}
                className="mt-2 w-full cursor-pointer accent-[var(--primary)]"
                aria-label="Preview a time of day"
              />
            </div>
          </div>
        </div>

        <div className="mt-10 flex justify-center">
          <ChevronDown className="size-6 animate-bounce text-muted-foreground" aria-hidden />
        </div>
      </section>

      {/* Timeline */}
      <Timeline active={active} currentMin={currentMin} />

      {/* 30-day history */}
      <ThirtyDayHistory />
    </div>
  )
}

function Timeline({ active, currentMin }: { active: number; currentMin: number }) {
  const m = ((currentMin % 1440) + 1440) % 1440
  return (
    <section aria-label="Daily routine timeline" className="relative mx-auto max-w-2xl">
      {/* spine rail */}
      <div
        aria-hidden
        className="absolute bottom-4 left-[15px] top-4 w-0.5 rounded-full bg-gradient-to-b from-primary/70 via-border to-accent/60 sm:left-[19px]"
      />

      <ol className="space-y-5 sm:space-y-7">
        {routine.map((block, i) => {
          const isActive = i === active
          const isPast = m >= (routine[i + 1]?.start ?? SLEEP) && !(m < WAKE)
          const phase = phaseMeta[block.phase]
          return (
            <li key={block.id} className="relative pl-11 sm:pl-14">
              {/* node */}
              <span
                aria-hidden
                className={cn(
                  "absolute left-0 top-7 z-10 flex size-8 items-center justify-center rounded-full border-2 transition-colors sm:size-10",
                  isActive
                    ? "border-primary bg-primary/20"
                    : isPast
                      ? "border-primary/40 bg-card"
                      : "border-border bg-card",
                )}
                style={isActive ? { animation: "pulse-ring 2.2s ease-out infinite" } : undefined}
              >
                <span
                  className="size-2.5 rounded-full transition-colors"
                  style={{
                    backgroundColor: isActive ? "var(--primary)" : isPast ? phase.hue : "var(--muted-foreground)",
                    opacity: isActive ? 1 : isPast ? 0.7 : 0.4,
                  }}
                />
              </span>

              <RoutineCard block={block} index={i} isActive={isActive} isPast={isPast} side="left" />
            </li>
          )
        })}
      </ol>
    </section>
  )
}
