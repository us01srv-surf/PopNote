import assert from "node:assert/strict"
import { build } from "../src/notify.ts"

// permission.asked: message wins, action as fallback
const p = build("permission.asked", { message: "Run deploy script?", action: "bash" })
assert.deepEqual(p, { title: "OpenCode — Permission needed", body: "Run deploy script?" })
assert.equal(build("permission.asked", { action: "edit" })?.body, "edit")
assert.equal(build("permission.asked", {})?.body, "Approval required")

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
