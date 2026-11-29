# ARCHITECTURE

AI 에이전트용 구조·데이터·API·기술 스택 명세. 어떤 장을 읽을지는 `AGENTS.md`를 따른다.

## 1. 폴더 구조

적용: 파일 추가·이동·이름 변경

```
src/
├─ app/                        # Next.js 라우트 (화면은 views를 그대로 내보낸다)
│  ├─ layout.tsx               # 사이트 헤더 + main 공통 레이아웃
│  ├─ page.tsx                 # 홈 (views/home)
│  ├─ cards/page.tsx           # 저장한 카드 모아보기 (views/cards)
│  └─ api/cards/route.ts       # POST: 단어 카드 생성 (선택된 AI 제공자 호출)
├─ views/
│  ├─ home/ui/HomePage.tsx     # 입력 + 결과 화면
│  └─ cards/ui/CardsPage.tsx
├─ widgets/
│  ├─ site-header/ui/          # SiteHeader, SavedWordsLink(담은 단어 수 배지)
│  ├─ home-hero/ui/            # HomeHero
│  ├─ card-generator/ui/       # CardGenerator, GenerateResult(상태별 결과), ResultHeader
│  └─ saved-card-sets/ui/      # SavedCardSets(목록, 삭제), SavedCardSetItem
├─ features/
│  └─ generate-cards/
│     ├─ model/useGenerateCards.ts
│     └─ ui/                   # TextInputForm, DemoArticlePicker("예시 글로 체험하기"),
│                              # GenerateStatus, EmptyResult, RequestErrorNotice
├─ entities/
│  └─ word-card/
│     ├─ config/demoArticles.ts  # 예시 글 + 미리 만든 카드 결과 (3개)
│     ├─ model/
│     │  ├─ constants.ts       # 글자 수 제한, 지원 언어
│     │  ├─ schema.ts          # zod 스키마
│     │  ├─ types.ts
│     │  ├─ savedCardSets.ts   # 카드 세트 저장·삭제·읽기
│     │  └─ useSavedCards.ts
│     └─ ui/                   # WordCard, WordCardList, WordCardSkeleton, CardGrid,
│                              # CardResult(원문 하이라이트 + 카드 목록), HighlightedText
├─ shared/
│  ├─ ui/                      # Button, Textarea, Select, Spinner, Chip, TextLink, ErrorNotice
│  ├─ icons/                   # SVG 아이콘 (index.ts에서 내보낸다)
│  ├─ lib/
│  │  ├─ storage.ts            # localStorage 래퍼
│  │  ├─ text.ts               # 하이라이트용 텍스트 유틸
│  │  └─ cn.ts                 # 조건부 className 유틸
│  └─ styles/globals.css       # 디자인 토큰
└─ ai/                         # 서버 전용 AI 코드 (FSD 레이어 밖)
   ├─ types.ts                 # WordCardProvider 인터페이스
   ├─ errors.ts                # 에러 코드, HTTP 상태, 안내 문구
   ├─ index.ts                 # getWordCardProvider(): 환경 변수로 제공자 선택
   ├─ prompts.ts               # 시스템 프롬프트, 사용자 메시지 템플릿 (제공자 공통)
   ├─ cardJsonSchema.ts        # 응답 JSON 스키마 (제공자 공통)
   ├─ postprocess.ts           # zod 검증, lemma 중복 제거 (제공자 공통)
   └─ providers/
      ├─ mock.ts
      ├─ mockFunctionWords.ts  # mock이 제외할 기능어 목록
      └─ gemini.ts
docs/
├─ ARCHITECTURE.md             # 구조, 데이터, AI 제공자, API, 기술 스택
├─ CONVENTIONS.md              # 코드, 커밋, 브랜치 규칙
├─ DESIGN.md                   # 색상, 레이아웃, 문구, 접근성
└─ DEVELOPMENT.md              # 명령어, 환경 변수
AGENTS.md                      # 작업 규칙, 상황별로 읽을 문서 안내
CLAUDE.md                      # 프로젝트 범위
.coderabbit.yaml               # CodeRabbit 코드 리뷰 설정
.github/
├─ pull_request_template.md    # PR 본문 템플릿
└─ workflows/ci.yml            # GitHub Actions 검사
README.md                      # 프로젝트 소개, 실행 방법
```

