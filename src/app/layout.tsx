import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'KAKAO BOOK | 나의 다음 책을 만나는 곳', description: '도서를 검색하고 마음에 드는 책을 나만의 서재에 담아보세요.' };
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}
