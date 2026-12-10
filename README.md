# PopNote

Desktop notifications for [OpenCode](https://opencode.ai) when a **permission prompt** or a **question** needs your
attention.

## Why

OpenCode's built-in desktop notifications are delivered *through the terminal emulator* (kitty's OSC 99 protocol with
an OSC 777 fallback). Terminals based on VTE — xfce4-terminal, GNOME Terminal, and most stock Linux desktop terminals —
implement neither, so the notifications are silently discarded no matter what you configure. Your notification daemon
is fine; the delivery path isn't.

PopNote takes the other route: it subscribes to OpenCode's events inside the TUI and talks straight to the
freedesktop.org D-Bus notification API via `notify-send`. XFCE, KDE, and GNOME all ship a compatible daemon
(xfce4-notifyd, Plasma's notification service, GNOME Shell), so one code path covers every major Linux desktop. Zero
npm dependencies.

## Install

1. Clone this repo somewhere permanent, e.g. `~/Work/PopNote`.
2. Add it to `~/.config/opencode/cli.json`:

```jsonc
{
  "plugins": ["/home/you/Work/PopNote"],
  "attention": {
    // disable the built-in (broken on VTE) notification path — the sound keeps working
    "notifications": false,
    "sound": true
  }
}
```

3. Save — OpenCode reloads plugins live, no restart needed.

Requires `notify-send` (package `libnotify-bin` / `libnotify`, installed by default on XFCE, KDE, GNOME).

## What it notifies

| Event | Title | Body |
| --- | --- | --- |
| `permission.asked` | OpenCode — Permission needed | the permission request's message (falls back to the action) |
| `form.created` with `metadata.kind === "question"` | OpenCode — Question | first field description/title, then form title |

Everything else is ignored. Notifications fire regardless of terminal focus.

## Development

```sh
node test/notify.test.ts   # pure message-builder tests
```

`src/notify.ts` is the pure event→notification mapping (tested); `src/send.ts` is the platform layer — extend it there
for macOS (`osascript`) or Windows (PowerShell toast) if ever needed; `src/tui.ts` wires the two together.

## License

MIT