- FSD 레이어 순서는 `app` → `views` → `widgets` → `features` → `entities` → `shared`이다. 각 레이어는 자기보다 아래 레이어만 import한다.
- 한 화면에서만 쓰는 조합은 `widgets/`, 사용자 동작 하나는 `features/<기능>/`, 단어 카드 데이터와 그 표시는 `entities/word-card/`에 둔다.
- 특정 도메인에 묶이지 않는 UI와 유틸만 `shared/`로 올린다.
- `ai/`는 서버에서 돌아가는 AI 코드다. 화면 코드는 여기서 `types.ts`와 `errors.ts`만 가져온다.

### entities와 features 나누기

| | `entities/` | `features/` |
|---|---|---|
| 담는 것 | 앱이 다루는 **대상** (명사: 단어 카드) | 사용자가 하는 **동작** (동사: 카드 만들기) |
| 아는 것 | 데이터 모양, 저장 방법, 보여 주는 방법 | 그 동작의 흐름 (입력 → 요청 → 진행 상황 → 결과 안내) |
| 모르는 것 | 누가, 왜 자기를 쓰는지 | 다른 feature가 있는지 |
| 예 | `WordCard`, `CardResult`, `schema.ts`, `savedCardSets.ts` | `TextInputForm`, `useGenerateCards`, `EmptyResult` |

새 코드를 어디에 둘지 헷갈리면 아래 순서로 판단한다.

1. 이름이 명사면 entity, 동사면 feature다.
2. 사용자의 의도 없이도 의미가 있으면 entity다. 특정 동작을 해야 생기는 화면(로딩, "찾지 못했어요" 안내)은 feature다.
3. 다른 동작에서도 그대로 쓸 수 있으면 entity다. 카드 앞뒷면과 뒤집기는 만들 때든 저장한 카드를 볼 때든 같으므로 entity에 둔다.
4. 여러 feature와 entity를 화면 블록 하나로 조립하면 둘 다 아니고 `widgets/`다 (`CardGenerator`).

- feature끼리는 서로 import하지 않는다. 함께 쓸 코드가 생기면 entity나 `shared/`로 내린다.
- 같은 "삭제"라도 저장소에서 지우는 **방법**은 entity(`savedCardSets.ts`), 버튼을 눌러 지우는 **사용자 흐름**은 feature다.
- 한 화면에서만 쓰는 작은 동작은 widget 안에 둔다(`SavedCardSets`의 세트 삭제). 두 번째 화면에서 쓰게 되면 그때 `features/`로 뺀다.

## 2. 데이터 타입

적용: `src/entities/word-card/model/types.ts`, `schema.ts`, `src/ai/types.ts`

타입 정의는 위 파일이 원본이다. 코드에 드러나지 않는 의미만 적는다.

- `WordCard.id`: 서버가 아니라 클라이언트에서 `crypto.randomUUID()`로 만든다.
- `WordCard.word`: 원문에 나온 형태
- `WordCard.lemma`: 기본형. 중복 판단 기준
- `WordCard.meaning`: 문맥상 뜻 (한국어)
- `WordCard.context`: 원문 문장 그대로
- `WordCard.example`, `exampleTranslation`: 새 예문과 그 번역
- `WordCard.level?`: 난이도 확장 자리. 지금은 사용하지 않는다.
- `CardSet.title`: 원문 앞 30자
- `CardSet.isDemo`: 예시 글로 만든 세트인지
- `CardSet.createdAt`: ISO 문자열

## 3. AI 제공자

적용: `src/ai/**`

### 공통
- 모든 제공자는 같은 프롬프트(`prompts.ts`), JSON 스키마(`cardJsonSchema.ts`), 후처리(`postprocess.ts`)를 쓴다.
- 프롬프트는 `prompts.ts`, 호출 설정은 `providers/*`가 원본이다.
- JSON 스키마는 `src/entities/word-card/model/schema.ts`의 zod 스키마에서 만들어 한 곳에서만 관리한다.
- 스트리밍 없이 응답 한 번으로 받고, 기다리는 동안 스켈레톤 카드를 보여 준다.

