import { useRef } from "react";

import { deleteCardSet } from "@/entities/word-card/model/savedCardSets";
import { showErrorToast, showToast } from "@/shared/ui/Toast";
import type { ToastId } from "@/shared/ui/Toast";

type UseDeleteCardSetOptions = {
  onDeleted: (id: string) => void;
  onRestoreFocus: (id: string) => void;
};

export function useDeleteCardSet({ onDeleted, onRestoreFocus }: UseDeleteCardSetOptions) {
  // 연달아 지우면 앞 안내를 닫고 마지막 결과만 남긴다
  const toastIdRef = useRef<ToastId | undefined>(undefined);

  function deleteWithConfirm(id: string) {
    if (!window.confirm("이 카드를 모두 지울까요? 지우면 되돌릴 수 없어요")) return;

    const replaceId = toastIdRef.current;

    if (deleteCardSet(id)) {
      toastIdRef.current = showToast("카드를 지웠어요", { replaceId });
      onDeleted(id);
      return;
    }

    toastIdRef.current = showErrorToast("앗, 카드를 지우지 못했어요", {
      replaceId,
      onClose: ({ hasFocus }) => {
        if (hasFocus) onRestoreFocus(id);
      },
    });
  }

  return { deleteWithConfirm };
}
