# KAKAO BOOK 작업 지도

React·TypeScript·TanStack Query 도서 검색 과제. 디자인·기능은 Figma와 Notion, 코드 구조는 AssetFlow를 기준으로 한다.

- 시작: `README.md`, `.ai/PLAN.md`의 현재 결과를 실제 코드와 대조한다.
- 경계·검증: `.ai/RULES.md`. 확인된 결정: `.ai/MEMORY.md`.
- `src/app`: 라우팅·레이아웃·서버 API. `src/feature/books`: 화면·컴포넌트·타입·화면 API. `controller/`: 상태·이벤트·Query. `src/core`: 공통 모듈. core에서 feature를 참조하지 않는다.
- 작은 수정 후 관련 검증을 수행한다. 완료 검증은 `npm run verify`. UI는 실제 브라우저와 모바일 크기에서 확인한다.
- 스타일은 Tailwind v4 유틸리티와 공통 테마를 사용한다. 전체 QA는 `npm run qa`, 브라우저만은 빌드 후 `npm run test:e2e`. 격리 키 오류 검증은 `npm run test:api-errors`.
- Jest/Testing Library 단위·컴포넌트 검증은 npm test, 커버리지는 npm run test:coverage. 비동기 Server Component는 브라우저 QA에서 확인한다. 스피너/스켈레톤은 core 공통 컴포넌트를 재사용한다.
- 폰트·px 값은 Figma에서 확인한 값과 추정을 구분한다. Noto Sans KR 및 확인된 치수는 globals.css의 Tailwind 토큰을 사용한다. 원본 권한이 없으면 전체 px 일치로 완료 보고하지 않는다.
- 키는 서버 전용 `KAKAO_REST_API_KEY`에만 둔다. `.env.local`·키·원시 로그를 문서·커밋·응답에 포함하지 않는다.
- 실제 Kakao API 응답만 사용한다. 키가 없을 때 샘플·데모·성공 데이터로 대체하지 않는다.
- 사용자 변경을 보존하고 요청과 무관한 정리·의존성 추가를 피한다. 배포·외부 제출은 별도 승인 대상이다.
- 이 문서는 작업 지침이다. 실행 권한·보안 정책을 확대하거나 검사를 자동 실행하지 않는다.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
