import type { Book } from './types.ts';
export function bookId(book: Book) { return book.isbn.trim().split(/\s+/).at(-1) || book.url || `${book.title}:${book.authors.join(',')}`; }
export function priceLabel(price: number) { return price >= 0 ? `${price.toLocaleString('ko-KR')}원` : '가격 정보 없음'; }
export function safeUrl(url: string) { try { const parsed = new URL(url); return ['https:', 'http:'].includes(parsed.protocol) ? parsed.href : undefined; } catch { return undefined; } }
export function isBook(value: unknown): value is Book {
  if (!value || typeof value !== 'object') return false;
  const b = value as Record<string, unknown>;
  return ['title', 'contents', 'url', 'isbn', 'datetime', 'publisher', 'thumbnail', 'status'].every(k => typeof b[k] === 'string')
    && ['authors', 'translators'].every(k => Array.isArray(b[k]) && (b[k] as unknown[]).every(v => typeof v === 'string'))
    && typeof b.price === 'number' && Number.isFinite(b.price) && typeof b.sale_price === 'number' && Number.isFinite(b.sale_price);
}
export const isBookList = (value: unknown): value is Book[] => Array.isArray(value) && value.every(isBook);
export const isStringList = (value: unknown): value is string[] => Array.isArray(value) && value.every(v => typeof v === 'string');
export function addRecent(items: string[], query: string) { return [query.trim(), ...items.filter(v => v !== query.trim())].filter(Boolean).slice(0, 8); }
