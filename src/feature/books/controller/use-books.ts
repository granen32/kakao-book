'use client';
import { useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { usePersistentState } from '@/core/storage/use-persistent-state';
import { booksQueryOptions } from './queries';
import { addRecent, bookId, isBookList, isStringList } from '../book-utils';
import type { Book, SearchInput, SearchTarget } from '../types';
export function useBooks() {
  const [tab, setTab] = useState<'search' | 'favorites'>('search');
  const [input, setInput] = useState<SearchInput>({ query: '', target: '', sort: 'accuracy' });
  const [submitted, setSubmitted] = useState(input);
  const [favorites, saveFavorites] = usePersistentState<Book[]>('cdri:books:favorites', [], isBookList);
  const [recent, saveRecent] = usePersistentState<string[]>('cdri:books:recent', [], isStringList);
  const [notice, setNotice] = useState('');
  const results = useInfiniteQuery({
    ...booksQueryOptions(submitted),
    enabled: !!submitted.query && tab === 'search',
  });
  function search(query = input.query, target: SearchTarget = '') {
    const trimmed = query.trim(); if (!trimmed) return;
    setInput({ ...input, query: target ? '' : trimmed, target });
    setSubmitted({ query: trimmed, target, sort: 'accuracy' }); setTab('search');
    if (!saveRecent(addRecent(recent, trimmed))) setNotice('브라우저 저장 공간을 사용할 수 없어 검색어를 저장하지 못했습니다.');
  }
  function toggleFavorite(book: Book) {
    const exists = favorites.some(item => bookId(item) === bookId(book));
    const next = exists ? favorites.filter(item => bookId(item) !== bookId(book)) : [book, ...favorites];
    setNotice(saveFavorites(next) ? (exists ? '찜한 책에서 삭제했습니다.' : '찜한 책에 추가했습니다.') : '브라우저 저장 공간을 사용할 수 없습니다.');
  }
  const books = tab === 'favorites' ? favorites : Array.from(new Map(results.data?.pages.flatMap(p => p.documents).map(b => [bookId(b), b])).values());
  return { tab, setTab, input, setInput, submitted, search, results, books, favorites, recent, saveRecent, toggleFavorite, notice,
    total: tab === 'favorites' ? favorites.length : (results.data?.pages[0]?.meta.total_count ?? 0) };
}
