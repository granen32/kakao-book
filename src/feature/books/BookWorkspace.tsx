'use client';

import { useState } from 'react';
import Image from 'next/image';
import Spinner from '@/core/components/Spinner';
import BookListSkeleton from '@/core/components/BookListSkeleton';
import { useBooks } from './controller/use-books';
import { bookId } from './book-utils';
import BookCard from './components/BookCard';
import SearchPanel from './components/SearchPanel';
import InfiniteLoader from './components/InfiniteLoader';

export default function BookWorkspace({ configured }: { configured: boolean }) {
  const c = useBooks();
  const [favoriteLimit, setFavoriteLimit] = useState(10);
  const favoriteIds = new Set(c.favorites.map(bookId));
  const searching = c.tab === 'search';
  const visible = searching ? c.books : c.books.slice(0, favoriteLimit);

  return (
    <>
      <a href="#main" className="fixed -top-16 left-2.5 z-50 bg-white p-3 focus:top-2.5">콘텐츠로 건너뛰기</a>
      <header className="relative min-h-[120px] bg-white px-6 pt-6 tablet:flex tablet:h-header tablet:min-h-0 tablet:items-center tablet:px-[calc(100%/12)] tablet:pt-0">
        <div className="flex h-8 w-logo shrink-0 items-center text-logo font-figma-logo tracking-normal whitespace-nowrap text-ink">KAKAO BOOK</div>
        <nav className="mt-[22px] flex items-center gap-7 tablet:absolute tablet:top-0 tablet:right-8 tablet:mt-0 tablet:h-full tablet:gap-8 wide:right-auto wide:left-[calc(50%-193px)] wide:gap-14" aria-label="주 메뉴">
          {(['search', 'favorites'] as const).map(tab => (
            <button key={tab} className={`flex h-[26.67px] items-center border-b border-transparent bg-transparent py-0 text-nav font-figma-nav whitespace-nowrap text-ink aria-[current=page]:border-brand ${tab === 'search' ? 'wide:w-[79px]' : 'wide:w-[101px]'}`} aria-current={c.tab === tab ? 'page' : undefined} onClick={() => c.setTab(tab)}>{tab === 'search' ? '도서 검색' : '내가 찜한 책'}</button>
          ))}
        </nav>
      </header>
      <main id="main" className="mx-auto mt-[35px] mb-[60px] w-library max-w-[calc(100%-40px)] tablet:mt-[60px] tablet:max-w-[calc(100%-48px)] wide:mt-section-top">
        <h1 className="mb-4 flex h-9 items-center text-xl leading-6 font-bold text-title tablet:text-search-title wide:ml-search-inset">{searching ? '도서 검색' : '내가 찜한 책'}</h1>
        {searching && <SearchPanel query={c.input.query} onQuery={query => c.setInput({ ...c.input, query })} onSearch={c.search} recent={c.recent} onRecent={c.saveRecent} />}
        <section aria-label={searching ? '검색 결과' : '찜한 도서'} aria-busy={searching && c.results.isFetching}>
          <div className="mt-[25px] mb-4 flex items-center gap-4 text-sm leading-6 font-medium tablet:mt-0 tablet:text-base wide:ml-search-inset"><span>{searching ? '도서 검색 결과' : '찜한 책'}</span><span>총 <b className="ml-1 font-normal text-brand">{c.total.toLocaleString('ko-KR')}</b>권</span></div>
          {searching && !configured && <p className="my-3.5 text-[11px] leading-[1.8] text-muted tablet:text-xs" role="status">도서 검색을 이용하려면 카카오 REST API 키를 설정해주세요.</p>}
          {searching && c.results.isFetching && !c.results.isFetchingNextPage && <div className="flex justify-center p-[22px]"><Spinner label={visible.length > 0 ? '검색 결과를 갱신하고 있습니다.' : '도서를 검색하고 있습니다.'} /></div>}
          {searching && c.results.isFetching && !c.results.isFetchingNextPage && visible.length === 0 && <BookListSkeleton />}
          {searching && c.results.isError && <div role="alert" className="flex flex-wrap items-center gap-4 bg-[#fff6f3] p-[18px] text-[13px] leading-[1.8] text-[#a44f3b]"><span>{c.results.error.message}</span><button disabled={c.results.isFetching} className="rounded-[5px] border border-[#e6cbc5] bg-white px-3 py-1.5 whitespace-nowrap" onClick={() => c.results.isFetchNextPageError ? c.results.fetchNextPage() : c.results.refetch()}>다시 시도</button></div>}
          {visible.length === 0 && !(searching && c.results.isFetching) && !(searching && c.results.isError) && (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-5 py-[55px] text-center tablet:min-h-[310px] wide:justify-start wide:pt-[105px]">
              <div className="flex w-40 flex-col items-center wide:relative wide:left-[30px]">
                <Image src="/images/empty-books.png" width={80} height={80} alt="" className="size-20 wide:-translate-x-px" />
                <p className="mt-6 w-full text-sm leading-6 font-medium whitespace-nowrap text-muted tablet:text-base wide:leading-4">{!searching ? '찜한 책이 없습니다.' : '검색된 결과가 없습니다.'}</p>
              </div>
            </div>
          )}
          <div>{visible.map(book => <BookCard key={bookId(book)} book={book} favorite={favoriteIds.has(bookId(book))} onToggle={() => c.toggleFavorite(book)} />)}</div>
          {searching
            ? <InfiniteLoader enabled={!!c.results.hasNextPage} loading={c.results.isFetchingNextPage} failed={c.results.isFetchNextPageError} onLoad={() => { void c.results.fetchNextPage(); }} />
            : <InfiniteLoader enabled={favoriteLimit < c.favorites.length} loading={false} failed={false} onLoad={() => setFavoriteLimit(limit => limit + 10)} />}
        </section>
        <div role="status" aria-live="polite" className="mt-[18px] min-h-[18px] text-center text-xs leading-[18px] text-muted">{c.notice}</div>
      </main>
    </>
  );
}
