// The page of origin/develop (index.html), with only what the spec and accessibility ask for. See DESIGN.md.
import { LEGAL_OPERATOR } from '../generated/texts.js'
import { APP_STORE_URL } from './constants.js'

export const landingParts = (app = APP_STORE_URL) => {
  const store = (tag, className) => {
    const dot = '<span class="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true"></span>'
    if (app) return `<a href="${app}" class="focusable ${className.replace('cursor-not-allowed ', '').replace(' opacity-90', '')}">${dot}App Store에서 받기</a>`
    return `<${tag}${tag === 'button' ? ' type="button" disabled' : ''} class="${className}">${dot}App Store 출시 준비 중</${tag}>`
  }
  const business = () => {
    const o = LEGAL_OPERATOR
    return [
      `상호 ${o.tradeName} · 대표자 ${o.representative} · 사업자등록번호 <span class="whitespace-nowrap">${o.businessNumber}</span>`,
      `통신판매업 신고번호 ${o.mailOrderNumber}`,
      `주소 ${o.address} · 대표전화 <span class="whitespace-nowrap">${o.phone}</span>`,
      `이메일 ${o.contactEmail}`,
      '호스팅서비스 제공자 Cloudflare, Inc., HOSTINGER PTE LTD',
    ].join('<br>\n')
  }
  return {
    header: `  <a href="#main" class="focusable sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-paper">본문으로 건너뛰기</a>

  <header class="fixed inset-x-0 top-0 z-50">
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <nav class="mt-3 flex h-14 items-center justify-between rounded-full border border-ink/10 bg-paper/85 pl-4 pr-2 shadow-[0_8px_30px_rgb(9_11_12/0.06)] backdrop-blur-xl" aria-label="주 메뉴">
        <a href="#top" class="focusable flex items-center gap-2.5" aria-label="Push Bot 홈으로">
          <img src="/static/app-icon.webp" width="28" height="28" alt="" class="rounded-[8px]">
          <span class="text-[15px] font-bold tracking-tight">Push Bot</span>
        </a>
        <div class="hidden items-center gap-1 md:flex">
          <a href="#features" class="focusable rounded-full px-3.5 py-2 text-sm font-medium text-ink/70 transition-colors hover:text-ink">기능</a>
          <a href="#plans" class="focusable rounded-full px-3.5 py-2 text-sm font-medium text-ink/70 transition-colors hover:text-ink">요금제</a>
          <a href="#faq" class="focusable rounded-full px-3.5 py-2 text-sm font-medium text-ink/70 transition-colors hover:text-ink">FAQ</a>
        </div>
        <div class="flex items-center gap-2">
          ${store("span", "hidden items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper md:inline-flex")}
          <details class="relative md:hidden">
            <summary class="focusable flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-ink/10 bg-paper" aria-label="메뉴 열기">
              <svg class="menu-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
              <svg class="close-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
            </summary>
            <div class="absolute right-0 top-12 w-60 rounded-3xl border border-ink/10 bg-paper p-2 shadow-[0_16px_40px_rgb(9_11_12/0.12)]">
              <a href="#features" class="focusable block rounded-2xl px-4 py-3 text-sm font-medium hover:bg-ink/5">기능</a>
              <a href="#plans" class="focusable block rounded-2xl px-4 py-3 text-sm font-medium hover:bg-ink/5">요금제</a>
              <a href="#faq" class="focusable block rounded-2xl px-4 py-3 text-sm font-medium hover:bg-ink/5">FAQ</a>
              ${store("p", "mt-1 flex items-center justify-center gap-2 rounded-2xl bg-ink px-4 py-3 text-center text-sm font-semibold text-paper")}
            </div>
          </details>
        </div>
      </nav>
    </div>
  </header>

`,
    main: `  <main id="main" tabindex="-1">
    <section id="top" class="grid-bg relative overflow-hidden">
      <div class="mx-auto max-w-6xl px-4 pt-32 pb-20 sm:px-6 md:pt-40 md:pb-28">
        <div class="max-w-3xl">
          <h1 class="text-[1.375rem] font-bold leading-[1.25] tracking-tight sm:text-4xl md:text-[2.75rem] md:leading-[1.15] lg:text-[3.4rem]">
            쌓아온 커리어,<br>AI 에이전트 Bot이 대신 Push해요
          </h1>
          <p class="mt-5 text-[17px] font-semibold leading-relaxed">Bot이 공고를 분석하고, 서류를 쓰고 고치고, 일정을 챙겨요. 지원은 내가 직접 해요.</p>
          <p class="mt-6 text-lg font-bold tracking-tight">Push Bot</p>
          <p class="text-[15px] font-semibold leading-relaxed">Push의 iPhone 앱, 취업 준비를 맡기는 AI 비서</p>
          <p class="mt-2 max-w-xl text-[15px] leading-relaxed text-ink/60">공고 분석부터 서류 수정, 지원 알림까지 맡길 수 있어요. Push는 채용 공고와 이력서를 한곳에서 보는 서비스예요. Push Bot은 Push의 iPhone 앱이고, 취업 준비를 맡기는 AI 비서예요.</p>
          <div class="mt-9 flex flex-wrap items-center gap-3">
            ${store("button", "inline-flex cursor-not-allowed items-center gap-2.5 rounded-full bg-ink px-6 py-3.5 text-[15px] font-semibold text-paper opacity-90")}
            <a href="#features" class="focusable inline-flex items-center rounded-full border border-ink/15 px-6 py-3.5 text-[15px] font-semibold text-ink transition-colors hover:border-ink/30">기능 보기</a>
          </div>
        </div>
      </div>
    </section>

    <section id="features" class="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
      <h2 class="text-3xl font-bold tracking-tight md:text-4xl">Bot과 대화로 하는 커리어 관리</h2>
      <p class="mt-4 max-w-lg text-[15px] leading-relaxed text-ink/60">말로 시키면 Bot이 읽고, 쓰고, 정리해요.</p>
      <div class="mt-14 space-y-16 md:mt-20 md:space-y-24">

        <article class="grid items-center gap-8 md:grid-cols-2 md:gap-14">
          <div class="order-2 md:order-1">
            <p class="font-mono text-[11px] uppercase tracking-[0.2em] text-link">01 대화</p>
            <h3 class="mt-3 text-2xl font-bold tracking-tight">Bot에게 말하면 돼요</h3>
            <p class="mt-3 max-w-md text-[15px] leading-relaxed text-ink/60">채팅으로 말을 걸면 Bot이 채용 공고를 읽고 내 경험을 분석해요. 서류 작성부터 지원 관리까지 한 대화에서 이어가요.</p>
          </div>
          <div class="order-1 md:order-2">
            <img src="/static/shots/home-v2-660.webp" srcset="/static/shots/home-v2-440.webp 440w, /static/shots/home-v2-660.webp 660w" sizes="290px" width="660" height="1434" alt="회사별 Bot 여섯 개의 새 소식이 목록으로 보이는 Push Bot 앱 홈 화면" class="mx-auto w-full max-w-[290px] rounded-[1.75rem] border border-ink/10 bg-white p-2 shadow-[0_20px_50px_rgb(9_11_12/0.08)]">
          </div>
        </article>

        <article class="grid items-center gap-8 md:grid-cols-2 md:gap-14">
          <div class="order-2">
            <p class="font-mono text-[11px] uppercase tracking-[0.2em] text-link">02 분석</p>
            <h3 class="mt-3 text-2xl font-bold tracking-tight">채용 공고 분석</h3>
            <p class="mt-3 max-w-md text-[15px] leading-relaxed text-ink/60">공고 링크나 글을 보내면 직무 요건과 내 경력을 비교해 줘요. 어디에 맞춰 서류를 고칠지도 짚어 줘요.</p>
          </div>
          <div class="order-1">
            <img src="/static/shots/job-analysis-660.webp" srcset="/static/shots/job-analysis-440.webp 440w, /static/shots/job-analysis-660.webp 660w" sizes="290px" width="660" height="1434" loading="lazy" alt="새벽항해 백엔드 엔지니어 공고의 자격 요건, 우대 사항, 준비할 것을 Push Bot이 정리해 준 대화 화면" class="mx-auto w-full max-w-[290px] rounded-[1.75rem] border border-ink/10 bg-white p-2 shadow-[0_20px_50px_rgb(9_11_12/0.08)]">
          </div>
        </article>

        <article class="grid items-center gap-8 md:grid-cols-2 md:gap-14">
          <div class="order-2 md:order-1">
            <p class="font-mono text-[11px] uppercase tracking-[0.2em] text-link">03 서류</p>
            <h3 class="mt-3 text-2xl font-bold tracking-tight">서류 작성과 수정</h3>
            <p class="mt-3 max-w-md text-[15px] leading-relaxed text-ink/60">이력서와 자기소개서 초안을 쓰고, 공고에 맞게 다듬어요. 고친 내용은 버전으로 남아요.</p>
          </div>
          <div class="order-1 md:order-2">
            <img src="/static/shots/cover-letter-660.webp" srcset="/static/shots/cover-letter-440.webp 440w, /static/shots/cover-letter-660.webp 660w" sizes="290px" width="660" height="1434" loading="lazy" alt="자기소개서 문단을 Push Bot이 고쳐 쓰고 고친 이유를 설명해 주는 대화 화면" class="mx-auto w-full max-w-[290px] rounded-[1.75rem] border border-ink/10 bg-white p-2 shadow-[0_20px_50px_rgb(9_11_12/0.08)]">
          </div>
        </article>

        <article class="grid items-center gap-8 md:grid-cols-2 md:gap-14">
          <div class="order-2">
            <p class="font-mono text-[11px] uppercase tracking-[0.2em] text-link">04 지원</p>
            <h3 class="mt-3 text-2xl font-bold tracking-tight">지원 관리</h3>
            <p class="mt-3 max-w-md text-[15px] leading-relaxed text-ink/60">지원한 공고와 전형 단계를 한곳에서 봐요. 면접 일정과 메모도 함께 정리해요.</p>
          </div>
          <div class="order-1">
            <img src="/static/shots/applications-660.webp" srcset="/static/shots/applications-440.webp 440w, /static/shots/applications-660.webp 660w" sizes="290px" width="660" height="1434" loading="lazy" alt="지원한 공고 여섯 개와 각 공고의 전형 단계를 보여 주는 지원 내역 화면" class="mx-auto w-full max-w-[290px] rounded-[1.75rem] border border-ink/10 bg-white p-2 shadow-[0_20px_50px_rgb(9_11_12/0.08)]">
          </div>
        </article>

        <article class="grid items-center gap-8 md:grid-cols-2 md:gap-14">
          <div class="order-2 md:order-1">
            <p class="font-mono text-[11px] uppercase tracking-[0.2em] text-link">05 자료</p>
            <h3 class="mt-3 text-2xl font-bold tracking-tight">보관함</h3>
            <p class="mt-3 max-w-md text-[15px] leading-relaxed text-ink/60">올린 파일과 Bot이 쓴 서류를 한곳에 모아 둬요. 공고마다 고친 이력서도 바로 찾을 수 있어요.</p>
          </div>
          <div class="order-1 md:order-2">
            <img src="/static/shots/library-660.webp" srcset="/static/shots/library-440.webp 440w, /static/shots/library-660.webp 660w" sizes="290px" width="660" height="1434" loading="lazy" alt="이력서와 자기소개서 파일, 북마크한 공고를 모아 둔 Push Bot 보관함 화면" class="mx-auto w-full max-w-[290px] rounded-[1.75rem] border border-ink/10 bg-white p-2 shadow-[0_20px_50px_rgb(9_11_12/0.08)]">
          </div>
        </article>

        <article class="grid items-center gap-8 md:grid-cols-2 md:gap-14">
          <div class="order-2">
            <p class="font-mono text-[11px] uppercase tracking-[0.2em] text-link">06 Code</p>
            <h3 class="mt-3 text-2xl font-bold tracking-tight">Code</h3>
            <p class="mt-3 max-w-md text-[15px] leading-relaxed text-ink/60">AI가 코드를 만들고 고쳐요. PRO와 ULTRA에서 쓸 수 있어요. GitHub에 올리기 전에는 내 승인을 받아요.</p>
          </div>
          <div class="order-1">
            <img src="/static/shots/code-660.webp" srcset="/static/shots/code-440.webp 440w, /static/shots/code-660.webp 660w" sizes="290px" width="660" height="1434" loading="lazy" alt="고친 파일 두 개와 올리기, 취소 버튼이 보이는 Push Bot의 Code 화면" class="mx-auto w-full max-w-[290px] rounded-[1.75rem] border border-ink/10 bg-white p-2 shadow-[0_20px_50px_rgb(9_11_12/0.08)]">
          </div>
        </article>

      </div>
    </section>

    <section id="plans" class="border-y border-ink/10 bg-white">
      <div class="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
        <h2 class="text-3xl font-bold tracking-tight md:text-4xl">요금제</h2>
        <p class="mt-4 max-w-lg text-[15px] leading-relaxed text-ink/60">한국 App Store 가격이에요. 구독은 매월 자동으로 갱신되고, iPhone 설정에서 언제든 해지할 수 있어요.</p>
        <div class="mt-12 grid gap-4 sm:grid-cols-3">
          <div class="min-w-0 rounded-[1.75rem] border border-ink/10 bg-paper p-7">
            <p class="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/60">FREE</p>
            <p class="mt-4 text-3xl font-bold tracking-tight">무료</p>
            <p class="mt-3 text-sm text-ink/60">매달 기본 크레딧으로 Bot을 쓸 수 있어요.</p>
          </div>
          <div class="min-w-0 rounded-[1.75rem] border border-ink/10 bg-paper p-7">
            <p class="font-mono text-[11px] uppercase tracking-[0.2em] text-link">PRO</p>
            <p class="mt-4 flex items-baseline gap-1 flex-wrap">
              <span class="text-3xl font-bold tracking-tight sm:shrink-0 max-sm:min-w-0 max-sm:[overflow-wrap:anywhere]">₩44,000</span>
              <span class="text-sm text-ink/60">/월 (부가세 포함)</span>
            </p>
            <p class="mt-3 text-sm text-ink/60">Code를 쓸 수 있어요.</p>
          </div>
          <div class="min-w-0 rounded-[1.75rem] border border-ink/10 bg-paper p-7">
            <p class="font-mono text-[11px] uppercase tracking-[0.2em] text-link">ULTRA</p>
            <p class="mt-4 flex items-baseline gap-1 flex-wrap">
              <span class="text-3xl font-bold tracking-tight sm:shrink-0 max-sm:min-w-0 max-sm:[overflow-wrap:anywhere]">₩149,000</span>
              <span class="text-sm text-ink/60">/월 (부가세 포함)</span>
            </p>
            <p class="mt-3 text-sm text-ink/60">Code를 쓸 수 있어요.</p>
          </div>
        </div>
        <div class="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[1.75rem] bg-ink px-7 py-6 text-paper">
          <p class="text-[15px] font-semibold">크레딧 1,500</p>
          <p class="text-xl font-bold tracking-tight">₩14,000 <span class="text-sm font-medium text-paper/55">(부가세 포함)</span></p>
        </div>
      </div>
    </section>

    <section id="faq" class="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
      <h2 class="text-3xl font-bold tracking-tight md:text-4xl">자주 묻는 질문</h2>
      <div class="mt-10 divide-y divide-ink/10 border-y border-ink/10">
        <details class="group py-2">
          <summary class="focusable flex cursor-pointer items-center justify-between gap-4 rounded-xl py-4 text-left text-[17px] font-semibold">
            Push Bot으로 무엇을 할 수 있나요?
            <svg class="faq-plus shrink-0 text-ink/60 transition-transform" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
          </summary>
          <p class="max-w-2xl pb-5 pr-8 text-[15px] leading-relaxed text-ink/60">Bot과 대화하며 채용 공고를 읽고 내 경험을 분석해요. 이력서와 자기소개서를 쓰고 고치고, 지원 현황과 일정, 자료를 한곳에서 관리해요.</p>
        </details>
        <details class="group py-2">
          <summary class="focusable flex cursor-pointer items-center justify-between gap-4 rounded-xl py-4 text-left text-[17px] font-semibold">
            Code는 뭘 하나요?
            <svg class="faq-plus shrink-0 text-ink/60 transition-transform" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
          </summary>
          <p class="max-w-2xl pb-5 pr-8 text-[15px] leading-relaxed text-ink/60">AI가 코드를 만들고 고쳐요. PRO와 ULTRA에서 쓸 수 있어요. GitHub에 올리기 전에는 내 승인을 받아요.</p>
        </details>
        <details class="group py-2">
          <summary class="focusable flex cursor-pointer items-center justify-between gap-4 rounded-xl py-4 text-left text-[17px] font-semibold">
            어떻게 로그인하나요?
            <svg class="faq-plus shrink-0 text-ink/60 transition-transform" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
          </summary>
          <p class="max-w-2xl pb-5 pr-8 text-[15px] leading-relaxed text-ink/60">휴대폰 번호로 인증번호를 받아 로그인해요. Apple, Google, GitHub 계정으로도 로그인할 수 있고, 처음에는 휴대폰 번호를 한 번 확인해요.</p>
        </details>
        <details class="group py-2">
          <summary class="focusable flex cursor-pointer items-center justify-between gap-4 rounded-xl py-4 text-left text-[17px] font-semibold">
            무료로 쓸 수 있나요?
            <svg class="faq-plus shrink-0 text-ink/60 transition-transform" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
          </summary>
          <p class="max-w-2xl pb-5 pr-8 text-[15px] leading-relaxed text-ink/60">FREE 플랜으로 매달 기본 크레딧을 받아 쓸 수 있어요. 크레딧이 더 필요하면 PRO나 ULTRA를 구독하면 돼요. 두 플랜은 더 좋은 AI 모델을 써서 대화 한 번에 크레딧이 더 들어요.</p>
        </details>
        <details class="group py-2">
          <summary class="focusable flex cursor-pointer items-center justify-between gap-4 rounded-xl py-4 text-left text-[17px] font-semibold">
            구독은 어떻게 해지하나요?
            <svg class="faq-plus shrink-0 text-ink/60 transition-transform" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
          </summary>
          <p class="max-w-2xl pb-5 pr-8 text-[15px] leading-relaxed text-ink/60">iPhone 설정 › Apple ID › 구독에서 해지해요. 해지해도 결제한 기간이 끝날 때까지 쓸 수 있어요.</p>
        </details>
        <details class="group py-2">
          <summary class="focusable flex cursor-pointer items-center justify-between gap-4 rounded-xl py-4 text-left text-[17px] font-semibold">
            Google 캘린더와 Google Drive는 왜 연결하나요?
            <svg class="faq-plus shrink-0 text-ink/60 transition-transform" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
          </summary>
          <p class="max-w-2xl pb-5 pr-8 text-[15px] leading-relaxed text-ink/60">내가 동의하고 연결하면 Bot이 기본 캘린더의 일정을 읽어 질문에 답하고 빈 시간을 찾아요. 새 일정은 내가 확인한 뒤에만 넣어요. Google Drive에서는 내가 고른 파일만 읽어요. 둘 다 앱에서 언제든 연결을 끊을 수 있어요.</p>
          <a href="/privacy" class="focusable -mt-2 mb-5 inline-block text-[15px] font-medium text-link underline underline-offset-4">개인정보 처리방침에서 자세히 보기</a>
                </details>
        <details class="group py-2">
          <summary class="focusable flex cursor-pointer items-center justify-between gap-4 rounded-xl py-4 text-left text-[17px] font-semibold">
            내 서류는 안전한가요?
            <svg class="faq-plus shrink-0 text-ink/60 transition-transform" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
          </summary>
          <p class="max-w-2xl pb-5 pr-8 text-[15px] leading-relaxed text-ink/60">서류는 암호화된 통신으로 주고받고, 권한을 확인해 나만 볼 수 있게 보관해요. 지원하면 고른 서류와 이름, 연락처, 프로필이 기업에 전달돼요.</p>
          <a href="/privacy" class="focusable -mt-2 mb-5 inline-block text-[15px] font-medium text-link underline underline-offset-4">개인정보 처리방침에서 자세히 보기</a>
                </details>
        <details class="group py-2">
          <summary class="focusable flex cursor-pointer items-center justify-between gap-4 rounded-xl py-4 text-left text-[17px] font-semibold">
            Android도 있나요?
            <svg class="faq-plus shrink-0 text-ink/60 transition-transform" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
          </summary>
          <p class="max-w-2xl pb-5 pr-8 text-[15px] leading-relaxed text-ink/60">지금은 iPhone에서만 쓸 수 있어요.</p>
        </details>
        <details class="group py-2">
          <summary class="focusable flex cursor-pointer items-center justify-between gap-4 rounded-xl py-4 text-left text-[17px] font-semibold">
            계정은 어떻게 지우나요?
            <svg class="faq-plus shrink-0 text-ink/60 transition-transform" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
          </summary>
          <p class="max-w-2xl pb-5 pr-8 text-[15px] leading-relaxed text-ink/60">앱은 ‘마이’ › ‘계정’ › ‘회원 탈퇴’, 웹사이트는 ‘설정’ › ‘회원 탈퇴’를 누르면 돼요. Push와 Push Bot은 같은 계정이라 함께 탈퇴되고, 30일 안에 다시 로그인하면 복구할 수 있어요. 구독은 탈퇴해도 해지되지 않으니 먼저 해지해 주세요.</p>
        </details>
      </div>
    </section>

    <section aria-label="출시 안내" class="mx-auto max-w-6xl px-4 pb-20 sm:px-6 md:pb-28">
      <div class="grid-bg relative overflow-hidden rounded-[2rem] border border-ink/10 bg-white px-7 py-14 text-center sm:px-12">
        <h2 class="text-2xl font-bold tracking-tight md:text-3xl">Push Bot은 iPhone 앱으로 준비하고 있어요</h2>
        <div class="mt-8 flex justify-center">
          ${store("button", "inline-flex cursor-not-allowed items-center gap-2.5 rounded-full bg-ink px-7 py-4 text-[15px] font-semibold text-paper opacity-90")}
        </div>
      </div>
    </section>
  </main>

`,
    footer: `  <footer class="border-t border-ink/10">
    <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div class="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div>
          <div class="flex items-center gap-2.5">
            <img src="/static/app-icon.webp" width="24" height="24" alt="" class="rounded-[7px]">
            <p class="text-sm font-bold">Push Bot</p>
          </div>
          <address class="mt-3 text-[13px] not-italic leading-relaxed text-ink/60">
${business()}
          </address>
        </div>
        <nav class="flex flex-wrap gap-x-6 gap-y-2" aria-label="하단 메뉴">
          <a href="#features" class="focusable text-sm text-ink/60 hover:text-ink">기능</a>
          <a href="#plans" class="focusable text-sm text-ink/60 hover:text-ink">요금제</a>
          <a href="#faq" class="focusable text-sm text-ink/60 hover:text-ink">FAQ</a>
          <a href="/privacy" class="focusable text-sm text-ink/60 hover:text-ink">개인정보 처리방침</a>
          <a href="/terms" class="focusable text-sm text-ink/60 hover:text-ink">서비스 이용약관</a>
          <a href="/paid-terms" class="focusable text-sm text-ink/60 hover:text-ink">유료 서비스 이용약관</a>
          <a href="/support" class="focusable text-sm text-ink/60 hover:text-ink">고객센터</a>
          <a href="?lang=en" lang="en" class="focusable text-sm text-ink/60 hover:text-ink">English</a>
        </nav>
      </div>
      <p class="mt-8 text-xs text-ink/60">© 2026 Push Bot</p>
    </div>
  </footer>

`,
  }
}
