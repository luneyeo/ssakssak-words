import { Chip } from "@/shared/ui/Chip";
import { ErrorNotice } from "@/shared/ui/ErrorNotice";
import { CardGrid } from "@/entities/word-card/ui/CardGrid";
import { CardResult } from "@/entities/word-card/ui/CardResult";
import { WordCardSkeleton } from "@/entities/word-card/ui/WordCardSkeleton";
import { EmptyResult } from "@/features/generate-cards/ui/EmptyResult";
import { GenerateStatus } from "@/features/generate-cards/ui/GenerateStatus";
import { RequestErrorNotice } from "@/features/generate-cards/ui/RequestErrorNotice";
import type { GenerateCardsState } from "@/features/generate-cards/model/useGenerateCards";
import { ResultHeader } from "@/widgets/card-generator/ui/ResultHeader";

const SKELETON_COUNT = 6;

type GenerateResultProps = {
  state: GenerateCardsState;
  hasSaveError: boolean;
  onRetry: () => void;
  onPickLanguage: () => void;
  onNewText: () => void;
};

export function GenerateResult(props: GenerateResultProps) {
  return (
    <>
      {/* 내용을 품은 채 새로 붙는 status는 화면 낭독기가 놓치기 쉬워, 늘 같은 자리에 두고 글자만 바꾼다 */}
      <p role="status" className="sr-only">
        {getAnnouncement(props.state)}
      </p>
      <ResultContent {...props} />
    </>
  );
}

// 에러는 role="alert" 상자가 직접 알리므로, 두 번 읽히지 않게 여기서는 비워 둔다
function getAnnouncement(state: GenerateCardsState) {
  switch (state.status) {
    case "loading":
      return "단어를 싹싹 쓸어 담는 중이에요…";
    case "success":
      return `단어 ${state.cardSet.cards.length}개를 싹싹 담았어요!`;
    case "empty":
      return "이 글에서는 담을 단어를 찾지 못했어요";
    default:
      return "";
  }
}

function ResultContent({
  state,
  hasSaveError,
  onRetry,
  onPickLanguage,
  onNewText,
}: GenerateResultProps) {
  switch (state.status) {
    case "requestError":
      return <RequestErrorNotice onRetry={onRetry} />;
    case "empty":
      return (
        <>
          {state.isDemoMode && (
            <div>
              <Chip>데모 모드</Chip>
            </div>
          )}
          <EmptyResult onPickLanguage={onPickLanguage} onNewText={onNewText} />
        </>
      );
    case "loading":
      return (
        <>
          <GenerateStatus state={state} />
          <CardGrid>
            {Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <li key={index}>
                <WordCardSkeleton />
              </li>
            ))}
          </CardGrid>
        </>
      );
    case "success":
      return (
        <>
          <ResultHeader state={state} />
          {hasSaveError && (
            <ErrorNotice>카드를 저장하지 못했어요. 이 화면을 벗어나면 카드가 사라져요</ErrorNotice>
          )}
          <CardResult key={state.cardSet.id} cardSet={state.cardSet} />
        </>
      );
    default:
      return <GenerateStatus state={state} />;
  }
}
