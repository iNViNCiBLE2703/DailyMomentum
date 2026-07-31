"use client"

import { useRef, useState } from "react"
import { NotebookPen, Check } from "lucide-react"
import type { RoutineBlock } from "@/lib/routine-data"
import { phaseMeta } from "@/lib/routine-data"
import { useJournal } from "@/lib/journal-store"
import { cn } from "@/lib/utils"
import { BlockJournal } from "@/components/block-journal"

type Props = {
  block: RoutineBlock
  index: number
  isActive: boolean
  isPast: boolean
  side: "left" | "right"
}

export function RoutineCard({ block, index, isActive, isPast }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const [hovered, setHovered] = useState(false)
  const [open, setOpen] = useState(false)
  const Icon = block.icon
  const phase = phaseMeta[block.phase]

  const { selectedDay, getEntry, togglePoint } = useJournal()
  const entry = getEntry(selectedDay, block.id)
  console.log("RoutineCard:", block.id, entry.donePoints)
  const pointsDone = entry.donePoints.length
  const totalDone = entry.todos.filter((t) => t.done).length + pointsDone
  const totalItems = entry.todos.length + block.points.length
  const hasJournal =
    entry.todos.length > 0 || entry.thought.trim().length > 0 || pointsDone > 0

  function handleMove(e: React.MouseEvent) {
    if (open) return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ x: py * -12, y: px * 14 })
  }

  function reset() {
    setTilt({ x: 0, y: 0 })
    setHovered(false)
  }

  return (
    <div
      className="perspective-dist w-full"
      style={
        open
          ? undefined
          : {
              animation: `float-slow ${7 + (index % 4)}s ease-in-out ${index * 0.35}s infinite`,
            }
      }
    >
      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={reset}
        className={cn(
          "preserve-3d group relative overflow-hidden rounded-2xl border p-5 transition-[box-shadow,border-color] duration-200 will-change-transform sm:p-6",
          isActive ? "border-primary/50" : "border-border hover:border-primary/40",
          isPast && !isActive && !open && "opacity-70",
        )}
        style={{
          transform: open
            ? "none"
            : `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(${hovered ? 26 : 0}px) scale(${hovered ? 1.015 : 1})`,
          background: isActive
            ? `linear-gradient(155deg, color-mix(in oklch, ${phase.hue} 12%, var(--card)), var(--card) 60%)`
            : `linear-gradient(155deg, color-mix(in oklch, ${phase.hue} 6%, var(--card)), var(--card) 55%)`,
          boxShadow:
            hovered || open
              ? `0 30px 70px -24px oklch(0 0 0 / 70%), 0 0 40px -20px color-mix(in oklch, ${phase.hue} 60%, transparent)`
              : "0 16px 40px -26px oklch(0 0 0 / 70%)",
        }}
      >
        {/* top accent bar */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px] opacity-80"
          style={{ background: `linear-gradient(90deg, ${phase.hue}, transparent 85%)` }}
        />

        {/* corner glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 size-40 rounded-full opacity-40 blur-2xl transition-opacity duration-300 group-hover:opacity-70"
          style={{ background: `radial-gradient(circle, color-mix(in oklch, ${phase.hue} 55%, transparent), transparent 70%)` }}
        />

        {/* sheen */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(600px circle at 30% 0%, oklch(1 0 0 / 8%), transparent 40%)",
          }}
        />

        {/* header row */}
        <div
          className="preserve-3d flex items-start justify-between gap-4"
          style={{ transform: open ? undefined : "translateZ(40px)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex size-12 shrink-0 items-center justify-center rounded-xl border transition-colors"
              style={{
                borderColor: `color-mix(in oklch, ${phase.hue} 40%, transparent)`,
                background: `color-mix(in oklch, ${phase.hue} 14%, var(--secondary))`,
                color: phase.hue,
                ...(isActive ? { animation: "pulse-ring 2.2s ease-out infinite" } : {}),
              }}
            >
              <Icon className="size-6" strokeWidth={1.75} />
            </div>
            <div>
              <p
                className="font-mono text-2xl font-semibold tabular-nums tracking-tight"
                style={{ color: isActive ? "var(--primary)" : undefined }}
              >
                {block.time}
              </p>
              <span
                className="text-[11px] font-medium uppercase tracking-[0.18em]"
                style={{ color: phase.hue }}
              >
                {phase.label}
              </span>
            </div>
          </div>

          {isActive && (
            <span className="flex items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
              <span className="size-1.5 rounded-full bg-primary" />
              Now
            </span>
          )}
        </div>

        <div className="preserve-3d mt-4" style={{ transform: open ? undefined : "translateZ(30px)" }}>
          <h3 className="text-balance text-xl font-semibold leading-tight">{block.title}</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">{block.tagline}</p>

          <ul className="mt-4 space-y-1.5">
            {block.points.map((point, i) => {
              const checked = entry.donePoints.includes(i)
              console.log(block.id, i, checked)
              return (
                <li key={point}>
                  <button
                    type="button"
                    onClick={() => togglePoint(selectedDay, block.id, i)}
                    aria-pressed={checked}
                    className={cn(
                      "flex w-full items-start gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm leading-relaxed transition-colors",
                      checked
                        ? "text-muted-foreground line-through decoration-primary/50"
                        : "text-foreground/85 hover:bg-secondary/60",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-md border transition-colors",
                        checked ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary/40",
                      )}
                      style={!checked ? { borderColor: `color-mix(in oklch, ${phase.hue} 45%, transparent)` } : undefined}
                    >
                      {checked && <Check className="size-3.5" strokeWidth={3} />}
                    </span>
                    <span className="text-pretty">{point}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          {/* journal toggle */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className={cn(
              "mt-5 flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-colors",
              open
                ? "border-primary/50 bg-primary/10 text-primary"
                : "border-border bg-secondary/50 text-foreground/80 hover:border-primary/40 hover:text-foreground",
            )}
          >
            <span className="flex items-center gap-2">
              <NotebookPen className="size-4" />
              {open ? "Close journal" : "Reflect & plan"}
            </span>
            {hasJournal && !open && (
              <span className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Check className="size-3.5 text-primary" />
                  {totalDone}/{totalItems}
                </span>
                {entry.thought.trim() && (
                  <span className="size-1.5 rounded-full bg-accent" aria-label="Has a note" />
                )}
              </span>
            )}
          </button>

          {open && <BlockJournal blockId={block.id} accent={phase.hue} />}
        </div>

        <span className="sr-only">
          {block.time} {block.title}. {block.tagline}.
        </span>
      </div>
    </div>
  )
}
