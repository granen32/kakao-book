import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const query = params.get('query')?.trim() || '';
  const target = params.get('target') || '';
  const sort = params.get('sort') || 'accuracy';
  const page = Number(params.get('page') || 1);
  if (!query || query.length > 200 || !['', 'title', 'person', 'publisher', 'isbn'].includes(target) || !['accuracy', 'latest'].includes(sort) || !Number.isInteger(page) || page < 1 || page > 50) {
    return NextResponse.json({ message: '검색어와 검색 조건을 확인해주세요.' }, { status: 400 });
  }
  const key = process.env.KAKAO_REST_API_KEY?.trim();
  if (!key) return NextResponse.json({ message: '카카오 REST API 키가 설정되지 않았습니다. .env.local의 KAKAO_REST_API_KEY를 설정한 후 서버를 재시작해주세요.' }, { status: 503 });
  const upstream = new URLSearchParams({ query, sort, page: String(page), size: '10' });
  if (target) upstream.set('target', target);
  try {
    const response = await fetch(`https://dapi.kakao.com/v3/search/book?${upstream}`, {
      headers: { Authorization: `KakaoAK ${key}` }, cache: 'no-store',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(10000)]),
    });
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) return NextResponse.json({ message: '카카오 API 인증에 실패했습니다. REST API 키와 앱 권한을 확인해주세요.' }, { status: 502 });
      if (response.status === 429) return NextResponse.json({ message: 'API 호출 한도를 초과했습니다. 잠시 후 다시 시도해주세요.' }, { status: 429 });
      return NextResponse.json({ message: '도서 검색 서비스를 일시적으로 이용할 수 없습니다.' }, { status: 503 });
    }
    return NextResponse.json(await response.json());
  } catch {
    return NextResponse.json({ message: '검색 서비스 응답이 지연되고 있습니다. 다시 시도해주세요.' }, { status: 504 });
  }
}
