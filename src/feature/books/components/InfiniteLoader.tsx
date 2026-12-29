'use client';
import { useEffect, useEffectEvent, useRef } from 'react';
import Spinner from '@/core/components/Spinner';
export default function InfiniteLoader({ enabled, loading, failed, onLoad }: { enabled: boolean; loading: boolean; failed: boolean; onLoad: () => void }) {
  const sentinel = useRef<HTMLDivElement>(null);
  const load = useEffectEvent(() => onLoad());
  useEffect(() => {
    if (!enabled || loading || failed) return;
    const observer = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) load(); }, { rootMargin: '120px' });
    const node = sentinel.current;
    if (node) observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, loading, failed]);
  return <div ref={sentinel} className="m-4 flex min-h-[25px] items-center justify-center gap-2 text-center text-xs text-brand">{loading && <Spinner label="도서를 더 불러오고 있습니다." />}{enabled && !loading && <button className="bg-transparent p-2.5" onClick={onLoad}>{failed ? '다시 불러오기' : '더 보기'}</button>}</div>;
}
