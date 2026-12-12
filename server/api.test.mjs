import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { createRecommendationServer } from './api.mjs';
import { createGeminiRecommender } from './recommendation.mjs';

const selection = { genre: 'fantasy', mood: 'calm', company: 'family' };
const film = {
  title: 'ВОЛЛ·І', originalTitle: 'WALL·E', year: 2008, durationMinutes: 98,
  synopsis: 'Маленький робот вирушає в космічну подорож.',
  reason: 'Тепла фантастика для спокійного сімейного вечора.',
};

async function openApi(t, request, apiKey = 'test-key') {
  const recommend = createGeminiRecommender({ apiKey, request });
  const server = createRecommendationServer({ recommend, loadOptions: async () => [
    { kind: 'genre', id: 'fantasy', label: 'Фантастика' },
    { kind: 'mood', id: 'calm', label: 'Спокійний' },
    { kind: 'company', id: 'family', label: 'З родиною' },
  ] });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  return (body, authorization = 'Bearer test') => fetch(`http://127.0.0.1:${server.address().port}/api/recommendation`, {
    method: 'POST', headers: { authorization, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
}

test('requires authentication', async t => {
  const post = await openApi(t, () => assert.fail());
  assert.equal((await post(selection, '')).status, 401);
});

function geminiResponse(result) {
  return Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(result) }] } }] });
}

test('passes all three preferences to Gemini and returns the structured film', async t => {
  const post = await openApi(t, async (url, init) => {
    assert.equal(new URL(url).hostname, 'generativelanguage.googleapis.com');
    assert.equal(init.headers['x-goog-api-key'], 'test-key');
    const { contents, generationConfig } = JSON.parse(init.body);
    assert.deepEqual(JSON.parse(contents[0].parts[0].text), { genre: 'Фантастика', mood: 'Спокійний', company: 'З родиною' });
    assert.equal(generationConfig.responseMimeType, 'application/json');
    return geminiResponse(film);
  });
  const response = await post(selection);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), film);
});

test('rejects invalid choices before contacting Gemini', async t => {
  let requests = 0;
  const post = await openApi(t, async () => { requests++; });
  const response = await post({ ...selection, company: 'unknown' });
  assert.equal(response.status, 400);
  assert.equal(requests, 0);
});

test('rejects a repeated film and can return a different response on retry', async t => {
  let requests = 0;
  const alternative = { ...film, title: 'Сталевий гігант', originalTitle: 'The Iron Giant', year: 1999 };
  const exclude = { originalTitle: film.originalTitle, year: film.year };
  const post = await openApi(t, async (_url, init) => {
    const request = JSON.parse(JSON.parse(init.body).contents[0].parts[0].text);
    assert.deepEqual(request.exclude, exclude);
    return geminiResponse(requests++ === 0 ? film : alternative);
  });
  const repeated = await post({ ...selection, exclude });
  assert.equal(repeated.status, 502);
  assert.deepEqual(await repeated.json(), { error: 'duplicate_recommendation' });
  const response = await post({ ...selection, exclude });
  assert.deepEqual(await response.json(), alternative);
});

test('reports missing credentials and provider limits without exposing API details', async t => {
  const unconfigured = await openApi(t, () => assert.fail('Gemini must not be called'), '');
  const missingKey = await unconfigured(selection);
  assert.equal(missingKey.status, 503);
  assert.deepEqual(await missingKey.json(), { error: 'gemini_not_configured' });

  const limited = await openApi(t, async () => new Response('private provider details', { status: 429 }));
  const quota = await limited(selection);
  assert.equal(quota.status, 429);
  assert.deepEqual(await quota.json(), { error: 'gemini_rate_limited' });
});

test('rejects malformed provider data before it reaches the UI', async t => {
  const post = await openApi(t, async () => geminiResponse({ ...film, durationMinutes: '98' }));
  const response = await post(selection);
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { error: 'invalid_recommendation' });
});

test('retries when Gemini repeats an older film from the account history', async t => {
  const exclude = [{ originalTitle: 'Wall-e', year: 2008 }, { originalTitle: 'Toy Story', year: 1995 }];
  const next = { ...film, title: 'Рататуй', originalTitle: 'Ratatouille', year: 2007 };
  let calls = 0;
  const post = await openApi(t, async () => geminiResponse(calls++ === 0 ? film : next));
  const response = await post({ ...selection, exclude });
  assert.equal(response.status, 200);
  assert.equal(calls, 2);
  assert.deepEqual(await response.json(), next);
});

test('rejects a repeated Ukrainian title even with another original title and year', async t => {
  const first = { ...film, title: 'Реінкарнація', originalTitle: 'Hereditary', year: 2018 };
  const duplicate = { ...film, title: 'Реінкарнація', originalTitle: 'Another Name', year: 2019 };
  const alternative = { ...film, title: 'Маяк', originalTitle: 'The Lighthouse', year: 2019 };
  let calls = 0;
  const post = await openApi(t, async () => geminiResponse(calls++ ? alternative : duplicate));
  const response = await post({ ...selection, exclude: [{ title: first.title, originalTitle: first.originalTitle, year: first.year }] });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).title, 'Маяк');
});
