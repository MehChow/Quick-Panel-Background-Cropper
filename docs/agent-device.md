# Agent-device

## Wireless setup for QPBC Dev

Use the same trusted local network for the phone and PC. Ethernet on the
PC is fine if both devices can reach each other. With a VPN, verify the
route to the phone and test its specific debugging endpoint. Keep the VPN
and firewall enabled. Use ADB reverse for Metro so the phone does not need
to reach a VPN adapter address.

1. On the unlocked phone, enable **Developer options → Wireless debugging**.
   Allow this trusted network. If this PC is paired, skip pairing.
2. Otherwise choose **Pair device with pairing code**. In a local terminal
   use `adb pair IP:PAIRING_PORT` and enter the code at the prompt. Keep it
   out of chat, commands, logs and tickets.
3. Read **IP address & port** on the main Wireless debugging screen. This is
   the connection endpoint and can change. Set `$env:QPBC_SERIAL` to that
   value for this session. Run `adb connect $env:QPBC_SERIAL` and verify
   `adb -s $env:QPBC_SERIAL get-state` returns `device`. Verify the model before
   targeting QPBC Dev. Never reuse a stale endpoint for an unidentified device.
4. Use `adb -s $env:QPBC_SERIAL reverse --list` to check existing mappings.
   When regular Metro uses 8081, add a missing mapping with
   `adb -s $env:QPBC_SERIAL reverse --no-rebind tcp:8081 tcp:8081`.
   The [screenshot runner](screenshot-reference.md) manages 8173 and 8174
   itself. Avoid system-wide ADB resets and preserve pre-existing tunnels.
5. Use the installed agent-device CLI with an isolated session. For regular
   development, select only `com.meh_chow.quickpanelbackgroundcropper.dev`.
   Use project fixtures. Keep personal screenshots, logs, serials, LAN
   addresses and pairing details out of commits and public issues.

Ask for help with unlocking, a system consent prompt, loss of connectivity
or a manual integration check when necessary. No broad Gallery access or
unrelated phone permissions are required for the fixture journeys. The user
can turn off wireless debugging after a session or forget the PC to revoke pairing.
See [Android wireless debugging](https://developer.android.com/tools/adb#wireless).

## App automation

Use agent-device only for app/device automation tasks. For a normal app-driving task, start immediately. Do not probe first with `--help`, `--version`, `devices`, `appstate`, `snapshot`, or `screenshot`; open the requested app in the foreground and continue from its initial interactive snapshot. For TV, Fire TV, or Vega OS tasks, read `agent-device help tv`. For exploratory QA, read `agent-device help dogfood`. For logs, network, audio, traces, or runtime failures, read `agent-device help debugging`. For React Native component trees, props/state/hooks, slow renders, or rerenders, read `agent-device help react-devtools`. For React Native JavaScript heap growth, heap snapshots, allocation hotspots, or retained-object leaks, read `agent-device help cdp`. For React Native apps, overlays, Metro/Fast Refresh blockers, and routing to React DevTools or debugging evidence, read `agent-device help react-native`.

Use MCP tools or the CLI in the integrated terminal. If `agent-device` is not on PATH but the user installed it globally in another shell, resolve the command the same way the user would from a normal terminal session and run that absolute path instead. This may require inspecting shell startup behavior or package-manager/global bin locations; do not assume the agent process `PATH` is the user's `PATH`. Do not silently fall back to `npx -y agent-device@latest`; ask or use an exact version. MCP exposes structured tools backed by the agent-device client; it does not expose generic shell execution. Prefer `open -> snapshot -i -> act -> re-snapshot -> verify -> close` where the target supports capture and selectors; otherwise follow target-specific help. Use current refs such as `@e3` for exploration and selectors for durable replay. Keep mutating commands against one session serial. Capture screenshots, logs, network, audio, perf, traces, recordings, and `.ad` replay scripts only when they add evidence.
