# ARCHITECTURE

AI 에이전트용 구조·데이터·API·기술 스택 규칙. 어떤 장을 읽을지는 `AGENTS.md`를 따른다.

## 1. 폴더 구조

적용: 파일 추가·이동·이름 변경

```
src/
├─ app/        # Next.js 라우트와 API 라우트(api/cards). 공통 layout은 SiteHeader, <main> 여백, Toaster
├─ views/      # FSD pages 레이어: widgets를 페이지 단위로 조립
├─ widgets/    # features·entities를 화면 블록으로 조립
├─ features/   # 사용자 동작 하나 (카드 만들기, 세트 지우기)
├─ entities/   # 도메인: word-card의 타입·스키마·저장소·예시 글·UI
├─ ai/         # 서버에서 도는 AI 코드 (FSD 레이어 밖)
└─ shared/     # 도메인을 모르는 공통 코드 (ui, lib, icons, styles)
```

- FSD(Feature-Sliced Design)를 따른다. 레이어 순서는 `app` → `views` → `widgets` → `features` → `entities` → `shared`이고, **자기보다 아래 레이어만** import한다. 같은 레이어의 다른 슬라이스(`features/a` → `features/b`)도 import하지 않는다.
- FSD의 pages 레이어는 Next.js의 `src/pages`(Pages Router)와 겹치지 않도록 `views`라고 부른다.
- `app`은 `views`의 페이지를 내보내기만 하고, `metadata`처럼 Next.js가 요구하는 것만 직접 쓴다.
  - 예외로 공통 `layout.tsx`는 모든 페이지에 들어가는 화면 요소(SiteHeader, Toaster 등)를 직접 조립한다. 페이지마다 같은 요소를 반복해 넣지 않기 위해서다.
- 슬라이스 안은 `ui`, `model`, `config` 세그먼트로 나누고, `index.ts` barrel 없이 세그먼트 파일을 바로 import한다. 서버 코드가 barrel을 거쳐 클라이언트 컴포넌트까지 불러오지 않게 하기 위해서다.
  - 예외로 `shared/icons`만 barrel을 둔다. 상태 없는 SVG라 어디서 불러도 안전하다.
- SVG는 `shared/icons`에 아이콘 컴포넌트로 만들어 쓴다. `className`만 받고 `aria-hidden`을 고정하며, 색은 `currentColor`를 따른다.
- `shared`는 다른 레이어와 `ai`를 import하지 않는다.
- 화면 코드는 `ai`에서 `types.ts`와 `errors.ts`만 가져온다. 제공자(`ai/index.ts`, `ai/providers/*`)는 `server-only`다.

### 어디에 둘지 고르기

1. 앱이 다루는 **대상**(명사)이면 entity, 사용자가 하는 **동작**(동사)이면 feature다.
2. 특정 동작을 해야 생기는 화면(로딩, "찾지 못했어요" 안내)은 feature다.
3. 다른 동작에서도 그대로 쓰면 entity다(카드 앞뒷면과 뒤집기).
4. 여러 feature와 entity를 화면 블록 하나로 조립하면 widget이다.

- 같은 "삭제"라도 저장소에서 지우는 **방법**은 entity, 버튼을 눌러 지우는 **흐름**은 feature다.
- feature끼리 함께 쓸 코드가 생기면 entity나 `shared`로 내린다.

## 2. 데이터 타입

적용: `src/entities/word-card/model/types.ts`, `schema.ts`, `src/ai/types.ts`

타입 정의는 위 파일이 원본이다. 코드에 드러나지 않는 의미만 적는다.

- `WordCard.id`: 서버가 아니라 클라이언트에서 만든다.
- `WordCard.lemma`: 기본형. 중복 판단 기준이다. 원문이 철자 오류이면 올바른 철자의 기본형이다.
- `WordCard.correctedWord?`: `word`가 철자 오류일 때만 고친 형태를 담는다. 활용형과 오타 모두 `lemma`와 달라서 구분할 수 없기 때문이다. `word`는 원문 하이라이트에 쓰므로 고치지 않는다.
- `WordCard.context`: 원문 문장을 그대로 담는다.
- `WordCard.level?`: 난이도 확장 자리. 지금은 쓰지 않는다.

