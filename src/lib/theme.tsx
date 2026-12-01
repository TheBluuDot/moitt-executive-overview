import { createContext, useContext, useEffect, useMemo, useState } from "react"

type Mode = "light" | "dark" | "system"
type Resolved = "light" | "dark"
type Ctx = { mode: Mode; resolved: Resolved; setMode: (m: Mode) => void; toggle: () => void }

const ThemeCtx = createContext<Ctx | null>(null)

const KEY = "moitt.theme"

/** Resolve a mode to a concrete theme and commit it to the document. */
function commit(mode: Mode): Resolved {
  const resolved: Resolved = mode === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : mode
  document.documentElement.classList.toggle("dark", resolved === "dark")
  document.documentElement.style.colorScheme = resolved
  return resolved
}

const storedMode = (): Mode => (localStorage.getItem(KEY) as Mode) || "system"

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // The inline boot script in index.html has already applied the correct class,
  // so initial state is read from the DOM rather than re-applied in an effect.
  const [mode, setMode] = useState<Mode>(storedMode)
  const [resolved, setResolved] = useState<Resolved>(() => (document.documentElement.classList.contains("dark") ? "dark" : "light"))

  const value = useMemo<Ctx>(() => {
    const set = (next: Mode) => {
      localStorage.setItem(KEY, next)
      setMode(next)
      setResolved(commit(next))
    }
    return { mode, resolved, setMode: set, toggle: () => set(resolved === "dark" ? "light" : "dark") }
  }, [mode, resolved])

  // Only external system changes need an effect: the OS theme, while following it.
  useEffect(() => {
    if (mode !== "system") return
    const mql = matchMedia("(prefers-color-scheme: dark)")
    const onChange = () => setResolved(commit("system"))
    mql.addEventListener("change", onChange)
    return () => mql.removeEventListener("change", onChange)
  }, [mode])

  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components -- hook belongs with its provider
export function useTheme() {
  const c = useContext(ThemeCtx)
  if (!c) throw new Error("useTheme must be used inside ThemeProvider")
  return c
}
