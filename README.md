# dsh-division-ui

A The Division (全境封锁) interface skin for DeepSeek Harness: SHD instrumentation over the whole
session view, a Manhattan street chart behind the transcript, and a boot sequence on startup.

![Session view: the SHD street chart behind the transcript](screenshots/session.png)

## Screenshots

| Startup sequence | Settings page |
| --- | --- |
| ![Boot sequence: identity check and the SHD ring](screenshots/startup.png) | ![Skin settings: city, accent, ledger card](screenshots/settings.png) |

![Home view: welcome banner, sidebar brand, SHD ledger card](screenshots/home.png)

## What it does

| Area | Effect |
| --- | --- |
| Palette | Re-maps the DSH token layer to the SHD greys, paper, and signal orange |
| Chart | An animated street chart behind the session, selectable from 25 cities, with a dimmer |
| Marks | A reticle that walks the chart's ink, plus drifting skull markers |
| Chrome | Brand mark and wordmark in the sidebar, an operations ledger card in the footer |
| Hero | Greeting that types itself, with a dial that rotates under the workspace picker |
| Startup | A boot sequence: typed log, ring progress with a percentage readout, agent identity |
| Settings | Its own page under Settings: 全境封锁皮肤设置 |

Everything is switchable from that settings page: animations, the ledger card, city, accent colour,
chart brightness, user name, agent id, and the startup sequence's playback rule.

## Compatibility

* DeepSeek Harness **0.2.2-rc.5** on the official Desktop app: tested (2026-12-07).
* DSH Web and the official Desktop app share the same Web client, so the skin is expected to work
  in both; only the Desktop build above has been run.
* Other DSH versions are untested. The package declares no `engines.dsh`, so DSH does not refuse to
  install it elsewhere — check the settings page after installing.

## Install

The package is plain ESM with the browser half already bundled (`client.js`), so it needs **no build
step and no `allowBuilds` approval**.

Desktop app, from a terminal:

```bat
dsh plugin --profile desktop add github:Resonanz-3217/dsh-division-ui
```

DSH Web:

```sh
dsh plugin --profile web add github:Resonanz-3217/dsh-division-ui
```

From a local checkout:

```bat
dsh plugin --profile desktop add D:\path\to\dsh-division-ui
```

Or open **Plugins → Add plugin** in the Desktop app and paste the repository or directory path.
Then restart the app. The settings page appears as 全境封锁皮肤设置.

## Preferences

Stored in `localStorage` under `dsh.division.prefs`, applied live through a
`dsh-division-prefs` event. The host `Config` schema exists so the plugin can declare defaults, but
the panel writes to storage directly.

## Layout notes

* The chart is painted by the theme's own layer at `z-index:-1`; the transcript stays above it.
* The reticle and marker layers build their ink mask from the chart that is on screen, so switching
  city moves the marks onto that city's streets.
* Accent changes retint the token layer, the chart, the brand ring, and the dial art.

## Files

```
index.js            host half: Config schema
client.js           browser half: palette, artwork, layers, settings, startup sequence
cordis.patch.yml    bundle row
screenshots/        the four screenshots above, as captured
docs/maps/          the 25 city charts, dark and light, as shipped sources
docs/*.png          dial, ring, plate, skull and reticle art (embedded in client.js at build time)
```

## License

MIT — see [LICENSE](LICENSE).
