import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import { build } from "../src/notify.ts"
import { ICON } from "../src/send.ts"

// notification icon ships with the repo and resolves from the module path
assert.ok(existsSync(ICON), "icon asset missing")

// permission.asked: message wins, action as fallback
const p = build("permission.asked", { message: "Run deploy script?", action: "bash" })
assert.deepEqual(p, { title: "OpenCode — Permission needed", body: "Run deploy script?" })
assert.equal(build("permission.asked", { action: "edit" })?.body, "edit")
assert.equal(build("permission.asked", { action: "shell", resources: ["echo probe-1"] })?.body, "echo probe-1")
assert.equal(build("permission.asked", { action: "question", resources: ["*"] })?.body, "question")
assert.equal(build("permission.asked", {})?.body, "Approval required")

// bodies are collapsed to a single short line (long heredocs made full-screen popups)
const long = build("permission.asked", { action: "shell", resources: ["python3 - <<'EOF'\n" + "line\n".repeat(60) + "EOF"] })
assert.ok(long!.body.length <= 120, "body not truncated")
assert.ok(!/\n/.test(long!.body), "body still has newlines")
assert.ok(long!.body.endsWith("…"), "truncation marker missing")
assert.equal(
  build("form.created", { form: { title: "Q", metadata: { kind: "question" }, fields: [{ description: "  a\n\n b  " }] } })
    ?.body,
  "a b",
)

// question forms: field description → field title → form title
const q = build("form.created", {
  form: { title: "Pick", metadata: { kind: "question" }, fields: [{ key: "c", description: "Favorite color?" }] },
})
assert.equal(q?.title, "OpenCode — Question")
assert.equal(q?.body, "Favorite color?")
assert.equal(
  build("form.created", { form: { title: "Pick one", metadata: { kind: "question" }, fields: [{ title: "Color" }] } })
    ?.body,
  "Color",
)
assert.equal(build("form.created", { form: { title: "Pick one", metadata: { kind: "question" } } })?.body, "Pick one")

// non-question forms and unknown events are ignored
assert.equal(build("form.created", { form: { title: "Deploy", metadata: { kind: "deploy" } } }), null)
assert.equal(build("form.created", { form: { title: "No metadata" } }), null)
assert.equal(build("form.created", {}), null)
assert.equal(build("session.completed", {}), null)

console.log("ok - all assertions passed")
