import { addRecent, bookId, isBookList, isStringList, priceLabel, safeUrl } from '@/feature/books/book-utils';
import { book } from './fixtures';

test('ISBN13 기준으로 같은 도서를 식별하고 다른 ISBN은 구분한다', () => {
  expect(bookId(book)).toBe(bookId({ ...book, isbn: '9781234567890' }));
  expect(bookId(book)).not.toBe(bookId({ ...book, isbn: '9781234567891' }));
});
test('ISBN 없을 때 URL, URL도 없을 때 제목과 저자로 식별한다', () => {
  expect(bookId({ ...book, isbn: '' })).toBe(book.url);
  expect(bookId({ ...book, isbn: '', url: '' })).toBe(`${book.title}:${book.authors[0]}`);
});
test.each([[-1, '가격 정보 없음'], [0, '0원'], [15000, '15,000원']])('가격 %s를 %s로 표시', (price, label) => expect(priceLabel(price)).toBe(label));
test.each(['javascript:alert(1)', 'data:text/html,hi', '/relative', 'bad url'])('잘못된 구매 URL %s 차단', url => expect(safeUrl(url)).toBeUndefined());
test('HTTP(S) 구매 URL은 유지한다', () => expect(safeUrl(book.url)).toBe(book.url));
test('손상된 저장값과 잘못된 도서 타입을 거부한다', () => {
  for (const value of [null, {}, [{ isbn: 'x' }], [{ ...book, authors: [42] }], [{ ...book, price: NaN }], [{ ...book, sale_price: Infinity }]]) expect(isBookList(value)).toBe(false);
  expect(isBookList([])).toBe(true);
  expect(isBookList([book])).toBe(true);
  expect(isStringList([1, null])).toBe(false);
  expect(isStringList(['한강'])).toBe(true);
});
test('최근 검색의 공백/중복 제거, 8개 제한, 공백 입력 처리', () => {
  expect(addRecent(['한강', '하루키'], ' 하루키 ')).toEqual(['하루키', '한강']);
  expect(addRecent(Array.from({ length: 8 }, (_, i) => String(i)), '새 검색')).toHaveLength(8);
  expect(addRecent([], '  ')).toEqual([]);
});
