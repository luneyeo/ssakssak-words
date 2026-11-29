import { deleteCardSet } from "@/entities/word-card/model/savedCardSets";
import { showErrorToast, showToast } from "@/shared/ui/Toast";

const DELETE_TOAST_ID = "delete-card-set";

type UseDeleteCardSetOptions = {
  onDeleted: (id: string) => void;
  onRestoreFocus: (id: string) => void;
};

export function useDeleteCardSet({ onDeleted, onRestoreFocus }: UseDeleteCardSetOptions) {
  function deleteWithConfirm(id: string) {
    if (!window.confirm("이 카드를 모두 지울까요? 지우면 되돌릴 수 없어요")) return;

    if (deleteCardSet(id)) {
      showToast("카드를 지웠어요", { id: DELETE_TOAST_ID });
      onDeleted(id);
      return;
    }

    showErrorToast("앗, 카드를 지우지 못했어요", {
      id: DELETE_TOAST_ID,
      onClose: ({ hasFocus }) => {
        if (hasFocus) onRestoreFocus(id);
      },
    });
  }

  return { deleteWithConfirm };
}
