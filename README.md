<h1 align="center">Push Bot Landing</h1>

<p align="center">
  <strong>커리어를 위한 AI 에이전트 iPhone 앱, Push Bot의 원페이지 랜딩</strong>
</p>

<p align="center">
  HTML · Tailwind CSS v4 · Pretendard
</p>

---

## 프로젝트 소개

Push Bot은 채용 공고를 읽고 내 경험을 분석해 이력서·자기소개서를 쓰고 고치며, 지원 현황과 일정, 자료를 한곳에서 관리하는 AI 에이전트 앱입니다. 이 저장소는 Push Bot 소개 랜딩 페이지로, 프레임워크 없이 `index.html` 단일 파일로 구현했습니다. 앱스토어 출시 전이라 다운로드 링크 대신 출시 준비 상태를 안내합니다.

## 이 프로젝트에서 보여주는 것

- **디자인 시스템** — ink/paper/시안 액센트 토큰, 스쿼클·필 컨트롤, 그리드·노이즈 디테일을 `@theme`으로 선언. 근거는 [DESIGN.md](DESIGN.md)에 문서화
- **실제 제품 화면** — 앱 릴리스 스크린샷 5장을 WebP로 변환해 기능 섹션마다 배치
- **접근성** — `lang="ko"` 시맨틱 마크업, 스킵 링크, `:focus-visible` 아웃라인, `prefers-reduced-motion` 대응, `details/summary` 기반 모바일 메뉴·FAQ
- **한국어 UX 카피** — 해요체로 기능·요금제·FAQ를 짧게 정리
- **정직한 출시 안내** — 가짜 App Store 링크 대신 비활성 CTA로 출시 준비 상태를 표시

## 스택

- **정적 원페이지** — 빌드 도구·백엔드 없이 단일 HTML
- **Tailwind CSS v4** — `@tailwindcss/browser` + 인라인 디자인 토큰
- **Pretendard Variable + JetBrains Mono**

## 파일 구조

```
index.html          # 랜딩 페이지
DESIGN.md           # 디자인 토큰과 레이아웃 문법
assets/
  app-icon.webp     # 앱 아이콘 (PNG 폴백 포함)
  promo-*.webp      # 기능별 앱 스크린샷 5장
```

## 로컬에서 보기

```sh
python3 -m http.server 4173
# http://localhost:4173
```