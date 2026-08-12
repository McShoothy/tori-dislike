# Privacy Policy for Tori-piilottaja

**Effective Date**: August 9, 2026

## Overview
**Tori-piilottaja** ("the Extension") is committed to protecting your privacy. This Privacy Policy explains how data is handled when you use our browser extension.

## Local Storage Only
When you choose to hide a listing, the Extension stores the listing's numeric ID, title, listing URL, and the timestamp it was hidden. The Extension also stores your selected display preference (remove or blur).

This information is stored strictly on your device using Chrome's native `chrome.storage.local` API and is used solely to remember which listings you have chosen to hide.

## No External Data Transmission
- The Extension does **not** transmit stored extension data to external servers or make background network requests. It opens a Tori.fi listing only when you explicitly choose "open and restore" in the popup.
- The Extension does **not** collect, track, or share personally identifiable information (PII), browsing history across other domains, IP addresses, or payment details.
- We do **not** use tracking cookies, advertising trackers, or analytical beacons.

## Retention and Deletion
Hidden listings remain in local extension storage until you restore them, clear the list, or uninstall the Extension. The popup provides controls for restoring individual listings and clearing all stored listings.

## Limited Use
The Extension uses stored listing information only to provide its single purpose: hiding and managing listings you have selected. The data is not used for advertising, profiling, creditworthiness, or any unrelated purpose, and no human can access it through the Extension.

## Host Permissions
The Extension runs only on `https://*.tori.fi/*` (Tori.fi and its subdomains) solely to:
1. Inject the "Piilota" button onto listing cards and product pages.
2. Hide or blur listings matching your local hidden listings database.

## Disclaimer
Tori-piilottaja is an independent browser extension and is not affiliated with, endorsed by, or produced by Tori.fi.

## Contact Information
If you have any questions or feedback regarding this Privacy Policy, please contact us at:
- **Email**: [sam@a-z.fi](mailto:sam@a-z.fi)
