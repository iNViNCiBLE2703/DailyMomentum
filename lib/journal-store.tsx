"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { routine } from "@/lib/routine-data"

export type TodoItem = {
  id: string
  text: string
  done: boolean
}

export type JournalEntry = {
  donePoints: number[]
  todos: TodoItem[]
  thought: string
}

type DayEntries = Record<string, JournalEntry>
type Store = Record<string, DayEntries>

const STORAGE_KEY = "momentum-journal-v1"

const EMPTY_ENTRY: JournalEntry = { donePoints: [], todos: [], thought: "" }

function emptyEntry(): JournalEntry {
  return { donePoints: [], todos: [], thought: "" }
}

/** Format a Date as a stable local YYYY-MM-DD key. */
export function dayKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function loadStore(): Store {
  if (typeof window === "undefined") return {}
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === "object") return parsed as Store
    return {}
  } catch {
    return {}
  }
}

function saveStore(store: Store) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  } catch {
    // ignore quota / serialization errors
  }
}

export function dayStats(store: Store, day: string) {
  const entries = store[day]

  let done = 0
  let total = 0
  let thoughts = 0
  let touched = false

  for (const block of routine) {
    const entry = entries?.[block.id]
    total += block.points.length
    if (!entry) continue

    const donePoints = entry.donePoints.filter((i) => i >= 0 && i < block.points.length)
    done += donePoints.length
    total += entry.todos.length
    done += entry.todos.filter((t) => t.done).length

    if (entry.thought.trim().length > 0) thoughts += 1

    if (donePoints.length > 0 || entry.todos.length > 0 || entry.thought.trim().length > 0) {
      touched = true
    }
  }

  const ratio = total > 0 ? done / total : 0

  return { done, total, thoughts, touched, ratio }
}

type JournalContextValue = {
  store: Store
  ready: boolean
  todayKey: string
  selectedDay: string
  setSelectedDay: (day: string) => void
  getEntry: (day: string, blockId: string) => JournalEntry
  togglePoint: (day: string, blockId: string, pointIndex: number) => void
  setThought: (day: string, blockId: string, text: string) => void
  addTodo: (day: string, blockId: string, text: string) => void
  toggleTodo: (day: string, blockId: string, todoId: string) => void
  removeTodo: (day: string, blockId: string, todoId: string) => void
}

const JournalContext = createContext<JournalContextValue | null>(null)

export function JournalProvider({ children }: { children: ReactNode }) {
  const todayKey = useMemo(() => dayKey(new Date()), [])
  const [store, setStore] = useState<Store>({})
  const [ready, setReady] = useState(false)
  const [selectedDay, setSelectedDay] = useState(todayKey)
useEffect(() => {
  console.log("===== LOADING STORE =====")

  const data = loadStore()

  console.log("Loaded:", data)

  setStore(data)
  setReady(true)

  console.log("=========================")
}, [])

useEffect(() => {
  if (!ready) return

  console.log("Saving...")
  console.log(store)

  saveStore(store)

  console.log(
    "Saved value:",
    localStorage.getItem(STORAGE_KEY)
  )
}, [store, ready])
  const getEntry = useCallback(
    (day: string, blockId: string): JournalEntry => {
      return store[day]?.[blockId] ?? EMPTY_ENTRY
    },
    [store],
  )

  const updateEntry = useCallback(
  (
    day: string,
    blockId: string,
    updater: (entry: JournalEntry) => JournalEntry
  ) => {
    setStore((prev) => {
      console.log("Previous store:", prev);

      const dayEntries = prev[day] ?? {};
      const current = dayEntries[blockId] ?? emptyEntry();

      const next = updater(current);

      const newStore = {
        ...prev,
        [day]: {
          ...dayEntries,
          [blockId]: next,
        },
      };

      console.log("New store:", newStore);

      return newStore;
    });
  },
  [],
);
  const togglePoint = useCallback(
  (day: string, blockId: string, pointIndex: number) => {
    console.log("togglePoint fired");
    console.log(day, blockId, pointIndex);

    updateEntry(day, blockId, (entry) => {
      console.log("Current entry:", entry);

      const has = entry.donePoints.includes(pointIndex);

      return {
        ...entry,
        donePoints: has
          ? entry.donePoints.filter((i) => i !== pointIndex)
          : [...entry.donePoints, pointIndex],
      };
    });
  },
  [updateEntry],
);

  const setThought = useCallback(
    (day: string, blockId: string, text: string) => {
      updateEntry(day, blockId, (entry) => ({ ...entry, thought: text }))
    },
    [updateEntry],
  )

  const addTodo = useCallback(
    (day: string, blockId: string, text: string) => {
      const trimmed = text.trim()
      if (!trimmed) return
      updateEntry(day, blockId, (entry) => ({
        ...entry,
        todos: [
          ...entry.todos,
          { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, text: trimmed, done: false },
        ],
      }))
    },
    [updateEntry],
  )

  const toggleTodo = useCallback(
    (day: string, blockId: string, todoId: string) => {
      updateEntry(day, blockId, (entry) => ({
        ...entry,
        todos: entry.todos.map((t) => (t.id === todoId ? { ...t, done: !t.done } : t)),
      }))
    },
    [updateEntry],
  )

  const removeTodo = useCallback(
    (day: string, blockId: string, todoId: string) => {
      updateEntry(day, blockId, (entry) => ({
        ...entry,
        todos: entry.todos.filter((t) => t.id !== todoId),
      }))
    },
    [updateEntry],
  )

  const value: JournalContextValue = {
    store,
    ready,
    todayKey,
    selectedDay,
    setSelectedDay,
    getEntry,
    togglePoint,
    setThought,
    addTodo,
    toggleTodo,
    removeTodo,
  }

  return <JournalContext.Provider value={value}>{children}</JournalContext.Provider>
}

export function useJournal() {
  const ctx = useContext(JournalContext)
  if (!ctx) throw new Error("useJournal must be used within a JournalProvider")
  return ctx
}
