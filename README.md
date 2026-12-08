# YouTube Community Uncropped Images

PC 웹 유튜브에서 커뮤니티 게시물 이미지가 **1:1 정사각형으로 강제 크롭**되는 현상을 해제하고, 모바일과 동일한 **원본 비율(`=s0`) 고화질 이미지**로 보여주는 유저스크립트입니다.

## 주요 기능
- **원본 비율 & 고화질 출력:** 이미지 URL 파라미터를 `=s0`으로 자동 변환하고 1:1 CSS 크롭을 해제합니다.
- **다중 이미지 슬라이드 지원:** 여러 장이 첨부된 게시물에서도 원본 비율을 유지한 채 좌우 화살표 및 가로 스크롤로 자연스럽게 탐색할 수 있습니다.
- **양 끝 화살표 자동 제어:** 첫 번째 사진에서는 왼쪽 화살표를, 마지막 사진에서는 오른쪽 화살표를 자동으로 숨깁니다.
- **실시간 ON/OFF 토글:** 새로고침 없이 브라우저 상단 Tampermonkey 메뉴에서 언제든 원본 보기 모드를 켜고 끌 수 있습니다.

## 설치 방법

1. 브라우저에 **[Tampermonkey](https://www.tampermonkey.net/)** (또는 Violentmonkey) 확장 프로그램을 설치합니다.
   - Chromium 기반 브라우저에서 Tampermonkey를 사용하는 경우 확장 프로그램 설정에서 **사용자 스크립트 허용**을 켭니다. 이 항목이 없는 버전에서는 확장 프로그램 관리 페이지에서 **개발자 모드**를 켭니다. [Tampermonkey 실행 권한 안내](https://www.tampermonkey.net/faq.php?locale=en&q=Q209)
2. 아래 원클릭 설치 링크를 클릭한 뒤 Tampermonkey 창에서 **설치** 버튼을 누릅니다.
   - 👉 **[스크립트 바로 설치하기 (v1.4.0)](https://raw.githubusercontent.com/llacoondog/youtube-community-uncropped/main/youtube-community-uncropped.user.js)**
   - 또는 우측 **[Releases](https://github.com/llacoondog/youtube-community-uncropped/releases)** 페이지에서 최신 `.user.js` 파일을 내려받아 설치할 수 있습니다.

## 사용법
- 설치 후 유튜브 커뮤니티 게시물 페이지에 접속하면 자동으로 원본 비율이 적용됩니다.
- 기본 1:1 비율과 비교하고 싶을 때는 브라우저 우측 상단 **Tampermonkey 아이콘**을 클릭한 뒤 **`원본 비율 표시: ON/OFF`** 항목을 눌러 즉시 전환할 수 있습니다.