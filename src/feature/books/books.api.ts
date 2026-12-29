import { getJson } from '@/core/api/http';
import type { BooksResponse, SearchInput } from './types';
export function searchBooks(input: SearchInput, page: number, signal?: AbortSignal) {
  const params = new URLSearchParams({ ...input, page: String(page) });
  return getJson<BooksResponse>(`/api/books?${params}`, signal);
}
