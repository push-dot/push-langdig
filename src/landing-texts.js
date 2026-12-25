// Words kept from the page push.devcyjoon.tech showed before, so that Google's review finds them again.
export const GOOGLE_VERIFICATION = "fNqfKFK6jl8O2VS2e_-_UDHnz_m5QNEdRmWlnVOJQNg"
export const DESCRIPTION = '공고 분석부터 서류 수정, 지원 관리까지. 취업 준비를 맡기는 AI 비서 Push Bot을 iPhone에서 만나 보세요.'

export const HERO = {
  title: 'Push Bot',
  tagline: 'Push의 iPhone 앱, 취업 준비를 맡기는 AI 비서',
  body: '공고 분석부터 서류 수정, 지원 알림까지 맡길 수 있어요.',
  intro: 'Push는 채용 공고와 이력서를 한곳에서 보는 서비스예요. Push Bot은 Push의 iPhone 앱이고, 취업 준비를 맡기는 AI 비서예요.',
  shot: 'home',
  alt: '회사별 Bot 여섯 개의 새 소식이 목록으로 보이는 Push Bot 앱 홈 화면',
}

export const FEATURES = [
  { label: "01 분석", title: "채용 공고 분석", body: "공고 링크나 글을 보내면 직무 요건과 내 경력을 비교해 줘요. 어디에 맞춰 서류를 고칠지도 짚어 줘요.", shot: "job-analysis", alt: "새벽항해 백엔드 엔지니어 공고의 자격 요건, 우대 사항, 준비할 것을 Push Bot이 정리해 준 대화 화면" },
  { label: "02 서류", title: "서류 작성과 수정", body: "이력서와 자기소개서 초안을 쓰고, 공고에 맞게 다듬어요. 고친 내용은 버전으로 남아요.", shot: "cover-letter", alt: "자기소개서 문단을 Push Bot이 고쳐 쓰고 고친 이유를 설명해 주는 대화 화면" },
  { label: "03 보관함", title: "보관함", body: "올린 파일과 Bot이 쓴 서류를 한곳에 모아 둬요. 공고마다 고친 이력서도 바로 찾을 수 있어요.", shot: "library", alt: "이력서와 자기소개서 파일, 북마크한 공고를 모아 둔 Push Bot 보관함 화면" },
  { label: "04 지원", title: "지원 관리", body: "지원한 공고와 전형 단계를 한곳에서 봐요. 면접 일정과 메모도 함께 정리해요.", shot: "applications", alt: "지원한 공고 여섯 개와 각 공고의 전형 단계를 보여 주는 지원 내역 화면" },
  { label: '05 Code', title: 'Code', body: 'AI가 코드를 만들고 고쳐요. PRO와 ULTRA가 iPhone 앱에서 써요. GitHub에 올리기 전에는 내 승인을 받아요.', shot: 'code', alt: '고친 파일 두 개와 올리기, 취소 버튼이 보이는 Push Bot의 Code 화면' },
]

export const STEPS = [
  { title: '공고 보내기', body: 'Bot에 공고 링크나 글을 보내요.' },
  { title: 'Bot이 정리하고 서류 고치기', body: '요건을 분석하고, 내 서류를 공고에 맞게 다듬어요.' },
  { title: '알림 받고 지원하기', body: '끝났다는 알림을 받으면 결과를 확인하고 지원해요.' },
]

const BETTER_MODEL = '더 좋은 AI 모델을 써서 대화 한 번에 크레딧이 더 들어요.'
export const PLANS = [
  { name: 'FREE', price: '0원', lines: ['매달 기본 크레딧으로 Bot을 써요.'] },
  { name: 'PRO', price: '월 44,000원', lines: ['매달 FREE의 15배 크레딧을 받아요.', 'Code를 쓸 수 있어요.', BETTER_MODEL] },
  { name: 'ULTRA', price: '월 149,000원', lines: ['매달 FREE의 60배 크레딧을 받아요.', 'Code를 쓸 수 있어요.', BETTER_MODEL] },
]

export const FAQS = [
  { question: "무료로 쓸 수 있나요", answer: "FREE 플랜으로 매달 기본 크레딧을 받아 쓸 수 있어요. 크레딧이 더 필요하면 PRO나 ULTRA를 구독하면 돼요. 두 플랜은 더 좋은 AI 모델을 써서 대화 한 번에 크레딧이 더 들어요.", privacy: false },
  { question: "Android도 있나요", answer: "지금은 iPhone에서만 쓸 수 있어요.", privacy: false },
  { question: "내 서류는 안전한가요", answer: "서류는 암호화된 통신으로 주고받고, 권한을 확인해 나만 볼 수 있게 보관해요. 지원하면 고른 서류와 이름, 연락처, 프로필이 기업에 전달돼요.", privacy: true },
  { question: "Google 캘린더와 Google Drive는 왜 연결하나요", answer: "내가 동의하고 연결하면 Bot이 기본 캘린더의 일정을 읽어 질문에 답하고 빈 시간을 찾아요. 새 일정은 내가 확인한 뒤에만 넣어요. Google Drive에서는 내가 고른 파일만 읽어요. 둘 다 앱에서 언제든 연결을 끊을 수 있어요.", privacy: true },
  { question: "계정은 어떻게 지우나요", answer: "앱은 ‘마이’ › ‘계정’ › ‘회원 탈퇴’, 웹사이트는 ‘설정’ › ‘회원 탈퇴’를 누르면 돼요. Push와 Push Bot은 같은 계정이라 함께 탈퇴되고, 30일 안에 다시 로그인하면 복구할 수 있어요. 구독은 탈퇴해도 해지되지 않으니 먼저 해지해 주세요.", privacy: false },
]
