(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.ToriHider = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
    'use strict';

    const ID_PATTERN = /^[0-9]{7,15}$/;
    const LISTING_PATHS = [
        /^\/recommerce\/forsale\/item\/([0-9]{7,15})(?:\/[^/]*)*\/?$/,
        /^\/ilmoitus\/([0-9]{7,15})(?:\/[^/]*)*\/?$/,
        /^\/([0-9]{7,15})\/?$/
    ];
    const MAX_TITLE_LENGTH = 300;
    const MAX_URL_LENGTH = 2048;

    function isToriHost(hostname) {
        const host = typeof hostname === 'string' ? hostname.toLowerCase() : '';
        return host === 'tori.fi' || host.endsWith('.tori.fi');
    }

    function parseToriUrl(input, base) {
        try {
            const url = new URL(input, base);
            return url.protocol === 'https:' && isToriHost(url.hostname) ? url : null;
        } catch {
            return null;
        }
    }

    function getListingId(input, base) {
        const url = parseToriUrl(input, base);
        if (!url) return null;
        for (const pattern of LISTING_PATHS) {
            const match = url.pathname.match(pattern);
            if (match) return match[1];
        }
        return null;
    }

    function getSafeReturnUrl(input, currentUrl) {
        const url = parseToriUrl(input, currentUrl);
        return url && url.href !== currentUrl ? url.href : null;
    }

    function cleanText(value, fallback) {
        const text = typeof value === 'string' ? value.trim() : '';
        return text ? text.slice(0, MAX_TITLE_LENGTH) : fallback;
    }

    function cleanUrl(value) {
        if (typeof value !== 'string' || value.length > MAX_URL_LENGTH) return '';
        return parseToriUrl(value)?.href || '';
    }

    function normalizeEntry(id, value) {
        if (!ID_PATTERN.test(id) || !value || typeof value !== 'object') return null;
        return {
            id,
            title: cleanText(value.title, `Ilmoitus ${id}`),
            url: cleanUrl(value.url),
            timestamp: Number.isFinite(value.timestamp) ? value.timestamp : 0
        };
    }

    function normalizeListings(value) {
        if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
        const result = {};
        for (const [id, entry] of Object.entries(value)) {
            const normalized = normalizeEntry(id, entry);
            if (normalized) result[id] = normalized;
        }
        return result;
    }

    function addListing(value, input) {
        const result = normalizeListings(value);
        if (!input || !ID_PATTERN.test(input.id)) return result;
        result[input.id] = {
            id: input.id,
            title: cleanText(input.title, `Ilmoitus ${input.id}`),
            url: cleanUrl(input.url),
            timestamp: Number.isFinite(input.timestamp) ? input.timestamp : Date.now()
        };
        return result;
    }

    function removeListing(value, id) {
        const result = normalizeListings(value);
        delete result[id];
        return result;
    }

    return {
        addListing,
        getListingId,
        getSafeReturnUrl,
        isToriUrl: (input, base) => !!parseToriUrl(input, base),
        normalizeListings,
        removeListing
    };
});
