import { spawn } from "node:child_process"

// shortcut: notify-send only — the freedesktop.org D-Bus API covers XFCE/KDE/GNOME alike,
// upgrade here (osascript / PowerShell toast) if macOS/Windows support is ever needed
export function send(title: string, body: string): void {
  try {
    const child = spawn("notify-send", ["-a", "PopNote", "-u", "normal", title, body], {
      stdio: "ignore",
      detached: true,
    })
    child.on("error", () => {}) // notify-send missing → silent no-op
    child.unref()
  } catch {
    // silent no-op
  }
}
