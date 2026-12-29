import { LoaderCircle } from 'lucide-react';

type Props = { label?: string; size?: number; className?: string };

export default function Spinner({ label = '불러오는 중', size = 18, className = '' }: Props) {
  return (
    <span role="status" aria-live="polite" className={`inline-flex items-center justify-center gap-2 text-sm text-brand ${className}`}>
      <LoaderCircle aria-hidden="true" size={size} className="shrink-0 animate-spin motion-reduce:animate-none" />
      <span>{label}</span>
    </span>
  );
}
