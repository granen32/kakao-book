# 진행 상태

## 목표
Figma 디자인·기획과 실제 Kakao 키 기반 도서 검색을 구현한다. AssetFlow의 feature/controller/core 분리만 참고하고, 로컬 하네스와 검증을 제공한다.

## 현재 실행
- 사용자 요청으로 dev/start의 고정 hostname 옵션을 제거하고3000포트로 변경. README와 smoke 기본 URL은 http://localhost:3000.
- 기존3100 서버를 종료하고 npm run dev로3000 개발 서버 실행. HTTP200·KAKAO BOOK 렌더와 smoke(키 공백503·입력400·샘플 없음) 통과. API 키 공백 상태 유지.
- GitHub granen32/kakao-book의 main에 실행 설정 변경 반영.

## 현재 작업: KAKAO BOOK 공개 저장소 업로드
- 사용자 요청: 프로젝트 이름 KAKAO BOOK, GitHub 공개 저장소, API 키 공백.
- 표시 이름·메타데이터·화면 로고와 npm 패키지 kakao-book 반영. 실제 .env.local 값을 공백으로 변경하고 Git 제외 확인. 공개 .env.example도 공백.
- 업로드 후보에서 기존 API 키 문자열이 없음을 확인. .next/node_modules/.qa/.swc/실제 환경 파일 제외. Git main 최초 초기화; 원격 저장소는 granen32/kakao-book 이름이 비어 있음을 확인.
- 키 없는 상태로 npm run verify 종료0(타입·린트·Jest59개·빌드). 실제 Chrome의 새 제목/로고·키 설정 안내·API503 확인. npm run test:smoke 종료0(503·400·샘플 없음). qa/screenshots/desktop-keyless.png 생성.
- 이전 실제 API QA45개는 이름 변경·키 제거 전 이력으로 구분.
- GitHub https://github.com/granen32/kakao-book 공개 저장소 생성 및 main 업로드 완료. 연결 도구로 visibility=public 확인, 원격 main과 로컬 커밋 일치 확인. .env.local은 공백이며 추적되지 않음. 로컬 실행은 키 없는 프로덕션 서버3100.

## 이전 작업: Figma 프로퍼티 기준 px·폰트 적용
- 사용자 최신 지시: 원본 API 접근을 요구하지 않고 브라우저 프로퍼티 패널로 진행한다. 공유/복제본은 작업 조건이 아니다.
- 보기 전용 Figma에서 검색 초기 Header/SearchBox, BookListItem/Detail, 상세 팝업의 치수·폰트·그림자를 직접 읽음. 확정값과 이전 찜 navigation의 다른 값을 qa/FIGMA-MEASUREMENTS.md에 기록.
- 검색 Header 기준 로고24/24px·207×32 프레임, 메뉴20/20px·x767/902, 제목22/24px·x516/y188, 필드480×50 반경100, 목록 제목18/18·저자14/14, 버튼115×48·16/16, 상세 표지210×280·본문10/16, 팝업360×160과 그림자를 Tailwind에 적용.
- Figma icon_book.png를 UI로 내보내고 사용자가 저장 완료. Downloads의 해당 PNG를 public/images/empty-books.png로 복사하여 80×80 슬롯에 적용. 다른 사용자 파일은 수정하지 않음.
- 초기 재검증에서 이미지 완료 대기 누락과 기존 Tailwind 행간 유틸리티 우선순위 충돌을 발견해 수정. 확인된 빈 결과160×120px·x910/y459 및 라벨16/16px도 반영.
- 최종 검증: npm run verify 통과(타입·린트·Jest59개·빌드), 마지막 CSS 보정 후 npm run build와 npm run lint 통과. 전체 Playwright45/45 통과(2.0분, 종료0). px·실제 API·3개 화면 크기·axe 규칙 제외 없이 통과. 추가 검증을 반복할 필요 없음.
- 데스크톱 초기/상세와 모바일 상세/팝업 캡처를 직접 확인. 최신 결과는 qa/QA.md와 .qa/report/index.html. 완료된 범위는 프로퍼티에서 확인한 스타일 반영과 로컬 QA이며 원본 전체 픽셀 동일성 주장은 하지 않는다.
- 남은 한계: 로컬 폰트 글리프 자연 폭은 원본 폰트 바이너리와 동일 확인 안 됨. 원본 파랑/일부 보조 회색은 대비 보정값 유지. 전체 원본 이미지의 픽셀 차이 검사는 하지 않음.

