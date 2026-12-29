import { test, expect, type Page, type TestInfo } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';

async function screenshot(page: Page, info: TestInfo, name: string) {
  const directory = join(process.cwd(), 'qa', 'screenshots');
  await mkdir(directory, { recursive: true });
  await page.screenshot({ path: join(directory, `${info.project.name}-${name}.png`), fullPage: true });
}

async function search(page: Page, query = '노르웨이의 숲') {
  const response = page.waitForResponse(r => r.url().includes('/api/books?') && new URL(r.url()).searchParams.get('query') === query);
  await page.getByRole('textbox', { name: '검색어', exact: true }).fill(query);
  await page.getByRole('textbox', { name: '검색어', exact: true }).press('Enter');
  const result = await response;
  expect(result.status()).toBe(200);
  await expect(page.getByRole('article').first()).toBeVisible();
  return result;
}

test.beforeEach(async ({ page }) => { await page.goto('/'); await page.evaluate(() => document.fonts.ready); });

test('초기 화면·Tailwind 색상·본문 폭·런타임 오류', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole('heading', { name: '도서 검색', exact: true })).toBeVisible();
  await expect(page.getByText('검색된 결과가 없습니다.')).toBeVisible();
  await expect(page.getByText('도서 검색을 이용하려면')).toHaveCount(0);
  await expect(page.getByRole('navigation').getByRole('button', { name: '도서 검색', exact: true })).toHaveAttribute('aria-current', 'page');
  expect(await page.locator('body').evaluate(element => getComputedStyle(element).color)).toBe('rgb(53, 60, 73)');
  expect(await page.locator('body').evaluate(element => getComputedStyle(element).fontFamily)).toContain('Noto Sans KR');
  await expect(page.getByText('KAKAO BOOK', { exact: true })).toHaveCSS('font-size', '24px');
  await expect(page.getByText('KAKAO BOOK', { exact: true })).toHaveCSS('line-height', '24px');
  await expect(page.getByRole('navigation').getByRole('button').first()).toHaveCSS('font-size', '20px');
  await expect(page.getByRole('navigation').getByRole('button').first()).toHaveCSS('line-height', '20px');
  const emptyImage = page.locator('main img');
  await expect(emptyImage).toBeVisible();
  await expect.poll(() => emptyImage.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
  expect((await emptyImage.boundingBox())?.width).toBe(80);
  expect((await emptyImage.boundingBox())?.height).toBe(80);
  if (info.project.name === 'desktop') {
    expect((await page.locator('main').boundingBox())?.width).toBe(960);
    await page.setViewportSize({ width: 1920, height: 1080 });
    const logo = await page.getByText('KAKAO BOOK', { exact: true }).boundingBox();
    // Chromium의 1/64 CSS px 레이아웃 양자화 오차만 허용한다.
    expect(Math.abs(logo!.x - 160)).toBeLessThanOrEqual(1 / 64);
    expect(logo?.y).toBe(24);
    expect(logo?.width).toBe(207);
    expect(logo?.height).toBe(32);
    const menu = await page.getByRole('navigation').getByRole('button').first().boundingBox();
    expect(menu?.x).toBe(767);
    expect(menu?.width).toBe(79);
    const title = await page.getByRole('heading', { level: 1 }).boundingBox();
    expect(title?.x).toBe(516);
    expect(title?.y).toBe(188);
    expect(title?.height).toBe(36);
    const illustration = await emptyImage.boundingBox();
    expect(illustration?.x).toBe(949);
    expect(illustration?.y).toBe(459);
    await page.setViewportSize({ width: 1440, height: 1000 });
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
  await screenshot(page, info, 'initial');
});

