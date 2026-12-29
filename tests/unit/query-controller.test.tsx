import { act, renderHook, waitFor } from '@testing-library/react';
import QueryProvider from '@/core/query/QueryProvider';
import { createQueryClient } from '@/core/query/client';
import { HttpError } from '@/core/api/http';
import { useBooks } from '@/feature/books/controller/use-books';
import { booksQueryOptions } from '@/feature/books/controller/queries';
import { searchBooks } from '@/feature/books/books.api';
import { book } from './fixtures';
import type { BooksResponse } from '@/feature/books/types';

jest.mock('@/feature/books/books.api', () => ({ searchBooks: jest.fn() }));
const searchMock = jest.mocked(searchBooks);
const response: BooksResponse = { documents: [book, { ...book }], meta: { is_end: true, total_count: 2, pageable_count: 2 } };

beforeEach(() => {
  localStorage.clear();
  searchMock.mockResolvedValue(response);
});

test('400은 재시도하지 않고 500/네트워크는 한 번만 재시도한다', () => {
  const retry = createQueryClient().getDefaultOptions().queries?.retry;
  if (typeof retry !== 'function') throw new Error('재시도 정책이 없습니다.');
  expect(retry(0, new HttpError('한도', 429))).toBe(false);
  expect(retry(0, new HttpError('서버', 503))).toBe(true);
  expect(retry(0, new Error('네트워크'))).toBe(true);
  expect(retry(1, new Error('네트워크'))).toBe(false);
});
test('마지막 페이지와 50페이지에서 추가 조회를 중단한다', () => {
  const options = booksQueryOptions({ query: '도서', target: '', sort: 'accuracy' });
  const next = options.getNextPageParam!;
  expect(next(response, [response], 1, [1])).toBeUndefined();
  const more = { ...response, meta: { ...response.meta, is_end: false } };
  expect(next(more, [more], 1, [1])).toBe(2);
  expect(next(more, Array(50).fill(more), 50, Array(50).fill(1))).toBeUndefined();
});
test('빈 입력은 요청하지 않고 전체 검색의 공백과 중복 도서를 제거한다', async () => {
  const { result } = renderHook(useBooks, { wrapper: QueryProvider });
  act(() => result.current.search('   '));
  expect(searchMock).not.toHaveBeenCalled();
  act(() => result.current.search(' 도서 '));
  await waitFor(() => expect(result.current.books).toHaveLength(1));
  expect(result.current.submitted.query).toBe('도서');
  expect(result.current.recent).toEqual(['도서']);
});
test('상세 검색은 전체 입력을 비우고 전체 재검색은 대상을 초기화한다', async () => {
  const { result } = renderHook(useBooks, { wrapper: QueryProvider });
  act(() => result.current.search('출판사', 'publisher'));
  await waitFor(() => expect(result.current.results.isSuccess).toBe(true));
  expect(result.current.input.query).toBe('');
  expect(result.current.submitted.target).toBe('publisher');
  act(() => result.current.search('전체 검색'));
  expect(result.current.submitted.target).toBe('');
});
test('찜 추가/목록/해제와 저장 실패 알림을 처리한다', () => {
  const { result } = renderHook(useBooks, { wrapper: QueryProvider });
  act(() => result.current.toggleFavorite(book));
  expect(result.current.favorites).toHaveLength(1);
  act(() => result.current.setTab('favorites'));
  expect(result.current.total).toBe(1);
  expect(result.current.books).toEqual([book]);
  act(() => result.current.toggleFavorite(book));
  expect(result.current.favorites).toHaveLength(0);
  expect(result.current.notice).toContain('삭제');
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
  act(() => result.current.toggleFavorite(book));
  expect(result.current.notice).toContain('저장 공간');
  act(() => result.current.search('기록 저장 실패'));
  expect(result.current.notice).toContain('검색어를 저장하지 못했습니다.');
});
