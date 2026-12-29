export class HttpError extends Error {
  constructor(message: string, public readonly status: number) { super(message); }
}
export async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000) });
  } catch (error) {
    // Query 취소는 오류 메시지로 바꾸지 않아 검색 전환 시 불필요한 경고를 막습니다.
    if (signal?.aborted) throw error;
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new HttpError('검색 요청 시간이 초과되었습니다. 다시 시도해주세요.', 504);
    }
    throw new HttpError('네트워크에 연결하지 못했습니다. 연결 상태를 확인하고 다시 시도해주세요.', 503);
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new HttpError(body.message || '요청을 처리하지 못했습니다.', response.status);
  }
  return response.json() as Promise<T>;
}