test('실제 검색·상세 펼침·표지·구매 새 탭·API 키 비노출', async ({ page }, info) => {
  const response = await search(page);
  expect((await response.request().allHeaders()).authorization).toBeUndefined();
  const card = page.getByRole('article').first();
  await expect(card.getByRole('heading', { level: 2 })).toBeVisible();
  if (info.project.name === 'desktop') {
    await expect(card.getByRole('heading', { level: 2 })).toHaveCSS('font-size', '18px');
    await expect(card.getByRole('heading', { level: 2 })).toHaveCSS('line-height', '18px');
    const button = card.getByRole('link', { name: '구매하기' });
    expect((await button.boundingBox())?.width).toBe(115);
    expect((await button.boundingBox())?.height).toBe(48);
    await expect(button).toHaveCSS('font-size', '16px');
    await expect(button).toHaveCSS('line-height', '16px');
    expect((await card.boundingBox())?.height).toBe(100);
  }
  const purchase = card.getByRole('link', { name: '구매하기' });
  await expect(purchase).toHaveAttribute('target', '_blank');
  expect(await purchase.getAttribute('href')).toMatch(/^https?:\/\//);
  await expect(purchase).toHaveCSS('background-color', 'rgb(50, 104, 212)');
  await screenshot(page, info, 'search');
  await card.getByRole('button', { name: '상세보기' }).click();
  await expect(card.getByRole('heading', { name: '책 소개' })).toBeVisible();
  await expect(card.getByRole('button', { name: '상세보기' })).toHaveAttribute('aria-expanded', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const image = card.getByRole('img', { name: /표지$/ });
  if (await image.count()) await expect.poll(() => image.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await screenshot(page, info, 'detail');
  await card.getByRole('button', { name: '상세보기' }).click();
  await expect(card.getByRole('heading', { name: '책 소개' })).toHaveCount(0);
});

test('찜 추가·목록·새로고침 유지·해제', async ({ page }, info) => {
  await search(page);
  const card = page.getByRole('article').first();
  const title = await card.getByRole('heading', { level: 2 }).innerText();
  await card.hover();
  await card.getByRole('button', { name: `${title} 찜하기`, exact: true }).click();
  await expect(card.getByRole('button', { name: `${title} 찜 해제`, exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: '내가 찜한 책', exact: true }).click();
  await expect(page.getByRole('article')).toHaveCount(1);
  await expect(page.getByRole('article').getByRole('heading', { name: title, exact: true })).toBeVisible();
  await screenshot(page, info, 'favorites');
  await page.reload();
  await page.getByRole('button', { name: '내가 찜한 책', exact: true }).click();
  await expect(page.getByRole('article')).toHaveCount(1);
  await page.getByRole('button', { name: `${title} 찜 해제`, exact: true }).click();
  await expect(page.getByText('찜한 책이 없습니다.')).toBeVisible();
});

test('상세 팝업 위치·키보드·전체/상세 조건 상호 초기화', async ({ page }, info) => {
  const button = page.getByRole('button', { name: '상세검색', exact: true });
  await button.click();
  const dialog = page.getByRole('dialog', { name: '상세 검색' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('textbox', { name: '상세 검색어' })).toBeFocused();
  const popupBox = await dialog.boundingBox();
  const buttonBox = await button.boundingBox();
  expect(popupBox!.y).toBeGreaterThan(buttonBox!.y + buttonBox!.height);
  if (info.project.name !== 'mobile') {
    expect(popupBox!.width).toBe(360);
    expect(popupBox!.height).toBe(160);
  }
  await screenshot(page, info, 'advanced');
  await dialog.getByRole('textbox').press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(button).toBeFocused();
  await page.getByRole('textbox', { name: '검색어', exact: true }).fill('기존 전체 검색');
  await button.click();
  await dialog.getByRole('combobox', { name: '검색 대상' }).selectOption('person');
  await dialog.getByRole('textbox', { name: '상세 검색어' }).fill('무라카미 하루키');
  const detailResponse = page.waitForResponse(r => r.url().includes('/api/books?') && new URL(r.url()).searchParams.get('target') === 'person');
  await dialog.getByRole('button', { name: '검색하기' }).click();
  expect((await detailResponse).status()).toBe(200);
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('textbox', { name: '검색어', exact: true })).toHaveValue('');
  const fullResponse = await search(page);
  expect(new URL(fullResponse.url()).searchParams.get('target')).toBe('');
  await button.click();
  await expect(dialog.getByRole('textbox', { name: '상세 검색어' })).toHaveValue('');
  await expect(dialog.getByRole('combobox')).toHaveValue('title');
  await page.getByRole('heading', { name: '도서 검색', exact: true }).click();
  await expect(dialog).toHaveCount(0);
});

test('최근 검색 8개 제한·중복 제거·삭제·새로고침 유지', async ({ page }) => {
  const recent = ['한강', '하루키', '소설', '민음사', '자바스크립트', '여행', '역사', '독서'];
  await page.evaluate(items => localStorage.setItem('cdri:books:recent', JSON.stringify(items)), recent);
  await page.reload();
  await search(page);
  const input = page.getByRole('textbox', { name: '검색어', exact: true });
  await input.click();
  const group = page.getByRole('group', { name: '최근 검색어' });
  await expect(group.getByRole('button', { name: /검색 기록 삭제/ })).toHaveCount(8);
  await expect(group.getByRole('button', { name: '독서', exact: true })).toHaveCount(0);
  await group.getByRole('button', { name: '노르웨이의 숲', exact: true }).click();
  await expect(group).toHaveCount(0);
  await page.reload();
  await input.click();
  await expect(group.getByRole('button', { name: '노르웨이의 숲', exact: true })).toHaveCount(1);
  await group.getByRole('button', { name: '노르웨이의 숲 검색 기록 삭제', exact: true }).click();
  await expect(group.getByRole('button', { name: /검색 기록 삭제/ })).toHaveCount(7);
  await page.getByRole('heading', { name: '도서 검색', exact: true }).click();
  await expect(group).toHaveCount(0);
});

test('실제 무한 스크롤 다음 페이지·중복 제거', async ({ page }) => {
  await search(page, '무라카미 하루키');
  await expect.poll(() => page.getByRole('article').count()).toBeGreaterThanOrEqual(10);
  const firstCount = await page.getByRole('article').count();
  const next = page.waitForResponse(r => r.url().includes('/api/books?') && Number(new URL(r.url()).searchParams.get('page')) >= 2);
  await page.getByRole('button', { name: '더 보기', exact: true }).scrollIntoViewIfNeeded();
  expect((await next).status()).toBe(200);
  await expect.poll(() => page.getByRole('article').count()).toBeGreaterThan(firstCount);
  const cards = page.getByRole('article');
  for (let index = 0; index < await cards.count(); index++) await expect(cards.nth(index).getByRole('heading', { level: 2 })).toBeVisible();
});

test('실제 빈 결과·429 오류·재시도 복구', async ({ page }, info) => {
  await search(page, '노르웨이의 숲');
  const emptyResponse = page.waitForResponse(r => r.url().includes('/api/books?') && new URL(r.url()).searchParams.get('query') === 'cdri_no_such_book_1715312_20261229');
  const input = page.getByRole('textbox', { name: '검색어', exact: true });
  await input.fill('cdri_no_such_book_1715312_20261229');
  await input.press('Enter');
  expect((await emptyResponse).status()).toBe(200);
  await expect(page.getByText('검색된 결과가 없습니다.')).toBeVisible();
  // 에러 UI 검증에만 응답을 주입하며 정상 검색은 실제 API를 사용합니다.
  await page.route('**/api/books?**', route => route.fulfill({ status: 429, contentType: 'application/json', body: JSON.stringify({ message: 'API 호출 한도를 초과했습니다.' }) }));
  await input.fill('한강');
  await input.press('Enter');
  await expect(page.getByRole('main').getByRole('alert')).toContainText('API 호출 한도를 초과했습니다.');
  await screenshot(page, info, 'error');
  await page.unroute('**/api/books?**');
  await page.getByRole('button', { name: '다시 시도', exact: true }).click();
  await expect(page.getByRole('article').first()).toBeVisible();
  await expect(page.getByRole('main').getByRole('alert')).toHaveCount(0);
});

test('손상된 저장 데이터·키보드 초점·작은 화면 가로 넘침 없음', async ({ page }, info) => {
  await page.evaluate(() => {
    localStorage.setItem('cdri:books:favorites', '{broken');
    localStorage.setItem('cdri:books:recent', '[1,null]');
  });
  await page.reload();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: '콘텐츠로 건너뛰기' })).toBeFocused();
  await expect(page.getByRole('link', { name: '콘텐츠로 건너뛰기' })).toBeInViewport();
  await page.getByRole('button', { name: '내가 찜한 책', exact: true }).click();
  await expect(page.getByText('찜한 책이 없습니다.')).toBeVisible();
  if (info.project.name === 'desktop') {
    await page.getByRole('button', { name: '도서 검색', exact: true }).click();
    await search(page, '자바스크립트');
    for (const width of [320, 375, 700, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px overflow`).toBe(true);
      const card = page.getByRole('article').first();
      await card.getByRole('button', { name: '상세보기' }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px expanded overflow`).toBe(true);
      if (width === 320) await screenshot(page, info, '320px-detail');
      await card.getByRole('button', { name: '상세보기' }).click();
    }
  }
});

test('표지 실패 시 대체 표지와 상세 기능 유지', async ({ page }) => {
  await page.route('https://*.kakaocdn.net/**', route => route.abort('failed'));
  await search(page);
  const card = page.getByRole('article').first();
  await expect(card.getByRole('img', { name: /표지$/ })).toHaveCount(0);
  await expect(card.getByRole('heading', { level: 2 })).toBeVisible();
  await card.getByRole('button', { name: '상세보기' }).click();
  await expect(card.getByRole('heading', { name: '책 소개' })).toBeVisible();
});

test('네트워크 끊김 안내와 재시도 복구', async ({ page }) => {
  await page.route('**/api/books?**', route => route.abort('failed'));
  const input = page.getByRole('textbox', { name: '검색어', exact: true });
  await input.fill('노르웨이의 숲');
  await input.press('Enter');
  await expect(page.getByRole('main').getByRole('alert')).toContainText('네트워크에 연결하지 못했습니다.');
  await page.unroute('**/api/books?**');
  await page.getByRole('button', { name: '다시 시도', exact: true }).click();
  await expect(page.getByRole('article').first()).toBeVisible();
  await expect(page.getByRole('main').getByRole('alert')).toHaveCount(0);
});

test('느린 검색 스피너·스켈레톤·모션 감소 및 완료 전환', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/books?**', async route => { await gate; await route.continue(); });
  const input = page.getByRole('textbox', { name: '검색어', exact: true });
  await input.fill('노르웨이의 숲');
  await input.press('Enter');
  try {
    await expect(page.getByRole('region', { name: '검색 결과' })).toHaveAttribute('aria-busy', 'true');
    await expect(page.getByRole('status', { name: '도서를 검색하고 있습니다.' })).toHaveAttribute('aria-busy', 'true');
    await expect(page.locator('svg.animate-spin').last()).toHaveCSS('animation-name', 'none');
    await expect(page.getByRole('article')).toHaveCount(0);
    await screenshot(page, info, 'loading');
  } finally { release(); }
  await expect(page.getByRole('article').first()).toBeVisible();
  await expect(page.getByRole('region', { name: '검색 결과' })).toHaveAttribute('aria-busy', 'false');
});

