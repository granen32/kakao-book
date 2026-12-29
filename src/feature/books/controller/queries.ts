import { infiniteQueryOptions } from '@tanstack/react-query';
import { searchBooks } from '../books.api';
import type { SearchInput } from '../types';

export function booksQueryOptions(input: SearchInput) {
  return infiniteQueryOptions({
    queryKey: ['books', input] as const,
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => searchBooks(input, pageParam, signal),
    getNextPageParam: (last, pages) => !last.meta.is_end && pages.length < 50 ? pages.length + 1 : undefined,
  });
}
