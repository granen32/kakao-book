/** @jest-environment node */
import { NextRequest } from 'next/server';
import { GET } from '@/app/api/books/route';

const originalKey = process.env.KAKAO_REST_API_KEY;
beforeEach(() => { process.env.KAKAO_REST_API_KEY = 'unit-test-key'; });
afterEach(() => {
  if (originalKey === undefined) delete process.env.KAKAO_REST_API_KEY;
  else process.env.KAKAO_REST_API_KEY = originalKey;
});
function request(params = 'query=test') { return new NextRequest(`http://localhost/api/books?${params}`); }

test.each(['', 'query=x&page=0', 'query=x&page=51', 'query=x&page=1.5', 'query=x&target=invalid', 'query=x&sort=invalid'])('잘못된 입력 %s 는 400', async params => {
  const fetch = jest.spyOn(globalThis, 'fetch');
  expect((await GET(request(params))).status).toBe(400);
  expect(fetch).not.toHaveBeenCalled();
});
test('키 미설정 시 가짜 결과 없이 503', async () => {
  delete process.env.KAKAO_REST_API_KEY;
  const response = await GET(request());
  expect(response.status).toBe(503);
  expect(await response.json()).not.toHaveProperty('documents');
});
test('키는 upstream 헤더에만 전달하고 10권·조건·페이지를 보존한다', async () => {
  const body = { documents: [], meta: { total_count: 0, pageable_count: 0, is_end: true } };
  const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(body));
  const response = await GET(request('query=test&target=title&sort=latest&page=2'));
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(body);
  const [url, options] = fetch.mock.calls[0];
  expect(new URL(String(url)).searchParams.get('size')).toBe('10');
  expect(new URL(String(url)).searchParams.get('page')).toBe('2');
  expect(options?.headers).toEqual({ Authorization: 'KakaoAK unit-test-key' });
});
test.each([[401, 502], [403, 502], [429, 429], [500, 503]])('upstream %s 를 %s 로 변환하고 원시 본문은 숨긴다', async (status, expected) => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('unit-test-key private error', { status }));
  const response = await GET(request());
  expect(response.status).toBe(expected);
  expect(await response.text()).not.toContain('unit-test-key');
});
test('네트워크/시간 초과는 504 안내', async () => {
  jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('unit-test-key'));
  const response = await GET(request());
  expect(response.status).toBe(504);
  expect(await response.text()).not.toContain('unit-test-key');
});
