import Link from "next/link";

import { ArrowRightIcon } from "@/shared/icons";
import { Chip } from "@/shared/ui/Chip";
import type { GenerateCardsState } from "@/features/generate-cards/model/useGenerateCards";

type ResultHeaderProps = {
  state: Extract<GenerateCardsState, { status: "success" }>;
};

export function ResultHeader({ state }: ResultHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex grow flex-wrap items-center gap-3">
        <h2 className="text-[22px] font-extrabold tracking-tight">
          단어 <em className="text-primary-strong not-italic">{state.cardSet.cards.length}개</em>를
          싹싹 담았어요!
        </h2>
        {state.isDemoMode && <Chip>데모 모드</Chip>}
      </div>
      <Link
        href="/cards"
        className="rounded-control border-primary/25 bg-surface text-primary hover:border-primary/40 hover:bg-primary-soft/50 hover:text-primary-strong inline-flex min-h-11 items-center gap-1.5 border px-3.5 text-sm font-bold transition"
      >
        담은 단어 보러 가기
        <ArrowRightIcon className="size-4" />
      </Link>
    </div>
  );
}
