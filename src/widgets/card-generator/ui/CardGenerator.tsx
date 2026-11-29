"use client";

import { useRef, useState } from "react";

import { TextInputForm } from "@/features/generate-cards/ui/TextInputForm";
import type { TextInputFormHandle } from "@/features/generate-cards/ui/TextInputForm";
import { useGenerateCards } from "@/features/generate-cards/model/useGenerateCards";
import { DEMO_ARTICLES } from "@/entities/word-card/config/demoArticles";
import { saveCardSet } from "@/entities/word-card/model/savedCardSets";
import type { CardSet } from "@/entities/word-card/model/types";
import { GenerateResult } from "@/widgets/card-generator/ui/GenerateResult";

export function CardGenerator() {
  const [hasSaveError, setHasSaveError] = useState(false);
  const formRef = useRef<TextInputFormHandle>(null);
  const { state, generateCards, showDemo, retry } = useGenerateCards(handleSuccess);

  function handleSuccess(cardSet: CardSet) {
    setHasSaveError(!saveCardSet(cardSet));
  }

  return (
    <div>
      <TextInputForm
        ref={formRef}
        isLoading={state.status === "loading"}
        onSubmit={generateCards}
        onDemoSelect={showDemo}
      />

      <div className="mt-14 flex flex-col gap-4">
        <GenerateResult
          state={state}
          hasSaveError={hasSaveError}
          onRetry={retry}
          onShowDemo={() => showDemo(DEMO_ARTICLES[0].cardSet)}
          onPickLanguage={() => formRef.current?.focusLanguage()}
          onNewText={() => formRef.current?.selectText()}
        />
      </div>
    </div>
  );
}
