# Safari App Store listing

## Package

- **Project:** `safari-app/Tori-piilottaja/Tori-piilottaja.xcodeproj`
- **App name:** `Tori-piilottaja`
- **Bundle identifier:** `com.mcshoothy.toripiilottaja`
- **Platform:** macOS only
- **Extension type:** Safari Web Extension wrapped in a macOS app

## Why macOS-only

This release is intentionally macOS-only to keep Safari submission scope small:

- one App Store platform instead of macOS + iPhone + iPad
- Mac screenshots only
- no iOS-specific permission and UI review surface

## App Store copy

- **Name:** Tori-piilottaja
- **Subtitle:** Piilota turhat Tori.fi-ilmoitukset
- **Category:** Shopping

### Description (Finnish)

Tori-piilottaja auttaa siivoamaan Tori.fi-hakutuloksia poistamalla ilmoitukset, joita et halua nähdä uudelleen.

Laajennus lisää Piilota-painikkeen hakutuloksiin ja ilmoitussivuille. Piilotetut ilmoitukset voi poistaa kokonaan näkyvistä tai näyttää sumennettuina. Valikosta voi hakea aiemmin piilotettuja ilmoituksia, palauttaa niitä yksitellen tai avata ilmoituksen ja palauttaa sen samalla.

Kun piilotat ilmoituksen ilmoitussivulta, laajennus yrittää palauttaa sinut takaisin samaan hakunäkymään ja selainhistoriatilaan, jotta selaaminen jatkuu mahdollisimman saumattomasti.

Kaikki tiedot tallennetaan vain selaimen paikalliseen tallennustilaan. Laajennus ei lähetä tietoja ulkoisille palvelimille eikä sisällä analytiikkaa tai mainosseurantaa.

Tori-piilottaja on epävirallinen laajennus, eikä se ole Tori.fi:n tai Vend Marketplaces ASA:n tuottama tai hyväksymä.

## Review notes

- The app contains a Safari Web Extension only. There is no separate account system or remote service.
- The extension runs only on `https://*.tori.fi/*`.
- Stored data is limited to hidden listing IDs, titles, listing URLs, timestamps, and the selected display mode.
- Data remains local on device and is not transmitted to external services.
- The extension can open a Tori.fi listing in a new tab only when the user explicitly clicks the restore link in the popup.

## Screenshots

- Upload 1 to 10 Mac screenshots.
- Use PNG or JPG with no alpha channel.
- Prefer showing the Safari browser window and the extension popup in context.
- Suggested capture set:
  - search results with the hide button visible
  - listing page with the hide action
  - popup with hidden items and search
  - restored browsing flow after hiding from a listing page

## Submission checklist

- Open the Xcode project.
- Set your Apple Developer team for both the app target and the extension target.
- Archive the macOS app.
- Upload through Xcode Organizer or Transporter to App Store Connect.
- Fill App Privacy to match `PRIVACY.md`.
- Add Mac screenshots in App Store Connect.
