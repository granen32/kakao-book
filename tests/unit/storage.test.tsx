import { act, renderHook } from '@testing-library/react';
import { usePersistentState } from '@/core/storage/use-persistent-state';
import { isStringList } from '@/feature/books/book-utils';

beforeEach(() => localStorage.clear());
const useItems = () => usePersistentState('test:items', [] as string[], isStringList);

test('기본값·저장·동일 문서 구독에 반영한다', () => {
  const { result } = renderHook(useItems);
  expect(result.current[0]).toEqual([]);
  act(() => { expect(result.current[1](['한강'])).toBe(true); });
  expect(result.current[0]).toEqual(['한강']);
  expect(localStorage.getItem('test:items')).toBe('["한강"]');
});
test('손상되거나 잘못된 저장 데이터는 기본값을 사용한다', () => {
  localStorage.setItem('test:items', '{broken');
  const { result, rerender } = renderHook(useItems);
  expect(result.current[0]).toEqual([]);
  localStorage.setItem('test:items', '[1]');
  rerender();
  expect(result.current[0]).toEqual([]);
});
test('다른 탭의 storage 이벤트를 구독한다', () => {
  const { result } = renderHook(useItems);
  act(() => {
    localStorage.setItem('test:items', '["다른 탭"]');
    window.dispatchEvent(new StorageEvent('storage', { key: 'test:items' }));
  });
  expect(result.current[0]).toEqual(['다른 탭']);
});
test('저장 공간을 사용할 수 없을 때 실패를 반환하고 읽기도 안전하다', () => {
  jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
  const { result } = renderHook(useItems);
  expect(result.current[0]).toEqual([]);
  expect(result.current[1](['도서'])).toBe(false);
});
