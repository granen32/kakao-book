# 실행·검증 규칙

## 명령
- Node.js 22 이상. npm ci → .env.local에 KAKAO_REST_API_KEY 설정 → npm run dev.
- http://localhost:3000. dev/start는 고정 hostname 옵션 없이3000포트 사용. QA 격리 서버는 기존3102/3103 유지.
- npm run typecheck: TypeScript. npm run lint: ESLint 경고도 실패.
- npm test: Jest/Testing Library 단위·컴포넌트·API 계약 테스트. npm run test:watch는 감시 실행.
- npm run test:coverage: V8 커버리지. 공통/도서 유틸/컴포넌트/컨트롤러의 라인·문장 80%, 함수 80%, 분기 70% 미만이면 실패. 결과 .qa/coverage.
- npm run build: 프로덕션 빌드.
- npm run verify: 타입·린트·Jest 커버리지·빌드를 순서대로 실행, 실패 시 중단.
- npm run test:smoke: 실행 중 서버에서 입력 오류 400·키 미설정 503·가짜 성공 데이터 없음 확인.
- 실제 키 설정 후 BOOKS_SMOKE_LIVE=true로 smoke 실행 시 실제 응답·최대 10권·메타 확인.
- npm run qa: verify 후 Playwright. 테스트용 프로덕션 서버(3102)를 자동 실행·종료한다.
- npm run test:e2e: build 이후 실행. 독립 headless Chrome에서 desktop 1440×1000, tablet 820×1180, mobile 390×844 검증. 실제 키 필요. 앱에서 mock 성공 데이터 사용 금지. 테스트 안에서 실패 응답만 주입 가능.
- npm run test:api-errors: build 이후 격리 서버(3103) 환경을 미설정/잘못된 키로 실행하여 503/502 확인. 실제 .env.local 변경 금지.

## 불변 조건
- 시각 디자인은 Figma. AssetFlow는 코드 구조 참고. 사용자 정정에 반하는 사이드바·보라색 테마·데모 모드를 추가하지 않는다.
- Tailwind v4 유틸리티를 사용하며 globals.css에는 테마·기본 접근성 규칙만 둔다. 공통 버튼은 core/components/styles.ts에서 조합하고 같은 크기의 충돌 유틸리티를 중복하지 않는다.
- 폰트는 로컬 Noto Sans KR Variable. Figma 확정값과 추정을 구분하고 전체 px 일치는 원본 노드·에셋 대조 후에만 보고한다.
- 사용자 지정으로 브라우저 Figma 프로퍼티를 구현 근거로 사용할 수 있다. API 접근이 거부되어도 새 공유를 요구하지 않는다. 화면별 인스턴스의 다른 값은 qa/FIGMA-MEASUREMENTS.md로 구분한다.
- 경로 loading/error/not-found와 core Spinner/BookListSkeleton을 사용한다. 모션 감소 시 애니메이션을 중단한다. 검색 전환 취소는 네트워크 오류로 표시하지 않는다.
- app은 라우팅·서버, feature는 화면·화면 API, controller는 상태·Query, core는 공통. core에서 feature를 참조하지 않는다.
- draft와 제출 조건을 구분. 전체/상세 검색은 서로 초기화. Query 키에 제출된 검색어·대상·정렬 포함.
- API 페이지당 10권, is_end 또는 50페이지에서 중단. 찜도 10개씩 표시.
- API 키를 브라우저·응답·문서·로그에 포함하지 않는다. 미설정 상태를 샘플 데이터로 대체하지 않는다.
- AbortSignal 전달 및 10초 upstream·15초 client 타임아웃. 읽기 요청만 제한적 재시도.
- ISBN13 우선 도서 식별, 최근 검색 최대 8개. 저장 snapshot은 문자열로 구독하고 구조 확인. 저장 실패 표시.

## 수동 UI 흐름
1. Figma와 상단 탭·본문·검색창·파란 버튼·빈 화면 비교. 작은 화면 확인.
2. 실제 키 입력 후 전체 Enter 검색, 표지/저자/가격/구매 링크 확인.
3. 상세검색 버튼 하단 팝업 → 제목/저자명/출판사 → 검색하기 → 팝업 닫힘 및 전체 입력 초기화.
4. 전체 검색 재실행 시 상세 조건 초기화, 최근 8개·개별 삭제·재시작 유지.
5. 상세 펼침·하트 저장·찜 목록·새로고침 유지·찜 해제.
6. 스크롤 다음 10권·중복 없음·종료 상태, 실제 빈 검색 결과.
7. 키 없음·인증 실패·429·시간 초과와 재시도. 자동 검증과 실제 API 성공 검증을 구분.

## 복구
조회는 재시도 가능. 손상 storage는 기본값으로 표시하고 임의 전체 삭제 금지. 키 변경 시 개발 서버 재시작, 프로덕션은 실행 환경에 키를 주입한 뒤 재시작. 실패 검사 비활성화 금지. 중단 시 PLAN에 결과·제약·다음 행동 기록.
