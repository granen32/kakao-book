# Figma 프로퍼티 대조

원본: https://www.figma.com/design/VHM0w7IBWLaaCJp0l9Mkff/certicos-Books?node-id=18-608

사용자가 원본 API 접근 대신 브라우저의 프로퍼티 패널로 진행하도록 지정했다. 아래는 실제 Figma 보기 전용 화면에서 레이어를 선택해 읽은 값이다. 새 공유나 복제본은 작업 조건이 아니다.

공개 제출 전 사용자 지정으로 화면 로고를 KAKAO BOOK으로 변경했다. 아래 원본 로고 문구와 치수는 Figma 대조 이력이며 현재 브랜드 문구 변경은 의도적 차이다.

## 검색 화면과 공통 컴포넌트

| 레이어 | 확인한 값 | 반영 |
| --- | --- | --- |
| 검색 초기 프레임 18:968 | 1920×1080px | 데스크톱 치수 검증 기준 |
| Header 로고 754:104 | Noto Sans KR 700, 24px/24px, 자간0%, #353C49. 텍스트 프레임207×32px, x160/y24 | text-logo, w-logo, 명시적 텍스트 프레임 |
| Header 검색 메뉴 754:105 | 500, 20px/20px, #353C49. 79×26.67px, x767/y27 | text-nav, 고정 메뉴 프레임 |
| Header 찜 메뉴 754:106 | 500, 20px/20px, 101×26.67px, x902/y27 | 메뉴 사이56px |
| SearchBox 754:333 | 568×102.9px, x516/y188 | w-search-panel, 본문 안쪽36px, 제목 높이36px+간격16px |
| 검색 제목 754:136 | 700, 22px/24px, #1A1E27, 프레임86×36px | text-search-title, color-title |
| Textfeild | 480×50px, 상단52px, 반경100px, 패딩 상/하/좌10px, 간격11px, #F2F4F6 | w-search-field, radius-search, color-search-surface |
| SearchCountText | 500, 16px/24px, #353C49 | 개수 안내 글꼴 |
| BookListItem | 960×100px | w-library, min-h-book-row |
| 목록 제목/저자 그룹 | 폭408px, 높이18px, 왼쪽144px, 상단41px, 간격16px | 목록 그리드 및 제목/저자 간격 |
| 목록 제목 754:168 | 700, 18px/18px, #353C49 | text-book-title |
| 목록 저자 754:169 | 500, 14px/14px, #6D7582 | text-book-author, 색상 보정 유지 |
| 구매 버튼 754:164 | 115×48px, 반경8px, x706/y26, #4880EE | 데스크톱 너비115px/높이48px |
| 구매 글자 754:165 | 500, 16px/16px, #FFFFFF | text-book-action |
| 상세 행 3004:782 | 960×344px | min-h-book-detail. API 내용이 길면 높이 확장 |
| 상세 표지 754:1103 | 210×280px, x54/y24 | w-detail-cover, 상세 그리드 |
| 상세 제목 754:214 | 700, 18px/26px | text-book-detail-title |
| 책 소개 소제목 754:224 | 700, 14px/26px | text-book-section-title |
| 소개 그룹 754:1104 | 360×218px, x296/y86 | 본문 최대360px, 상단 간격 |
| 소개 본문 754:225 | 500, 10px/16px, 폭360px, 높이180px | text-book-description. API 본문은 자르지 않음 |
| 상세검색 bg 3004:809 | 360×160px, 반경8px, #FFF | w-advanced-panel, min-h-advanced-height |
| 상세검색 그림자 | X0/Y4, blur14, spread6, #979797 15% | shadow-advanced |
| 팝업 검색 버튼 3004:811 | 312×36px, bg 대비 x24/y88, 반경8px | 좌우24px 패딩, 버튼 높이36px |
| icon_book 754:112 | 80×80px, icon_book.png | Figma PNG를 public/images/empty-books.png로 저장하고 80×80px 렌더 |
| NoData 754:343 | 160×120px, x910/y459, 아이콘 x39/y0 | 데스크톱 빈 결과 위치 및 슬롯 |
| NoData 라벨 | 500, 16px/16px, 160×16px, 상단104px, #6D7582 | 아이콘과24px 간격, 줄바꿈 없이 가운데 정렬 |

## 다른 화면에서 먼저 확인한 값

Figma 속성 패널에서 확인한 값만 아래에 기록한다.

| 요소 | 폰트 | 크기 / 행간 | 굵기 | 색상 | 기타 |
| --- | --- | --- | --- | --- | --- |
| CERTICOS BOOKS | Noto Sans KR | 24px / 32px | 700 | #000000 | 원본 좌표 x160, y24, 폭207px, 자간0% |
| 도서 검색 메뉴 | Noto Sans KR | 20px / 32px | 500 | #3A3A3A | 원본 좌표 x767, y24, 폭79px, 자간0% |

위 두 값은 찜 초기 화면의 navigation 인스턴스다. 이후 검색 초기 화면의 Header에서는 첫 표처럼 로고24px/24px, 메뉴20px/20px가 확인됐다. 공유 헤더는 검색 초기 Header 기준으로 통일했다. 서로 다른 인스턴스의 값을 혼합하지 않는다.

## 대조의 한계와 의도적 차이

- MCP 파일 접근은 거부됐지만 사용자 지정에 따라 브라우저 프로퍼티로 진행했다. 새 공유는 요구하지 않는다.
- 원본 파랑 #4880EE는 accent 토큰에 보존했다. 현재 흰 글자 버튼의 brand #3268D4, 보조 글자 #626A78은 접근성 대비 보정값이다. 원본 색상과 완전 일치로 보고하지 않는다.
- 현재 QA의 px 검사는 확인된 일부 치수만 검사한다. 전체 화면 원본 이미지 차이 검사는 아직 수행하지 않았다.
- 로컬 Noto Sans KR Variable의 자연 글리프 폭은 약208.203px였다. 프로퍼티에 명시된 텍스트 프레임207×32px을 적용했으며 폰트 바이너리 버전이나 글리프 자체의 완전 일치는 확인하지 않았다.
- 1920px 프레임의 확인된 값을 데스크톱에 적용했다. 태블릿/모바일은 기존 반응형 재배치를 유지하며 별도 원본은 확인하지 않았다.
- 실제 표지·도서 문구는 Kakao API 응답이다. Figma 샘플 책으로 교체하지 않는다. 추가 출판 메타데이터 및 긴 제목/본문의 높이 확장은 기존 기능이다.
