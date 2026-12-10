# PopNote

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Platform: Linux](https://img.shields.io/badge/platform-Linux-lightgrey.svg)

Desktop notifications for [OpenCode](https://opencode.ai) when a **permission prompt** or a **question** needs your
attention — delivered through the freedesktop.org notification API, so they actually appear on every major Linux
desktop.

## Why

OpenCode's built-in desktop notifications are delivered *through the terminal emulator* (kitty's OSC 99 protocol with
an OSC 777 fallback). Terminals based on VTE — xfce4-terminal, GNOME Terminal, and most stock Linux desktop terminals —
implement neither, so the notifications are silently discarded no matter what you configure. Your notification daemon
is fine; the delivery path isn't.

PopNote takes the other route: it subscribes to OpenCode's events inside the TUI and talks straight to the
freedesktop.org D-Bus notification API via `notify-send`. XFCE, KDE, and GNOME all ship a compatible daemon
(xfce4-notifyd, Plasma's notification service, GNOME Shell), so one code path covers every major Linux desktop.

## Features

- **Permission prompts** — shows the command or file being approved, not just an action name
- **Questions** — the agent's question text, straight from the question form
- **Short by design** — bodies are collapsed to a single truncated line, so popups stay small
- **Custom icon** — a note-and-pen icon on every notification
- **Zero runtime dependencies** beyond `notify-send`

## Install

Requires `notify-send` (package `libnotify-bin` / `libnotify` — installed by default on XFCE, KDE, GNOME).

1. Add the plugin to your OpenCode config (`opencode.json` / `opencode.jsonc`, globally or per project):

```jsonc
{
  "plugins": ["opencode-popnote"]
}
```

2. Optionally disable the built-in terminal-protocol path in `~/.config/opencode/cli.json` — on VTE terminals it
   shows nothing anyway, but on kitty/ghostty it would double up with PopNote (the sound keeps working either way):

```jsonc
{
  "attention": {
    "notifications": false,
    "sound": true
  }
}
```

3. Save — OpenCode reloads plugins live, no restart needed.

Installing from a local checkout instead? Use the directory path as the plugin entry:
`"plugins": ["/home/you/Work/PopNote"]`.

## What it notifies

| Event | Title | Body |
| --- | --- | --- |
| `permission.asked` | OpenCode — Permission needed | the permission request's message, falling back to the requested resource (command / file), then the action |
| `form.created` with `metadata.kind === "question"` | OpenCode — Question | first field's description/title, then the form title |

Everything else is ignored. Bodies are whitespace-collapsed and capped at 120 characters, so a 60-line shell command
still produces a one-line popup.

## Development

```sh
npm test   # pure event→notification mapping tests
```

`src/notify.ts` is the pure event→notification mapping (tested); `src/send.ts` is the platform layer — extend it
there for macOS (`osascript`) or Windows (PowerShell toast) if ever needed; `src/tui.ts` wires the two together. The
icon lives in `assets/`.

## License

MIT
