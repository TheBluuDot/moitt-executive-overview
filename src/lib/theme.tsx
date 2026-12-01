import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"

type Mode = "light" | "dark" | "system"
type Ctx = { mode: Mode; resolved: "light" | "dark"; setMode: (m: Mode) => void; toggle: () => void }
const ThemeCtx = createContext<Ctx | null>(null)

const KEY = "moitt.theme"

function apply(mode: Mode): "light" | "dark" {
  const mql = window.matchMedia("(prefers-color-scheme: dark)")
  const resolved = mode === "system" ? (mql.matches ? "dark" : "light") : mode
  document.documentElement.classList.toggle("dark", resolved === "dark")
  document.documentElement.style.colorScheme = resolved
  return resolved
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<Mode>(() => (localStorage.getItem(KEY) as Mode) || "system")
  const [resolved, setResolved] = useState<"light" | "dark">(() => (document.documentElement.classList.contains("dark") ? "dark" : "light"))

  const setMode = useCallback((m: Mode) => {
    localStorage.setItem(KEY, m)
    setModeState(m)
    setResolved(apply(m))
  }, [])

  useEffect(() => {
    setResolved(apply(mode))
    const mql = window.matchMedia("(prefers-color-scheme: dark)")
    const on = () => mode === "system" && setResolved(apply("system"))
    mql.addEventListener("change", on)
    return () => mql.removeEventListener("change", on)
  }, [mode])

  const value = useMemo<Ctx>(
    () => ({ mode, resolved, setMode, toggle: () => setMode(resolved === "dark" ? "light" : "dark") }),
    [mode, resolved, setMode],
  )
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>
}

export function useTheme() {
  const c = useContext(ThemeCtx)
  if (!c) throw new Error("useTheme outside ThemeProvider")
  return c
}