## 이전 작업: Next.js 구성·Jest·추가 QA
- npm 기준 Next.js 16.5.3 / React 19.3.1 최신 안정 버전 확인. 기존 구조와 Figma 디자인 유지.
- 공통 Spinner/Skeleton, loading/error/not-found, 서버 런타임 connection 및 Provider 범위 축소, queryOptions 분리, useEffectEvent 적용.
- 기존 Node 테스트를 Jest/Testing Library로 통합하고 커버리지, 접근성·지연/경합·스토리지 동기화 QA 추가.
- 원본·사용자 파일은 보존하고 비어 있는 프로젝트 폴더만 확인 후 정리. node_modules/.next 내부는 정리 대상에서 제외.
- Jest 59개 통과, 측정 범위 라인 100%/분기 98.39%. 추가 QA 중 대비 부족 발견하여 보정. 이후 사용자 요청으로 Figma px/폰트 일치 작업 추가.
- Figma 브라우저 실측: 로고 Noto Sans KR 24/32px 700, x160 y24, 메뉴 20/32px 500 색상 #3A3A3A. 확인된 폰트는 로컬 Fontsource와 Tailwind 토큰으로 반영.
- Figma 연결 완료지만 원본 파일 접근 거부. create_session 오류 후 whoami로 연결 상태 확인. 사용자가 원본 접근 권한 공유 예정으로 응답. 공유 완료 또는 복제본 링크 확인 후 남은 원본 치수/에셋을 추출할 것. 미확인 치수를 px 일치로 보고하지 않는다.
- 최종 코드 검증: npm run verify 종료0(타입·린트·Jest59개·빌드). 키 없음503/잘못된 키502 격리 검증 통과.
- 브라우저 전체 실행44/45: 세 크기의 기능·axe 검증 통과. 로고 폭207px 대비208.203125px로 남은1건 실패. 폰트 로드 대기 및 1/64px 좌표 양자화 허용을 적용한 로고 단독 재실행도 폭 차이로 실패. 검사 기준은 유지한다.
- 최신 상세 결과: qa/QA.md, 원본 확인값/미확인값: qa/FIGMA-MEASUREMENTS.md. 다음 행동은 공유 완료 확인 후 Figma 세션 생성→원본 컨텍스트·스크린샷 추출→폰트 폭과 나머지 px/에셋 수정→관련 QA 재검증.
- 주요 변경: src/app 라우트 상태, core 로딩/Query, feature/books 컨트롤러와 화면, globals.css 폰트/토큰, Jest·Playwright 및 tests/unit, package 설정. 로컬 개발 서버3100 유지. 아래30개/6개 결과는 이번 작업 이전의 검증 이력이다.

## 이전 작업: Tailwind 전환 및 QA
- 사용자 요청에 따라 Tailwind CSS v4.3.5 유틸리티로 화면·컴포넌트 스타일 전환. 글로벌 CSS는 테마·기본 접근성 스타일만 유지.
- 설치된 Next.js 16.5.3 문서에 따라 @tailwindcss/turbopack 로더 사용.
- 별도 headless Chrome과 3102 포트의 프로덕션 서버로 데스크톱/태블릿/모바일 QA 구성. 정상 응답은 실제 Kakao API 사용, 오류 UI만 테스트 안에서 실패 응답 주입.
- 최종 타입·린트·단위 테스트·빌드 통과. Playwright 30/30 통과(48.7초), 실제 키 없음/잘못된 키 격리 검증 통과. qa/QA.md에 결과와 캡처 기록.
- QA 중 최근 검색 재열림·초점 복귀·버튼 크기 충돌·네트워크 실패 안내를 수정하고 재검증 완료.

## 구현
- 흰 배경·상단 로고/탭·960px 본문·파란 버튼·목록/펼침·찜 화면으로 수정.
- 전체 Enter 검색·최근 검색 최대 8개, 상세검색 하단 팝업(제목/저자명/출판사), 전체/상세 조건 상호 초기화.
- 10권씩 실제 API 요청·스크롤 추가·중복 제거·50페이지 상한, 찜 목록 10개씩 표시.
- 샘플·데모 응답 제거. 서버 키 미설정/인증/한도/장애/시간 초과 분기.
- 타입·유틸 테스트·API smoke·npm verify 및 AGENTS/RULES/MEMORY/README 구성.

## 이전 검증 이력
- 당시 npm run verify 통과: TypeScript, ESLint 경고 0, 단위 테스트 6/6, 프로덕션 빌드 성공.
- 수정 화면 실제 브라우저에서 상단 로고/탭·검색창·빈 화면·키 미설정 안내 렌더 확인.
- npm run test:smoke 통과: 키 미설정 503, 샘플 성공 응답 없음, 입력 오류 400.
- Kakao 앱 생성 완료 상태 확인 후 플랫폼 키 페이지에서 REST API 키를 .env.local에 직접 저장. 키 값은 출력·문서화하지 않음.
- BOOKS_SMOKE_LIVE=true npm run test:smoke 통과: 실제 Kakao 200 응답·최대 10개·메타·입력 검증. 제목/저자/출판사 실제 검색도 각각 응답 확인.
- 확장 live smoke 통과: 제목·저자·출판사·2페이지·없는 도서 빈 결과·입력 오류. 스크립트 변경 후 ESLint 통과.
- 이후 별도 Chrome QA로 검색·상세·찜·재시작 유지·최근 검색·스크롤·오류 복구를 desktop/tablet/mobile에서 모두 검증 완료. 320~1440px 긴 제목/상세 가로 넘침 없음 확인.

## 제약·다음 행동
- 사용자 회사명 CRDI 및 운영정책 확인 승인 이후 앱 Certicos Books 생성 완료 상태를 콘솔에서 확인. 추가 앱·키는 생성하지 않음.
- 실제 키 연결·검색 API·브라우저 QA 완료. Chrome 에뮬레이션 기준이며 실제 iOS/Safari 검증은 수행하지 않음.
- 주요 파일: src/app, src/feature/books, src/core, tests, scripts, .ai, 설정·README.
