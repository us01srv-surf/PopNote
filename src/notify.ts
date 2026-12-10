// Pure mapping from OpenCode events to a desktop notification. No I/O so it stays testable.

export interface PopNote {
  title: string
  body: string
}

interface PermissionAsked {
  message?: string
  action?: string
  resources?: string[]
}

interface Form {
  title?: string
  metadata?: { kind?: string }
  fields?: { title?: string; description?: string }[]
}

export function build(type: string, data: unknown): PopNote | null {
  // one line, one screen-line: newlines and overlong commands made popups nearly full-height
  const short = (s: string) => {
    const one = s.replace(/\s+/g, " ").trim()
    return one.length > 120 ? one.slice(0, 119) + "…" : one
  }
  if (type === "permission.asked") {
    const d = data as PermissionAsked
    return {
      title: "OpenCode — Permission needed",
      body: short(d.message || d.resources?.find((r) => r !== "*") || d.action || "Approval required"),
    }
  }
  if (type === "form.created") {
    const form = (data as { form?: Form }).form
    if (form?.metadata?.kind !== "question") return null
    const field = form.fields?.[0]
    return {
      title: "OpenCode — Question",
      body: short(field?.description || field?.title || form.title || "The agent asked a question"),
    }
  }
  return null
}
