import { cn } from "@/shared/lib/cn";
import { splitByTargets } from "@/shared/lib/text";
import type { HighlightTarget } from "@/shared/lib/text";

type HighlightedTextTarget = HighlightTarget & { correctedWord?: string };

type HighlightedTextProps = {
  text: string;
  targets: HighlightedTextTarget[];
  // 카드 뒷면은 전체가 버튼이라 안에 버튼을 또 넣을 수 없으므로, 없으면 표시만 한다
  onSelect?: (targetId: string) => void;
};

const HIGHLIGHT_CLASSES = "text-text rounded-md px-1 box-decoration-clone";
const BUTTON_CLASSES = "cursor-pointer hover:underline";

const VARIANT_CLASSES = {
  correct: { base: "bg-primary-soft", hover: "hover:text-primary-strong" },
  // 물결 밑줄
  typo: {
    base: "bg-typo-soft decoration-typo underline decoration-wavy underline-offset-4",
    hover: "hover:text-typo-strong",
  },
};

export function HighlightedText({ text, targets, onSelect }: HighlightedTextProps) {
  const correctedWordById = new Map(targets.map(({ id, correctedWord }) => [id, correctedWord]));

  return splitByTargets(text, targets).map((segment, index) => {
    const { targetId } = segment;

    if (targetId === undefined) return <span key={index}>{segment.text}</span>;

    const correctedWord = correctedWordById.get(targetId);
    const variant = VARIANT_CLASSES[correctedWord === undefined ? "correct" : "typo"];
    const content = (
      <>
        {segment.text}
        {correctedWord !== undefined && (
          <span className="sr-only"> (철자 확인: {correctedWord})</span>
        )}
      </>
    );

    if (onSelect === undefined) {
      return (
        <mark key={index} className={cn(HIGHLIGHT_CLASSES, variant.base)}>
          {content}
        </mark>
      );
    }

    return (
      <button
        key={index}
        type="button"
        className={cn(HIGHLIGHT_CLASSES, variant.base, BUTTON_CLASSES, variant.hover)}
        onClick={() => onSelect(targetId)}
      >
        {content}
      </button>
    );
  });
}
