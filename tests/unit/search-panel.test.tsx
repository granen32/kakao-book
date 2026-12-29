import { useState } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchPanel from '@/feature/books/components/SearchPanel';

function setup(recent = ['한강', '하루키']) {
  const search = jest.fn();
  function Harness() {
    const [query, setQuery] = useState('');
    const [items, setItems] = useState(recent);
    return <><SearchPanel query={query} onQuery={setQuery} onSearch={search} recent={items} onRecent={next => { setItems(next); return true; }} /><button>외부 버튼</button></>;
  }
  render(<Harness />);
  return { search, user: userEvent.setup(), input: screen.getByRole('textbox', { name: '검색어' }) };
}

test('빈 검색을 차단하고 Enter로 전체 검색한다', async () => {
  const { user, input, search } = setup([]);
  expect(screen.getByRole('button', { name: '도서 검색' })).toBeDisabled();
  await user.type(input, '  {Enter}');
  expect(search).not.toHaveBeenCalled();
  await user.clear(input);
  await user.type(input, '한강{Enter}');
  expect(search).toHaveBeenLastCalledWith('한강', '');
});
test('이미 초점된 입력을 다시 눌러 기록을 열고, 기록 재사용/삭제한다', async () => {
  const { user, input, search } = setup();
  await user.type(input, '검색{Enter}');
  expect(screen.queryByRole('group')).not.toBeInTheDocument();
  await user.click(input);
  await user.click(screen.getByRole('button', { name: '한강 검색 기록 삭제' }));
  expect(screen.queryByRole('button', { name: '한강' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: '하루키' }));
  expect(search).toHaveBeenLastCalledWith('하루키', '');
});
test('상세 팝업의 검색 대상·별도 검색어·초점 복귀를 제어한다', async () => {
  const { user, input, search } = setup();
  await user.type(input, '전체 입력');
  await user.click(screen.getByRole('button', { name: '상세검색' }));
  const dialog = screen.getByRole('dialog');
  expect(within(dialog).getByRole('textbox')).toHaveFocus();
  expect(within(dialog).getByRole('button', { name: '검색하기' })).toBeDisabled();
  await user.selectOptions(within(dialog).getByRole('combobox'), 'publisher');
  await user.type(within(dialog).getByRole('textbox'), '민음사');
  await user.click(within(dialog).getByRole('button', { name: '검색하기' }));
  expect(search).toHaveBeenLastCalledWith('민음사', 'publisher');
  expect(input).toHaveValue('');
  expect(screen.getByRole('button', { name: '상세검색' })).toHaveFocus();
});
test('전체 검색으로 돌아오면 상세 검색 draft를 초기화한다', async () => {
  const { user, input } = setup();
  await user.click(screen.getByRole('button', { name: '상세검색' }));
  await user.type(screen.getByRole('textbox', { name: '상세 검색어' }), '이전 조건');
  await user.click(screen.getByRole('button', { name: '상세 검색 닫기' }));
  await user.type(input, '전체{Enter}');
  await user.click(screen.getByRole('button', { name: '상세검색' }));
  expect(screen.getByRole('textbox', { name: '상세 검색어' })).toHaveValue('');
  expect(screen.getByRole('combobox')).toHaveValue('title');
});
test('Escape·외부 클릭·초점 이동으로 팝업을 닫는다', async () => {
  const { user, input } = setup();
  await user.click(screen.getByRole('button', { name: '상세검색' }));
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  await user.click(input);
  await user.keyboard('{Escape}{ArrowDown}');
  expect(screen.getByRole('group')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: '외부 버튼' }));
  expect(screen.queryByRole('group')).not.toBeInTheDocument();
  await user.click(input);
  await user.tab();
  await user.click(screen.getByRole('button', { name: '상세검색' }));
  fireEvent.blur(screen.getByRole('textbox', { name: '상세 검색어' }), { relatedTarget: document.body });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
test('한글 조합 중 Enter는 검색으로 처리하지 않는다', () => {
  const { input, search } = setup([]);
  fireEvent.change(input, { target: { value: '한' } });
  expect(fireEvent.keyDown(input, { key: 'Enter', isComposing: true })).toBe(false);
  expect(search).not.toHaveBeenCalled();
});
