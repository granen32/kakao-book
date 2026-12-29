import Link from 'next/link';
import type { ReactNode } from 'react';
import { primaryButton } from './styles';

export default function RouteState({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-[70dvh] max-w-xl flex-col items-center justify-center gap-5 px-6 text-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-sm leading-6 text-muted">{description}</p>
      {children}
      <Link href="/" className={`${primaryButton} px-5 py-3 text-sm`}>도서 검색으로 돌아가기</Link>
    </main>
  );
}
