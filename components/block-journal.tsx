"use client"

import { useState } from "react"
import { Plus, X } from "lucide-react"
import { useJournal } from "@/lib/journal-store"
import { cn } from "@/lib/utils"

type Props = {
  blockId: string
  accent: string
}

export function BlockJournal({ blockId, accent }: Props) {
  const { selectedDay, todayKey, getEntry, setThought, addTodo, toggleTodo, removeTodo } =
    useJournal()
  const entry = getEntry(selectedDay, blockId)
  const [draft, setDraft] = useState("")
  const isToday = selectedDay === todayKey

  return (
    <div className="mt-4 space-y-4 rounded-xl border border-border bg-background/60 p-4">
      {!isToday && (
        <p className="rounded-lg bg-secondary/60 px-3 py-2 text-xs text-muted-foreground">
          Viewing {selectedDay}. You can still edit this day&apos;s reflection.
        </p>
      )}

      {/* Thought / reflection */}
      <div>
        <label
          htmlFor={`thought-${blockId}`}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
        >
          Your thoughts
        </label>
        <textarea
          id={`thought-${blockId}`}
          value={entry.thought}
          onChange={(e) => setThought(selectedDay, blockId, e.target.value)}
          rows={3}
          placeholder="What did this feel like? What can you improve tomorrow?"
          className="w-full resize-y rounded-lg border border-border bg-card px-3 py-2.5 text-sm leading-relaxed text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary/60"
        />
      </div>

      {/* To-do list */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Tasks for this block
          </span>
          {entry.todos.length > 0 && (
            <span className="text-xs tabular-nums text-muted-foreground">
              {entry.todos.filter((t) => t.done).length}/{entry.todos.length} done
            </span>
          )}
        </div>

        <ul className="space-y-1.5">
          {entry.todos.map((todo) => (
            <li
              key={todo.id}
              className="group/todo flex items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2"
            >
              <button
                type="button"
                onClick={() => toggleTodo(selectedDay, blockId, todo.id)}
                role="checkbox"
                aria-checked={todo.done}
                aria-label={todo.done ? "Mark as not done" : "Mark as done"}
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                  todo.done ? "border-transparent" : "border-border hover:border-primary/60",
                )}
                style={todo.done ? { backgroundColor: accent } : undefined}
              >
                {todo.done && (
                  <svg viewBox="0 0 24 24" className="size-3.5 text-background" aria-hidden>
                    <path
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </button>
              <span
                className={cn(
                  "flex-1 text-sm leading-snug transition-colors",
                  todo.done ? "text-muted-foreground line-through" : "text-foreground",
                )}
              >
                {todo.text}
              </span>
              <button
                type="button"
                onClick={() => removeTodo(selectedDay, blockId, todo.id)}
                aria-label="Delete task"
                className="shrink-0 rounded-md p-1 text-muted-foreground/60 opacity-0 transition-opacity hover:text-destructive focus:opacity-100 group-hover/todo:opacity-100"
              >
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>

        {/* Add task */}
        <div className="mt-2 flex items-center gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.preventDefault()
                addTodo(selectedDay, blockId, draft)
                setDraft("")
              }
            }}
            placeholder="Add a task and press Enter"
            className="flex-1 rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary/60"
          />
          <button
            type="button"
            onClick={() => {
              addTodo(selectedDay, blockId, draft)
              setDraft("")
            }}
            aria-label="Add task"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-foreground transition-colors hover:border-primary/60 hover:text-primary"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
