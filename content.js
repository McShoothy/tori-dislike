(() => {
    'use strict';

    let hiddenListings = {}, displayMode = 'remove', isNavigatingAway = false;
    const IGNORE_PATHS = ['/map', '/report/', '/auth/', '/create-item/'];

    chrome.storage.local.get(['hiddenListings', 'displayMode'], (res) => {
        hiddenListings = res.hiddenListings || {};
        displayMode = res.displayMode || 'remove';
        processAll();
    });

    chrome.storage.onChanged.addListener((changes, ns) => {
        if (ns === 'local') {
            if (changes.hiddenListings) hiddenListings = changes.hiddenListings.newValue || {};
            if (changes.displayMode) displayMode = changes.displayMode.newValue || 'remove';
            processAll();
        }
    });

    function isToriHost(hostname) {
        if (!hostname) return false;
        const host = hostname.toLowerCase();
        return host === 'tori.fi' || host.endsWith('.tori.fi') || host === 'tori.net' || host.endsWith('.tori.net');
    }

    function getListingId(input) {
        if (!input) return null;
        try {
            const url = new URL(input, window.location.href);
            if (!isToriHost(url.hostname)) return null;
            if (IGNORE_PATHS.some(path => url.pathname.startsWith(path))) return null;
            const match = url.pathname.match(/(?:\/recommerce\/forsale\/item\/|\/ilmoitus\/|\/)([0-9]{7,15})(?:\/|$)/);
            return match ? match[1] : null;
        } catch {
            return null;
        }
    }

    function hideListing(id, title) {
        hiddenListings[id] = { id, title: title || `Listing ${id}`, timestamp: Date.now() };
        chrome.storage.local.set({ hiddenListings });
        processAll();
    }

    function navigateAway() {
        const cur = window.location.href;
        try {
            if (document.referrer) {
                const ref = new URL(document.referrer);
                if (isToriHost(ref.hostname) && ref.href !== cur) {
                    history.back();
                    return;
                }
            }
        } catch {}
        location.replace('https://www.tori.fi/');
    }

    function getRoots() {
        const roots = [document];
        const podium = document.querySelector('podium-layout');
        if (podium && podium.shadowRoot) roots.unshift(podium.shadowRoot);
        return roots;
    }

    function processListings() {
        const curId = getListingId(window.location.href);
        const roots = getRoots();
        for (const root of roots) {
            for (const a of root.querySelectorAll('a[href]')) {
                const id = getListingId(a.href);
                if (!id) continue;
                if (curId && id === curId && !a.closest('section[aria-labelledby*="recommendation"], [data-testid*="recommendation"], article')) continue;

                let c = a.closest('article, [data-testid="ad-card"]') || a.closest('.sf-ad-card, .ad-card-surface, [class*="ad-card"], li') || a;
                if (c === a && a.parentElement && !['P','BODY','MAIN','NAV','SECTION'].includes(a.parentElement.tagName)) c = a.parentElement;
                if (c === document.body || c === root.querySelector('main')) continue;

                const isHidden = !!hiddenListings[id];
                c.classList.toggle('tori-hider-removed', isHidden && displayMode === 'remove');
                c.classList.toggle('tori-hider-blurred', isHidden && displayMode === 'blur');

                injectHideBtn(a, c, id);
            }
        }
    }

    function injectHideBtn(anchor, container, id) {
        if (container.querySelector('.tori-hider-button')) return;
        if (window.getComputedStyle(container).position === 'static') container.style.position = 'relative';

        const btn = document.createElement('button');
        btn.className = 'tori-hider-button';
        btn.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><path d="M18 6L6 18M6 6l12 12"/></svg> Piilota`;
        btn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            const h = container.querySelector('h2, h3');
            hideListing(id, h ? h.innerText.trim() : (anchor.innerText ? anchor.innerText.trim().split('\n')[0] : 'Hidden Listing'));
        };
        container.appendChild(btn);
    }

    function ensureShadowStyles(root) {
        if (!root || root === document || root.querySelector('#tori-hider-shadow-style')) return;
        const style = document.createElement('style');
        style.id = 'tori-hider-shadow-style';
        style.textContent = `
            .tori-hider-detail-button {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 100%;
                padding: 10px 14px;
                font-size: 16px;
                line-height: 24px;
                font-weight: 700;
                border-radius: 8px;
                border: 2px solid var(--w-s-color-border, #d1d5db);
                background: var(--w-s-color-background, #fff);
                color: var(--w-s-color-text-link, #0f172a);
                cursor: pointer;
                transition: all 0.15s ease-in-out;
                box-sizing: border-box;
            }
            .tori-hider-detail-button:hover {
                background: var(--w-s-color-background-hover, #f8fafc);
                border-color: #e11d48;
                color: #e11d48;
            }
        `;
        root.appendChild(style);
    }

    function getActionContainer(root) {
        const finnBtn = root.querySelector('finn-contact-button, [data-testid="finn-contact-button"]');
        if (finnBtn) {
            const sec = finnBtn.closest('section') || finnBtn.parentElement;
            if (sec) return sec;
        }

        for (const b of root.querySelectorAll('button, a[role="button"]')) {
            const txt = b.innerText || b.textContent || '';
            if (txt.includes('ToriDiili') || txt.includes('Lähetä viesti') || txt.includes('Viesti')) {
                const sec = b.closest('section') || b.parentElement?.closest('section') || b.parentElement;
                if (sec) return sec;
            }
        }

        const priceEl = root.querySelector('.h2, p.h2, [data-testid="object-price"]');
        if (priceEl && priceEl.parentElement) {
            const parentBlock = priceEl.parentElement;
            if (parentBlock.nextElementSibling) return parentBlock.nextElementSibling;
        }

        return null;
    }

    function processProductPage() {
        const id = getListingId(window.location.href);
        if (!id || isNavigatingAway) return;

        if (hiddenListings[id]) {
            isNavigatingAway = true;
            navigateAway();
            return;
        }

        const roots = getRoots();
        for (const root of roots) {
            if (root.querySelector('.tori-hider-detail-button')) return;

            const actionSec = getActionContainer(root);
            if (!actionSec && root !== roots[roots.length - 1]) continue;

            ensureShadowStyles(root);

            const map = root.querySelector('[data-testid="map-link"], a[href*="/map"]');
            const h1 = root.querySelector('h1[data-testid="object-title"], h1');

            const btnWrap = document.createElement('div');
            const btn = document.createElement('button');
            btn.className = 'tori-hider-detail-button';
            btn.type = 'button';
            btn.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" stroke="#e11d48" stroke-width="2" fill="none" style="margin-right:6px"><path d="M18 6L6 18M6 6l12 12"/></svg><span>Piilota ilmoitus</span>`;
            btn.onclick = (e) => {
                e.preventDefault();
                hideListing(id, h1 ? h1.innerText.trim() : document.title.replace('- Tori.fi', '').trim());
                isNavigatingAway = true;
                navigateAway();
            };

            btnWrap.appendChild(btn);

            if (actionSec) {
                actionSec.appendChild(btnWrap);
                return;
            } else if (map && map.parentElement) {
                map.parentElement.insertBefore(btnWrap, map.nextSibling);
                return;
            } else if (h1 && h1.parentElement) {
                h1.parentElement.appendChild(btnWrap);
                return;
            }
        }
    }

    let lastUrl = location.href;

    function processAll() {
        if (location.href !== lastUrl) {
            isNavigatingAway = false;
            lastUrl = location.href;
        }

        const podium = document.querySelector('podium-layout');
        if (podium && podium.shadowRoot && !podium._toriHiderObserved) {
            observer.observe(podium.shadowRoot, { childList: true, subtree: true });
            podium._toriHiderObserved = true;
        }

        processListings();
        processProductPage();
    }

    let isScheduled = false;
    const observer = new MutationObserver(() => {
        if (!isScheduled) {
            isScheduled = true;
            requestAnimationFrame(() => { processAll(); isScheduled = false; });
        }
    });

    const init = () => {
        observer.observe(document.body, { childList: true, subtree: true });
        const podium = document.querySelector('podium-layout');
        if (podium && podium.shadowRoot) {
            observer.observe(podium.shadowRoot, { childList: true, subtree: true });
            podium._toriHiderObserved = true;
        }
    };
    if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);

    processAll();
})();
