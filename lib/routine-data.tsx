import type { LucideIcon } from "lucide-react"
import {
  Sunrise,
  GlassWater,
  Dumbbell,
  Brain,
  UtensilsCrossed,
  Users,
  PenTool,
  BookOpen,
  Soup,
  Sofa,
  MoonStar,
} from "lucide-react"

export type Phase =
  | "ignition"
  | "movement"
  | "deepwork"
  | "connect"
  | "nourish"
  | "unwind"

export type RoutineBlock = {
  id: string
  /** minutes from midnight this block begins */
  start: number
  time: string
  title: string
  tagline: string
  icon: LucideIcon
  phase: Phase
  points: string[]
}

export const phaseMeta: Record<Phase, { label: string; hue: string }> = {
  ignition: { label: "Ignition", hue: "oklch(0.8 0.14 78)" },
  movement: { label: "Movement", hue: "oklch(0.75 0.17 145)" },
  deepwork: { label: "Deep Work", hue: "oklch(0.72 0.11 205)" },
  connect: { label: "Connect", hue: "oklch(0.78 0.13 300)" },
  nourish: { label: "Nourish", hue: "oklch(0.78 0.15 45)" },
  unwind: { label: "Unwind", hue: "oklch(0.62 0.06 264)" },
}

export const routine: RoutineBlock[] = [
  {
    id: "wake",
    start: 390, // 6:30 AM
    time: "6:30",
    title: "Ignition",
    tagline: "No phone. Light, water, movement — in that order.",
    icon: Sunrise,
    phase: "ignition",
    points: [
      "Sunlight or bright light within 5 minutes of waking",
      "16oz water before any caffeine",
      "No screens for the first 20 minutes",
    ],
  },
  {
    id: "hydrate-move",
    start: 420, // 7:00 AM
    time: "7:00",
    title: "Activation",
    tagline: "Wake the body before you wake the mind.",
    icon: GlassWater,
    phase: "ignition",
    points: ["5 minutes mobility or stretching", "Cold shower or face splash", "Make the bed"],
  },
  {
    id: "workout",
    start: 450, // 7:30 AM
    time: "7:30",
    title: "Train",
    tagline: "Move your body while willpower is highest.",
    icon: Dumbbell,
    phase: "movement",
    points: ["45–60 min training block", "Track today's lift or session", "Protein within 60 minutes after"],
  },
  {
    id: "deep-work-1",
    start: 570, // 9:30 AM
    time: "9:30",
    title: "Deep Work I",
    tagline: "Your best hours. Protect them like they're sacred.",
    icon: Brain,
    phase: "deepwork",
    points: [
      "Phone in another room, notifications off",
      "Single most important task first",
      "No meetings booked before noon",
    ],
  },
  {
    id: "lunch",
    start: 720, // 12:00 PM
    time: "12:00",
    title: "Refuel",
    tagline: "Eat like it's fuel, not entertainment.",
    icon: UtensilsCrossed,
    phase: "nourish",
    points: ["Protein + vegetables on the plate", "Eat away from your screen", "5 minute walk after eating"],
  },
  {
    id: "connect",
    start: 780, // 1:00 PM
    time: "1:00",
    title: "Connect",
    tagline: "Meetings, messages, and people — batched here.",
    icon: Users,
    phase: "connect",
    points: ["Process inbox and messages", "Team syncs and calls", "Say one genuine thank you"],
  },
  {
    id: "deep-work-2",
    start: 870, // 2:30 PM
    time: "2:30",
    title: "Deep Work II",
    tagline: "Second wave. Smaller window, same intensity.",
    icon: PenTool,
    phase: "deepwork",
    points: ["Pick up the second priority task", "One focused block, no multitasking", "Close loops before you stop"],
  },
  {
    id: "learn",
    start: 990, // 4:30 PM
    time: "4:30",
    title: "Sharpen",
    tagline: "Invest in the version of you that shows up tomorrow.",
    icon: BookOpen,
    phase: "connect",
    points: ["20 minutes of reading or learning", "Review today's wins and misses", "Plan tomorrow's top 3"],
  },
  {
    id: "dinner",
    start: 1110, // 6:30 PM
    time: "6:30",
    title: "Wind Toward Dinner",
    tagline: "Slow down. The work day is closed.",
    icon: Soup,
    phase: "nourish",
    points: ["Cook or share a real meal", "Phones off the table", "No work talk after 7"],
  },
  {
    id: "downtime",
    start: 1200, // 8:00 PM
    time: "8:00",
    title: "Earned Downtime",
    tagline: "Rest on purpose — this is not wasted time.",
    icon: Sofa,
    phase: "unwind",
    points: ["Do something with zero productivity value", "Dim the lights", "Screens on low brightness / night mode"],
  },
  {
    id: "wind-down",
    start: 1320, // 10:00 PM
    time: "10:00",
    title: "Wind Down",
    tagline: "Set tomorrow's version of you up to win.",
    icon: MoonStar,
    phase: "unwind",
    points: ["Lay out clothes / prep for tomorrow", "No screens 30 min before bed", "Lights out by 10:30"],
  },
]
