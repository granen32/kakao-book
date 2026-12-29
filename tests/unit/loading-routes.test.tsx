import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Spinner from '@/core/components/Spinner';
import BookListSkeleton from '@/core/components/BookListSkeleton';
import RouteState from '@/core/components/RouteState';
import Loading from '@/app/loading';
import ErrorPage from '@/app/error';
import NotFound from '@/app/not-found';

test('스피너에 읽을 수 있는 상태와 모션 감소 처리가 있다', () => {
  const { container } = render(<Spinner />);
  expect(screen.getByRole('status')).toHaveTextContent('불러오는 중');
  expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  expect(container.querySelector('svg')).toHaveClass('motion-reduce:animate-none');
});
test('스켈레톤은 가짜 검색 도서를 만들지 않고 바쁜 상태를 알린다', () => {
  render(<BookListSkeleton />);
  expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
  expect(screen.queryByRole('article')).not.toBeInTheDocument();
});
test('라우트 로딩 화면에 스피너와 스켈레톤을 제공한다', () => {
  render(<Loading />);
  expect(screen.getByRole('heading', { name: '도서 검색' })).toBeInTheDocument();
  expect(screen.getByText('서재를 불러오고 있습니다.')).toBeInTheDocument();
});
test('오류 화면 재시도와 홈 복귀 링크를 제공하며 원시 오류는 노출하지 않는다', async () => {
  const retry = jest.fn();
  render(<ErrorPage error={new Error('비공개 오류')} retry={retry} />);
  await userEvent.click(screen.getByRole('button', { name: '화면 다시 불러오기' }));
  expect(retry).toHaveBeenCalledTimes(1);
  expect(screen.queryByText('비공개 오류')).not.toBeInTheDocument();
  expect(screen.getByRole('link')).toHaveAttribute('href', '/');
});
test('404 화면에 복귀 경로를 제공한다', () => {
  render(<NotFound />);
  expect(screen.getByRole('heading', { name: '페이지를 찾을 수 없습니다.' })).toBeInTheDocument();
  expect(screen.getByRole('link')).toHaveAttribute('href', '/');
});
test('공통 상태 화면에 추가 동작을 전달할 수 있다', () => {
  render(<RouteState title="상태" description="안내"><button>추가 동작</button></RouteState>);
  expect(screen.getByRole('button', { name: '추가 동작' })).toBeInTheDocument();
});
