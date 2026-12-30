const { test } = require('node:test');
const assert = require('node:assert/strict');
const app = require('./server');
const SearchTerm = require('mongoose').model('SearchTerm');
const gplay = require('google-play-scraper').default;

test('search terms and reviews keep their JSON response shapes', async t => {
    const server = app.listen(0, '127.0.0.1');
    t.after(() => server.close());
    await require('node:events').once(server, 'listening');
    const base = 'http://127.0.0.1:' + server.address().port;
    const request = async (path, options) => {
        const response = await fetch(base + path, options);
        assert.equal(response.status, 200);
        return response.json();
    };

    const record = { text: 'example' };
    t.mock.method(SearchTerm, 'find', async () => [record]);
    t.mock.method(SearchTerm, 'create', async value => value);
    const remove = t.mock.method(SearchTerm, 'deleteOne', async () => ({}));
    assert.deepEqual(await request('/api/searchterms'), [record]);
    const saved = await request('/api/searchterms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
    });
    assert.equal(saved.text, record.text);
    assert.deepEqual(await request('/api/searchterms/123', { method: 'DELETE' }), [record]);
    assert.deepEqual(remove.mock.calls[0].arguments[0], { _id: '123' });

    t.mock.method(gplay, 'reviews', async () => ({ data: [record], nextPaginationToken: 'next' }));
    assert.deepEqual(await request('/apps/demo/reviews'), { results: [record], nextPaginationToken: 'next' });
});
