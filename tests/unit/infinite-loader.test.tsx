import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import InfiniteLoader from '@/feature/books/components/InfiniteLoader';

let intersection: IntersectionObserverCallback;
const disconnect = jest.fn();
beforeEach(() => {
  global.IntersectionObserver = jest.fn(callback => {
    intersection = callback;
    return { observe: jest.fn(), disconnect, unobserve: jest.fn() };
  }) as unknown as typeof IntersectionObserver;
});

test('화면 진입 시 다음 페이지를 읽고 구독을 정리한다', () => {
  const load = jest.fn();
  const { unmount } = render(<InfiniteLoader enabled loading={false} failed={false} onLoad={load} />);
  act(() => intersection([{ isIntersecting: false }] as IntersectionObserverEntry[], {} as IntersectionObserver));
  expect(load).not.toHaveBeenCalled();
  act(() => intersection([{ isIntersecting: true }] as IntersectionObserverEntry[], {} as IntersectionObserver));
  expect(load).toHaveBeenCalledTimes(1);
  unmount();
  expect(disconnect).toHaveBeenCalled();
});
test('로딩/실패/종료 상태에서는 자동 요청하지 않는다', () => {
  const { rerender } = render(<InfiniteLoader enabled loading failed={false} onLoad={jest.fn()} />);
  expect(screen.getByRole('status')).toHaveTextContent('도서를 더 불러오고 있습니다.');
  expect(global.IntersectionObserver).not.toHaveBeenCalled();
  rerender(<InfiniteLoader enabled={false} loading={false} failed={false} onLoad={jest.fn()} />);
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});
test('페이지 추가 실패는 수동 재시도로 복구한다', async () => {
  const load = jest.fn();
  render(<InfiniteLoader enabled loading={false} failed onLoad={load} />);
  expect(global.IntersectionObserver).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('button', { name: '다시 불러오기' }));
  expect(load).toHaveBeenCalledTimes(1);
});
