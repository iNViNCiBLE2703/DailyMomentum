import { RoutineExperience } from "@/components/routine-experience"

export default function Page() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Ambient 3D backdrop */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        {/* glow top */}
        <div
          className="absolute -top-48 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, oklch(0.8 0.14 78 / 22%), transparent 68%)" }}
        />
        {/* glow left */}
        <div
          className="absolute left-[-10%] top-1/3 h-[460px] w-[520px] rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, oklch(0.72 0.11 205 / 14%), transparent 70%)" }}
        />
        {/* glow bottom */}
        <div
          className="absolute bottom-[-10%] right-[-5%] h-[440px] w-[620px] rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, oklch(0.72 0.11 205 / 16%), transparent 70%)" }}
        />
        {/* top ceiling grid */}
        <div
          className="absolute inset-x-0 top-0 h-[45vh] w-full opacity-[0.4]"
          style={{
            backgroundImage:
              "linear-gradient(oklch(1 0 0 / 7%) 1px, transparent 1px), linear-gradient(90deg, oklch(1 0 0 / 7%) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
            transform: "perspective(600px) rotateX(-62deg)",
            transformOrigin: "top",
            maskImage: "linear-gradient(to bottom, black, transparent)",
            WebkitMaskImage: "linear-gradient(to bottom, black, transparent)",
            animation: "grid-drift 5s linear infinite",
          }}
        />
        {/* perspective grid floor */}
        <div
          className="absolute bottom-0 left-0 h-[55vh] w-full opacity-[0.45]"
          style={{
            backgroundImage:
              "linear-gradient(oklch(1 0 0 / 7%) 1px, transparent 1px), linear-gradient(90deg, oklch(1 0 0 / 7%) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
            transform: "perspective(600px) rotateX(64deg)",
            transformOrigin: "bottom",
            maskImage: "linear-gradient(to top, black, transparent)",
            WebkitMaskImage: "linear-gradient(to top, black, transparent)",
            animation: "grid-drift 5s linear infinite",
          }}
        />
        {/* vignette */}
        <div
          className="absolute inset-0"
          style={{ background: "radial-gradient(120% 80% at 50% 0%, transparent 40%, oklch(0.1 0.01 264 / 60%))" }}
        />
      </div>

      <RoutineExperience />

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        <p>Momentum · Discipline over motivation · Built for the controlled day.</p>
      </footer>
    </main>
  )
}

