# Tori-piilottaja

A Chrome extension to hide listings on Tori.fi so unwanted items do not keep appearing in your searches.

## Features

* Hide listings from search grids or item pages.
* Choose between removing items or blurring them.
* Return to the exact search/history location after hiding an item.
* Undo the last hide action.
* Manage and search hidden items, or open and unhide them from the extension popup.
* Store all data locally in Chrome; the extension does not send listing data to a server.

## Installation

1. Download or clone this repository.
2. Go to `chrome://extensions/` in Chrome.
3. Enable Developer mode in the top right.
4. Click Load unpacked and select this directory.

## Development

This is a Chrome Manifest V3 extension. No build step is required. Run the checks with:

```sh
npm test
npm run check
npm run build
npm run build:firefox
```

The automated tests cover URL recognition and storage record validation. The extension is intentionally limited to HTTPS Tori.fi listing URLs and currently has a Finnish interface.

## Permissions

The extension uses `storage` to save hidden listing IDs, titles, URLs, timestamps, and the display mode locally. Its content script is limited to HTTPS Tori.fi pages.

## Privacy

See the public [privacy policy](PRIVACY.md). The Chrome Web Store URL is recorded in [STORE_LISTING.md](STORE_LISTING.md).

Release metadata and dashboard declarations are documented in [STORE_LISTING.md](STORE_LISTING.md). `npm run build` creates the exact Chrome Web Store ZIP in `dist/`.

Firefox release notes and AMO listing copy live in [FIREFOX_LISTING.md](FIREFOX_LISTING.md). `npm run release:check:firefox` validates the Firefox manifest assumptions, builds a Firefox-specific upload ZIP, and runs Mozilla's `web-ext` linter against that staged package.

## License

[MIT](LICENSE)
