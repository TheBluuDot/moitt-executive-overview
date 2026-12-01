import { useEffect, useState } from "react"

/**
 * The portal is a snapshot: every record is dated relative to 09:12 PKT on
 * 1 Dec 2026. The clock therefore starts there and ticks forward, so countdowns
 * ("next up in 14m") stay truthful instead of drifting away from the data.
 */
export const DEMO_START = new Date("2026-12-01T04:12:00Z") // 09:12 PKT
const PKT_TZ = "Asia/Karachi"

export function useDemoClock() {
  const [elapsed, setElapsed] = useState(0)
  useEffect(() => {
    const t0 = Date.now()
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - t0) / 1000)), 10_000)
    return () => clearInterval(id)
  }, [])

  const now = new Date(DEMO_START.getTime() + elapsed * 1000)
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: PKT_TZ, hour: "2-digit", minute: "2-digit", hour12: false, weekday: "short", day: "numeric", month: "short",
  }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ""

  const [hh, mm] = `${get("hour")}:${get("minute")}`.split(":").map(Number)
  return {
    now,
    minutes: hh * 60 + mm,
    time: `${String(hh).padStart(2, "0")}:${get("minute")}`,
    day: get("day"),
    month: get("month"),
    weekday: get("weekday"),
  }
}

/** Minutes since midnight for an "HH:MM" string. */
export const toMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}
