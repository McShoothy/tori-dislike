const test = require('node:test');
const assert = require('node:assert/strict');
const { getListingId, getSafeReturnUrl, isToriUrl } = require('../shared.js');

const base = 'https://www.tori.fi/recommerce/forsale/search';

test('recognizes supported listing URLs', () => {
    assert.equal(getListingId('https://www.tori.fi/recommerce/forsale/item/1234567'), '1234567');
    assert.equal(getListingId('https://tori.fi/ilmoitus/123456789/example-title/'), '123456789');
    assert.equal(getListingId('https://www.tori.fi/12345678'), '12345678');
});

test('rejects unrelated numeric routes and non-Tori hosts', () => {
    assert.equal(getListingId('https://www.tori.fi/category/1234567'), null);
    assert.equal(getListingId('https://example.com/ilmoitus/1234567'), null);
    assert.equal(getListingId('https://eviltori.fi/1234567'), null);
    assert.equal(getListingId('https://www.tori.fi/recommerce/forsale/item/123'), null);
    assert.equal(isToriUrl('http://www.tori.fi/recommerce/forsale/item/1234567'), false);
});

test('preserves a safe Tori return URL but rejects external URLs', () => {
    assert.equal(getSafeReturnUrl(base, 'https://www.tori.fi/recommerce/forsale/item/1234567'), base);
    assert.equal(getSafeReturnUrl('https://example.com/', 'https://www.tori.fi/recommerce/forsale/item/1234567'), null);
});
