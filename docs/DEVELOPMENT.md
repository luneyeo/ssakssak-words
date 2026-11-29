# DEVELOPMENT

AI 에이전트용 명령어·환경 변수 규칙. 어떤 장을 읽을지는 `AGENTS.md`를 따른다.

## 1. 명령어

적용: `package.json`의 `scripts`, 실행·검사

```bash
pnpm dev           # 개발 서버
pnpm build         # 프로덕션 빌드
pnpm lint          # ESLint
pnpm typecheck     # 타입 검사
pnpm test          # Jest
pnpm format        # Prettier로 고치기
pnpm format:check  # Prettier 검사만
```

- CI는 `main` push와 `main` 대상 PR에서 lint, format:check, typecheck, test, build를 실행한다.

## 2. 환경 변수

적용: `.env.example`, `src/ai/index.ts`, 환경 변수를 읽는 코드

```bash
AI_PROVIDER=mock     # mock | gemini
GEMINI_API_KEY=      # gemini일 때, 서버 전용
GEMINI_MODEL=        # gemini일 때 필수, 코드에 기본값을 두지 않는다
```

- 설정이 하나라도 빠지면(`AI_PROVIDER` 없음, 키나 `GEMINI_MODEL` 비어 있음) **mock으로 동작**한다. 키 없이도 앱 전체가 실행되어야 하기 때문이다.
- 모델 이름은 자주 바뀌므로 문서와 코드에 고정하지 않고 환경 변수로만 받는다.
- 키 보호 규칙은 `AGENTS.md` 1장 5번을 따른다.
