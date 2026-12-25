<h1 align="center">Push Bot Landing</h1>

<p align="center">
  <strong>push.devcyjoon.tech: Push Bot 소개, 초대 링크, 약관, 고객 지원</strong>
</p>

<p align="center">
  Cloudflare Workers · Tailwind CSS v4 · Pretendard
</p>

---

## 프로젝트 소개

Push Bot은 취업 준비를 맡기는 AI 비서 iPhone 앱이에요. 이 저장소는 `push.devcyjoon.tech`에서 앱을 소개하고 초대 링크, 약관, 고객 지원, PushBot 안내를 보여 줘요. 채용 사이트는 `personal.push.devcyjoon.tech`와 `company.push.devcyjoon.tech`에 있고, 예전 주소는 그쪽으로 302로 보내요.

## 이 프로젝트에서 보여주는 것

- **원본과 한 글자도 다르지 않은 약관** — 정해 둔 커밋의 원본에서 생성하고, 테스트가 다시 생성해 비교해요
- **시행 상태에 따른 버전** — 서버가 알려 주는 상태로 버전을 고르고, 상태를 못 읽어도 페이지가 열려요
- **외부 요청 없는 페이지** — 글꼴, 스타일, 그림을 모두 같은 주소에서 받아요
- **접근성** — 320~1920px, 글자 200%, 키보드, axe 검사를 Chromium과 WebKit에서 확인해요
- **옮기기 안전장치** — `compare-live`가 지금 사이트와 주소별 상태, 형식, 캐시, 글을 비교해요

## 스택

- **Worker + 정적 파일** — 프레임워크 없이 `worker/`와 작은 빌드 스크립트
- **Tailwind CSS v4** 명령줄 빌드, **Pretendard**는 쓰는 글자만 담아요
- **node --test**, **Playwright**

## 파일 구조

```
worker/index.js     # 주소, 헤더, 시행 상태
src/                # 페이지, 스타일, 초대 스크립트
generated/          # push-fe, fo-web에서 만든 글 (손으로 고치지 않아요)
public/             # 그림, 글꼴, robots, sitemap
scripts/            # build, texts, fonts, compare-live, release (배포 단계)
test/, e2e/         # 테스트
```

## 로컬에서 보기

```sh
npm ci
npm run dev             # http://127.0.0.1:8787
npm test
npm run test:e2e        # 처음 한 번: npx playwright install chromium webkit
```

## 약관과 지원 글 바꾸기

1. `generated/pins.json`의 커밋을 바꿔요.
2. `npm run texts`를 실행해요.
3. 새 글자가 생겼으면 `npm run fonts`를 실행해요. `pip install fonttools brotli`가 필요해요.

## 배포

배포는 GitHub Actions의 `Deploy`가 해요. `main`에 올리거나 `main`에서 직접 실행하면, 테스트를 모두 통과한 뒤에 배포해요. Cloudflare 키(`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`)는 배포 단계만 받아요. 배포 뒤에는 모든 응답의 `x-release` 헤더가 커밋 id인지 확인하고, 되돌리는 명령을 실행 요약에 남겨요. 도메인은 여기서 붙이지 않아요.

```sh
npm run compare-live -- <주소>  # push.devcyjoon.tech와 비교
npm run compare-live -- https://push.devcyjoon.tech https://personal.push.devcyjoon.tech  # 도메인을 옮긴 뒤
```
