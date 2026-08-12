(() => {
    'use strict';

    let hiddenListings = {};
    let displayMode = 'remove';
    let isNavigatingAway = false;
    let isScheduled = false;
    let lastUrl = location.href;
    let returnUrl = null;
    let returnUrlUsesHistory = false;
    let lastHistoryLength = history.length;
    const shadowRoots = new Set();

    const { getListingId, getSafeReturnUrl, isToriUrl, normalizeListings } = ToriHider;

    function sendMutation(message) {
        return new Promise((resolve, reject) => {
            chrome.runtime.sendMessage(message, (response) => {
                const error = chrome.runtime.lastError;
                if (error) {
                    reject(new Error(error.message));
                } else if (!response || !response.ok) {
                    reject(new Error(response?.error || 'Could not update hidden listings'));
                } else {
                    resolve(response.hiddenListings || {});
                }
            });
        });
    }

    async function hideListing(id, title, url, leavePage = false) {
        if (leavePage) isNavigatingAway = true;
        try {
            hiddenListings = await sendMutation({ type: 'hideListing', id, title, url });
            processAll();
            showUndoToast(id);
            return true;
        } catch (error) {
            if (leavePage) isNavigatingAway = false;
            console.error('Tori-piilottaja:', error);
            showToast('Ilmoituksen piilottaminen epäonnistui. Yritä uudelleen.', false);
            processAll();
            return false;
        }
    }

    function showToast(message, canUndo = true) {
        document.querySelector('.tori-hider-toast')?.remove();
        const toast = document.createElement('div');
        toast.className = 'tori-hider-toast';
        const text = document.createElement('span');
        text.textContent = message;
        toast.appendChild(text);
        if (canUndo) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = 'Kumoa';
            button.setAttribute('aria-label', 'Kumoa ilmoituksen piilottaminen');
            button.onclick = async () => {
                button.disabled = true;
                try {
                    hiddenListings = await sendMutation({ type: 'unhideListing', id: toast.dataset.id });
                    toast.remove();
                    processAll();
                } catch (error) {
                    button.disabled = false;
                    console.error('Tori-piilottaja:', error);
                }
            };
            toast.appendChild(button);
        }
        document.body.appendChild(toast);
        window.setTimeout(() => toast.remove(), 5000);
        return toast;
    }

    function showUndoToast(id) {
        const toast = showToast('Ilmoitus piilotettu');
        toast.dataset.id = id;
    }

    function navigateAway() {
        const current = window.location.href;
        const referrer = getSafeReturnUrl(document.referrer, current);
        const fallback = returnUrl && getSafeReturnUrl(returnUrl, current);
        const destination = fallback || referrer;

        // This preserves the exact search page, filters, scroll position, and history
        // state when the listing was opened from within Tori.fi.
        if (destination) {
            if (returnUrl && !returnUrlUsesHistory) {
                location.replace(destination);
            } else if (history.length > 1) {
                history.back();
            } else {
                location.replace(destination);
            }
            return;
        }

        location.replace(new URL('/', current).href);
    }

    function getRoots() {
        for (const root of shadowRoots) {
            if (!root.host.isConnected) shadowRoots.delete(root);
        }

        const roots = [document, ...shadowRoots];
        for (let index = 0; index < roots.length; index += 1) {
            for (const element of roots[index].querySelectorAll('*')) {
                if (!element.shadowRoot || shadowRoots.has(element.shadowRoot)) continue;
                shadowRoots.add(element.shadowRoot);
                roots.push(element.shadowRoot);
                observer.observe(element.shadowRoot, { childList: true, subtree: true });
            }
        }
        return roots;
    }

    function getContainer(anchor) {
        let container = anchor.closest('article, [data-testid="ad-card"]') ||
            anchor.closest('.sf-ad-card, .ad-card-surface, [class*="ad-card"], li') || anchor;
        if (container === anchor && anchor.parentElement &&
            !['P', 'BODY', 'MAIN', 'NAV', 'SECTION'].includes(anchor.parentElement.tagName)) {
            container = anchor.parentElement;
        }
        return container;
    }

    function processListings(roots) {
        const currentId = getListingId(window.location.href);
        for (const root of roots) {
            for (const anchor of root.querySelectorAll('a[href]')) {
                const id = getListingId(anchor.href);
                if (!id) continue;
                if (currentId && id === currentId && !anchor.closest('section[aria-labelledby*="recommendation"], [data-testid*="recommendation"], article')) continue;

                const container = getContainer(anchor);
                if (container === document.body || container === root.querySelector('main')) continue;

                ensureShadowStyles(root);
                const isHidden = !!hiddenListings[id];
                container.classList.toggle('tori-hider-removed', isHidden && displayMode === 'remove');
                container.classList.toggle('tori-hider-blurred', isHidden && displayMode === 'blur');
                injectHideButton(anchor, container, id);
            }
        }
    }

    function injectHideButton(anchor, container, id) {
        if (container.querySelector('.tori-hider-button')) return;
        if (window.getComputedStyle(container).position === 'static') container.style.position = 'relative';

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'tori-hider-button';
        button.setAttribute('aria-label', 'Piilota ilmoitus');
        button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><path d="M18 6L6 18M6 6l12 12"/></svg> Piilota';
        button.onclick = (event) => {
            event.preventDefault();
            event.stopPropagation();
            const heading = container.querySelector('h2, h3');
            const title = heading?.innerText?.trim() || anchor.innerText?.trim().split('\n')[0] || `Ilmoitus ${id}`;
            hideListing(id, title, anchor.href);
        };
        container.appendChild(button);
    }

    function ensureShadowStyles(root) {
        if (!root || root === document || root.querySelector('#tori-hider-shadow-style')) return;
        const style = document.createElement('style');
        style.id = 'tori-hider-shadow-style';
        style.textContent = `
            .tori-hider-button { position:absolute; bottom:8px; right:8px; z-index:100; background:rgba(255,255,255,.95); border:1px solid #d1d5db; border-radius:20px; padding:6px 12px; font-size:12px; font-weight:600; color:#dc2626; cursor:pointer; display:inline-flex; align-items:center; gap:4px; box-shadow:0 2px 8px rgba(0,0,0,.15); opacity:0; pointer-events:none; }
            *:hover > .tori-hider-button, *:focus-within > .tori-hider-button { opacity:1; pointer-events:auto; }
            .tori-hider-button:focus-visible { opacity:1; pointer-events:auto; outline:3px solid #2563eb; outline-offset:2px; }
            .tori-hider-removed { display:none !important; }
            .tori-hider-blurred { filter:blur(8px) grayscale(100%); pointer-events:none; opacity:.6; }
            .tori-hider-blurred .tori-hider-button { display:none !important; }
            .tori-hider-detail-button { display:inline-flex; align-items:center; justify-content:center; width:100%; padding:10px 14px; font-size:16px; line-height:24px; font-weight:700; border-radius:8px; border:2px solid var(--w-s-color-border,#d1d5db); background:var(--w-s-color-background,#fff); color:var(--w-s-color-text-link,#0f172a); cursor:pointer; box-sizing:border-box; }
            .tori-hider-detail-button:hover, .tori-hider-detail-button:focus-visible { background:var(--w-s-color-background-hover,#f8fafc); border-color:#e11d48; color:#e11d48; }
        `;
        root.appendChild(style);
    }

    function getActionContainer(root) {
        const contact = root.querySelector('[data-testid="send-message-link"], finn-contact-button, [data-testid="finn-contact-button"]');
        if (contact) return contact.closest('section') || contact.parentElement;

        for (const button of root.querySelectorAll('button, a[role="button"]')) {
            const text = button.innerText || button.textContent || '';
            if (text.includes('ToriDiili') || text.includes('Lähetä viesti') || text.includes('Viesti')) {
                return button.closest('section') || button.parentElement?.closest('section') || button.parentElement;
            }
        }

        const price = root.querySelector('.h2, p.h2, [data-testid="object-price"]');
        return price?.parentElement?.nextElementSibling || null;
    }

    function processProductPage(roots) {
        const id = getListingId(window.location.href);
        if (!id || isNavigatingAway) return;
        if (hiddenListings[id]) {
            isNavigatingAway = true;
            navigateAway();
            return;
        }

        if (roots.some((root) => root.querySelector('.tori-hider-detail-button'))) return;

        for (const root of roots) {
            const actionContainer = getActionContainer(root);
            const map = root.querySelector('[data-testid="map-link"], a[href*="/map"]');
            const heading = root.querySelector('h1[data-testid="object-title"], h1');
            if (!actionContainer && !map && !heading) continue;

            ensureShadowStyles(root);
            const wrapper = document.createElement('div');
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'tori-hider-detail-button';
            button.setAttribute('aria-label', 'Piilota ilmoitus');
            button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" stroke="#e11d48" stroke-width="2" fill="none" style="margin-right:6px"><path d="M18 6L6 18M6 6l12 12"/></svg><span>Piilota ilmoitus</span>';
            button.onclick = async (event) => {
                event.preventDefault();
                const title = heading?.innerText?.trim() || document.title.replace('- Tori.fi', '').trim();
                const didHide = await hideListing(id, title, window.location.href, true);
                if (didHide) navigateAway();
            };
            wrapper.appendChild(button);

            if (actionContainer) actionContainer.appendChild(wrapper);
            else if (map?.parentElement) map.parentElement.insertBefore(wrapper, map.nextSibling);
            else if (heading?.parentElement) heading.parentElement.appendChild(wrapper);
            return;
        }
    }

    function processAll() {
        if (location.href !== lastUrl) {
            const previousUrl = lastUrl;
            lastUrl = location.href;
            if (getListingId(location.href) && !getListingId(previousUrl) && isToriUrl(previousUrl)) {
                returnUrl = previousUrl;
                returnUrlUsesHistory = history.length > lastHistoryLength;
            }
            if (!getListingId(location.href)) {
                returnUrl = location.href;
                returnUrlUsesHistory = true;
            }
            lastHistoryLength = history.length;
            isNavigatingAway = false;
        }

        const roots = getRoots();
        processListings(roots);
        processProductPage(roots);
    }

    function scheduleProcess() {
        if (isScheduled) return;
        isScheduled = true;
        requestAnimationFrame(() => {
            processAll();
            isScheduled = false;
        });
    }

    const observer = new MutationObserver(scheduleProcess);

    function observeNavigation() {
        window.addEventListener('popstate', scheduleProcess);
        window.addEventListener('pageshow', scheduleProcess);
        window.navigation?.addEventListener('navigatesuccess', scheduleProcess);
    }

    chrome.storage.local.get(['hiddenListings', 'displayMode'], (result) => {
        const error = chrome.runtime.lastError;
        if (error) {
            console.error('Tori-piilottaja:', error.message);
            return;
        }
        hiddenListings = normalizeListings(result.hiddenListings);
        displayMode = result.displayMode === 'blur' ? 'blur' : 'remove';
        processAll();
    });

    chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== 'local') return;
        if (changes.hiddenListings) hiddenListings = normalizeListings(changes.hiddenListings.newValue);
        if (changes.displayMode) displayMode = changes.displayMode.newValue === 'blur' ? 'blur' : 'remove';
        scheduleProcess();
    });

    const init = () => {
        observer.observe(document.body, { childList: true, subtree: true });
        processAll();
    };

    returnUrl = getSafeReturnUrl(document.referrer, window.location.href);
    returnUrlUsesHistory = history.length > 1;
    observeNavigation();
    if (document.body) init();
    else document.addEventListener('DOMContentLoaded', init, { once: true });
    processAll();
})();
