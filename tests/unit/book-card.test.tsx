import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BookCard from '@/feature/books/components/BookCard';
import { book } from './fixtures';

test('실제 도서 계약의 제목·저자·판매가·안전한 구매 링크 표시', () => {
  render(<BookCard book={book} favorite={false} onToggle={jest.fn()} />);
  expect(screen.getByRole('heading', { name: book.title })).toBeInTheDocument();
  expect(screen.getByText('18,000원')).toBeInTheDocument();
  expect(screen.getByRole('link')).toHaveAttribute('target', '_blank');
  expect(screen.getByRole('link')).toHaveAttribute('rel', 'noopener noreferrer');
});
test('상세 펼침·소개·접기를 제어한다', async () => {
  render(<BookCard book={book} favorite={false} onToggle={jest.fn()} />);
  await userEvent.click(screen.getByRole('button', { name: '상세보기' }));
  expect(screen.getByText(book.contents)).toBeVisible();
  expect(screen.getByText('20,000원')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '상세보기' })).toHaveAttribute('aria-expanded', 'true');
  await userEvent.click(screen.getByRole('button', { name: '상세보기' }));
  expect(screen.queryByText(book.contents)).not.toBeInTheDocument();
});
test('찜 토글의 콜백과 선택 상태를 표시한다', async () => {
  const toggle = jest.fn();
  render(<BookCard book={book} favorite onToggle={toggle} />);
  const button = screen.getByRole('button', { name: `${book.title} 찜 해제` });
  expect(button).toHaveAttribute('aria-pressed', 'true');
  await userEvent.click(button);
  expect(toggle).toHaveBeenCalledTimes(1);
});
test('표지 오류와 없는 가격·소개·출판일·구매 URL을 안전하게 처리한다', async () => {
  render(<BookCard book={{ ...book, authors: [], contents: '', publisher: '', datetime: '', isbn: '', sale_price: -1, thumbnail: book.thumbnail, url: 'javascript:alert(1)' }} favorite={false} onToggle={jest.fn()} />);
  fireEvent.error(screen.getByRole('img', { name: `${book.title} 표지` }));
  expect(screen.queryByRole('img', { name: `${book.title} 표지` })).not.toBeInTheDocument();
  expect(screen.getByText('구매 링크 없음')).toBeInTheDocument();
  expect(screen.getByText('20,000원')).toBeInTheDocument();
  expect(screen.getByText('저자 미상')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: '상세보기' }));
  expect(screen.getByText('등록된 책 소개가 없습니다.')).toBeInTheDocument();
});
