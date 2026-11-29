import { Chip } from "@/shared/ui/Chip";
import type { WordCard } from "@/entities/word-card/model/types";

type CardHeadwordProps = {
  card: Pick<WordCard, "word" | "lemma" | "correctedWord">;
};

export function CardHeadword({ card: { word, lemma, correctedWord } }: CardHeadwordProps) {
  const hasDistinctLemma = lemma !== (correctedWord ?? word);

  return (
    <span className="flex flex-col gap-1.5">
      <span className="text-[30px] leading-tight font-extrabold tracking-tight wrap-break-word">
        {word}
      </span>
      {correctedWord !== undefined && (
        <span className="flex flex-wrap items-center gap-1.5 text-sm">
          <Chip variant="typo">철자 확인</Chip>
          <span className="text-typo-strong font-semibold">{correctedWord}</span>
        </span>
      )}
      {hasDistinctLemma && <span className="text-text-muted text-sm">기본형 {lemma}</span>}
    </span>
  );
}
