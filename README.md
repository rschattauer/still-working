# still-working

![The still-working line appearing on the message box and drifting while Claude works](docs/demo.gif)

A Claude Code mod that makes it obvious when Claude is working. While a turn runs, a thin
line in Google's blue, red, yellow and green glows on the top edge of the message box,
fading out toward both ends, its colors drifting to the right. It disappears the moment
Claude is idle.

- **Turn running:** the full glow.
- **Waiting on you** (permission prompt, question card): hidden, so a missing line mid-turn means "go check".
- **Only background subagents running:** a dimmer, slower glow.
- **Reduced motion:** the colors stay still. The animation also rests while the window is not focused.
- **Terminal:** a static colored line above the prompt instead.

![The still-working line glowing on the message box in the Claude desktop app](docs/screenshot.png)

## Install

In a Claude Code terminal session:

```
/plugin install still-working --marketplace rschattauer/still-working
```

Answer `y` to add the marketplace, then pick a scope.

In the Claude desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace**
with `rschattauer/still-working`, then **Add plugin**.

## License

MIT
