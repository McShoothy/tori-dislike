# Firefox Add-on listing

## Package

- **Upload file:** `dist/tori-piilottaja-firefox-v0.6.1.zip`
- **Platform:** Firefox desktop
- **Source code package needed:** No. The submitted bundle contains readable source files and no minified third-party code.

## Product details

- **Name:** Tori-piilottaja
- **AMO URL slug suggestion:** `tori-piilottaja`
- **Primary language:** Finnish
- **Firefox categories:** Shopping
- **Summary:** Piilota Tori.fi-ilmoituksia hakutuloksista ja jatka selaamista siitä mihin jäit.

## Description (Finnish)

Tori-piilottaja auttaa siivoamaan Tori.fi-hakutuloksia poistamalla ilmoitukset, joita et halua nähdä uudelleen.

Laajennus lisää Piilota-painikkeen hakutuloksiin ja ilmoitussivuille. Piilotetut ilmoitukset voi poistaa kokonaan näkyvistä tai näyttää sumennettuina. Valikosta voi hakea aiemmin piilotettuja ilmoituksia, palauttaa niitä yksitellen tai avata ilmoituksen ja palauttaa sen samalla.

Kun piilotat ilmoituksen ilmoitussivulta, laajennus yrittää palauttaa sinut takaisin samaan hakunäkymään ja selainhistoriatilaan, jotta selaaminen jatkuu mahdollisimman saumattomasti.

Kaikki tiedot tallennetaan vain selaimen paikalliseen tallennustilaan. Laajennus ei lähetä tietoja ulkoisille palvelimille eikä sisällä analytiikkaa tai mainosseurantaa.

Tori-piilottaja on epävirallinen laajennus, eikä se ole Tori.fi:n tai Vend Marketplaces ASA:n tuottama tai hyväksymä.

## Support and policy

- **Homepage:** https://github.com/McShoothy/tori-dislike
- **Support email:** sam@a-z.fi
- **Support website:** https://github.com/McShoothy/tori-dislike/issues
- **License:** MIT
- **Privacy policy URL:** https://github.com/McShoothy/tori-dislike/blob/main/PRIVACY.md

## Reviewer notes

- The extension runs only on `https://*.tori.fi/*`.
- It stores hidden listing IDs, titles, listing URLs, timestamps, and the selected display mode in local extension storage.
- It does not send or sync data to external services.
- The popup action can open a stored Tori.fi listing in a new tab when the user explicitly clicks "avaa ja palauta".
- Firefox Manifest V3 support is configured with both `background.scripts` and `background.service_worker`, following Mozilla's cross-browser guidance. Firefox uses the background script fallback.

## Screenshots

- Recommended size from Mozilla: `1280x800`
- Existing reusable screenshot asset: `store-assets/screenshot-search.png`
- Capture 2 to 4 screenshots focused on:
  - hide button on a search results card
  - hide action on a listing page
  - popup search and restore flow
  - preserved browsing flow after returning from a listing
