/** @jest-environment node */
import { getJson, HttpError } from '@/core/api/http';

test('정상 JSON과 호출 취소용 signal을 전달한다', async () => {
  const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ count: 1 }));
  await expect(getJson('/api/books', new AbortController().signal)).resolves.toEqual({ count: 1 });
  expect(fetch.mock.calls[0][1]?.signal).toBeInstanceOf(AbortSignal);
});
test('API 오류의 메시지와 상태를 보존한다', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ message: '호출 한도 초과' }, { status: 429 }));
  await expect(getJson('/api/books')).rejects.toMatchObject({ message: '호출 한도 초과', status: 429 });
});
test('JSON이 아닌 오류 응답은 기본 안내를 사용한다', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('bad gateway', { status: 502 }));
  await expect(getJson('/api/books')).rejects.toMatchObject({ message: '요청을 처리하지 못했습니다.', status: 502 });
});
test('네트워크 실패를 한국어로 안내한다', async () => {
  jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
  await expect(getJson('/api/books')).rejects.toBeInstanceOf(HttpError);
});
test('응답 시간 초과를 구분한다', async () => {
  jest.spyOn(globalThis, 'fetch').mockRejectedValue(new DOMException('timeout', 'TimeoutError'));
  await expect(getJson('/api/books')).rejects.toMatchObject({ status: 504 });
});
test('검색 전환 취소는 네트워크 실패로 바꾸지 않는다', async () => {
  const controller = new AbortController();
  controller.abort();
  const error = new DOMException('aborted', 'AbortError');
  jest.spyOn(globalThis, 'fetch').mockRejectedValue(error);
  await expect(getJson('/api/books', controller.signal)).rejects.toBe(error);
});
