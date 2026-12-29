import type { Book } from '@/feature/books/types';

// 테스트 안에서만 쓰는 데이터이며 앱의 API 응답으로 사용하지 않습니다.
export const book: Book = {
  title: '검증용 도서', authors: ['검증 저자'], contents: '컴포넌트 검증을 위한 소개',
  url: 'https://example.com/book/1', isbn: '1234567890 9781234567890',
  datetime: '2025-01-01T00:00:00+09:00', publisher: '검증 출판사',
  translators: [], price: 20000, sale_price: 18000,
  thumbnail: 'https://example.com/cover.jpg', status: '정상판매',
};
