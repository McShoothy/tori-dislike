'use strict';

importScripts('shared.js');

let mutationQueue = Promise.resolve();

function getLocal(keys) {
    return new Promise((resolve, reject) => {
        chrome.storage.local.get(keys, (result) => {
            const error = chrome.runtime.lastError;
            if (error) reject(new Error(error.message));
            else resolve(result);
        });
    });
}

function setLocal(values) {
    return new Promise((resolve, reject) => {
        chrome.storage.local.set(values, () => {
            const error = chrome.runtime.lastError;
            if (error) reject(new Error(error.message));
            else resolve();
        });
    });
}

function enqueueMutation(task) {
    const result = mutationQueue.then(task, task);
    mutationQueue = result.catch(() => {});
    return result;
}

async function mutate(message) {
    const stored = await getLocal(['hiddenListings']);
    const current = ToriHider.normalizeListings(stored.hiddenListings);
    let next;

    if (message.type === 'hideListing') {
        next = ToriHider.addListing(current, {
            id: message.id,
            title: message.title,
            url: message.url,
            timestamp: Date.now()
        });
    } else if (message.type === 'unhideListing') {
        next = ToriHider.removeListing(current, message.id);
    } else if (message.type === 'clearListings') {
        next = {};
    } else {
        throw new Error('Unsupported storage operation');
    }

    await setLocal({ hiddenListings: next });
    return next;
}

function updateBadge(value) {
    const count = Object.keys(ToriHider.normalizeListings(value)).length;
    chrome.action.setBadgeText({ text: count > 999 ? '999+' : count ? String(count) : '' });
    chrome.action.setBadgeBackgroundColor({ color: '#e11d48' });
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || !['hideListing', 'unhideListing', 'clearListings'].includes(message.type)) return false;

    enqueueMutation(() => mutate(message))
        .then((hiddenListings) => sendResponse({ ok: true, hiddenListings }))
        .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
});

chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local' && changes.hiddenListings) updateBadge(changes.hiddenListings.newValue);
});

chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.get(['hiddenListings'], (result) => {
        if (!chrome.runtime.lastError) updateBadge(result.hiddenListings);
    });
});

chrome.storage.local.get('hiddenListings', (result) => {
    if (!chrome.runtime.lastError) updateBadge(result.hiddenListings);
});
