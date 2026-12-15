export function startContrackInspector() {
  if ((window as any).__contrackInjected) return
  ;(window as any).__contrackInjected = true

  let activePort: chrome.runtime.Port | null = null

  const getEffectiveBackgroundColor = (el: HTMLElement | null): string => {
    let current = el
    while (current) {
      const bg = window.getComputedStyle(current).backgroundColor
      if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") return bg
      current = current.parentElement
    }
    return "rgb(255, 255, 255)"
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (!activePort) return
    const target = e.target as HTMLElement
    if (!target) return

    try {
      activePort.postMessage({
        action: "hoverColorsDetected",
        payload: {
          textColor: window.getComputedStyle(target).color,
          backgroundColor: getEffectiveBackgroundColor(target)
        }
      })
    } catch {
      cleanup()
    }
  }

  const cleanup = () => {
    activePort = null
    document.removeEventListener("mousemove", handleMouseMove)
    document.body.style.cursor = "default"
  }

  chrome.runtime.onConnect.addListener((port) => {
    if (port.name === "popup-inspect-connection") {
      activePort = port
      document.addEventListener("mousemove", handleMouseMove)
      document.body.style.cursor = "crosshair"
      port.onDisconnect.addListener(cleanup)
    }
  })
}
