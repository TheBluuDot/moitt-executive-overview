import { useCallback, useEffect, useRef, useState } from "react"

/** Element width observer — charts render at real pixel sizes so labels never scale oddly. */
export function useMeasure<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T | null>(null)
  const [width, setWidth] = useState(0)
  const setEl = useCallback((node: T | null) => {
    ref.current = node
    if (node) setWidth(node.clientWidth)
  }, [])
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) setWidth(Math.round(e.contentRect.width))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [setEl])
  return { ref: setEl, width }
}
