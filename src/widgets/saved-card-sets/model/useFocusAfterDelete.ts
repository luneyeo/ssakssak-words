import { useRef } from "react";
import type { RefCallback, RefObject } from "react";

import type { CardSet } from "@/entities/word-card/model/types";

// 누른 삭제 버튼이 사라져도 키보드 사용자가 하던 자리에서 이어 가도록,
// 가까운 세트의 제목으로 포커스를 옮긴다. 페이지 제목으로 보내면 화면이 맨 위로 튀기 때문이다
export function useFocusAfterDelete(
  visibleCardSets: CardSet[],
  headingRef: RefObject<HTMLHeadingElement | null>,
) {
  const toggleRefs = useRef(new Map<string, HTMLButtonElement>());

  function setToggleRef(id: string): RefCallback<HTMLButtonElement> {
    return (node) => {
      if (!node) return;
      toggleRefs.current.set(id, node);
      return () => {
        toggleRefs.current.delete(id);
      };
    };
  }

  // 지우지 못한 세트는 남아 있으므로, 실패 안내를 닫으면 이 함수로 그 세트의 제목으로 돌아간다
  function focusCardSet(id: string | undefined) {
    const target = id && toggleRefs.current.get(id);

    if (target) target.focus();
    else headingRef.current?.focus();
  }

  function focusAfterDelete(deletedId: string) {
    // 지우기 전 목록 기준으로 이웃을 고른다. 다음 세트가 없으면 이전 세트를 고른다
    const index = visibleCardSets.findIndex(({ id }) => id === deletedId);
    const neighbor = visibleCardSets[index + 1] ?? visibleCardSets[index - 1];
    focusCardSet(neighbor?.id);
  }

  return { setToggleRef, focusAfterDelete, focusCardSet };
}
