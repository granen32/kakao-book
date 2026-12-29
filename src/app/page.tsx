import { connection } from 'next/server';
import QueryProvider from '@/core/query/QueryProvider';
import BookWorkspace from '@/feature/books/BookWorkspace';

export default async function Page() {
  // 실행 환경의 키 설정 여부만 전달하고 키 자체는 서버에 유지합니다.
  await connection();
  return <QueryProvider><BookWorkspace configured={Boolean(process.env.KAKAO_REST_API_KEY?.trim())} /></QueryProvider>;
}
