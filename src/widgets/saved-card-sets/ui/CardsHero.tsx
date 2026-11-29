import type { Ref } from "react";

import { countWords } from "@/entities/word-card/model/countWords";
import type { CardSet } from "@/entities/word-card/model/types";
import { PageHero } from "@/shared/ui/PageHero";

type CardsHeroProps = {
  cards: CardSet[];
  headingRef?: Ref<HTMLHeadingElement>;
};

export function CardsHero({ cards, headingRef }: CardsHeroProps) {
  const wordCount = countWords(cards);

  return (
    <PageHero
      headingRef={headingRef}
      title="담은 단어"
      description={
        <>
          문장 <em className="text-text font-bold not-italic">{cards.length}</em>개에서 단어{" "}
          <em className="text-primary-strong font-bold not-italic">{wordCount}</em>개를 모았어요.
        </>
      }
    />
  );
}
