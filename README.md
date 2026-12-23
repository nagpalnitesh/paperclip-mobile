# Pocket Board by Pixxmo

A small Expo / React Native app for your own Paperclip instance. It shows the upstream web UI in a native WebView, not a rebuilt dashboard. On-device storage contains the configured server address; the normal website session is managed by the WebView. The wrapper does not collect your password or API keys. An MIT-licensed Pixxmo project. Pocket Board is an unofficial companion and is not affiliated with Paperclip.

## What runs where?

- **Host (Mac, PC or VPS):** Your existing authenticated Paperclip server, database and agent runtimes. Keep the service and runners on their host.
- **Phone (iOS or Android):** The wrapper, which connects to the server's final HTTPS origin and loads its existing sign-in and UI.
- **Not included:** A local Node/DB server on the phone, new API endpoints, background agents, push notifications, mobile-specific task screens, or app-store publication.

This keeps the interface a wrapper like the desktop project, but differs in deployment: the desktop app bundles Node and the Paperclip server, whereas the phone uses a separate server.

## Try it on your iPhone

1. Ensure Paperclip is running in **authenticated, private** mode and your phone can open its final HTTPS address in Safari. A private VPN such as Tailscale with HTTPS is an option. Do not expose unauthenticated local-trusted mode or forward it to the public internet. Use the final trusted hostname, not localhost or a URL requiring redirects.
2. Extract this source on a development machine. Use Node 22.13+ or 24, then run `npm ci` and `npx expo start` with phone and computer reachable on the same network. Open the QR in a compatible Expo Go or use a development build following Expo's instructions for SDK 58.
3. In Pocket Board, enter the **HTTPS origin only**, tap **Connect**, and sign in on Paperclip. Open a company and check its issues or agents. Background and reopen the app, then test that the session behaves as expected for your setup. Paperclip's own sign-out controls the session. **Server** changes the address, not your Paperclip sign-in.
4. If your deployment relies on a sign-in provider hosted on a different origin, the wrapper blocks that navigation. Use the browser fallback for now; it does not transfer the browser session into the app. A native auth-session integration would require its own work and testing.

## Checks

- `npm run typecheck`
- `npm test`
- `npm run export:mobile` (JavaScript bundles, not signed native binaries)
- `npm run export:web` (setup preview; the browser does not embed Paperclip)

The app rejects non-HTTPS origins and uses an exact-origin check for top-level navigation. This is not a restriction on the trusted website's subresources, JavaScript or capabilities; only connect to instances you trust. No native device, live sign-in, uploads/downloads, or store review is covered by these local checks.

For phone access without installing this project, see the [upstream discussion on using the browser/PWA](https://github.com/paperclipai/paperclip/discussions/750).
References: [Paperclip deployment modes](https://github.com/paperclipai/paperclip/blob/master/docs/deploy/deployment-modes.md), [desktop wrapper architecture](https://github.com/aronprins/paperclip-desktop), [Expo start guide](https://docs.expo.dev/get-started/start-developing/), [Apple review guideline 4.2](https://developer.apple.com/app-store/review/guidelines/#minimum-functionality).

## Contribute

Start with `npm ci`, `npm run typecheck` and `npm test`. Keep changes scoped to the shell. For a bug report, include the phone OS, Paperclip version, expected behavior and reproduction steps on a test instance. Never attach credentials, session cookies, internal hostnames, or private workspace data. See [LICENSE](LICENSE).
