'use client';

import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { primaryButton } from '@/core/components/styles';
import type { SearchTarget } from '../types';

type Props = {
  query: string;
  onQuery: (value: string) => void;
  onSearch: (query: string, target: SearchTarget) => void;
  recent: string[];
  onRecent: (items: string[]) => boolean;
};

export default function SearchPanel({ query, onQuery, onSearch, recent, onRecent }: Props) {
  const [advanced, setAdvanced] = useState(false);
  const [focused, setFocused] = useState(false);
  const [detailQuery, setDetailQuery] = useState('');
  const [target, setTarget] = useState<SearchTarget>('title');
  const container = useRef<HTMLDivElement>(null);
  const detailInput = useRef<HTMLInputElement>(null);
  const advancedButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function outside(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) {
        setAdvanced(false);
        setFocused(false);
      }
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);

  useEffect(() => { if (advanced) detailInput.current?.focus(); }, [advanced]);

  function closeAdvanced() {
    setAdvanced(false);
    advancedButton.current?.focus();
  }

  function fullSearch(value: string) {
    if (!value.trim()) return;
    setDetailQuery('');
    setTarget('title');
    setAdvanced(false);
    setFocused(false);
    onSearch(value, '');
  }

  const showRecent = focused && recent.length > 0;

  return (
    <div
      className="relative mb-6 w-search-panel max-w-full wide:ml-search-inset"
      ref={container}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
          setAdvanced(false);
        }
      }}
      onKeyDown={event => {
        if (event.key === 'Escape') {
          if (advanced) closeAdvanced();
          setFocused(false);
        }
      }}
    >
      <form className="flex items-center gap-2.5 tablet:gap-4" aria-label="전체 검색" onSubmit={event => { event.preventDefault(); fullSearch(query); }}>
        <div className={`relative flex h-[46px] w-search-field max-w-[calc(100%-82px)] items-center gap-[9px] bg-search-surface px-3.5 tablet:h-[50px] tablet:max-w-[calc(100%-88px)] tablet:gap-[11px] tablet:px-2.5 ${showRecent ? 'rounded-t-[25px]' : 'rounded-search'}`}>
          <Search size={20} className="hidden shrink-0 tablet:block" />
          <input
            aria-label="검색어"
            className="min-w-0 flex-1 border-0 bg-transparent text-sm leading-6 placeholder:text-muted tablet:text-base"
            placeholder="검색어를 입력하세요"
            value={query}
            onFocus={() => setFocused(true)}
            onClick={() => setFocused(true)}
            onChange={event => onQuery(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'ArrowDown') setFocused(true);
              if (event.key === 'Enter' && event.nativeEvent.isComposing) event.preventDefault();
            }}
            maxLength={200}
            autoComplete="off"
          />
          <button className="flex items-center bg-transparent p-0.5 text-muted tablet:hidden" type="submit" aria-label="도서 검색" disabled={!query.trim()}><Search size={18} /></button>
          {showRecent && (
            <div className="absolute inset-x-0 top-full z-10 rounded-b-[25px] bg-search-surface pt-2 pr-6 pb-[18px] pl-[18px] tablet:pl-[41px]" aria-label="최근 검색어" role="group">
              {recent.map(item => (
                <div className="my-0.5 flex items-center gap-3" key={item}>
                  <button type="button" className="min-w-0 flex-1 py-[7px] text-left text-xs wrap-anywhere text-muted tablet:text-sm" onClick={() => fullSearch(item)}>{item}</button>
                  <button type="button" className="p-[7px]" aria-label={`${item} 검색 기록 삭제`} onClick={() => onRecent(recent.filter(value => value !== item))}><X size={17} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
        <button
          ref={advancedButton}
          type="button"
          className="rounded-lg border border-[#c3c6cc] bg-white p-2 text-xs leading-4 whitespace-nowrap text-muted aria-expanded:border-brand aria-expanded:text-brand tablet:px-2.5 tablet:py-[9px] tablet:text-sm"
          aria-expanded={advanced}
          aria-controls="advanced-search"
          onClick={() => { setAdvanced(!advanced); setFocused(false); }}
        >상세검색</button>
      </form>
      {advanced && (
        <form
          className="absolute top-16 right-0 z-20 w-[330px] max-w-[calc(100vw-40px)] rounded-lg bg-white px-6 pt-10 pb-9 shadow-advanced tablet:w-advanced-panel tablet:min-h-advanced-height tablet:max-w-[calc(100vw-48px)]"
          id="advanced-search"
          role="dialog"
          aria-label="상세 검색"
          onSubmit={event => {
            event.preventDefault();
            if (!detailQuery.trim()) return;
            onQuery('');
            onSearch(detailQuery, target);
            closeAdvanced();
          }}
        >
          <button type="button" className="absolute top-2.5 right-2.5 grid place-items-center p-1 text-muted" aria-label="상세 검색 닫기" onClick={closeAdvanced}><X size={17} /></button>
          <div className="mb-4 flex h-8 gap-1">
            <select className="w-[100px] shrink-0 border-b border-[#d2d4d8] bg-white px-1.5 text-sm" aria-label="검색 대상" value={target} onChange={event => setTarget(event.target.value as SearchTarget)}>
              <option value="title">제목</option><option value="person">저자명</option><option value="publisher">출판사</option>
            </select>
            <input ref={detailInput} className="min-w-0 flex-1 border-b border-brand px-2 text-sm placeholder:text-muted" aria-label="상세 검색어" value={detailQuery} onChange={event => setDetailQuery(event.target.value)} placeholder="검색어 입력" maxLength={200} />
          </div>
          <button type="submit" className={`${primaryButton} h-9 w-full text-sm`} disabled={!detailQuery.trim()}>검색하기</button>
        </form>
      )}
    </div>
  );
}