## 3. AI 제공자

적용: `src/ai/**`

- 모든 제공자는 같은 프롬프트, JSON 스키마, 후처리를 쓴다. 제공자를 바꿔도 결과 형식이 같게 하기 위해서다.
- JSON 스키마는 zod 스키마(`entities/word-card/model/schema.ts`)에서 만들어 한 곳에서만 관리한다.
- 스트리밍 없이 응답 한 번으로 받고, 기다리는 동안 스켈레톤 카드를 보여 준다.
- mock은 예시 글이면 미리 만든 카드를, 그 외의 글은 규칙으로 뽑은 데모 카드를 돌려준다. 어떤 글을 넣어도 화면을 확인할 수 있게 하기 위해서다.
- mock은 입력이 `!error:<코드>`로 시작하면 그 에러를 던진다. **mock에서만 동작한다.**

## 4. `POST /api/cards`

적용: `src/app/api/**`, `src/ai/errors.ts`, API를 호출하는 화면 코드

- 요청: `{ text: string; language: string }`
- 성공 (200): `{ cards: GeneratedCard[]; provider: "mock" | "gemini" }`. `provider`가 `"mock"`이면 "데모 모드" 배지를 보여 준다.
- 실패: `{ error: { code: ErrorCode; message: string } }`. `message`는 사용자에게 보여 줄 한국어다.
- `fetch` 자체가 실패하면 화면에서 "요청 실패"로 따로 안내하고, 응답 형식이 다르면 `AI_ERROR` 문구를 쓴다.
- `RATE_LIMITED`와 `TOO_MANY_REQUESTS`는 해결 방법(내일 다시 / 잠시 후 다시)이 달라서, `message` 대신 화면이 정한 안내 상자로 보여 준다.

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

- 예시 글에는 **손으로 검수한 카드 결과**를 함께 둔다.
- 예시 글을 고르면 API를 부르지 않고 바로 결과를 보여 주고, 입력창에도 글을 채워 고쳐 볼 수 있게 한다. 배포 후에도 비용 없이 체험할 수 있게 하기 위해서다.
- 카드 데이터는 `CardSet` 저장 형식을 따르고, zod 검증 테스트를 둔다.

## 6. 기술 스택

적용: `package.json`, 패키지·도구 추가나 교체

| 영역 | 선택 |
|---|---|
| 프레임워크 | Next.js (App Router, 최신 안정 버전) |
| 언어 | TypeScript (`strict: true`) |
| TypeScript 버전 | 타입 검사는 7(`@typescript/native`), JS API가 필요한 도구(ESLint, Next.js 빌드)는 6(`typescript`). `typescript-eslint`가 7을 지원하면 합친다 |
| 스타일 | Tailwind CSS |
| AI | mock, Google Gemini (`@google/genai`, 무료 티어). **서버에서만** 쓴다 |
| 검증 | zod |
| 상태 관리 | React state + 커스텀 훅. 전역 상태 라이브러리는 필요할 때 확인 후 도입 |
| 저장 | localStorage (`shared/lib/storage.ts`를 통해서만 접근) |
| 토스트 | sonner. 종류, 닫기 버튼, 타이머, 포커스 복원은 sonner 기능을 쓰고, 생김새만 `Toaster`에서 디자인 토큰으로 정한다 |
| 테스트 | **Jest** + React Testing Library (`next/jest`) |
| 린트·포맷 | ESLint + Prettier (import 순서는 `eslint-plugin-import-x`) |
| 패키지 매니저 | pnpm |
| 배포 | Vercel (Hobby 플랜) |
| 방문 통계 | Vercel Web Analytics (`@vercel/analytics`) |

- 토스트 id는 다시 쓰지 않는다. 닫히는 중인 토스트와 id가 겹치면 새 토스트까지 사라지기 때문이다.
- 토스트 안의 버튼으로 토스트를 닫을 때는 먼저 `blur()`한다. 버튼이 그냥 사라지면 sonner가 토스트에 들어오기 전 자리로 포커스를 돌려주지 못하기 때문이다.
