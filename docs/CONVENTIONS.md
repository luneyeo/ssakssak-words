# CONVENTIONS

AI 에이전트용 코드·커밋·브랜치 규칙. 어떤 장을 읽을지는 `AGENTS.md`를 따른다.

## 1. 코드 공통

적용: `src/**/*.{ts,tsx}`

### TypeScript

- `any` 금지. 모르는 값은 `unknown`으로 받고 zod나 타입 가드로 좁힌다.
- 외부 데이터(AI 응답, localStorage, 요청 body, API 응답)는 zod로 검증한다. `as` 단언으로 대신하지 않는다.
- 객체 모양은 `type`으로 정의한다(`interface` 금지). 타입만 가져올 때는 별도의 `import type` 문을 쓴다.
- localStorage는 `shared/lib/storage.ts`를 통해서만 접근한다.

### 네이밍

- 컴포넌트·Props 타입은 PascalCase(`WordCard`, `WordCardProps`), 훅은 `use` + camelCase, 함수·변수는 camelCase, 상수는 UPPER_SNAKE_CASE.
- boolean은 `is`, `has`, `can`으로 시작한다.
- 이벤트 핸들러는 정의를 `handle~`, props를 `on~`으로 쓴다.

### import와 주석

- import 순서는 ESLint `import-x/order`가 검사한다. 경로 별칭은 `@/` → `src/`.
- 주석은 한국어로, **무엇**이 아니라 **왜**를 쓴다. 코드를 그대로 읽어 주는 주석은 쓰지 않는다.

## 2. 화면

적용: `src/**/*.tsx`, `src/**/model/use*.ts`

- 컴포넌트는 함수 선언문 + named export로 쓴다. default export는 Next.js가 요구하는 파일(`page.tsx`, `layout.tsx`)에서만 쓴다.
- 기본은 서버 컴포넌트다. 상태나 이벤트가 필요할 때만 `"use client"`를 붙인다.
- 한 파일에 컴포넌트 하나. 150줄이 넘으면 나눌지 검토한다.
- 로직은 훅으로 분리하고, 컴포넌트는 화면을 그리는 데 집중한다.
- AI 제공자를 직접 import하지 않고 `/api/cards`만 호출한다.
- state는 직접 수정하지 않고 새 값을 만든다. 중첩 객체는 바뀐 경로만 얕은 복사하고, `structuredClone`으로 통째로 복사하지 않는다.
- `useMemo`, `useCallback`은 memo된 자식에게 객체나 함수를 넘길 때만 쓴다.
- 스타일은 Tailwind 유틸리티 클래스로만 쓰고, 조건부 클래스는 `cn()`을 쓴다. 인라인 `style`은 애니메이션 값처럼 꼭 필요할 때만 쓴다.
- 색상은 `docs/DESIGN.md` 1장의 토큰만 쓴다. hex 값과 Tailwind 기본 색상은 쓰지 않는다.

## 3. 서버와 보안

적용: `src/app/api/**`, `src/ai/**`, 환경 변수, 서버 로그

- `src/ai/providers/*`, `src/ai/index.ts`는 첫 줄에 `import "server-only";`를 둔다.
- 클라이언트에서 AI API를 직접 호출하지 않고 `/api/cards`를 거친다.
- API 키에 `NEXT_PUBLIC_` 접두사를 붙이지 않는다.
- 서버 로그에는 에러 코드와 `error.name`만 남긴다. 에러 메시지에 사용자 원문이나 API 키가 섞일 수 있기 때문이다.
- 응답에는 내부 에러 메시지 대신 `ERROR_DETAILS`의 안내 문구만 보낸다.
- 제공자별 코드에는 SDK 호출 방식의 차이만 두고, 내부 에러는 `CardGenerationError`로 바꿔 던진다.

## 4. 테스트

적용: `**/*.test.{ts,tsx}`, `jest.config.ts`, `jest.setup.ts`

- Jest + React Testing Library만 쓴다. 다른 러너는 설치하지 않는다.
- jsdom에 없는 브라우저 API는 `jest.setup.ts`에서 채운다. 서버 환경이 필요한 테스트는 파일 맨 위에 `@jest-environment node`를 적는다.
- 테스트 파일은 대상 옆에 `*.test.ts(x)`로 둔다.
- 순수 함수, zod 스키마, mock 제공자, 예시 글 데이터의 스키마 통과는 반드시 테스트한다.
- 컴포넌트는 핵심 상호작용만 테스트한다.
- 실제 AI API는 호출하지 않는다. Gemini는 `jest.mock`으로 SDK를 대체한다.
- 테스트 이름은 한국어로, 기대하는 동작을 "~한다" 체로 쓴다. 입력만 다른 경우는 `it.each`로 묶는다.

## 5. 커밋

적용: 커밋, PR 제목

- 사용자가 요청했을 때만 커밋한다. 커밋 요청은 push 요청이 아니다.
- 커밋 하나에 목적 하나. `.env*`의 값은 커밋하지 않는다(값이 빈 `.env.example`은 예외).
- 메시지는 `종류: 한국어 설명`(Conventional Commits)으로 쓴다. 종류는 소문자, 설명은 명사로 끝내고 마침표를 찍지 않는다. 파일 이름보다 무엇이 달라졌는지를 쓴다.

| 종류 | 쓰는 때 | 예 |
|---|---|---|
| `feat` | 기능 추가·변경 | `feat: 단어 카드 뒤집기 애니메이션 추가` |
| `fix` | 버그 수정 | `fix: 활용형 단어가 중복 생성되는 문제 수정` |
| `refactor` | 동작은 그대로, 구조만 개선 | `refactor: 카드 저장 로직을 훅으로 분리` |
| `style` | 동작과 무관한 포맷 수정 (화면 디자인 변경은 `feat`·`fix`) | `style: Prettier 포맷 적용` |
| `test` | 테스트만 추가·수정 | `test: 후처리 중복 제거 테스트 추가` |
| `docs` | 문서만 수정 | `docs: README 작성` |
| `chore` | 패키지, 설정 등 나머지 | `chore: zod와 server-only 추가` |

- 나누는 순서: ① `chore`(패키지·설정) ② `feat`·`fix`(기능 코드 + 그 테스트) ③ `docs`. 패키지 추가가 기능의 전부면 `feat` 하나로 묶는다.
- PR 제목은 `[브랜치명] 내용`으로 쓰고, 브랜치명은 맨 앞 글자만 대문자로 쓴다(`[Chore/#1] GitHub Actions CI와 PR 템플릿 추가`).

## 6. 브랜치

적용: 파일 수정 전, push

- 브랜치는 사용자가 GitHub에서 만든다. 에이전트는 브랜치를 만들지 않는다.
- 현재 브랜치가 `main`이면 파일을 수정하기 전에 사용자에게 알린다.
- push는 요청받았을 때만 한다.
- 이름 형식은 `종류/#이슈번호`(`chore/#1`)다. 종류는 5장과 같다.
