import { Plugin } from "@opencode/plugin/tui"
import { build } from "./notify.ts"
import { send } from "./send.ts"

export default Plugin.define({
  id: "opencode-popnote.tui",
  setup(ctx) {
    const notify = (type: string, data: unknown) => {
      const note = build(type, data)
      if (note) send(note.title, note.body)
    }
    const offPermission = ctx.data.on("permission.asked", (event) => notify("permission.asked", event.data))
    const offForm = ctx.data.on("form.created", (event) => notify("form.created", event.data))
    return () => {
      offPermission()
      offForm()
    }
  },
})
