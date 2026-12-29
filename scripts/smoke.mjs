import assert from 'node:assert/strict';
const base = process.env.BOOKS_SMOKE_URL || 'http://127.0.0.1:3100';
async function request(params) {
  const response = await fetch(`${base}/api/books?${new URLSearchParams(params)}`, { signal: AbortSignal.timeout(15000) });
  return { status: response.status, data: await response.json() };
}
for (const params of [{}, { query: '책', page: '0' }, { query: '책', page: '51' }, { query: '책', page: '1.5' }, { query: '책', target: 'invalid' }, { query: '책', sort: 'invalid' }]) {
  assert.equal((await request(params)).status, 400);
}
const search = await request({ query: '무라카미 하루키', target: 'person', page: '1' });
if (process.env.BOOKS_SMOKE_LIVE === 'true') {
  assert.equal(search.status, 200, '유효한 API 키가 필요합니다.');
  assert.ok(Array.isArray(search.data.documents));
  assert.ok(search.data.documents.length <= 10);
  assert.equal(typeof search.data.meta.is_end, 'boolean');
  assert.equal(typeof search.data.meta.total_count, 'number');
  for (const params of [
    { query: '노르웨이의 숲', target: 'title' },
    { query: '민음사', target: 'publisher' },
    { query: '무라카미 하루키', target: 'person', page: '2' },
  ]) {
    const result = await request(params);
    assert.equal(result.status, 200);
    assert.ok(result.data.documents.length > 0 && result.data.documents.length <= 10);
  }
  const empty = await request({ query: 'cdri_no_such_book_1715312_20261229' });
  assert.equal(empty.status, 200);
  assert.equal(empty.data.documents.length, 0);
  assert.equal(empty.data.meta.is_end, true);
  console.log('PASS: 실제 Kakao 제목·저자·출판사·다음 페이지·빈 결과·입력 검증');
} else {
  assert.equal(search.status, 503, '키 미설정 검증입니다. 실제 키를 설정했다면 BOOKS_SMOKE_LIVE=true로 실행하세요.');
  assert.match(search.data.message, /API 키가 설정되지/);
  assert.equal(search.data.documents, undefined, '키가 없을 때 샘플 결과를 반환하면 안 됩니다.');
  console.log('PASS: 키 미설정 503·샘플 응답 없음·잘못된 입력 400');
}
