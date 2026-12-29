export default function BookListSkeleton({ label = '도서를 검색하고 있습니다.' }: { label?: string }) {
  return (
    <div role="status" aria-label={label} aria-live="polite" aria-busy="true">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="flex min-h-[100px] items-center gap-6 border-b border-line py-5 tablet:px-6 wide:px-12">
            <div className="h-[68px] w-12 shrink-0 rounded bg-surface" />
            <div className="flex-1 space-y-3"><div className="h-4 w-3/5 rounded bg-surface" /><div className="h-3 w-1/3 rounded bg-surface" /></div>
            <div className="hidden h-11 w-28 rounded-lg bg-surface tablet:block" />
          </div>
        ))}
      </div>
    </div>
  );
}