### mock
- 입력이 `demoArticles.ts`의 예시 글과 같으면 미리 만든 카드를 그대로 돌려준다.
- 그 외의 글은 규칙(공백·문장부호로 분리, 기능어 제외, 소문자 기준 중복 제거)으로 단어를 뽑아 데모용 카드를 만든다. 어떤 글을 넣어도 하이라이트와 카드 UI를 확인할 수 있게 하기 위해서다.
  - `meaning`: `"(데모) 실제 뜻은 AI 연결 후 표시돼요"`
  - `context`: 해당 단어가 들어간 원문 문장
- 실제 AI처럼 느껴지도록 800~1,500ms 지연을 준다.
- 입력이 `!error:<코드>`로 시작하면 (`!error:RATE_LIMITED`) 해당 에러를 던진다. **mock에서만 동작한다.**

## 4. `POST /api/cards`

적용: `src/app/api/**`, `src/ai/errors.ts`, API를 호출하는 화면 코드

- 요청: `{ text: string; language: string }`
- 성공 (200): `{ cards: GeneratedCard[]; provider: "mock" | "gemini" }`
- 실패: `{ error: { code: ErrorCode; message: string } }` (`message`는 사용자에게 보여 줄 한국어)
- 응답의 `provider`가 `"mock"`이면 화면 상단에 "데모 모드" 배지를 보여 준다.

| code | HTTP | 상황 |
|---|---|---|
| `INVALID_INPUT` | 400 | 빈 텍스트, 지원하지 않는 언어 |
| `TEXT_TOO_LONG` | 413 | 3,000자 초과 |
| `RATE_LIMITED` | 429 | AI 하루 사용 한도 초과 |
| `TOO_MANY_REQUESTS` | 503 | AI 분당 요청 한도 초과, 또는 AI 서버 과부하 |
| `AI_ERROR` | 502 | AI API 호출 실패 |
| `PARSE_ERROR` | 502 | 응답 검증 실패 (1회 재시도 후) |

## 5. 예시 글

적용: `src/entities/word-card/config/demoArticles*`

- `demoArticles.ts`에는 영어 예시 글 3개(짧은 문장 / 숙어가 많은 글 / 뉴스 한 단락)와 **손으로 검수한 카드 결과**를 둔다.
- 예시 글을 고르면 **API를 호출하지 않고** 클라이언트에서 바로 결과를 보여 준다. 배포 후에도 비용 없이 체험할 수 있게 하기 위해서다.
- 카드 데이터는 `CardSet` 저장 형식과 같은 타입을 따르고, zod 검증 테스트를 둔다.

## 6. 기술 스택

적용: `package.json`, 패키지·도구 추가나 교체

| 영역 | 선택 |
|---|---|
| 프레임워크 | Next.js (App Router, 최신 안정 버전) |
| 언어 | TypeScript (`strict: true`) |
| TypeScript 버전 | 타입 검사(`tsc`)는 7(`@typescript/native`), JS API가 필요한 도구(ESLint, Next.js 빌드)는 6 호환 패키지(`typescript`). `typescript-eslint`가 TypeScript 7을 지원하면 하나로 합친다 |
| 스타일 | Tailwind CSS |
| AI | mock 제공자, Google Gemini (`@google/genai`, 무료 티어). **서버에서만** 사용 |
| 검증 | zod |
| 상태 관리 | React state + 커스텀 훅 (전역 상태 라이브러리는 필요할 때 확인 후 도입) |
| 저장 | localStorage (`src/shared/lib/storage.ts`를 통해서만 접근) |
| 테스트 | **Jest** + React Testing Library (`next/jest`로 설정) |
| 린트·포맷 | ESLint + Prettier (import 순서는 `eslint-plugin-import-x`로 검사) |
| 패키지 매니저 | pnpm |
| 배포 | Vercel (Hobby 플랜) |
| 방문 통계 | Vercel Web Analytics (`@vercel/analytics`) |
