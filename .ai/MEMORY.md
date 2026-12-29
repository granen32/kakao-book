# 확인된 결정

- 요구사항: https://short-freckle-851.notion.site/42aed36c39ba467abf56728bb822dcdd
- 디자인: https://www.figma.com/design/VHM0w7IBWLaaCJp0l9Mkff/certicos-Books?node-id=18-608
- Notion 필수: React, TypeScript, React Query. README에 개요·환경·구조·라이브러리 이유·주요 기능 포함.
- 사용자의 명시적 정정: 디자인은 Figma 기반이며 외부 API 키에 따른 실제 조건으로 동작해야 한다. AssetFlow는 feature/controller/core 코드 구조 참고에만 사용한다.
- Figma 직접 확인: 1920px 프레임, 960px 본문, 흰 배경·파란 #4880EE 버튼·상단 로고/탭. 폰트 스타일 24/22/18/20/14/16/10 등 확인. 초기·결과·찜·전체 검색·상세 검색 화면 확인.
- Figma 주석: 최근 검색어 최대 8개·오래된 순 삭제·재시작 후 유지, Enter 검색·10개씩 페이지, 새 탭 구매, 상세 검색 버튼 하단 팝업 및 선택 조건, 전체/상세 동시 검색 불가·서로 초기화. 찜 데이터는 브라우저 유지.
- 실제 API: GET https://dapi.kakao.com/v3/search/book. target title/person/publisher/isbn, sort accuracy/latest, page 1–50. 화면 상세 팝업은 Figma의 제목·저자명·출판사만 표시.
- 키는 서버 전용 KAKAO_REST_API_KEY로 관리. 클라이언트는 동일 출처 /api/books만 호출한다.
- 샘플·데모 응답은 제거했다. 키 미설정 시 503. API 인증·한도·서비스 장애·시간 초과를 구분한다.
- 원본 AssetFlow는 수정하지 않았다. 외부 제출·이메일·배포는 범위 밖이다.
- 추가 사용자 요청에 따라 스타일은 Tailwind CSS v4.3.5로 전환. Next.js 16.5.3에 포함된 CSS 가이드에 따라 @tailwindcss/turbopack 사용.
- QA는 사용자 브라우저와 분리된 headless Chrome을 사용한다. 정상 검색은 실제 Kakao API, 오류·네트워크·표지 실패만 테스트 내부에서 주입한다. 실기기 Safari 검증과 구분한다.
- 사용자 요청으로 Jest 30/Testing Library와 V8 커버리지, App Router loading/error/not-found 및 공통 Spinner/Skeleton 구성. 비동기 페이지는 E2E로 검증한다.
- Figma 브라우저 속성에서 확인한 로고: Noto Sans KR 24px/32px 700, 좌측 160px/상단 24px/너비 207px. 메뉴: Noto Sans KR 20px/32px 500, #3A3A3A. 로컬 Fontsource 서체와 Tailwind 토큰으로 적용한다.
