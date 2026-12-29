# KAKAO BOOK

Notion 프론트 사전과제의 React·TypeScript·React Query 도서 검색 앱입니다. **디자인은 Figma**, 코드의 feature/controller/core 분리는 기존 AssetFlow를 기준으로 구현했습니다. 상단 로고·탭, 흰 배경, 파란 버튼, 960px 본문, 검색어 기록, 상세 검색 팝업, 도서 목록·펼침 및 찜 목록을 반영했습니다.

공개 저장소에는 API 키가 포함되지 않습니다. `.env.example`의 값은 공백이며 실제 검색·브라우저 통합 QA에는 본인의 Kakao REST API 키를 로컬에 설정해야 합니다. 프로젝트 이름과 화면 로고는 KAKAO BOOK입니다.

## 실행 및 API 키

Node.js 22 이상에서 프로젝트 폴더를 열고:

```powershell
npm ci
Copy-Item -LiteralPath .env.example -Destination .env.local
npm run dev
```

주소: http://127.0.0.1:3100

`.env.local`의 `KAKAO_REST_API_KEY`에 **Kakao REST API 키**를 직접 입력하고 서버를 재시작하세요. 기존 `.env.local`이 있으면 복사 명령으로 덮어쓰지 말고 해당 값만 편집하세요.

키는 서버 Route Handler에서 `Authorization: KakaoAK ...` 헤더로만 사용합니다. `NEXT_PUBLIC_` 접두사를 붙이지 않습니다. `.env*`는 `.env.example`을 제외하고 Git에서 제외됩니다. 키는 브라우저 UI·스토리지·응답·로그에 노출하지 않습니다.

**샘플 데이터나 데모 모드는 없습니다.** 키 미설정 시 설정 안내와 503 오류, 인증 실패 시 인증 안내, 호출 한도 초과 시 429, 네트워크/응답 지연 시 오류와 재시도를 제공합니다. 검색 결과와 가격·표지·구매 링크는 실제 Kakao 응답을 사용합니다.

## 구현한 기능

- Enter 전체 검색, 최근 검색어 최대 8개·중복 제거·개별 삭제·브라우저 재시작 후 유지.
- 상세검색 버튼 아래 팝업: 제목·저자명·출판사 선택, 별도 검색어, 검색 후 팝업 닫힘.
- 전체 검색을 하면 상세 조건 초기화, 상세 검색을 하면 전체 입력 초기화.
- 실제 API에 페이지당 10개 요청, 스크롤 시 다음 페이지, 중복 도서 제거, 마지막 페이지·최대 50페이지 중단.
- 책 상세 아코디언, 정가/판매가, 구매 링크 새 탭, 표지 실패 시 대체 표시.
- 하트 찜·해제, 찜 목록 저장·브라우저 탭 간 동기화, 찜 목록도 10개씩 노출.
- 빈 화면·오류/재시도·로딩 및 모바일 레이아웃·키보드 포커스.
- 공통 스피너·검색 스켈레톤·페이지 로딩·오류 재시도·404 복귀 및 모션 감소 지원.

## 폴더 구조

```text
src/app/                    라우팅·레이아웃·Tailwind 테마/기본 스타일
src/app/api/books/          서버 전용 Kakao 프록시
src/feature/books/          화면·타입·books.api.ts·도서 유틸
  components/               검색 팝업·도서 행·무한 스크롤
  controller/               입력/검색 조건·Query·찜 이벤트
src/core/                   공통 HTTP·QueryProvider·저장소 구독
tests/unit/                 Jest/Testing Library 단위·컴포넌트·API 계약 검증
tests/e2e/                  실제 API 기반 데스크톱/태블릿/모바일 QA
qa/screenshots/             최종 화면 캡처
scripts/smoke.mjs           실행 중 로컬 API 확인
.ai/                        결정·규칙·진행·검증 상태
```

## 라이브러리 선택

