import BookListSkeleton from '@/core/components/BookListSkeleton';
import Spinner from '@/core/components/Spinner';

export default function Loading() {
  return (
    <main className="mx-auto mt-[76px] w-[960px] max-w-[calc(100%-40px)]">
      <h1 className="mb-6 text-[22px] font-bold">도서 검색</h1>
      <Spinner label="서재를 불러오고 있습니다." className="mb-6" />
      <BookListSkeleton label="서재 화면을 준비하고 있습니다." />
    </main>
  );
}
