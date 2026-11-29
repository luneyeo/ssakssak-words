import { useRef } from "react";
import type { RefCallback, RefObject } from "react";

import type { CardSet } from "@/entities/word-card/model/types";

// 누른 삭제 버튼이 사라져도 키보드 사용자가 하던 자리에서 이어 가도록,
// 가까운 세트의 제목으로 포커스를 옮긴다. 페이지 제목으로 보내면 화면이 맨 위로 튀기 때문이다
export function useFocusAfterDelete(
  cardSets: CardSet[],
  visibleCardSets: CardSet[],
  headingRef: RefObject<HTMLHeadingElement | null>,
) {
  const toggleRefs = useRef(new Map<string, HTMLButtonElement>());
  // 언어 탭의 마지막 세트를 지우면 전체 탭으로 돌아간 뒤에야 남은 세트의 제목 버튼이 생긴다
  const pendingFocusIdRef = useRef<string | undefined>(undefined);

  function setToggleRef(id: string): RefCallback<HTMLButtonElement> {
    return (node) => {
      if (!node) return;
      toggleRefs.current.set(id, node);
      if (pendingFocusIdRef.current === id) {
        pendingFocusIdRef.current = undefined;
        node.focus();
      }
      return () => {
        toggleRefs.current.delete(id);
      };
    };
  }

  function focusAfterDelete(deletedId: string) {
    pendingFocusIdRef.current = undefined;

    const visibleNeighbor = findNeighbor(visibleCardSets, deletedId);
    const target = visibleNeighbor && toggleRefs.current.get(visibleNeighbor.id);
    if (target) {
      target.focus();
      return;
    }

    const neighbor = findNeighbor(cardSets, deletedId);
    if (neighbor) pendingFocusIdRef.current = neighbor.id;
    else headingRef.current?.focus();
  }

  return { setToggleRef, focusAfterDelete };
}

// 지우기 전 목록 기준으로 이웃을 고른다. 다음 세트가 없으면 이전 세트를 고른다
function findNeighbor(cardSets: CardSet[], deletedId: string) {
  const index = cardSets.findIndex(({ id }) => id === deletedId);
  return cardSets[index + 1] ?? cardSets[index - 1];
}