test('빠른 재검색 시 이전 요청 취소와 최신 결과 유지', async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  const aborted: string[] = [];
  page.on('requestfailed', request => { if (request.url().includes('/api/books?')) aborted.push(request.url()); });
  await page.route('**/api/books?**', async route => {
    if (new URL(route.request().url()).searchParams.get('query') === '노르웨이의 숲') {
      await gate;
      // 검색 전환으로 이미 취소된 요청은 더 진행할 필요가 없습니다.
      if (route.request().failure()) return;
    }
    await route.continue();
  });
  const input = page.getByRole('textbox', { name: '검색어', exact: true });
  await input.fill('노르웨이의 숲');
  await input.press('Enter');
  await expect(page.getByRole('region', { name: '검색 결과' })).toHaveAttribute('aria-busy', 'true');
  const next = await search(page, '소년이 온다');
  const body = await next.json();
  release();
  await expect.poll(() => aborted.length).toBeGreaterThan(0);
  await expect(page.getByRole('article').first().getByRole('heading', { level: 2 })).toHaveText(body.documents[0].title);
  await expect(input).toHaveValue('소년이 온다');
  await expect(page.getByRole('main').getByRole('alert')).toHaveCount(0);
});

test('다른 탭에서 찜 추가·해제 즉시 동기화', async ({ page, context }) => {
  await search(page);
  const card = page.getByRole('article').first();
  const title = await card.getByRole('heading', { level: 2 }).innerText();
  const other = await context.newPage();
  try {
    await other.goto('/');
    await other.getByRole('button', { name: '내가 찜한 책', exact: true }).click();
    await card.hover();
    await card.getByRole('button', { name: `${title} 찜하기`, exact: true }).click();
    await expect(other.getByRole('article')).toHaveCount(1);
    await card.getByRole('button', { name: `${title} 찜 해제`, exact: true }).click();
    await expect(other.getByText('찜한 책이 없습니다.')).toBeVisible();
  } finally { await other.close(); }
});

test('404 응답과 검색 화면 복귀', async ({ page }) => {
  const response = await page.goto('/qa-missing-page');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: '페이지를 찾을 수 없습니다.' })).toBeVisible();
  await page.getByRole('link', { name: '도서 검색으로 돌아가기' }).click();
  await expect(page.getByRole('heading', { name: '도서 검색', exact: true })).toBeVisible();
});

test('WCAG 자동 접근성: 초기·상세 팝업·실제 결과', async ({ page }) => {
  const scan = async () => {
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(result.violations.map(v => ({ id: v.id, impact: v.impact, targets: v.nodes.map(node => node.target) }))).toEqual([]);
  };
  await scan();
  await page.getByRole('button', { name: '상세검색' }).click();
  await scan();
  await page.getByRole('button', { name: '상세 검색 닫기' }).click();
  await search(page);
  await page.getByRole('article').first().getByRole('button', { name: '상세보기' }).click();
  await scan();
});
