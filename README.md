<p align="center">
  <img src="https://raw.githubusercontent.com/matthiasnattke/nina-warning-card/main/images/icon.png" alt="" width="96" height="96">
</p>

# NINA Warning Card

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=nina-warning-card&category=plugin"><img src="https://img.shields.io/badge/Home%20Assistant-Marketplace-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white" alt="Home Assistant Marketplace"></a>
  <a href="https://github.com/matthiasnattke/nina-warning-card/releases/latest"><img src="https://img.shields.io/github/v/release/matthiasnattke/nina-warning-card?style=for-the-badge&label=Release" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/matthiasnattke/nina-warning-card?style=for-the-badge" alt="License"></a>
  <a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a-coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>
</p>

Shows official warnings from the **NINA** integration (German federal warning app: weather service, civil protection, flood centres) for several places at once.

![Preview](images/preview.png)

- The same warning for several places is shown **once**, with all affected places.
- Colour by severity (minor, moderate, severe, extreme), icon by type (storm, thunderstorm, ice, frost, snow, rain, heat, fog, flood, fire).
- Start and end in plain words (“today 18:00”, “tomorrow 06:00”), link to details.
- Hides itself when there is nothing to warn about (or shows a calm line with `show_empty: true`).
- Texts in **all languages of Home Assistant**, following the user's language.

## Installation

### 1. Home Assistant Marketplace (recommended)

1. Click the button below, or open **Settings > Marketplace** and search for **NINA Warning Card**.
2. Click **Download** and confirm.
3. Reload the browser (in the app: pull down to refresh).
4. Edit a dashboard → **Add card** → search for **NINA Warning Card**. It starts with an example config.

<a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=nina-warning-card&category=plugin"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" alt="Open your Home Assistant instance and open this repository in the Marketplace."></a>

> [!TIP]
> Updates then appear under **Settings > Updates**, next to the Home Assistant updates.

### 2. Manual installation

1. Download [`nina-warning-card.js`](https://github.com/matthiasnattke/nina-warning-card/raw/main/nina-warning-card.js) and, for languages other than English and German, [`nina-warning-card-lang.js`](https://github.com/matthiasnattke/nina-warning-card/raw/main/nina-warning-card-lang.js).
2. Copy both to the same folder, `<config>/www/`. Only the first one is added as a resource.
3. **Settings > Dashboards** → ⋮ → **Resources** → add `/local/nina-warning-card.js` as *JavaScript module*.
4. Reload the browser.

Set up the [NINA integration](https://www.home-assistant.io/integrations/nina/) for each place first.

## Options

All common options can be set in the **visual editor**. Only the sensor suffixes (`keys`) still need the code editor. From Home Assistant 2026.6 on, the card is also **suggested** when you add a card *by entity* and pick a warning of the NINA integration.

| Option | Description |
|---|---|
| `places` | List of `{name, prefix, slots}` (required). `prefix` is the part of the entity IDs between `binary_sensor.warning_` and `_1`. `slots` = number of warning slots (default 5) |
| `show_empty` | Show a line when there are no warnings (default: card is hidden) |
| `keys` | Override the sensor suffixes if your entity IDs differ, e.g. `{head: headline, end: expires}` |

The card reads the details from the NINA sensors (`sensor.<prefix>_headline_1`, …) in German or English installations, and falls back to attributes on the binary sensor.

```yaml
type: custom:nina-warning-card
places:
  - name: Hometown
    prefix: hometown_district
  - name: Work
    prefix: city_of_work
```

Tip: put the card at the top of a dashboard and make it visible only while a warning is active, e.g. with a template binary sensor that combines all `binary_sensor.warning_*`.

## Deutsch

Amtliche Warnungen aus der NINA-Integration für mehrere Orte zusammengefasst: gleiche Warnung nur einmal mit allen Orten, Farbe nach Schweregrad, Symbol nach Art, Zeiten in Klartext. Ohne Warnung blendet sich die Karte aus.

## Accessibility and languages

- Everything that can be tapped also works with the keyboard (Tab, Enter, Space) and shows a visible focus.
- Drawings and fields have names for screen readers.
- Animations stop when the system asks for reduced motion.
- Text contrast is checked in the light and dark default theme (WCAG AA).
- Times follow your Home Assistant profile (12 or 24 hours). NINA covers Germany only.
- Texts are available in all 65 languages and variants Home Assistant offers. English and German are maintained by the author; the others were translated by an AI (Claude) and still need a native speaker's eye. **Something sounds odd? [Improving a translation](TRANSLATING.md) takes two minutes and no programming.**

## ☕ Support this project

I build these cards in my free time. If one of them makes your dashboard nicer, you are welcome to buy me a coffee – completely voluntary, and thank you!

<a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>

## License

MIT – see [LICENSE](LICENSE).
