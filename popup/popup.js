document.addEventListener('DOMContentLoaded', () => {
    const radioInputs = document.querySelectorAll('input[name="displayMode"]');
    const container = document.getElementById('listings-container');
    const emptyState = document.getElementById('empty-state');
    const badge = document.getElementById('count-badge');
    const searchInput = document.getElementById('search-input');
    const clearAllBtn = document.getElementById('clear-all-btn');

    let items = {};

    chrome.storage.local.get(['hiddenListings', 'displayMode'], (res) => {
        const mode = res.displayMode || 'remove';
        items = res.hiddenListings || {};
        const radio = document.querySelector(`input[name="displayMode"][value="${mode}"]`);
        if (radio) radio.checked = true;
        render();
    });

    radioInputs.forEach(i => i.onchange = (e) => chrome.storage.local.set({ displayMode: e.target.value }));
    if (searchInput) searchInput.oninput = () => render();

    if (clearAllBtn) {
        clearAllBtn.onclick = () => {
            if (!Object.keys(items).length) return;
            if (confirm('Are you sure you want to unhide ALL listings?')) {
                items = {};
                chrome.storage.local.set({ hiddenListings: {} }, render);
            }
        };
    }

    function render() {
        const q = searchInput ? searchInput.value.toLowerCase().trim() : '';
        const list = Object.values(items).filter(x => !q || (x.title && x.title.toLowerCase().includes(q)) || (x.id && x.id.includes(q))).sort((a, b) => b.timestamp - a.timestamp);

        badge.textContent = Object.keys(items).length;
        container.innerHTML = '';

        if (!list.length) {
            emptyState.textContent = q ? 'No matching hidden listings found.' : 'No listings hidden yet.';
            emptyState.classList.add('visible');
        } else {
            emptyState.classList.remove('visible');
            list.forEach(x => {
                const el = document.createElement('div');
                el.className = 'listing-item';
                
                const info = el.appendChild(document.createElement('div'));
                info.className = 'listing-info';
                
                const title = info.appendChild(document.createElement('p'));
                title.className = 'listing-title';
                title.textContent = x.title;
                title.title = x.title;
                
                const idEl = info.appendChild(document.createElement('p'));
                idEl.className = 'listing-id';
                idEl.textContent = `ID: ${x.id}`;

                const btn = el.appendChild(document.createElement('button'));
                btn.className = 'unhide-btn';
                btn.title = 'Unhide';
                btn.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/><line x1="2" y1="2" x2="22" y2="22"/></svg>`;
                btn.onclick = () => unhide(x.id);

                container.appendChild(el);
            });
        }
    }

    function unhide(id) {
        delete items[id];
        chrome.storage.local.set({ hiddenListings: items }, render);
    }
});
