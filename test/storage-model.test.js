const test = require('node:test');
const assert = require('node:assert/strict');
const storage = require('../shared.js');

test('normalizes valid records and drops invalid records', () => {
    const result = storage.normalizeListings({
        '1234567': { title: '  Bike  ', url: 'https://www.tori.fi/ilmoitus/1234567', timestamp: 10 },
        bad: { title: 'Invalid' },
        '7654321': null
    });
    assert.deepEqual(result['1234567'], {
        id: '1234567',
        title: 'Bike',
        url: 'https://www.tori.fi/ilmoitus/1234567',
        timestamp: 10
    });
    assert.equal(Object.keys(result).length, 1);
});

test('adds and removes listings without retaining malformed data', () => {
    const added = storage.addListing({ bad: { title: 'bad' } }, {
        id: '1234567',
        title: 'Example listing',
        url: 'https://www.tori.fi/ilmoitus/1234567'
    });
    assert.equal(added['1234567'].title, 'Example listing');
    assert.deepEqual(storage.removeListing(added, '1234567'), {});
});

test('trims long titles and discards external URLs', () => {
    const result = storage.addListing({}, {
        id: '1234567',
        title: `  ${'x'.repeat(400)}  `,
        url: 'https://example.com/1234567'
    });
    assert.equal(result['1234567'].title.length, 300);
    assert.equal(result['1234567'].url, '');
});