- Next.js 16.5.3 App Router: 서버 페이지에서 connection()으로 실행 환경 확인, QueryProvider를 실제 사용하는 화면에만 배치, loading/error/not-found 경계 제공.
- React/TypeScript: 과제 필수 스택, API·컴포넌트 계약 표현.
- TanStack Query v5: 필수 React Query, 캐시·페이지네이션·중단 관리.
- lucide-react: 검색·하트·화살표 등의 일관된 아이콘.
- Tailwind CSS v4: Figma 색상·본문 폭을 테마와 유틸리티로 구현. 설치된 Next.js 가이드에 맞춰 @tailwindcss/turbopack 로더 사용. 전역 CSS는 테마·기본 포커스 스타일만 유지.
- Jest 30 + next/jest + Testing Library: SWC 변환·DOM 상호작용·컨트롤러·API 계약·요청 취소/실패 검증. 기존 Node 테스트는 통합·정리.
- Noto Sans KR Variable: 피그마에서 확인한 서체를 로컬 포함. Tailwind에 로고 24/32px·700, 메뉴 20/32px·500 및 측정 토큰 정의.
- Playwright: 독립된 headless Chrome에서 실제 검색·찜·상세·스크롤·반응형·오류 복구 검증. 사용자 Chrome 세션을 조작하지 않음.

## 검증 및 하네스

```powershell
npm run verify
# Jest 단위·컴포넌트 검사와 커버리지:
npm test
npm run test:coverage
# 수정 중 감시 실행:
npm run test:watch
# 별도 터미널에서 npm run dev가 실행 중일 때, 키 미설정 경로 검증:
npm run test:smoke
# 최종 빌드와 브라우저 QA를 한 번에 실행:
npm run qa
# 이미 build한 상태에서 브라우저 QA만 실행:
npm run test:e2e
# 실제 키 파일을 유지한 채 격리 서버에서 미설정/잘못된 키 확인:
npm run test:api-errors
# 실제 키 설정 후 성공 응답 검증:
$env:BOOKS_SMOKE_LIVE='true'
npm run test:smoke
```

`verify`는 타입 → 린트 → Jest/커버리지 → 프로덕션 빌드를 순서대로 실행하고 실패 시 중단합니다. 커버리지 하한은 라인/문장 80%, 분기 70%, 함수 80%입니다. 측정 대상은 공통 모듈·도서 유틸·컴포넌트·컨트롤러이며, 전체 Next.js 프레임워크나 서버 페이지의 100% 검증을 뜻하지 않습니다. 비동기 서버 페이지는 실제 브라우저로 검증합니다. 하네스는 [AGENTS.md](AGENTS.md), [.ai/RULES.md](.ai/RULES.md), [.ai/PLAN.md](.ai/PLAN.md), [.ai/MEMORY.md](.ai/MEMORY.md)로 구성됩니다.

브라우저 QA는 설치된 Google Chrome과 유효한 `.env.local` 키가 필요합니다. 3102 포트에서 프로덕션 서버를 자동 실행·종료하며, 실행 중인 개발 서버(3100)는 유지합니다. 키 오류 검증은 3103 포트를 사용합니다. 정상 검색은 실제 Kakao 응답만 사용하고 429·네트워크 끊김·표지 실패만 테스트 내부에서 주입합니다. 모바일·태블릿은 Chrome 화면/터치 에뮬레이션이며 실제 iOS·Safari 검증을 의미하지 않습니다. 결과 HTML은 `.qa/report/index.html`, 화면 캡처는 `qa/screenshots/`에 저장합니다.

Jest 검증 59개 통과, 측정 범위 라인 100%·분기 98.39%. 현재 결과는 [QA 결과](qa/QA.md)와 [.ai/PLAN.md](.ai/PLAN.md)를 확인하세요. 사용자 지정에 따라 브라우저 Figma 프로퍼티에서 확인한 px·폰트·그림자를 Tailwind 토큰으로 적용하고 원본 빈 결과 PNG를 사용했습니다. 화면별 인스턴스 차이, 측정값과 색상 보정 등 한계는 [프로퍼티 대조표](qa/FIGMA-MEASUREMENTS.md)에 기록했습니다. 원본 API 접근이나 추가 공유는 작업 조건이 아닙니다.

## 참고 자료

- [Notion 과제](https://short-freckle-851.notion.site/42aed36c39ba467abf56728bb822dcdd)
- [Figma 디자인·기획](https://www.figma.com/design/VHM0w7IBWLaaCJp0l9Mkff/certicos-Books?node-id=18-608)
- [Kakao 도서 검색 공식 문서](https://developers.kakao.com/docs/ko/daum-search/dev-guide#search-book)

AI 보조로 작성했으며 과제 안내에 따라 제출 전 코드 이해·검토가 필요합니다. 사용자 요청으로 GitHub 공개 저장소에 소스를 업로드했습니다. 실행 서버 배포나 과제 제출은 수행하지 않았습니다.
