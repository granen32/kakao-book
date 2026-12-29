'use client';

import { useTransition } from 'react';
import RouteState from '@/core/components/RouteState';
import Spinner from '@/core/components/Spinner';
import { primaryButton } from '@/core/components/styles';

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  const [pending, startTransition] = useTransition();
  return (
    <RouteState title="화면을 불러오지 못했습니다." description="잠시 후 다시 시도해주세요. 문제가 계속되면 도서 검색 화면으로 돌아갈 수 있습니다.">
      <button disabled={pending} className={`${primaryButton} px-5 py-3 text-sm`} onClick={() => startTransition(() => retry())}>
        {pending ? <Spinner label="다시 불러오는 중" className="text-white" /> : '화면 다시 불러오기'}
      </button>
    </RouteState>
  );
}
