document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const radioInputs = document.querySelectorAll('input[name="displayMode"]');
    const container = document.getElementById('listings-container');
    const emptyState = document.getElementById('empty-state');
    const badge = document.getElementById('count-badge');
    const searchInput = document.getElementById('search-input');
    const clearAllButton = document.getElementById('clear-all-btn');
    const status = document.getElementById('status');
    let items = {};

    function setStatus(message, isError = false) {
        status.textContent = message;
        status.classList.toggle('error', isError);
    }

    function sendMutation(message) {
        return new Promise((resolve, reject) => {
            chrome.runtime.sendMessage(message, (response) => {
                const error = chrome.runtime.lastError;
                if (error) reject(new Error(error.message));
                else if (!response?.ok) reject(new Error(response?.error || 'Tallennus epäonnistui'));
                else resolve(response.hiddenListings || {});
            });
        });
    }

    function load() {
        chrome.storage.local.get(['hiddenListings', 'displayMode'], (result) => {
            const error = chrome.runtime.lastError;
            if (error) {
                setStatus('Asetusten lataus epäonnistui.', true);
                return;
            }
            items = ToriHider.normalizeListings(result.hiddenListings);
            const mode = result.displayMode === 'blur' ? 'blur' : 'remove';
            const radio = document.querySelector(`input[name="displayMode"][value="${mode}"]`);
            if (radio) radio.checked = true;
            render();
        });
    }

    radioInputs.forEach((input) => {
        input.addEventListener('change', (event) => {
            chrome.storage.local.set({ displayMode: event.target.value }, () => {
                if (chrome.runtime.lastError) setStatus('Näyttötilan tallennus epäonnistui.', true);
            });
        });
    });

    searchInput.addEventListener('input', render);

    clearAllButton.addEventListener('click', async () => {
        if (!Object.keys(items).length || !confirm('Haluatko palauttaa kaikki ilmoitukset?')) return;
        clearAllButton.disabled = true;
        try {
            items = await sendMutation({ type: 'clearListings' });
            setStatus('Kaikki ilmoitukset palautettiin.');
            render();
        } catch (error) {
            setStatus(error.message, true);
        } finally {
            clearAllButton.disabled = Object.keys(items).length === 0;
        }
    });

    chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== 'local') return;
        if (changes.hiddenListings) {
            items = ToriHider.normalizeListings(changes.hiddenListings.newValue);
            render();
        }
    });

    function render() {
        const query = searchInput.value.toLowerCase().trim();
        const list = Object.values(items)
            .filter((item) => !query || item.title.toLowerCase().includes(query) || item.id.includes(query))
            .sort((a, b) => b.timestamp - a.timestamp);

        const count = Object.keys(items).length;
        badge.textContent = count;
        clearAllButton.disabled = count === 0;
        container.replaceChildren();

        if (!list.length) {
            emptyState.textContent = query ? 'Vastaavia piilotettuja ilmoituksia ei löytynyt.' : 'Ei piilotettuja ilmoituksia.';
            emptyState.classList.add('visible');
            return;
        }

        emptyState.classList.remove('visible');
        for (const item of list) {
            const element = document.createElement('div');
            element.className = 'listing-item';

            const info = element.appendChild(document.createElement('div'));
            info.className = 'listing-info';

            const title = info.appendChild(item.url ? document.createElement('a') : document.createElement('p'));
            title.className = 'listing-title';
            title.textContent = item.title;
            title.title = item.title;
            if (item.url) {
                title.href = item.url;
                title.title = `Avaa ja palauta: ${item.title}`;
                title.setAttribute('aria-label', `Avaa ja palauta ilmoitus: ${item.title}`);
                title.addEventListener('click', (event) => openAndUnhide(event, item));
            }

            const idElement = info.appendChild(document.createElement('p'));
            idElement.className = 'listing-id';
            idElement.textContent = `ID: ${item.id}`;

            const button = element.appendChild(document.createElement('button'));
            button.type = 'button';
            button.className = 'unhide-btn';
            button.title = 'Palauta ilmoitus';
            button.setAttribute('aria-label', `Palauta ilmoitus: ${item.title}`);
            button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';
            button.addEventListener('click', () => unhide(item.id, button));
            container.appendChild(element);
        }
    }

    async function unhide(id, button) {
        button.disabled = true;
        try {
            items = await sendMutation({ type: 'unhideListing', id });
            setStatus('Ilmoitus palautettiin.');
            render();
        } catch (error) {
            button.disabled = false;
            setStatus(error.message, true);
        }
    }

    async function openAndUnhide(event, item) {
        event.preventDefault();
        setStatus('Avataan ja palautetaan ilmoitus...');
        try {
            items = await sendMutation({ type: 'unhideListing', id: item.id });
            await chrome.tabs.create({ url: item.url });
            window.close();
        } catch (error) {
            setStatus(error.message, true);
            render();
        }
    }

    load();
});
