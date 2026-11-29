import { Chip } from "@/shared/ui/Chip";
import { ErrorNotice } from "@/shared/ui/ErrorNotice";
import { Spinner } from "@/shared/ui/Spinner";
import { CardGrid } from "@/entities/word-card/ui/CardGrid";
import { CardResult } from "@/entities/word-card/ui/CardResult";
import { WordCardSkeleton } from "@/entities/word-card/ui/WordCardSkeleton";
import { BusyNotice } from "@/features/generate-cards/ui/BusyNotice";
import { EmptyResult } from "@/features/generate-cards/ui/EmptyResult";
import { RateLimitNotice } from "@/features/generate-cards/ui/RateLimitNotice";
import { RequestErrorNotice } from "@/features/generate-cards/ui/RequestErrorNotice";
import type { GenerateCardsState } from "@/features/generate-cards/model/useGenerateCards";
import { ResultHeader } from "@/widgets/card-generator/ui/ResultHeader";

const SKELETON_COUNT = 6;

type GenerateResultProps = {
  state: GenerateCardsState;
  hasSaveError: boolean;
  onRetry: () => void;
  onShowDemo: () => void;
  onPickLanguage: () => void;
  onNewText: () => void;
};

export function GenerateResult(props: GenerateResultProps) {
  return (
    <>
      <p role="status" className="sr-only">
        {getAnnouncement(props.state)}
      </p>
      <ResultContent {...props} />
    </>
  );
}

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
  onShowDemo,
  onPickLanguage,
  onNewText,
}: GenerateResultProps) {
  switch (state.status) {
    case "idle":
      return <p className="text-text-muted">아직 담은 단어가 없어요. 글을 붙여넣어 보세요!</p>;
    case "error":
      return <ErrorNotice>{state.message}</ErrorNotice>;
    case "requestError":
      return <RequestErrorNotice onRetry={onRetry} />;
    case "rateLimited":
      return <RateLimitNotice onShowDemo={onShowDemo} />;
    case "busy":
      return <BusyNotice onRetry={onRetry} />;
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
          <p className="text-text-muted flex items-center gap-2">
            <Spinner />
            단어를 싹싹 쓸어 담는 중이에요…
          </p>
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
  }
}
