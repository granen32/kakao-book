'use client';

import { useId, useState } from 'react';
import { BookOpen, ChevronDown, Heart } from 'lucide-react';
import { primaryButton, secondaryButton } from '@/core/components/styles';
import { priceLabel, safeUrl } from '../book-utils';
import type { Book } from '../types';

type Props = { book: Book; favorite: boolean; onToggle: () => void };

export default function BookCard({ book, favorite, onToggle }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const descriptionId = useId();
  const url = safeUrl(book.url);
  const thumbnail = safeUrl(book.thumbnail);
  const price = book.sale_price >= 0 ? book.sale_price : book.price;

  return (
    <article
      aria-label={book.title}
      className={`group grid gap-[15px] border-b border-line py-5 tablet:gap-4 tablet:px-6 wide:gap-6 ${expanded
        ? 'grid-cols-[110px_minmax(0,1fr)] items-start tablet:min-h-book-detail tablet:grid-cols-[160px_minmax(0,1fr)_190px] tablet:gap-5 tablet:py-[26px] wide:grid-cols-[210px_minmax(0,1fr)_240px] wide:gap-8 wide:py-6 wide:pr-4 wide:pl-[54px]'
        : 'min-h-book-row grid-cols-[48px_minmax(0,1fr)] items-center tablet:grid-cols-[70px_minmax(0,1fr)_310px] tablet:py-[15.5px] wide:grid-cols-[72px_minmax(0,1fr)_368px] wide:pr-4 wide:pl-12'}`}
    >
      <div className={`relative justify-self-center ${expanded ? 'h-[155px] w-[110px] tablet:h-[230px] tablet:w-40 wide:h-[280px] wide:w-detail-cover' : 'h-[68px] w-12 wide:justify-self-start'}`}>
        {thumbnail && !imageFailed ? (
          // eslint-disable-next-line @next/next/no-img-element -- API 표지 실패 시 대체 UI를 직접 표시합니다.
          <img className="h-full w-full object-cover" src={thumbnail} alt={`${book.title} 표지`} loading="lazy" onError={() => setImageFailed(true)} />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-[5px] bg-surface text-muted"><BookOpen size={25} /><small className="max-w-full overflow-hidden p-0.5 text-center text-[8px] leading-[1.4]">{book.title}</small></div>
        )}
        <button
          className={`absolute grid size-[26px] place-items-center rounded-full transition-opacity motion-reduce:transition-none ${expanded ? 'top-2 right-2' : 'top-px right-px'} ${favorite ? 'text-[#e95d3e]' : 'bg-white/85 text-muted'} ${expanded || favorite ? 'opacity-100' : 'opacity-100 tablet:opacity-0 tablet:group-hover:opacity-100 tablet:focus-visible:opacity-100'}`}
          aria-label={`${book.title} ${favorite ? '찜 해제' : '찜하기'}`}
          aria-pressed={favorite}
          onClick={onToggle}
        ><Heart size={20} fill={favorite ? 'currentColor' : 'none'} /></button>
      </div>
      <div className={`min-w-0 ${expanded ? 'tablet:pt-2 wide:pt-5' : ''}`}>
        <div className={`flex min-w-0 flex-wrap items-baseline ${expanded ? 'gap-2' : 'gap-1.5 tablet:gap-4'}`}>
          <h2 className={`m-0 text-[15px] leading-[22px] font-bold wrap-anywhere break-keep tablet:text-base tablet:leading-6 ${expanded ? 'wide:text-book-detail-title wide:leading-[26px]' : 'wide:text-book-title wide:leading-[18px]'}`}>{book.title}</h2>
          <span className="text-xs leading-4 font-medium wrap-anywhere text-muted wide:text-book-author wide:leading-[14px]">{book.authors.join(', ') || '저자 미상'}</span>
        </div>
        {expanded && (
          <div id={descriptionId} className="mt-3 tablet:mt-[22px] wide:mt-4 wide:max-w-[360px]">
            <h3 className="mb-3 text-sm leading-6 font-bold wide:text-book-section-title wide:leading-[26px]">책 소개</h3>
            <p className="text-[11px] leading-[18px] font-medium wrap-anywhere whitespace-pre-wrap tablet:text-book-description tablet:leading-4">{book.contents || '등록된 책 소개가 없습니다.'}</p>
            <dl className="mt-4 grid grid-cols-[45px_1fr] gap-[5px] text-[10px] text-muted"><dt>출판사</dt><dd className="wrap-anywhere">{book.publisher || '정보 없음'}</dd><dt>출간일</dt><dd>{book.datetime ? book.datetime.slice(0, 10) : '정보 없음'}</dd><dt>ISBN</dt><dd className="wrap-anywhere">{book.isbn || '정보 없음'}</dd></dl>
          </div>
        )}
      </div>
      <div className={`grid items-center gap-2 tablet:col-auto ${expanded
        ? 'col-span-full grid-cols-2 gap-2.5 tablet:flex tablet:min-h-[230px] tablet:flex-col tablet:items-stretch tablet:gap-4 tablet:self-stretch wide:min-h-[280px]'
        : 'col-start-2 grid-cols-2 tablet:grid-cols-[80px_110px_104px] wide:grid-cols-[122px_115px_115px]'}`}>
        <div className={`col-span-full flex items-baseline gap-2 tablet:col-auto tablet:flex-col tablet:items-end tablet:text-right ${expanded ? 'justify-end tablet:mt-auto tablet:gap-2.5' : 'justify-start'}`}>
          {expanded && <span className="text-[10px] text-muted">정가 <del className="ml-2 text-base text-ink">{priceLabel(book.price)}</del></span>}
          <strong className="text-base leading-6 whitespace-nowrap wide:text-lg">{expanded && <small className="mr-2 text-[10px] font-normal text-muted">할인가 </small>}{priceLabel(price)}</strong>
        </div>
        {url ? (
          <a className={`${primaryButton} px-3 py-[11px] text-xs font-medium tablet:py-[15px] tablet:text-sm wide:h-12 wide:py-0 wide:text-book-action wide:leading-4 ${expanded ? 'col-start-1 row-start-2 w-full' : ''}`} href={url} target="_blank" rel="noopener noreferrer">구매하기</a>
        ) : <span className="text-center text-xs text-muted">구매 링크 없음</span>}
        <button
          className={`${secondaryButton} py-[11px] text-xs font-medium tablet:py-[15px] tablet:text-sm wide:h-12 wide:py-0 wide:text-book-action wide:leading-4 ${expanded ? 'col-start-2 w-full tablet:order-first tablet:w-[115px] tablet:self-end' : ''}`}
          aria-expanded={expanded}
          aria-controls={expanded ? descriptionId : undefined}
          onClick={() => setExpanded(!expanded)}
        >상세보기 <ChevronDown size={14} className={expanded ? 'rotate-180' : ''} /></button>
      </div>
    </article>
  );
}
